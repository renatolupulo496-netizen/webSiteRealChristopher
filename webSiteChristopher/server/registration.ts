
import { createCipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';
import { chmodSync, createReadStream, mkdirSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { driveConfigured, reserveDocumentId, saveEstablishmentFile } from './carteraDrive.ts';
import { renderDocumentPdf } from './establishmentPdf.ts';
import { discardUpload, receiveRegistration, RegistrationUploadError } from './registration-upload.ts';
import {
  documentUploads, fieldPatterns, generalFields, platformGroups,
  registrationTables, registrationVariants, responsibleFields,
} from '../src/registration-schema.js';

const base = '/api/carteras/establecimientos';
const requestIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const retryInterval = 60_000;

type Fields = Record<string, string>;
type Definition = readonly string[];
type ArchiveFile = { name: string; mime: string } & (
  { bytes: Buffer } | { path: string; size: number; checksum: string }
);
type SubmittedRegistration = ReturnType<typeof parseRegistration>;
type Archive = { category: string; code: string; name: string; files: ArchiveFile[] };

class InvalidRequest extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const stateDirectory = process.env.CARTERAS_STATE_DIR || join(homedir(), '.local', 'state', 'aprobacion360');
let database: DatabaseSync | undefined;
function db() {
  if (database) return database;
  mkdirSync(stateDirectory, { recursive: true, mode: 0o700 });
  const file = join(stateDirectory, 'registro-publico.sqlite');
  const connection = new DatabaseSync(file);
  if (process.platform !== 'win32') chmodSync(file, 0o600);
  connection.exec('PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; PRAGMA busy_timeout=5000;');
  connection.exec(
    'CREATE TABLE IF NOT EXISTS establecimientos_publicos (clave TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE);' +
    'CREATE TABLE IF NOT EXISTS solicitudes_publicas (' +
    ' id TEXT PRIMARY KEY, hash TEXT NOT NULL, categoria TEXT NOT NULL, establecimiento TEXT NOT NULL,' +
    ' nombre TEXT NOT NULL, siguiente INTEGER NOT NULL DEFAULT 0, guardado INTEGER NOT NULL DEFAULT 0);' +
    'CREATE TABLE IF NOT EXISTS archivos_pendientes (' +
    ' solicitud TEXT NOT NULL REFERENCES solicitudes_publicas(id), posicion INTEGER NOT NULL,' +
    ' nombre TEXT NOT NULL, mime TEXT NOT NULL, contenido BLOB NOT NULL, drive_id TEXT,' +
    ' PRIMARY KEY(solicitud, posicion));',
  );
  const archiveColumns = new Set(connection.prepare("PRAGMA table_info(archivos_pendientes)").all().map((column) => column.name));
  for (const [name, type] of [
    ['ruta_local', 'TEXT'], ['tamano_local', 'INTEGER'], ['checksum_local', 'TEXT'], ['sesion_drive', 'TEXT'],
  ]) {
    if (!archiveColumns.has(name)) connection.exec('ALTER TABLE archivos_pendientes ADD COLUMN ' + name + ' ' + type);
  }
  database = connection;
  return connection;
}

function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new InvalidRequest(400, 'Revisa los datos enviados.');
  }
  return input as Record<string, unknown>;
}

function text(input: unknown, label: string, required = false, maxLength = 160) {
  const value = typeof input === 'string' ? input.trim() : '';
  if ((required && !value) || value.length > maxLength || /[\u0000-\u001f]/.test(value)) {
    throw new InvalidRequest(400, 'Revisa el campo «' + label + '».');
  }
  return value;
}

function fields(input: unknown, definitions: Definition[], required = false): Fields {
  const values = record(input);
  return Object.fromEntries(definitions.map(([key, label, type]) => {
    if (type === 'password') {
      if (typeof values[key] === 'string') return [key, values[key]];
      if (values[key] == null && !required) return [key, ''];
      throw new InvalidRequest(400, 'Revisa el campo «' + label + '».');
    }
    const nameLength: Record<string, number> = {
      nombres: 321, apellidos: 321, representanteLegal: 643, representanteTecnico: 643, responsableDesechos: 643, persona: 643,
    };
    const value = text(values[key], label, required, nameLength[key]);
    const pattern = fieldPatterns[type as keyof typeof fieldPatterns];
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
    if (value && ((pattern && !new RegExp('^' + pattern + '$').test(value)) ||
      (type === 'email' && !emailPattern.test(value)) ||
      (type === 'solicitud' && !['primera', 'renovacion'].includes(value)) ||
      (type === 'date' && !validDate))) {
      throw new InvalidRequest(400, 'Revisa el formato de «' + label + '».');
    }
    return [key, value];
  }));
}

