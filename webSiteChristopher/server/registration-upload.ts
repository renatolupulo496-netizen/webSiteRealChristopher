
import { createHash, randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, mkdtemp, open, readFile, rmdir, statfs, unlink } from 'node:fs/promises';
import type { IncomingMessage } from 'node:http';
import { join } from 'node:path';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import busboy from 'busboy';
import { documentUploads } from '../src/registration-schema.js';

interface ReceivedFile {
  path: string;
  mime: string;
  size: number;
  checksum: string;
}

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const spaceCheckInterval = 32 * 1024 * 1024;
const spaceReserve = 128 * 1024 * 1024;

export class RegistrationUploadError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function discardUpload(directory: string, paths: string[]) {
  await Promise.all(paths.map(async (file) => {
    try { await unlink(file); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  }));
  try { await rmdir(directory); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
}

async function reserveAvailableSpace(directory: string) {
  const { bavail, bsize } = await statfs(directory);
  if (bavail * bsize < spaceReserve) {
    throw new RegistrationUploadError(507, 'El servidor tiene poco espacio disponible. Vuelve a intentar más tarde.');
  }
}

async function writePart(source: NodeJS.ReadableStream, path: string, mime: string, directory: string): Promise<ReceivedFile> {
  const hash = createHash('sha256');
  let size = 0;
  let nextCheck = spaceCheckInterval;
  const counter = new Transform({
    transform(chunk: Buffer, _encoding, done) {
      size += chunk.length;
      hash.update(chunk);
      if (size < nextCheck) return done(null, chunk);
      nextCheck = size + spaceCheckInterval;
      void reserveAvailableSpace(directory).then(
        () => done(null, chunk),
        (error: Error) => done(error),
      );
    },
  });
  await pipeline(source, counter, createWriteStream(path, { flags: 'wx', mode: 0o600 }));
  return { path, mime, size, checksum: hash.digest('hex') };
}

async function formatMatches(file: ReceivedFile) {
  const handle = await open(file.path, 'r');
  try {
    const header = Buffer.alloc(16);
    await handle.read(header, 0, header.length, 0);
    const pdf = file.mime === 'application/pdf';
    if (pdf && header.toString('ascii', 0, 5) !== '%PDF-') return false;
    if (!pdf && (file.size < 33 || !header.subarray(0, 8).equals(pngSignature) || header.toString('ascii', 12, 16) !== 'IHDR')) return false;
    const tail = Buffer.alloc(Math.min(file.size, pdf ? 1024 : 12));
    await handle.read(tail, 0, tail.length, file.size - tail.length);
    return pdf ? tail.includes(Buffer.from('%%EOF')) : tail.toString('ascii', 4, 8) === 'IEND';
  } finally {
    await handle.close();
  }
}

export async function receiveRegistration(request: IncomingMessage, state: string) {
  const staging = join(state, 'cargas-registro');
  await mkdir(staging, { recursive: true, mode: 0o700 });
  await reserveAvailableSpace(staging);
  const directory = await mkdtemp(join(staging, 'envio-'));
  const paths: string[] = [];
  const writes: Promise<void>[] = [];
  const attachments = new Map<string, Promise<ReceivedFile | undefined>[]>();
  const definitions = new Map(documentUploads.map((definition) => [definition.id, definition]));
  let manifest: Promise<ReceivedFile | undefined> | undefined;
  let legacyJson: string | undefined;
  let failure: unknown;

  try {
    // Older pages sent JSON as a field. The public form now streams it as a file.
    const parser = busboy({ headers: request.headers, limits: { fieldSize: Infinity } });
    parser.on('field', (name, value) => {
      if (name !== 'registro' || manifest || legacyJson !== undefined) {
        failure ??= new RegistrationUploadError(400, 'El envío contiene un campo inesperado.');
        return;
      }
      legacyJson = value;
    });
    parser.on('file', (name, stream, { mimeType }) => {
      if (failure) { stream.resume(); return; }
      const definition = definitions.get(name);
      const entries = attachments.get(name) ?? [];
      const isManifest = name === 'registro' && mimeType === 'application/json' && !manifest && legacyJson === undefined;
      const isAttachment = definition && definition.types.includes(mimeType) && (definition.multiple || !entries.length);
      if (!isManifest && !isAttachment) {
        stream.resume();
        failure ??= new RegistrationUploadError(400, 'Revisa el formato de los documentos adjuntos.');
        return;
      }
      const path = join(directory, randomUUID());
      paths.push(path);
      const task = writePart(stream, path, mimeType, directory).catch((error: unknown) => {
        failure ??= error;
        if (!parser.destroyed) parser.destroy(error as Error);
        return undefined;
      });
      writes.push(task.then(() => {}));
      if (isManifest) manifest = task;
      else {
        entries.push(task);
        attachments.set(name, entries);
      }
    });

    try { await pipeline(request, parser); }
    catch (error) { failure ??= error; }
    await Promise.all(writes);
    if (failure) throw failure;
    const manifestFile = await manifest;
    const json = manifestFile ? await readFile(manifestFile.path, 'utf8') : legacyJson;
    if (json === undefined) throw new RegistrationUploadError(400, 'Faltan los datos del registro.');
    const files = new Map<string, ReceivedFile[]>();
    for (const definition of documentUploads) {
      const entries = await Promise.all(attachments.get(definition.id) ?? []);
      if (!entries.length) throw new RegistrationUploadError(400, 'Adjunta «' + definition.label + '».');
      const valid: ReceivedFile[] = [];
      for (const entry of entries) {
        if (!entry || !await formatMatches(entry)) {
          throw new RegistrationUploadError(400, 'El contenido del archivo no coincide con el formato de «' + definition.label + '».');
        }
        valid.push(entry);
      }
      files.set(definition.id, valid);
    }
    if (manifestFile) {
      await unlink(manifestFile.path);
      paths.splice(paths.indexOf(manifestFile.path), 1);
    }
    return { directory, paths, files, json };
  } catch (error) {
    await Promise.all(writes);
    await discardUpload(directory, paths).catch(() => {});
    if ((error as NodeJS.ErrnoException).code === 'ENOSPC') {
      throw new RegistrationUploadError(507, 'El servidor se quedó sin espacio durante la carga. Vuelve a intentar más tarde.');
    }
    throw error;
  }
}
