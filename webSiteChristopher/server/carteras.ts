import { establishmentRequest } from './registration.ts';
import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { jpegDimensions, supportsCarteraText } from './carteraPdf.ts';
import { DriveError, driveConfigured, saveCartera } from './carteraDrive.ts';
import type { DriveCartera } from './carteraDrive.ts';
import {
  establishmentTemplates,
  maxLogoBytes,
  maxServices,
  optionalServiceFields,
  serviceFieldLabels,
} from '../src/data/expedienteCatalog.ts';
import type { EstablishmentTemplate } from '../src/data/expedienteCatalog.ts';

class InvalidSubmission extends Error {}

function requiredText(value: unknown, label: string, maxLength: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength || /[\p{Cc}]/u.test(value)) {
    throw new InvalidSubmission(`Revisa el campo «${label}».`);
  }
  if (!supportsCarteraText(value)) throw new InvalidSubmission(`El campo «${label}» contiene caracteres que el PDF no admite.`);
  return value.trim();
}

function safeFileName(value: string): string {
  return value.replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim();
}

function prepareLogo(value: unknown) {
  if (typeof value !== 'string') throw new InvalidSubmission('Selecciona un logotipo.');
  const data = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!data || data[1].length > Math.ceil(maxLogoBytes / 3) * 4) {
    throw new InvalidSubmission('El logotipo supera el tamaño permitido o no se pudo convertir.');
  }
  const bytes = Buffer.from(data[1], 'base64');
  try {
    if (bytes.length > maxLogoBytes || bytes.toString('base64') !== data[1]) throw new Error();
    return { bytes, ...jpegDimensions(bytes) };
  } catch {
    throw new InvalidSubmission('El archivo no contiene un logotipo válido.');
  }
}

class CategoryHandler {
  private next?: CategoryHandler;
  private readonly template: EstablishmentTemplate;

  constructor(template: EstablishmentTemplate) {
    this.template = template;
  }

  setNext(handler: CategoryHandler) {
    this.next = handler;
    return handler;
  }

  handle(input: Record<string, unknown>): DriveCartera {
    if (input.categoryId !== this.template.id) {
      if (this.next) return this.next.handle(input);
      throw new InvalidSubmission('Selecciona una categoría disponible.');
    }

    const requestId = requiredText(input.requestId, 'Envío', 36);
    if (!/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(requestId)) {
      throw new InvalidSubmission('El identificador del envío no es válido.');
    }
    const establishment = requiredText(input.establishment, 'Nombre del establecimiento', 100);
    const company = requiredText(input.company, 'Nombre de la empresa', 100);
    if (!Array.isArray(input.services) || !input.services.length || input.services.length > maxServices) {
      throw new InvalidSubmission(`Agrega entre 1 y ${maxServices} servicios.`);
    }
    const rows = input.services.map((row: unknown) => {
      if (!row || typeof row !== 'object' || Array.isArray(row)) {
        throw new InvalidSubmission('Revisa los datos de cada servicio.');
      }
      return this.template.fields.map((field) => {
        const value = (row as Record<string, unknown>)[field];
        if (optionalServiceFields.includes(field) && (value === undefined || (typeof value === 'string' && !value.trim()))) return '';
        return requiredText(value, serviceFieldLabels[field], 240);
      });
    });
    return {
      requestId,
      category: this.template.label,
      folderPath: this.template.parent ? ['Consultorio General', this.template.label] : [this.template.label],
      establishment,
      company,
      name: `${safeFileName(establishment)} - ${safeFileName(company)}.pdf`,
      logo: prepareLogo(input.logo),
      columns: this.template.fields.map((field) => serviceFieldLabels[field]),
      rows,
    };
  }
}

const handlers = establishmentTemplates.map((template) => new CategoryHandler(template));
const chain = handlers.reduceRight((next, current) => {
  if (next) current.setNext(next);
  return current;
}, undefined as CategoryHandler | undefined)!;

const publicOrigin = process.env.CARTERAS_PUBLIC_ORIGIN;
if (!publicOrigin) throw new Error('Falta CARTERAS_PUBLIC_ORIGIN.');
const maxBodyBytes = 3 * 1024 * 1024;

let pending = 0;
const rate = new Map<string, { count: number; expires: number }>();
setInterval(() => {
  for (const [key, value] of rate) if (value.expires <= Date.now()) rate.delete(key);
}, 60_000).unref();

function json(response: ServerResponse, status: number, body: object) {
  const content = JSON.stringify(body);
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(content);
}

async function submission(request: IncomingMessage, response: ServerResponse) {
  if (request.headers.origin !== publicOrigin || request.headers['content-type']?.split(';')[0] !== 'application/json') {
    return json(response, 403, { error: 'El envío debe salir del formulario de la página.' });
  }
  if (!driveConfigured) {
    return json(response, 503, { error: 'Todavía no está configurado el almacenamiento en Drive.' });
  }
  if (Number(request.headers['content-length']) > maxBodyBytes) {
    return json(response, 413, { error: 'El envío supera el tamaño permitido.' });
  }

  const now = Date.now();
  const proxyIp = request.headers['x-real-ip'];
  const ip = typeof proxyIp === 'string' && proxyIp ? proxyIp : request.socket.remoteAddress || 'local';
  const usage = rate.get(ip);
  if (pending >= 4 || (usage && usage.expires > now && usage.count >= 8) || (!usage && rate.size >= 2000)) {
    return json(response, 429, { error: 'Hay demasiados envíos. Espera un momento y vuelve a intentar.' });
  }
  if (usage && usage.expires > now) usage.count++;
  else rate.set(ip, { count: 1, expires: now + 60_000 });

  pending++;
  try {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > maxBodyBytes) {
        request.resume();
        return json(response, 413, { error: 'El envío supera el tamaño permitido.' });
      }
      chunks.push(chunk);
    }
    let input: unknown;
    try {
      input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return json(response, 400, { error: 'El formato del envío no es válido.' });
    }
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return json(response, 400, { error: 'Revisa los datos enviados.' });
    }
    const result = await saveCartera(chain.handle(input as Record<string, unknown>));
    json(response, 201, result);
  } catch (error) {
    if (error instanceof InvalidSubmission) return json(response, 400, { error: error.message });
    if (request.destroyed && !request.complete) return;
    console.error('Drive no confirmó el guardado:', (error as Error).message);
    if (error instanceof DriveError && error.reason === 'storageQuotaExceeded') {
      return json(response, 503, { error: 'La cuenta de almacenamiento de Drive se quedó sin espacio. El PDF no se guardó.' });
    }
    json(response, 502, { error: 'Drive no confirmó el guardado. Puedes volver a intentar con los mismos datos.' });
  } finally {
    pending--;
  }
}

export const carterasServer = createServer({ requestTimeout: 0 }, (request, response) => {
  if (request.url?.startsWith('/api/carteras/establecimientos/')) {
    return void establishmentRequest(request, response, publicOrigin);
  }
  if (request.method === 'GET' && request.url === '/api/carteras/health') {
    return json(response, driveConfigured ? 200 : 503, { ready: driveConfigured });
  }
  if (request.method === 'POST' && request.url === '/api/carteras') return void submission(request, response);
  return json(response, 404, { error: 'Ruta no disponible.' });
}).listen(Number(process.env.CARTERAS_PORT ?? 3847), '127.0.0.1');