function requestId(input: unknown) {
  if (typeof input !== 'string' || !requestIdPattern.test(input)) {
    throw new InvalidRequest(400, 'Recarga la página antes de volver a enviar.');
  }
  return input.toLowerCase();
}

function parseRegistration(input: unknown) {
  const data = record(input);
  const type = data.type;
  if (type !== 'primera' && type !== 'renovacion') throw new InvalidRequest(400, 'Selecciona el tipo de trámite.');
  const variant = registrationVariants[type];
  const dataTables = record(data.tables);
  const tables = Object.fromEntries(registrationTables.map((table) => {
    const rows = dataTables[table.id];
    if (!Array.isArray(rows) || rows.length > 300) throw new InvalidRequest(400, 'Revisa las filas de «' + table.label + '».');
    return [table.id, rows.map((row) => fields(row, table.columns)).filter((row) => Object.values(row).some(Boolean))];
  }));
  return {
    id: requestId(data.id),
    type: type as keyof typeof registrationVariants,
    general: fields(data.general, generalFields, true),
    responsables: fields(data.responsables, responsibleFields, true),
    municipio: fields(data.municipio, variant.municipio),
    acess: fields(data.acess, variant.acess),
    plataformas: type === 'renovacion' ? fields(data.plataformas, platformGroups.flatMap((group) => group.fields)) : {},
    tables,
  };
}

async function requestBytes(request: IncomingMessage, maximum: number) {
  if (Number(request.headers['content-length']) > maximum) throw new InvalidRequest(413, 'El envío supera el tamaño permitido.');
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maximum) {
      request.resume();
      throw new InvalidRequest(413, 'El envío supera el tamaño permitido.');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function parseJson(json: string): unknown {
  try { return JSON.parse(json); }
  catch { throw new InvalidRequest(400, 'El formato del envío no es válido.'); }
}

function archiveName(value: string) {
  return value.replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim().slice(0, 140);
}

type Paragraph = { text: string; bold?: boolean };
function pdf(name: string, paragraphs: Paragraph[]): ArchiveFile {
  return { name: name + '.pdf', mime: 'application/pdf', bytes: renderDocumentPdf(name, paragraphs) };
}

function fieldParagraphs(values: Fields, definitions: Definition[], excluded: string[] = []): Paragraph[] {
  return definitions.flatMap(([key, label, type]) =>
    values[key] && type !== 'password' && !excluded.includes(key) ? [{ text: label + ': ' + values[key] }] : []);
}

function documents(data: SubmittedRegistration) {
  const title = { text: data.general.nombreComercial, bold: true };
  const formTitle = { text: data.type === 'primera' ? 'Tipo de trámite: Primera vez' : 'Tipo de trámite: Renovación' };
  const variant = registrationVariants[data.type];
  const files = [
    pdf('Ficha de registro del establecimiento', [
      title, formTitle,
      { text: 'Datos generales del establecimiento y solicitante', bold: true },
      ...fieldParagraphs(data.general, generalFields),
      { text: 'Responsables del establecimiento', bold: true },
      ...fieldParagraphs(data.responsables, responsibleFields),
    ]),
    pdf('Nombramiento de responsable técnico', [
      title,
      { text: 'RUC: ' + data.general.ruc },
      { text: 'Establecimiento: ' + data.general.numero + ' · ' + data.general.direccion },
      { text: 'Yo, ' + data.responsables.representanteLegal + ', con cédula ' + data.responsables.cedulaLegal +
        ', en calidad de representante legal, nombro como responsable técnico del establecimiento a ' +
        data.responsables.representanteTecnico + ', con cédula ' + data.responsables.cedulaTecnico + '.' },
      { text: '\nFirma del representante legal: ____________________' },
      { text: '\nAceptación y firma del responsable técnico: ____________________' },
      { text: '\nFecha: ____________________' },
    ]),
    pdf('Municipio', [title, formTitle, ...fieldParagraphs(data.municipio, variant.municipio, ['usuarioMunicipio'])]),
    pdf('ACESS', [title, formTitle, ...fieldParagraphs(data.acess, variant.acess)]),
  ];
  for (const table of registrationTables) {
    const rows = data.tables[table.id];
    if (!rows.length) continue;
    files.push(pdf(table.label, [
      title,
      ...rows.flatMap((row, index) => [
        { text: 'Fila ' + (index + 1), bold: true },
        ...fieldParagraphs(row, table.columns),
      ]),
    ]));
  }
  return files;
}

function credentialsArchive(data: SubmittedRegistration): ArchiveFile | undefined {
  const credentials = {
    usuarioMunicipio: data.municipio.usuarioMunicipio,
    contrasenaMunicipio: data.municipio.contrasenaMunicipio,
    contrasenaAcess: data.acess.contrasenaAcess,
    ...data.plataformas,
  };
  if (!Object.values(credentials).some(Boolean)) return;
  const key = Buffer.from(process.env.CARTERAS_CREDENTIAL_KEY ?? '', 'base64');
  if (key.length !== 32) {
    throw new InvalidRequest(503, 'El almacenamiento cifrado de credenciales todavía no está habilitado. Conservamos lo que escribiste en el formulario.');
  }
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(credentials), 'utf8'), cipher.final()]);
  const bytes = Buffer.from(JSON.stringify({ version: 1, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: encrypted.toString('base64') }));
  return { name: 'Credenciales del trámite.enc', mime: 'application/octet-stream', bytes };
}

