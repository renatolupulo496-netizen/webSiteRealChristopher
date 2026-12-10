import { createHash, randomUUID } from 'node:crypto';
import { open, readFile } from 'node:fs/promises';
import { renderCarteraPdf } from './carteraPdf.ts';
import type { CarteraPdfData } from './carteraPdf.ts';

export interface DriveCartera extends CarteraPdfData {
  name: string;
  requestId: string;
  folderPath: string[];
}

const rootId = '1bQokCjKaFrEwdRMQa7xOPcNCBVf7vbou';
const folderType = 'application/vnd.google-apps.folder';
const apiBase = 'https://www.googleapis.com/drive/v3';
const uploadBase = 'https://www.googleapis.com/upload/drive/v3';
const clientId = process.env.CARTERAS_GOOGLE_CLIENT_ID;
const clientSecret = process.env.CARTERAS_GOOGLE_CLIENT_SECRET;
const refreshToken = process.env.CARTERAS_GOOGLE_REFRESH_TOKEN;

export const driveConfigured = Boolean(clientId && clientSecret && refreshToken);

interface DriveItem {
  id: string;
  name: string;
  driveId?: string;
  inheritedPermissionsDisabled?: boolean;
  owners?: { emailAddress: string }[];
  appProperties?: Record<string, string>;
}

interface DrivePermission {
  type: string;
  emailAddress?: string;
  view?: string;
}

export class DriveError extends Error {
  readonly status: number;
  readonly reason?: string;

  constructor(operation: string, status: number, reason?: string) {
    super(`${operation}: HTTP ${status}${reason ? ' ' + reason : ''}`);
    this.status = status;
    this.reason = reason;
  }
}

let access: { token: string; expires: number } | undefined;
let refreshing: Promise<string> | undefined;

async function getAccessToken(): Promise<string> {
  if (access && access.expires > Date.now()) return access.token;
  if (!clientId || !clientSecret || !refreshToken) throw new Error('google_configuration_missing');
  const request = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  });
  refreshing ??= (async () => {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: request,
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) throw new DriveError('oauth_refresh', response.status);
    const grant = await response.json() as { access_token?: string; expires_in?: number };
    if (!grant.access_token || !grant.expires_in) throw new Error('oauth_token_missing');
    access = { token: grant.access_token, expires: Date.now() + (grant.expires_in - 60) * 1000 };
    return access.token;
  })().finally(() => { refreshing = undefined; });
  return refreshing;
}

async function drive<T>(path: string, operation: string, init: RequestInit = {}, upload = false): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', 'Bearer ' + await getAccessToken());
  const response = await fetch((upload ? uploadBase : apiBase) + path, {
    ...init,
    headers,
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    if (response.status === 401) access = undefined;
    const problem = await response.json().catch(() => null);
    const value = problem?.error?.errors?.[0]?.reason ?? problem?.error?.status;
    const reason = typeof value === 'string' && /^[a-zA-Z0-9_]+$/.test(value) ? value : undefined;
    throw new DriveError(operation, response.status, reason);
  }
  return await response.json() as T;
}

const query = (value: string) => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

function filePath(id: string, args: Record<string, string>) {
  return '/files/' + encodeURIComponent(id) + '?' + new URLSearchParams({ supportsAllDrives: 'true', ...args });
}

function jsonRequest(method: string, body: object): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

async function items(filter: string, folder: DriveItem) {
  const args = new URLSearchParams({
    q: `'${query(folder.id)}' in parents and trashed = false and ${filter}`,
    pageSize: '100',
    fields: 'nextPageToken,files(id,name,appProperties)',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });
  if (folder.driveId) {
    args.set('corpora', 'drive');
    args.set('driveId', folder.driveId);
  }
  const result: DriveItem[] = [];
  do {
    const found = await drive<{ files?: DriveItem[]; nextPageToken?: string }>('/files?' + args, 'list_files');
    result.push(...(found.files || []));
    if (!found.nextPageToken) return result;
    args.set('pageToken', found.nextPageToken);
  } while (result.length < 2);
  return result;
}

async function permissions(id: string) {
  const root = '/files/' + encodeURIComponent(id) + '/permissions?';
  const args = new URLSearchParams({
    supportsAllDrives: 'true',
    fields: 'nextPageToken,permissions(type,emailAddress,view)',
    pageSize: '100',
  });
  const entries: DrivePermission[] = [];
  for (;;) {
    const result = await drive<{ permissions?: DrivePermission[]; nextPageToken?: string }>(root + args, 'list_permissions');
    entries.push(...(result.permissions || []));
    if (!result.nextPageToken) return entries.filter((item) => item.view !== 'metadata');
    args.set('pageToken', result.nextPageToken);
  }
}

