import React, { useEffect, useId, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { cantonsFor, parishesFor, provinces } from '../data/ecuadorGeography';
import {
  accessFields, cleaningRegisterItems, contactUrl, documentDefinitions, documentIssues, documentKinds, establishmentCategories, establishmentFields, maxDocumentRows,
  type DocumentData, type DocumentDefinition, type DocumentKind, type Field, type StoredDocument, type Values,
} from '../data/establishmentDocuments';

const apiBase = '/api/carteras/establecimientos';
const accessUrl = '/establecimientos.html';
const registrationUrl = '/registro-establecimiento.html';
const sectionUrl = '/seccion-establecimiento.html';
const fieldClass = 'w-full rounded-lg border border-slate-600 bg-[#090f1a] px-3 py-2.5 text-slate-100 focus:border-emerald-400 focus:outline-2 focus:outline-emerald-400';
const buttonClass = 'rounded-lg bg-emerald-400 px-4 py-2.5 font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50';
const textLink = 'text-emerald-300 underline underline-offset-4 hover:text-white';
const panel = 'rounded-2xl border border-slate-700 bg-slate-900/65 p-5 sm:p-7';

class RequestError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(apiBase + path, {
    method,
    credentials: 'same-origin',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) {
    throw new RequestError(response.status, result?.error ?? 'No se pudo comunicar con el servidor.');
  }
  return result as T;
}

type RemoteDocument = StoredDocument & { syncError: boolean };
interface SessionOverview {
  profile: Values;
  documents: RemoteDocument[];
  registration: { name: string; url: string | null; syncError: boolean };
  appointment: { url: string | null; syncError: boolean };
}

function FormField({ field, value, onChange, login = false, suggestions, formRequired = false, disabled = false }: {
  field: Field;
  value: string;
  onChange: (value: string) => void;
  login?: boolean;
  suggestions?: readonly string[];
  formRequired?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  const props = {
    id, name: field.id, value, className: fieldClass, required: formRequired && !field.optional, disabled,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(event.target.value),
  };
  return (
    <div className={field.type === 'textarea' ? 'sm:col-span-2' : undefined}>
      <label htmlFor={id} className="mb-1.5 block font-medium text-slate-200">
        {field.label}{field.optional && <span className="ml-1 text-sm text-slate-400">(opcional)</span>}
      </label>
      {field.type === 'textarea' ? <textarea {...props} rows={3} maxLength={1800} /> : field.type === 'select' ? (
        <select {...props}>
          <option value="">{'Selecciona ' + field.label.toLowerCase()}</option>
          {field.options?.map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : (
        <input {...props}
          type={field.type ?? 'text'}
          min={field.type === 'number' ? '0' : undefined}
          max={field.type === 'number' ? '999999' : undefined}
          step={field.type === 'number' ? 1 : undefined}
          list={suggestions?.length ? id + '-suggestions' : undefined}
          maxLength={field.maxLength ?? 180}
          minLength={field.type === 'password' ? 12 : undefined}
          autoComplete={field.type === 'password' ? login ? 'current-password' : 'new-password' : field.id === 'unicodigo' ? 'username' : undefined}
          inputMode={['ruc', 'legalId', 'technicalId'].includes(field.id) ? 'numeric' : undefined}
          pattern={field.id === 'ruc' ? '[0-9]{13}' : ['legalId', 'technicalId'].includes(field.id) ? '[0-9]{10}' : undefined}
          placeholder={field.id === 'unicodigo' ? 'Unicódigo del establecimiento' : undefined}
        />
      )}
      {Boolean(suggestions?.length) && <datalist id={id + '-suggestions'}>{suggestions?.map((entry) => <option key={entry} value={entry} />)}</datalist>}
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#020408] text-slate-100">
      <header className="border-b border-slate-800">
        <nav aria-label="Navegación principal" className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <a href="/" className="font-display text-lg font-bold">APROBACIÓN <span className="text-cyan-300">360°</span></a>
          <a href={contactUrl} className={textLink} target="_blank" rel="noopener noreferrer">Contáctanos</a>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
    </div>
  );
}

function Access({ register }: { register: boolean }) {
  const [values, setValues] = useState<Values>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fields = register ? [...accessFields, ...establishmentFields] : accessFields;
  const geography: Record<string, readonly string[]> = {
    province: provinces.map(({ name }) => name),
    city: cantonsFor(values.province).map(({ name }) => name),
    parish: parishesFor(values.province, values.city),
  };

  function updateField(id: string, value: string) {
    setValues((current) => ({
      ...current,
      [id]: value,
      ...(id === 'province' ? { city: '', parish: '' } : {}),
      ...(id === 'city' ? { parish: '' } : {}),
    }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api(register ? '/registro' : '/sesion', 'POST', values);
      window.location.assign(sectionUrl);
    } catch (problem) {
      setError((problem as Error).message);
      setBusy(false);
    }
  }

  return (
    <Shell>
      <section className={panel + (register ? '' : ' mx-auto max-w-lg')}>
        <h1 className="mb-3 font-display text-3xl font-bold">{register ? 'Registrar establecimiento' : 'Acceso del establecimiento'}</h1>
        <p className="mb-6 text-slate-300">
          {register ? 'Completa todos los campos para generar la ficha del establecimiento y el nombramiento de responsable técnico.' : 'Ingresa el unicódigo y la contraseña que registraste para abrir tus documentos.'}
        </p>
        <form onSubmit={submit} className="space-y-5">
          <div className={'grid gap-4' + (register ? ' sm:grid-cols-2' : '')}>
            {register && (
              <div className="sm:col-span-2">
                <label htmlFor="establishment-category" className="mb-1.5 block font-medium">Tipo de establecimiento</label>
                <select id="establishment-category" required className={fieldClass} value={values.categoryId ?? ''} onChange={(event) => setValues({ ...values, categoryId: event.target.value })}>
                  <option value="">Selecciona el tipo</option>
                  <optgroup label="Consultorio General">
                    {establishmentCategories.filter((entry) => entry.parent).map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                  </optgroup>
                  <optgroup label="Otros establecimientos">
                    {establishmentCategories.filter((entry) => !entry.parent).map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                  </optgroup>
                </select>
              </div>
            )}
            {fields.map((field) => {
              const options = geography[field.id];
              return (
                <FormField key={field.id} field={options ? { ...field, type: 'select', options } : field}
                  value={values[field.id] ?? ''} login={!register} formRequired disabled={options?.length === 0}
                  onChange={(value) => updateField(field.id, value)} />
              );
            })}
          </div>
          {register && <p className="text-sm text-slate-300">Usa al menos 12 caracteres en la contraseña. Conserva el unicódigo y la contraseña para volver a entrar.</p>}
          {error && <p role="alert" className="text-rose-300">{error}</p>}
          <div className="flex flex-wrap items-center gap-5">
            <button type="submit" className={buttonClass} disabled={busy}>
              {busy ? 'Procesando…' : register ? 'Registrar establecimiento' : 'Entrar en tu sección'}
            </button>
            <a href={register ? accessUrl : registrationUrl} className={textLink}>{register ? 'Ya tengo un establecimiento' : 'Registrar un establecimiento'}</a>
          </div>
        </form>
      </section>
    </Shell>
  );
}

function documentStatus(document: RemoteDocument, complete: boolean) {
  if (!complete) return 'Borrador guardado. Completa los campos pendientes para generar el PDF.';
  if (document.syncedRevision === document.revision) return 'PDF guardado en Drive.';
  if (document.syncError) return 'Los datos están guardados. Drive todavía no confirmó el PDF y el servidor volverá a intentarlo.';
  return 'Datos completos. PDF pendiente de guardar en Drive.';
}

function DocumentEditor({ kind, initial, remote, onSave, setUnsaved }: {
  kind: DocumentKind;
  initial?: RemoteDocument;
  remote?: RemoteDocument;
  onSave: (document: RemoteDocument) => void;
  setUnsaved: (id: string, unsaved: boolean) => void;
}) {
  const definition: DocumentDefinition = documentDefinitions[kind];
  const [id] = useState(() => initial?.id ?? crypto.randomUUID());
  const [data, setData] = useState<DocumentData>(() => initial?.data ?? { details: {}, rows: [] });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<RemoteDocument | undefined>(initial);
  const [error, setError] = useState('');
  const current = useRef(data);
  const revision = useRef(initial?.revision ?? 0);
  const savingRef = useRef(false);
  const modifiedDuringSave = useRef(false);
  const issues = documentIssues(kind, data);
  const status = remote?.revision === saved?.revision ? remote ?? saved : saved;

  function edit(next: DocumentData) {
    current.current = next;
    if (savingRef.current) modifiedDuringSave.current = true;
    setData(next);
    setDirty(true);
    setUnsaved(id, true);
    setError('');
  }

  async function save() {
    if (savingRef.current) return;
    savingRef.current = true;
    modifiedDuringSave.current = false;
    setSaving(true);
    setError('');
    try {
      const document = await api<RemoteDocument>('/documentos/' + kind + '/' + id, 'PUT', { ...current.current, revision: revision.current });
      revision.current = document.revision;
      setSaved(document);
      onSave(document);
      if (!modifiedDuringSave.current) {
        setDirty(false);
        setUnsaved(id, false);
      }
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  useEffect(() => {
    if (!dirty || saving || error) return;
    const timeout = window.setTimeout(() => void save(), 900);
    return () => window.clearTimeout(timeout);
  }, [data, dirty, saving, error]);

  return (
    <div className="space-y-5">
      {definition.guide && (
        <details className="rounded-lg border border-slate-700 p-4">
          <summary className="cursor-pointer font-semibold">Guía de actuación ante una plaga</summary>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-300">{definition.guide.map((step) => <li key={step}>{step}</li>)}</ol>
        </details>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {definition.detailFields.map((field) => (
          <FormField key={field.id} field={field} value={data.details[field.id] ?? ''}
            onChange={(value) => edit({ ...data, details: { ...data.details, [field.id]: value } })} />
        ))}
      </div>
      {kind === 'registro-limpieza' && (
        <p className="text-sm text-slate-300">Elige el mes y anota cada casilla con su grupo, el elemento y el día. Puedes seleccionar uno de los elementos del modelo o escribir el nombre que usa tu establecimiento.</p>
      )}
      {data.rows.map((row, index) => (
        <fieldset key={index} className="grid gap-4 rounded-lg border border-slate-700 p-4 sm:grid-cols-2">
          <legend className="px-2 font-semibold text-slate-100">{definition.rowTitle} {index + 1}</legend>
          {definition.rowFields.map((field) => (
            <FormField key={field.id} field={field} value={row[field.id] ?? ''}
              suggestions={kind === 'registro-limpieza' && field.id === 'target' ? cleaningRegisterItems[row.group] : undefined}
              onChange={(value) => edit({ ...data, rows: data.rows.map((item, i) => i === index ? { ...item, [field.id]: value } : item) })} />
          ))}
          <button type="button" className="justify-self-start text-sm text-rose-300 underline"
            onClick={() => edit({ ...data, rows: data.rows.filter((_, i) => i !== index) })}>Quitar entrada {index + 1}</button>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className={textLink} disabled={data.rows.length >= maxDocumentRows(kind)}
          onClick={() => edit({ ...data, rows: [...data.rows, {}] })}>Agregar entrada</button>
        <button type="button" className={buttonClass} disabled={saving || (!dirty && Boolean(saved))}
          onClick={() => void save()}>Guardar cambios</button>
      </div>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      <p role="status" className="text-sm text-slate-300">
        {saving ? 'Guardando cambios…' : dirty ? 'Hay cambios por guardar.' : status ? documentStatus(status, issues.length === 0) : 'Los cambios se guardan automáticamente.'}
      </p>
      {issues.length > 0 && (dirty || saved) && (
        <details className="text-sm text-amber-200">
          <summary className="cursor-pointer">Campos pendientes del PDF ({issues.length})</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">{issues.map((issue, index) => <li key={index}>{issue}</li>)}</ul>
        </details>
      )}
      {status?.file && <a className={textLink} href={status.file.url} target="_blank" rel="noopener noreferrer">
        {status.syncedRevision === status.revision && !dirty ? 'Ver PDF en Drive' : 'Ver último PDF guardado en Drive'}
      </a>}
    </div>
  );
}

function DocumentSection({ kind, records, onSave, setUnsaved, hasUnsaved }: {
  kind: DocumentKind;
  records: RemoteDocument[];
  onSave: (document: RemoteDocument) => void;
  setUnsaved: (id: string, value: boolean) => void;
  hasUnsaved: () => boolean;
}) {
  const [selection, setSelection] = useState<string | null>(records[0]?.id ?? null);
  const [editorKey, setEditorKey] = useState(0);
  const selected = records.find((document) => document.id === selection);
  const currentNew = useRef<RemoteDocument | undefined>(undefined);
  const heading = 'titulo-' + kind;

  function choose(value: string | null) {
    if (hasUnsaved()) return;
    currentNew.current = undefined;
    setSelection(value);
    setEditorKey((key) => key + 1);
  }

  function remember(document: RemoteDocument) {
    if (!selection) currentNew.current = document;
    onSave(document);
  }

  return (
    <section aria-labelledby={heading} className={panel + ' space-y-5'} id={kind}>
      <h2 id={heading} className="font-display text-2xl font-bold">{documentDefinitions[kind].title}</h2>
      {records.length > 0 && (
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor={heading + '-documento'} className="mb-1.5 block text-sm">Documento</label>
            <select id={heading + '-documento'} className={fieldClass} value={selection ?? currentNew.current?.id ?? ''}
              onChange={(event) => choose(event.target.value || null)}>
              <option value="">Nuevo documento</option>
              {records.map((record) => (
                <option key={record.id} value={record.id}>
                  {(record.data.details.month || record.data.details.date || record.data.details.start || 'Documento') + ' · ' + record.id.slice(0, 8)}
                </option>
              ))}
            </select>
          </div>
          <button type="button" className={textLink + ' mb-2'} onClick={() => choose(null)}>Nuevo documento</button>
        </div>
      )}
      <DocumentEditor key={editorKey} kind={kind} initial={selected} remote={selected ?? records.find((item) => item.id === currentNew.current?.id)}
        onSave={remember} setUnsaved={setUnsaved} />
    </section>
  );
}

function Section() {
  const [session, setSession] = useState<SessionOverview>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const unsaved = useRef(new Set<string>());

  useEffect(() => {
    let stale = false;
    async function refresh() {
      try {
        const overview = await api<SessionOverview>('/session');
        if (stale) return;
        setError('');
        setSession((previous) => {
          if (!previous) return overview;
          const latest = new Map(previous.documents.map((item) => [item.id, item]));
          for (const item of overview.documents) {
            if ((latest.get(item.id)?.revision ?? 0) <= item.revision) latest.set(item.id, item);
          }
          return { ...overview, documents: [...latest.values()] };
        });
      } catch (problem) {
        if (stale) return;
        if (problem instanceof RequestError && problem.status === 401 && !unsaved.current.size) {
          window.location.replace(accessUrl);
        } else {
          setError((problem as Error).message);
        }
      }
    }
    function beforeUnload(event: BeforeUnloadEvent) {
      if (unsaved.current.size) {
        event.preventDefault();
        event.returnValue = '';
      }
    }
    void refresh();
    const interval = window.setInterval(() => void refresh(), 5000);
    window.addEventListener('beforeunload', beforeUnload);
    return () => {
      stale = true;
      window.clearInterval(interval);
      window.removeEventListener('beforeunload', beforeUnload);
    };
  }, []);

  function setUnsaved(id: string, value: boolean) {
    if (value) unsaved.current.add(id);
    else unsaved.current.delete(id);
    if (!unsaved.current.size) setNotice('');
  }

  function hasUnsaved() {
    if (!unsaved.current.size) return false;
    setNotice('Espera a que se guarden los cambios o pulsa «Guardar cambios» antes de cambiar de documento.');
    return true;
  }

  function saved(document: RemoteDocument) {
    setSession((current) => {
      if (!current) return current;
      const currentDocument = current.documents.find((item) => item.id === document.id);
      if (currentDocument && currentDocument.revision > document.revision) return current;
      return { ...current, documents: [document, ...current.documents.filter((item) => item.id !== document.id)] };
    });
  }

  async function closeSession() {
    if (hasUnsaved()) return;
    try {
      await api('/salir', 'POST', {});
      window.location.assign(accessUrl);
    } catch (problem) {
      setError((problem as Error).message);
    }
  }

  return (
    <Shell>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {!session ? <p role="status">Cargando la sección del establecimiento…</p> : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <h1 className="font-display text-3xl font-bold">{session.profile.name}</h1>
              <p className="mt-2 text-slate-300">{session.profile.category} · Unicódigo {session.profile.unicodigo}</p>
            </div>
            <button className={textLink} type="button" onClick={() => void closeSession()}>Cerrar sesión</button>
          </div>
          {notice && <p role="status" className="text-amber-200">{notice}</p>}
          <section className={panel}>
            <h2 className="mb-3 font-display text-2xl font-bold">Ficha del establecimiento</h2>
            {session.registration?.url ?
              <a href={session.registration.url} className={textLink} target="_blank" rel="noopener noreferrer">
                {session.registration.name}
              </a> :
              <p role="status" className="text-sm text-slate-300">{session.registration?.syncError ?
                'Drive todavía no confirmó la ficha. El servidor volverá a intentarlo.' :
                'Preparando el PDF con los datos del alta…'}</p>}
          </section>
          <section className={panel}>
            <h2 className="mb-3 font-display text-2xl font-bold">Nombramiento de responsable técnico</h2>
            <p className="mb-3 text-slate-300">{session.profile.legalName} · Representante legal</p>
            <p className="mb-3 text-slate-300">{session.profile.technicalName} · Responsable técnico</p>
            {session.appointment.url ? <a href={session.appointment.url} className={textLink} target="_blank" rel="noopener noreferrer">Ver nombramiento en Drive</a> :
              <p role="status" className="text-sm text-slate-300">{session.appointment.syncError ?
                'El alta está guardada. Drive todavía no confirmó el nombramiento y el servidor volverá a intentarlo.' :
                'Preparando el nombramiento…'}</p>}
          </section>
          <nav aria-label="Documentos del establecimiento" className="flex flex-wrap gap-x-5 gap-y-2">
            {documentKinds.map((kind) => <a key={kind} className={textLink} href={'#' + kind}>{documentDefinitions[kind].title}</a>)}
          </nav>
          {documentKinds.map((kind) => (
            <DocumentSection key={kind} kind={kind} records={session.documents.filter((item) => item.kind === kind)}
              onSave={saved} setUnsaved={setUnsaved} hasUnsaved={hasUnsaved} />
          ))}
        </>
      )}
    </Shell>
  );
}

const path = window.location.pathname;
createRoot(document.getElementById('root')!).render(
  path === sectionUrl ? <Section /> : <Access register={path === registrationUrl} />,
);