function queue(id: string, hash: string, build: (connection: DatabaseSync) => Archive) {
  const connection = db();
  connection.exec('BEGIN IMMEDIATE');
  try {
    const previous = connection.prepare('SELECT hash, guardado FROM solicitudes_publicas WHERE id=?').get(id);
    if (previous) {
      if (previous.hash !== hash) throw new InvalidRequest(409, 'Los datos cambiaron desde el envío anterior. Vuelve a editar el formulario antes de enviarlo.');
      connection.exec('COMMIT');
      return { status: previous.guardado ? 'guardado' : 'pendiente', inserted: false };
    }
    const archive = build(connection);
    connection.prepare('INSERT INTO solicitudes_publicas (id,hash,categoria,establecimiento,nombre) VALUES (?,?,?,?,?)')
      .run(id, hash, archive.category, archive.code, archive.name);
    const insert = connection.prepare(
      'INSERT INTO archivos_pendientes (solicitud,posicion,nombre,mime,contenido,ruta_local,tamano_local,checksum_local) VALUES (?,?,?,?,?,?,?,?)',
    );
    archive.files.forEach((file, index) => {
      if ('bytes' in file) insert.run(id, index, file.name, file.mime, file.bytes, null, null, null);
      else insert.run(id, index, file.name, file.mime, Buffer.alloc(0), file.path, file.size, file.checksum);
    });
    connection.exec('COMMIT');
    scheduleSync();
    return { status: 'pendiente', inserted: true };
  } catch (error) {
    connection.exec('ROLLBACK');
    throw error;
  }
}