const generalAccess = (entries: DrivePermission[]) => entries.some((item) => item.type === 'anyone' || item.type === 'domain');

async function destination(path: string[]) {
  let parent = await drive<DriveItem>(filePath(rootId, { fields: 'id,name,driveId,owners(emailAddress)' }), 'read_destination');
  const publicRoot = generalAccess(await permissions(rootId));
  const owners = parent.owners?.map((owner) => owner.emailAddress).filter(Boolean) ?? [];
  if (publicRoot && !parent.driveId && !owners.length) throw new Error('destination_owner_missing');
  for (const [index, name] of path.entries()) {
    const matches = await items(`mimeType = '${folderType}' and name = '${query(name)}'`, parent);
    if (matches.length > 1) throw new Error('category_folder_ambiguous');
    let child = matches[0];
    if (!child) {
      child = await drive<DriveItem>('/files?supportsAllDrives=true&fields=id,name', 'create_category',
        jsonRequest('POST', { name, mimeType: folderType, parents: [parent.id] }));
      if (publicRoot && index === 0) {
        const id = child.id;
        const safe = await drive<DriveItem>(filePath(id, { fields: 'inheritedPermissionsDisabled' }), 'restrict_category',
          jsonRequest('PATCH', { inheritedPermissionsDisabled: true }));
        if (!safe.inheritedPermissionsDisabled) throw new Error('category_access_unverified');
        const current = await permissions(id);
        for (const emailAddress of owners) {
          if (current.some((permission) => permission.emailAddress === emailAddress)) continue;
          await drive('/files/' + encodeURIComponent(id) + '/permissions?supportsAllDrives=true&sendNotificationEmail=false',
            'preserve_owner_access', jsonRequest('POST', { type: 'user', role: 'reader', emailAddress }));
        }
      }
    }
    child.driveId = parent.driveId;
    const current = await permissions(child.id);
    if (generalAccess(current)) throw new Error('category_folder_not_private');
    if (publicRoot && index === 0 && owners.some((email) => !current.some((permission) => permission.emailAddress === email))) {
      throw new Error('category_owner_access_unverified');
    }
    parent = child;
  }
  return parent;
}

async function uploadCartera(data: DriveCartera) {
  const folder = await destination(data.folderPath);
  const checksum = createHash('sha256').update(data.logo.bytes).update(JSON.stringify([
    data.establishment, data.company, data.category, data.columns, data.rows,
  ])).digest('hex');
  const existing = await items(`appProperties has { key='cartera_id' and value='${query(data.requestId)}' }`, folder);
  if (existing.length > 1 || (existing.length === 1 && existing[0].appProperties?.cartera_hash !== checksum)) {
    throw new Error('submission_conflict');
  }
  let file = existing[0];
  if (!file) {
    const pdf = renderCarteraPdf(data);
    file = await uploadFile(pdf, 'application/pdf', {
      name: data.name,
      mimeType: 'application/pdf',
      parents: [folder.id],
      appProperties: { cartera_id: data.requestId, cartera_hash: checksum },
    });
  }
  return { name: file.name, url: `https://drive.google.com/file/d/${file.id}/view` };
}

const byCategory = new Map<string, Promise<unknown>>();

function enqueueDriveWrite<T>(key: string, write: () => Promise<T>) {
  const previous = byCategory.get(key) ?? Promise.resolve();
  const task = previous.catch(() => {}).then(write);
  byCategory.set(key, task);
  return task.finally(() => { if (byCategory.get(key) === task) byCategory.delete(key); });
}

