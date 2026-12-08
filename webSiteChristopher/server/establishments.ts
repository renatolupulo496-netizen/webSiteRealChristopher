import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { closeSync, mkdirSync, openSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';
import { driveConfigured, reserveDocumentId, saveEstablishmentPdf } from './carteraDrive.ts';
import { supportsCarteraText } from './carteraPdf.ts';
import { parishesFor } from '../src/data/ecuadorGeography.ts';
import { appointmentParagraphs, renderDocumentPdf, renderEstablishmentDocument, renderEstablishmentRegistration } from './establishmentPdf.ts';
import {
  documentDefinitions, documentIssues, documentKinds, establishmentCategories, establishmentFields, maxDocumentRows,
  type DocumentData, type DocumentKind, type Field, type StoredDocument, type Values,
} from '../src/data/establishmentDocuments.ts';

const base = '/api/carteras/establecimientos';
const appointmentTitle = 'Nombramiento de responsable técnico';
const maxBody = 1536 * 1024;
const sessionSeconds = 12 * 60 * 60;
const cookieName = '__Host-aprobacion-establecimiento';
const derive = promisify(scrypt);
const syncRetryMs = 60_000;

interface Account {
  code: string;
  profile: string;
  salt: string;
  password: string;
  appointment_id: string | null;
  appointment_synced: number;
  appointment_error: number;
}

interface RegistrationRow {
  code: string;
  file_id: string | null;
  synced: number;
  sync_error: number;
}

interface DocumentRow {
  id: string;
  code: string;
  kind: DocumentKind;
  revision: number;
  data: string;
  complete: number;
  file_id: string | null;
  synced_revision: number | null;
  sync_error: number;
}

class InputError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let database: DatabaseSync | undefined;
function db() {
  if (database) return database;
  const directory = process.env.CARTERAS_STATE_DIR || join(homedir(), '.local', 'state', 'aprobacion360');
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const path = join(directory, 'establecimientos.sqlite');
  closeSync(openSync(path, 'a', 0o600));
  const connection = new DatabaseSync(path);
  try {
    connection.exec(
      'PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;' +
      'CREATE TABLE IF NOT EXISTS establishments (' +
        'code TEXT PRIMARY KEY, profile TEXT NOT NULL, salt TEXT NOT NULL, password TEXT NOT NULL,' +
        'appointment_id TEXT, appointment_synced INTEGER NOT NULL DEFAULT 0, appointment_error INTEGER NOT NULL DEFAULT 0,' +
        'next_sync INTEGER NOT NULL DEFAULT 0);' +
      'CREATE TABLE IF NOT EXISTS establishment_sessions (' +
        'token_hash TEXT PRIMARY KEY, code TEXT NOT NULL REFERENCES establishments(code), expires INTEGER NOT NULL);' +
      'CREATE TABLE IF NOT EXISTS establishment_documents (' +
        'id TEXT PRIMARY KEY, code TEXT NOT NULL REFERENCES establishments(code), kind TEXT NOT NULL,' +
        'revision INTEGER NOT NULL, data TEXT NOT NULL, complete INTEGER NOT NULL, file_id TEXT, synced_revision INTEGER,' +
        'sync_error INTEGER NOT NULL DEFAULT 0, next_sync INTEGER NOT NULL DEFAULT 0);' +
      'CREATE INDEX IF NOT EXISTS establishment_documents_code ON establishment_documents(code);' +
      'CREATE TABLE IF NOT EXISTS establishment_registrations (' +
        'code TEXT PRIMARY KEY REFERENCES establishments(code) ON DELETE CASCADE, file_id TEXT,' +
        'synced INTEGER NOT NULL DEFAULT 0, sync_error INTEGER NOT NULL DEFAULT 0, next_sync INTEGER NOT NULL DEFAULT 0);' +
      'CREATE TRIGGER IF NOT EXISTS queue_establishment_registration AFTER INSERT ON establishments BEGIN ' +
        'INSERT INTO establishment_registrations (code) VALUES (NEW.code); END;' +
      'INSERT OR IGNORE INTO establishment_registrations (code) SELECT code FROM establishments;',
    );
    const registrationColumns = connection.prepare('PRAGMA table_info(establishment_registrations)').all();
    if (!registrationColumns.some((column) => column.name === 'layout_version')) {
      connection.exec('ALTER TABLE establishment_registrations ADD COLUMN layout_version INTEGER NOT NULL DEFAULT 0;');
    }
    database = connection;
    return connection;
  } catch (error) {
    connection.close();
    throw error;
  }
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new InputError(400, 'Revisa los datos enviados.');
  return value as Record<string, unknown>;
}

function dateValid(value: string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(+date) && date.toISOString().slice(0, 10) === value;
}

function valuesFor(fields: Field[], incoming: unknown, required: boolean) {
  const values = record(incoming);
  const result: Values = {};
  for (const field of fields) {
    const raw = values[field.id] ?? '';
    const invalid = () => new InputError(400, 'Revisa el campo «' + field.label + '».');
    if (typeof raw !== 'string') throw invalid();
    const value = raw.replace(/\r\n/g, '\n').trim();
    if (!value) {
      if (required && !field.optional) throw invalid();
      continue;
    }
    const limit = field.maxLength ?? (field.type === 'textarea' ? 1800 : 180);
    if (value.length > limit || /[\p{Cc}]/u.test(field.type === 'textarea' ? value.replace(/\n/g, '') : value) ||
      !supportsCarteraText(value.replace(/\n/g, ' '))) throw invalid();
    if (field.type === 'select' && !field.options?.includes(value)) throw invalid();
    if (field.type === 'date' && !dateValid(value)) throw invalid();
    if (field.type === 'month' && !dateValid(value + '-01')) throw invalid();
    if (field.type === 'time' && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) throw invalid();
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw invalid();
    if (field.type === 'number' && !/^\d{1,6}$/.test(value)) throw invalid();
    result[field.id] = value;
  }
  return result;
}

function credentials(input: Record<string, unknown>) {
  const code = typeof input.unicodigo === 'string' ? input.unicodigo.trim().toUpperCase() : '';
  const password = input.password;
  if (!/^[A-Z0-9][A-Z0-9-]{2,31}$/.test(code)) throw new InputError(400, 'Escribe un unicódigo válido.');
  if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
    throw new InputError(400, 'Escribe una contraseña de entre 12 y 128 caracteres.');
  }
  return { code, password };
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const sessionCookie = (value: string, maxAge: number) =>
  cookieName + '=' + value + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + maxAge;

function issueSession(response: ServerResponse, code: string) {
  const token = randomBytes(32).toString('hex');
  db().prepare('DELETE FROM establishment_sessions WHERE expires <= ?').run(Date.now());
  db().prepare('INSERT INTO establishment_sessions VALUES (?, ?, ?)').run(hashToken(token), code, Date.now() + sessionSeconds * 1000);
  response.setHeader('Set-Cookie', sessionCookie(token, sessionSeconds));
}

function sessionToken(request: IncomingMessage) {
  const value = request.headers.cookie?.split(';').map((entry) => entry.trim())
    .find((entry) => entry.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  return value && /^[0-9a-f]{64}$/.test(value) ? hashToken(value) : '';
}

function activeAccount(request: IncomingMessage) {
  const token = sessionToken(request);
  const account = token && db().prepare(
    'SELECT e.* FROM establishments e JOIN establishment_sessions s ON e.code=s.code WHERE s.token_hash=? AND s.expires>?',
  ).get(token, Date.now()) as Account | undefined;
  if (!account) throw new InputError(401, 'Entra a tu sección para continuar.');
  return account;
}

function profileOf(account: Account) { return JSON.parse(account.profile) as Values; }

function publicDocument(row: DocumentRow & { sync_error?: number }): StoredDocument & { syncError: boolean } {
  const data = JSON.parse(row.data) as DocumentData;
  return {
    id: row.id, kind: row.kind, revision: row.revision, data,
    ...(row.synced_revision === null ? {} : {
      file: { name: documentFileName(row.kind, row.id, data), url: 'https://drive.google.com/file/d/' + row.file_id + '/view' },
      syncedRevision: row.synced_revision,
    }),
    syncError: Boolean(row.sync_error),
  };
}

function overview(account: Account) {
  const connection = db();
  const profile = profileOf(account);
  const documents = connection.prepare('SELECT * FROM establishment_documents WHERE code=? ORDER BY rowid DESC').all(account.code);
  const registration = connection.prepare('SELECT * FROM establishment_registrations WHERE code=?').get(account.code) as RegistrationRow | undefined;
  return {
    profile,
    documents: (documents as unknown as DocumentRow[]).map(publicDocument),
    registration: {
      name: registrationFileName(profile),
      syncError: Boolean(registration?.sync_error),
      url: registration?.synced ? 'https://drive.google.com/file/d/' + registration.file_id + '/view' : null,
    },
    appointment: {
      syncError: Boolean(account.appointment_error),
      url: account.appointment_synced ? 'https://drive.google.com/file/d/' + account.appointment_id + '/view' : null,
    },
  };
}

async function readJson(request: IncomingMessage) {
  if (Number(request.headers['content-length']) > maxBody) throw new InputError(413, 'El documento supera el tamaño permitido.');
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxBody) {
      request.resume();
      throw new InputError(413, 'El documento supera el tamaño permitido.');
    }
    chunks.push(chunk);
  }
  try { return record(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
  catch { throw new InputError(400, 'El formato del envío no es válido.'); }
}

const rate = new Map<string, { end: number; count: number }>();
let activeAuth = 0;
function allowAuth(request: IncomingMessage) {
  const header = request.headers['x-real-ip'];
  const ip = typeof header === 'string' && header ? header : request.socket.remoteAddress ?? 'local';
  const now = Date.now();
  for (const [key, entry] of rate) if (entry.end <= now) rate.delete(key);
  const bucket = rate.get(ip) ?? { end: now + 60_000, count: 0 };
  if (activeAuth >= 4 || bucket.count >= 10 || (!rate.has(ip) && rate.size >= 2000)) {
    throw new InputError(429, 'Espera un minuto antes de volver a intentar.');
  }
  bucket.count++;
  rate.set(ip, bucket);
}

async function signIn(input: Record<string, unknown>, response: ServerResponse, register: boolean) {
  const { code, password } = credentials(input);
  const connection = db();
  if (register) {
    const fields = valuesFor(establishmentFields, input, true);
    const category = establishmentCategories.find((entry) => entry.id === input.categoryId);
    if (!category) throw new InputError(400, 'Selecciona el tipo de establecimiento.');
    if (!/^\d{13}$/.test(fields.ruc) || !/^\d{10}$/.test(fields.legalId) || !/^\d{10}$/.test(fields.technicalId)) {
      throw new InputError(400, 'El RUC debe tener 13 dígitos y las cédulas, 10 dígitos.');
    }
    const salt = randomBytes(16).toString('hex');
    const hash = await derive(password, salt, 64) as Buffer;
    if (!parishesFor(fields.province, fields.city).includes(fields.parish)) {
      throw new InputError(400, 'Selecciona una provincia, un cantón y una parroquia que correspondan entre sí.');
    }
    const fullName = (role: 'legal' | 'technical') => ['FirstName', 'SecondName', 'FirstSurname', 'SecondSurname']
      .map((part) => fields[role + part]).filter(Boolean).join(' ');
    const profile = JSON.stringify({
      ...fields, unicodigo: code, categoryId: category.id, category: category.label,
      legalName: fullName('legal'), technicalName: fullName('technical'),
    });
    const result = connection.prepare('INSERT OR IGNORE INTO establishments (code,profile,salt,password) VALUES (?,?,?,?)')
      .run(code, profile, salt, hash.toString('hex'));
    if (!result.changes) throw new InputError(409, 'Ese unicódigo ya está registrado. Entra a tu sección.');
    scheduleSync();
  } else {
    const account = connection.prepare('SELECT * FROM establishments WHERE code=?').get(code) as Account | undefined;
    const hash = await derive(password, account?.salt ?? '00000000000000000000000000000000', 64) as Buffer;
    if (!timingSafeEqual(Buffer.from(account?.password ?? '0'.repeat(128), 'hex'), hash) || !account) {
      throw new InputError(401, 'El unicódigo o la contraseña son incorrectos.');
    }
  }
  issueSession(response, code);
}

function persistDocument(account: Account, kind: DocumentKind, id: string, input: Record<string, unknown>) {
  if (!Number.isSafeInteger(input.revision) || Number(input.revision) < 0) throw new InputError(400, 'La versión del documento no es válida.');
  const { detailFields, rowFields } = documentDefinitions[kind];
  if (!Array.isArray(input.rows) || input.rows.length > maxDocumentRows(kind)) throw new InputError(400, 'Revisa las entradas del documento.');
  const data = { details: valuesFor(detailFields, input.details, false), rows: input.rows.map((row) => valuesFor(rowFields, row, false)) };
  const encoded = JSON.stringify(data);
  const complete = Number(!documentIssues(kind, data).length);
  const connection = db();
  const current = connection.prepare('SELECT * FROM establishment_documents WHERE id=? AND code=? AND kind=?')
    .get(id, account.code, kind) as DocumentRow | undefined;
  if (current?.data === encoded) return publicDocument(current);
  if ((current?.revision ?? 0) !== input.revision) throw new InputError(409, 'Otra sesión guardó este documento. Recarga la página antes de editarlo.');
  if (current) {
    connection.prepare('UPDATE establishment_documents SET revision=revision+1,data=?,complete=?,sync_error=0,next_sync=0 WHERE id=?')
      .run(encoded, complete, id);
  } else {
    const insert = connection.prepare('INSERT OR IGNORE INTO establishment_documents (id,code,kind,revision,data,complete) VALUES (?,?,?,1,?,?)')
      .run(id, account.code, kind, encoded, complete);
    if (!insert.changes) throw new InputError(409, 'No se pudo crear este documento. Abre uno nuevo.');
  }
  scheduleSync();
  return publicDocument(connection.prepare('SELECT * FROM establishment_documents WHERE id=?').get(id) as unknown as DocumentRow);
}

function documentFileName(kind: DocumentKind, id: string, data: DocumentData) {
  const month = kind === 'registro-limpieza' && data.details.month ? ' - ' + data.details.month : '';
  return documentDefinitions[kind].title + month + ' - ' + id.slice(0, 8) + '.pdf';
}

function establishmentName(profile: Values) {
  return profile.name.replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim();
}

function folderFor(profile: Values, section?: string) {
  const category = establishmentCategories.find((entry) => entry.id === profile.categoryId)!;
  return {
    categoryPath: [...(category.parent ? ['Consultorio General'] : []), category.label],
    code: profile.unicodigo,
    name: establishmentName(profile),
    section,
  };
}

function registrationFileName(profile: Values) {
  return establishmentName(profile) + '.pdf';
}

async function syncRegistration(connection: DatabaseSync, entry: RegistrationRow & { profile: string }) {
  try {
    const profile = JSON.parse(entry.profile) as Values;
    const id = entry.file_id || await reserveDocumentId();
    connection.prepare('UPDATE establishment_registrations SET file_id=? WHERE code=?').run(id, entry.code);
    await saveEstablishmentPdf(folderFor(profile), id, registrationFileName(profile), renderEstablishmentRegistration(profile));
    connection.prepare('UPDATE establishment_registrations SET synced=1,sync_error=0,layout_version=1 WHERE code=?').run(entry.code);
  } catch (error) {
    console.error('Sincronización de ficha de alta:', (error as Error).message);
    connection.prepare('UPDATE establishment_registrations SET sync_error=1,next_sync=? WHERE code=?')
      .run(Date.now() + syncRetryMs, entry.code);
  }
}

let syncing = false;
async function syncOnce() {
  if (syncing || !driveConfigured || !database) return;
  syncing = true;
  try {
    const connection = db();
    const now = Date.now();
    const registration = connection.prepare(
      'SELECT r.*, e.profile FROM establishment_registrations r JOIN establishments e ON e.code=r.code ' +
      'WHERE (r.synced=0 OR r.layout_version=0) AND r.next_sync<=? ORDER BY r.next_sync LIMIT 1',
    ).get(now) as (RegistrationRow & { profile: string }) | undefined;
    if (registration) {
      await syncRegistration(connection, registration);
      scheduleSync();
      return;
    }
    const account = connection.prepare(
      'SELECT e.* FROM establishments e JOIN establishment_registrations r ON e.code=r.code ' +
      'WHERE r.synced=1 AND r.layout_version=1 AND e.appointment_synced=0 AND e.next_sync<=? ORDER BY e.next_sync LIMIT 1',
    ).get(now) as Account | undefined;
    if (account) {
      try {
        const profile = profileOf(account);
        const id = account.appointment_id || await reserveDocumentId();
        connection.prepare('UPDATE establishments SET appointment_id=? WHERE code=?').run(id, account.code);
        const paragraphs = appointmentParagraphs(profile).map((text, index) => ({ text, bold: index === 2 }));
        await saveEstablishmentPdf(folderFor(profile), id, appointmentTitle + '.pdf', renderDocumentPdf(appointmentTitle, paragraphs));
        connection.prepare('UPDATE establishments SET appointment_synced=1,appointment_error=0 WHERE code=?').run(account.code);
      } catch (error) {
        console.error('Sincronización de nombramiento:', (error as Error).message);
        connection.prepare('UPDATE establishments SET appointment_error=1,next_sync=? WHERE code=?').run(Date.now() + syncRetryMs, account.code);
      }
      scheduleSync();
      return;
    }
    const task = connection.prepare(
      'SELECT d.*, e.profile FROM establishment_documents d JOIN establishments e ON e.code=d.code ' +
      'WHERE e.appointment_synced=1 AND d.complete=1 AND d.revision>coalesce(d.synced_revision,0) AND d.next_sync<=? ORDER BY d.next_sync LIMIT 1',
    ).get(now) as (DocumentRow & { profile: string }) | undefined;
    if (!task) return;
    try {
      const data = JSON.parse(task.data) as DocumentData;
      const profile = JSON.parse(task.profile) as Values;
      const id = task.file_id || await reserveDocumentId();
      connection.prepare('UPDATE establishment_documents SET file_id=? WHERE id=?').run(id, task.id);
      const path = folderFor(profile, documentDefinitions[task.kind].title);
      await saveEstablishmentPdf(path, id, documentFileName(task.kind, task.id, data), renderEstablishmentDocument(task.kind, profile, data));
      connection.prepare('UPDATE establishment_documents SET synced_revision=?,sync_error=0 WHERE id=?').run(task.revision, task.id);
    } catch (error) {
      console.error('Sincronización de documento:', (error as Error).message);
      connection.prepare('UPDATE establishment_documents SET sync_error=1,next_sync=? WHERE id=? AND revision=?')
        .run(Date.now() + syncRetryMs, task.id, task.revision);
    }
    scheduleSync();
  } finally {
    syncing = false;
  }
}

function scheduleSync() {
  setImmediate(() => void syncOnce().catch((error: Error) => console.error('Cola de documentos:', error.message)));
}
if (driveConfigured) {
  const restore = () => {
    try { db(); scheduleSync(); }
    catch (error) { console.error('Almacenamiento de establecimientos:', (error as Error).message); }
  };
  setImmediate(restore);
  setInterval(restore, 20_000).unref();
}

function send(response: ServerResponse, status: number, body: object) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

export async function establishmentRequest(request: IncomingMessage, response: ServerResponse, publicOrigin: string) {
  try {
    const path = request.url?.slice(base.length) ?? '';
    if (request.method === 'GET' && path === '/health') {
      db();
      return send(response, driveConfigured ? 200 : 503, { ready: driveConfigured });
    }
    if (request.method === 'GET' && path === '/session') return send(response, 200, overview(activeAccount(request)));
    if (!['POST', 'PUT'].includes(request.method ?? '')) throw new InputError(404, 'Ruta no disponible.');
    if (request.headers.origin !== publicOrigin || request.headers['content-type']?.split(';')[0] !== 'application/json') {
      throw new InputError(403, 'Envía los datos desde la página.');
    }
    if (request.method === 'POST' && (path === '/registro' || path === '/sesion')) {
      allowAuth(request);
      activeAuth++;
      try { await signIn(await readJson(request), response, path === '/registro'); }
      finally { activeAuth--; }
      return send(response, path === '/registro' ? 201 : 200, { ok: true });
    }
    if (request.method === 'POST' && path === '/salir') {
      db().prepare('DELETE FROM establishment_sessions WHERE token_hash=?').run(sessionToken(request));
      response.setHeader('Set-Cookie', sessionCookie('', 0));
      return send(response, 200, { ok: true });
    }
    const match = /^\/documentos\/([a-z-]+)\/([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/.exec(path);
    if (request.method === 'PUT' && match && documentKinds.includes(match[1] as DocumentKind)) {
      const account = activeAccount(request);
      const input = await readJson(request);
      return send(response, 200, persistDocument(account, match[1] as DocumentKind, match[2], input));
    }
    throw new InputError(404, 'Ruta no disponible.');
  } catch (error) {
    if (error instanceof InputError) return send(response, error.status, { error: error.message });
    console.error('API de establecimientos:', (error as Error).message);
    if (!response.headersSent) send(response, 503, { error: 'El almacenamiento no está disponible. Inténtalo de nuevo.' });
  }
}