async function registration(request: IncomingMessage) {
  const submission = await receiveRegistration(request, stateDirectory);
  let keepFiles = false;
  try {
    const data = parseRegistration(parseJson(submission.json));
    const name = archiveName(data.general.nombreComercial);
    const fingerprint = createHash('sha256').update(JSON.stringify(data));
    const uploaded: ArchiveFile[] = [];
    for (const [index, definition] of documentUploads.entries()) {
      const entries = submission.files.get(definition.id)!;
      for (const [number, entry] of entries.entries()) {
        const extension = entry.mime === 'application/pdf' ? '.pdf' : '.png';
        const fileName = definition.id === 'logo' ? name + 'logo.png' :
          (index + 1) + ' - ' + archiveName(definition.label) +
          (entries.length > 1 ? ' - ' + (number + 1) : '') + extension;
        fingerprint.update(JSON.stringify([fileName, entry.mime, entry.size]));
        for await (const chunk of createReadStream(entry.path)) fingerprint.update(chunk);
        uploaded.push({ name: fileName, ...entry });
      }
    }
    const queued = queue(data.id, fingerprint.digest('hex'), (connection) => {
      const key = data.general.ruc + '/' + data.general.numero;
      connection.prepare('INSERT OR IGNORE INTO establecimientos_publicos (clave,id) VALUES (?,?)').run(key, randomUUID());
      const establishment = connection.prepare('SELECT id FROM establecimientos_publicos WHERE clave=?').get(key)!;
      const files = [...documents(data), ...uploaded];
      const sealed = credentialsArchive(data);
      if (sealed) files.push(sealed);
      return { category: 'Registro de establecimientos', code: String(establishment.id), name, files };
    });
    keepFiles = queued.inserted;
    return queued.status;
  } finally {
    if (!keepFiles) await discardUpload(submission.directory, submission.paths).catch((error: Error) =>
      console.error('Limpieza de carga temporal:', (error as NodeJS.ErrnoException).code ?? 'error'));
  }
}

const appointmentFields = [
  ['nombre', 'Primer nombre', 'text'],
  ['apellido', 'Primer apellido', 'text'],
  ['cedula', 'Número de cédula', 'cedula'],
  ['correo', 'Email', 'email'],
  ['celular', 'Número de celular', 'tel'],
];

async function appointment(request: IncomingMessage) {
  const payload = record(parseJson((await requestBytes(request, 8192)).toString('utf8')));
  const id = requestId(payload.id);
  const data = fields(payload.fields, appointmentFields, true);
  if (!/^09[0-9]{8}$/.test(data.celular)) throw new InvalidRequest(400, 'Escribe un celular de 10 dígitos que comience por 09.');
  const fingerprint = createHash('sha256').update(JSON.stringify(data)).digest('hex');
  return queue(id, fingerprint, () => ({
    category: 'Solicitudes de cita',
    code: id,
    name: 'Cita ' + id,
    files: [pdf('Solicitud de cita', [
      { text: 'Solicitud de cita', bold: true },
      { text: 'Pendiente de confirmación' },
      ...fieldParagraphs(data, appointmentFields),
    ])],
  })).status;
}

type Pending = { id: string; categoria: string; establecimiento: string; nombre: string };
type PendingFile = {
  posicion: number; nombre: string; mime: string; contenido: Uint8Array; drive_id: string | null;
  ruta_local: string | null; tamano_local: number | null; checksum_local: string | null; sesion_drive: string | null;
};

let syncing = false;
async function sync() {
  if (syncing || !driveConfigured) return;
  syncing = true;
  try {
    const connection = db();
    let pending: Pending | undefined;
    while ((pending = connection.prepare(
      'SELECT id,categoria,establecimiento,nombre FROM solicitudes_publicas WHERE guardado=0 AND siguiente<=? ORDER BY rowid LIMIT 1',
    ).get(Date.now()) as Pending | undefined)) {
      const target = { categoryPath: [pending.categoria], code: pending.establecimiento, name: pending.nombre };
      try {
        const submission = pending.id;
        const files = connection.prepare(
          'SELECT posicion,nombre,mime,contenido,drive_id,ruta_local,tamano_local,checksum_local,sesion_drive FROM archivos_pendientes WHERE solicitud=? ORDER BY posicion',
        ).all(submission) as PendingFile[];
        const localDirectory = files.find((file) => file.ruta_local)?.ruta_local;
        for (const file of files) {
          const id = file.drive_id || await reserveDocumentId();
          connection.prepare('UPDATE archivos_pendientes SET drive_id=? WHERE solicitud=? AND posicion=?')
            .run(id, submission, file.posicion);
          const body = file.ruta_local ? {
            path: file.ruta_local,
            size: file.tamano_local!,
            checksum: file.checksum_local!,
            session: file.sesion_drive,
            remember(session: string | null) {
              connection.prepare('UPDATE archivos_pendientes SET sesion_drive=? WHERE solicitud=? AND posicion=?')
                .run(session, submission, file.posicion);
            },
          } : Buffer.from(file.contenido);
          await saveEstablishmentFile(target, id, file.nombre, file.mime, body);
          connection.prepare('DELETE FROM archivos_pendientes WHERE solicitud=? AND posicion=?').run(submission, file.posicion);
          if (file.ruta_local) await unlink(file.ruta_local).catch((error: NodeJS.ErrnoException) =>
            console.error('Limpieza de archivo sincronizado:', error.code ?? 'error'));
        }
        connection.prepare('UPDATE solicitudes_publicas SET guardado=1 WHERE id=?').run(submission);
        if (localDirectory) await discardUpload(dirname(localDirectory), [])
          .catch((error: NodeJS.ErrnoException) => console.error('Limpieza de archivos sincronizados:', error.code ?? 'error'));
      } catch (error) {
        console.error('Sincronización con Drive:', (error as Error).message);
        connection.prepare('UPDATE solicitudes_publicas SET siguiente=? WHERE id=?').run(Date.now() + retryInterval, pending.id);
      }
    }
  } finally {
    syncing = false;
  }
}