async function uploadFile(bytes: Buffer, mimeType: string, properties: object, updateId?: string) {
  const boundary = 'aprobacion_' + randomUUID();
  const payload = Buffer.concat([
    Buffer.from('--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(properties) + '\r\n--' + boundary + '\r\nContent-Type: ' + mimeType + '\r\n\r\n'),
    bytes,
    Buffer.from('\r\n--' + boundary + '--\r\n'),
  ]);
  const path = updateId ? '/files/' + encodeURIComponent(updateId) : '/files';
  return drive<DriveItem>(path + '?uploadType=multipart&supportsAllDrives=true&fields=id,name', 'upload_file', {
    method: updateId ? 'PATCH' : 'POST',
    headers: { 'Content-Type': 'multipart/related; boundary=' + boundary },
    body: new Uint8Array(payload),
  }, true);
}


interface DiskUpload {
  path: string;
  size: number;
  checksum: string;
  session: string | null;
  remember: (session: string | null) => void;
}

const driveChunkSize = 8 * 1024 * 1024;

function resumableUri(value: string) {
  const url = new URL(value);
  if (url.protocol !== 'https:' ||
      !['www.googleapis.com', 'content.googleapis.com'].includes(url.hostname) ||
      !/^\/upload\/drive\/v3\/files(?:\/|$)/.test(url.pathname)) {
    throw new Error('drive_resumable_destination_invalid');
  }
  return url;
}

async function resumableRequest(uri: URL, init: RequestInit) {
  const headers = new Headers(init.headers);
  headers.set('Authorization', 'Bearer ' + await getAccessToken());
  const response = await fetch(uri, { ...init, headers, redirect: 'manual', signal: AbortSignal.timeout(90_000) });
  if (response.status === 401) access = undefined;
  return response;
}

function acknowledgedBytes(response: Response, total: number) {
  if (!response.headers.has('range')) return 0;
  const range = /^bytes=0-(\d+)$/.exec(response.headers.get('range') ?? '');
  const next = range ? Number(range[1]) + 1 : NaN;
  if (!Number.isSafeInteger(next) || next < 0 || next > total) throw new Error('drive_resumable_range_invalid');
  return next;
}

async function uploadDiskFile(source: DiskUpload, mimeType: string, properties: object, updateId?: string) {
  // Drive's multipart endpoint is used for the small files. Large files are read in bounded chunks.
  if (source.size <= 5 * 1024 * 1024) return uploadFile(await readFile(source.path), mimeType, properties, updateId);
  const path = updateId ? '/files/' + encodeURIComponent(updateId) : '/files';
  let uri: URL;
  let offset = 0;
  if (source.session) {
    uri = resumableUri(source.session);
    const result = await resumableRequest(uri, {
      method: 'PUT',
      headers: { 'Content-Length': '0', 'Content-Range': 'bytes */' + source.size },
    });
    if (result.ok) return await result.json() as DriveItem;
    if (result.status === 308) offset = acknowledgedBytes(result, source.size);
    else if (result.status === 404 || result.status === 410) {
      source.remember(null);
      return uploadDiskFile({ ...source, session: null }, mimeType, properties, updateId);
    } else throw new DriveError('resume_upload', result.status);
  } else {
    const init = await resumableRequest(new URL(uploadBase + path + '?uploadType=resumable&supportsAllDrives=true&fields=id,name'), {
      method: updateId ? 'PATCH' : 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': mimeType,
        'X-Upload-Content-Length': String(source.size),
      },
      body: JSON.stringify(properties),
    });
    if (!init.ok) throw new DriveError('start_resumable_upload', init.status);
    const location = init.headers.get('location');
    if (!location) throw new Error('drive_resumable_location_missing');
    uri = resumableUri(location);
    source.remember(uri.href);
  }

  const file = await open(source.path, 'r');
  try {
    while (offset < source.size) {
      const size = Math.min(driveChunkSize, source.size - offset);
      const chunk = new Uint8Array(size);
      const { bytesRead } = await file.read(chunk, 0, size, offset);
      if (bytesRead !== size) throw new Error('drive_upload_source_changed');
      const end = offset + size - 1;
      const result = await resumableRequest(uri, {
        method: 'PUT',
        headers: {
          'Content-Length': String(size),
          'Content-Type': mimeType,
          'Content-Range': 'bytes ' + offset + '-' + end + '/' + source.size,
        },
        body: chunk,
      });
      if (result.ok) return await result.json() as DriveItem;
      if (result.status !== 308) {
        if (result.status === 404 || result.status === 410) source.remember(null);
        throw new DriveError('upload_file_chunk', result.status);
      }
      const next = acknowledgedBytes(result, source.size);
      if (next <= offset || next > end + 1) throw new Error('drive_upload_no_progress');
      offset = next;
    }
    throw new Error('drive_upload_not_finalized');
  } finally {
    await file.close();
  }
}

export function saveCartera(data: DriveCartera) {
  return enqueueDriveWrite(data.folderPath[0], () => uploadCartera(data));
}