function scheduleSync() {
  if (!driveConfigured) return;
  setImmediate(() => void sync().catch((error: Error) => console.error('Cola de registro:', error.message)));
}

if (driveConfigured) {
  scheduleSync();
  setInterval(scheduleSync, 20_000).unref();
}

function send(response: ServerResponse, status: number, body: object) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

let writing = 0;
const attempts = new Map<string, { count: number; expires: number }>();
setInterval(() => {
  for (const [key, value] of attempts) if (value.expires <= Date.now()) attempts.delete(key);
}, 60_000).unref();

export async function establishmentRequest(request: IncomingMessage, response: ServerResponse, publicOrigin: string) {
  const path = request.url?.slice(base.length);
  if (request.method === 'GET' && path === '/health') return send(response, driveConfigured ? 200 : 503, { ready: driveConfigured });
  if (request.method === 'GET' && path?.startsWith('/estado/')) {
    const id = path.slice('/estado/'.length);
    if (!requestIdPattern.test(id)) return send(response, 404, { error: 'Solicitud desconocida.' });
    try {
      const row = db().prepare('SELECT guardado FROM solicitudes_publicas WHERE id=?').get(id);
      return row
        ? send(response, 200, { status: row.guardado ? 'guardado' : 'pendiente' })
        : send(response, 404, { error: 'Solicitud desconocida.' });
    } catch {
      return send(response, 503, { error: 'No se pudo consultar el estado de la solicitud.' });
    }
  }
  if (request.method !== 'POST' || !['/registro', '/cita'].includes(path ?? '')) return send(response, 404, { error: 'Ruta no disponible.' });
  if (request.headers.origin !== publicOrigin) return send(response, 403, { error: 'Envía los datos desde la página.' });
  if (!driveConfigured) return send(response, 503, { error: 'El almacenamiento de solicitudes todavía no está configurado.' });
  const contentType = request.headers['content-type'] ?? '';
  if ((path === '/registro' && !/^multipart\/form-data;/i.test(contentType)) ||
    (path === '/cita' && contentType.split(';')[0] !== 'application/json')) {
    return send(response, 415, { error: 'El envío tiene un formato incorrecto.' });
  }
  const proxyIp = request.headers['x-real-ip'];
  const ip = typeof proxyIp === 'string' && proxyIp ? proxyIp : request.socket.remoteAddress || 'local';
  const limit = attempts.get(ip);
  const now = Date.now();
  if (writing >= 3 || (limit && limit.expires > now && limit.count >= 10) || (!limit && attempts.size >= 2000)) {
    return send(response, 429, { error: 'Hay demasiados envíos. Intenta nuevamente en unos minutos.' });
  }
  if (limit && limit.expires > now) limit.count++;
  else attempts.set(ip, { count: 1, expires: now + 60_000 });
  writing++;
  try {
    const status = path === '/registro' ? await registration(request) : await appointment(request);
    return send(response, status === 'guardado' ? 200 : 202, { status });
  } catch (error) {
    if (error instanceof InvalidRequest || error instanceof RegistrationUploadError) return send(response, error.status, { error: error.message });
    if (request.destroyed && !request.complete) return;
    console.error('Recepción del formulario:', (error as Error).message);
    return send(response, 503, { error: 'No pudimos guardar el envío. Puedes intentar nuevamente.' });
  } finally {
    writing--;
  }
}