export async function reserveDocumentId() {
  const result = await drive<{ ids: string[] }>('/files/generateIds?count=1&space=drive&type=files', 'reserve_document_id');
  if (!result.ids?.[0]) throw new Error('document_id_missing');
  return result.ids[0];
}

interface EstablishmentDestination {
  categoryPath: string[];
  code: string;
  name: string;
  section?: string;
}

async function establishmentDestination(target: EstablishmentDestination) {
  const category = await destination(target.categoryPath);
  const folderFilter = "mimeType = '" + folderType + "' and ";
  const byName = (name: string, parent = category) => items(folderFilter + "name = '" + query(name) + "'", parent);
  const codeFilter = "appProperties has { key='establishment_code' and value='" + query(target.code) + "' }";
  const tagged = await items(folderFilter + codeFilter, category);
  if (tagged.length > 1) throw new Error('establishment_folder_ambiguous');
  let folder = tagged[0];
  if (!folder) {
    const previous = (await byName(target.code)).filter((item) => !item.appProperties?.establishment_code);
    if (previous.length > 1) throw new Error('establishment_legacy_folder_ambiguous');
    folder = previous[0];
  }

  if (folder && generalAccess(await permissions(folder.id))) throw new Error('establishment_folder_not_private');
  let name = target.name;
  if ((await byName(name)).some((item) => item.id !== folder?.id)) {
    name = target.name + ' - ' + target.code;
    if ((await byName(name)).some((item) => item.id !== folder?.id)) throw new Error('establishment_name_in_use');
  }
  const properties = { name, appProperties: { establishment_code: target.code } };
  if (!folder) {
    folder = await drive<DriveItem>('/files?supportsAllDrives=true&fields=id,name', 'create_establishment_folder',
      jsonRequest('POST', { ...properties, mimeType: folderType, parents: [category.id] }));
    if (generalAccess(await permissions(folder.id))) throw new Error('establishment_folder_not_private');
  } else if (folder.name !== name || !folder.appProperties?.establishment_code) {
    folder = await drive<DriveItem>(filePath(folder.id, { fields: 'id,name' }), 'rename_establishment_folder',
      jsonRequest('PATCH', properties));
  }

  if (!target.section) return folder;
  folder.driveId = category.driveId;
  const sections = await byName(target.section, folder);
  if (sections.length > 1) throw new Error('document_folder_ambiguous');
  const section = sections[0] ?? await drive<DriveItem>('/files?supportsAllDrives=true&fields=id,name', 'create_document_folder',
    jsonRequest('POST', { name: target.section, mimeType: folderType, parents: [folder.id] }));
  if (generalAccess(await permissions(section.id))) throw new Error('document_folder_not_private');
  return section;
}

export function saveEstablishmentPdf(target: EstablishmentDestination, fileId: string, name: string, pdf: Buffer) {
  return saveEstablishmentFile(target, fileId, name, 'application/pdf', pdf);
}

export function saveEstablishmentFile(target: EstablishmentDestination, fileId: string, name: string, mimeType: string, bytes: Buffer | DiskUpload) {
  return enqueueDriveWrite(target.categoryPath[0], async () => {
    const folder = await establishmentDestination(target);
    const checksum = Buffer.isBuffer(bytes) ? createHash('sha256').update(bytes).digest('hex') : bytes.checksum;
    const upload = (metadata: object, updateId?: string) => Buffer.isBuffer(bytes)
      ? uploadFile(bytes, mimeType, metadata, updateId)
      : uploadDiskFile(bytes, mimeType, metadata, updateId);
    const current = await drive<DriveItem & { parents?: string[]; trashed?: boolean }>(
      filePath(fileId, { fields: 'id,name,parents,trashed,appProperties' }), 'read_document',
    ).catch((error: unknown) => {
      if (error instanceof DriveError && error.status === 404) return undefined;
      throw error;
    });
    if (current && (current.trashed || !current.parents?.includes(folder.id))) {
      throw new Error('document_destination_changed');
    }
    if (current && generalAccess(await permissions(fileId))) {
      throw new Error('document_access_not_private');
    }
    const metadata = { name, mimeType, appProperties: { establishment_pdf_hash: checksum } };
    const file = !current
      ? await upload({ ...metadata, id: fileId, parents: [folder.id] })
      : current.appProperties?.establishment_pdf_hash === checksum && current.name === name
        ? current
        : await upload(metadata, fileId);
    return { name: file.name, url: 'https://drive.google.com/file/d/' + file.id + '/view' };
  });
}
