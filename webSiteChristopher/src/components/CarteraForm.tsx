import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, CheckCircle2, FileText, Plus, Shield, Trash2 } from 'lucide-react';
import {
  establishmentTemplates,
  generalConsultingGroup,
  maxLogoBytes,
  maxServices,
  optionalServiceFields,
  serviceFieldLabels,
} from '../data/expedienteCatalog';
import type { ServiceRow } from '../data/expedienteCatalog';

const inputStyle = 'w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs text-white outline-none focus:border-emerald-400';
const labelStyle = 'mb-1 block text-xs font-medium text-slate-300';
const secondaryButton = 'rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 font-mono text-xs text-slate-200 hover:text-white';

async function readLogo(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No se pudo preparar el logotipo.');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.9);
  } finally {
    image.close();
  }
}

interface Receipt {
  name: string;
  url: string;
}

export function CarteraForm() {
  const [category, setCategory] = useState('');
  const [subtype, setSubtype] = useState('');
  const [rows, setRows] = useState([{ key: 0, values: {} as ServiceRow }]);
  const [logo, setLogo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const requestId = useRef('');
  const nextRowKey = useRef(1);
  const logoSelection = useRef(0);
  const selected = establishmentTemplates.find((item) => item.id === (category === generalConsultingGroup ? subtype : category));

  function markChanged() {
    requestId.current = '';
    setReceipt(null);
  }

  function resetCategory() {
    setRows([{ key: nextRowKey.current++, values: {} }]);
    logoSelection.current++;
    setLogo('');
    setError('');
    markChanged();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || busy || receipt) return;
    if (!logo) {
      setError('Selecciona un logotipo en PNG o JPG.');
      return;
    }
    const fields = new FormData(event.currentTarget);
    requestId.current ||= crypto.randomUUID();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/carteras', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: requestId.current,
          categoryId: selected.id,
          establishment: fields.get('establishment'),
          company: fields.get('company'),
          logo,
          services: rows.map((row) => row.values),
        }),
      });
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('El guardado en Drive no está disponible en este momento.');
      }
      const result = await response.json();
      if (!response.ok || typeof result.url !== 'string' || typeof result.name !== 'string') {
        throw new Error(result.error || 'Drive no confirmó el guardado.');
      }
      setReceipt({ name: result.name, url: result.url });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'No se pudo guardar el PDF.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="expediente-section" className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 py-20 sm:px-8">
      <div className="glass-card relative w-full rounded-3xl border border-white/10 p-6 sm:p-12">
        <div className="mb-8 text-center">
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            Registro de expediente
          </span>
          <h2 className="mt-4 font-display text-2xl font-extrabold text-white sm:text-4xl">Cartera de servicios</h2>
          <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500" />
        </div>

        <form onSubmit={submit} onChange={markChanged}>
          <fieldset disabled={busy} className="space-y-6">
            <div className="grid gap-4 rounded-2xl border border-white/10 bg-black/40 p-5 sm:grid-cols-2 sm:p-7">
              <label>
                <span className={labelStyle}>Selecciona tu tipo de establecimiento</span>
                <select className={inputStyle} required value={category} onChange={(event) => {
                  setCategory(event.currentTarget.value);
                  setSubtype('');
                  resetCategory();
                }}>
                  <option value="">Elige una categoría</option>
                  <option value={generalConsultingGroup}>Consultorio General</option>
                  {establishmentTemplates.filter((item) => !item.parent).map((item) => (
                    <option value={item.id} key={item.id}>{item.label}</option>
                  ))}
                </select>
              </label>
              {category === generalConsultingGroup && (
                <label>
                  <span className={labelStyle}>Especialidad del consultorio</span>
                  <select className={inputStyle} value={subtype} required onChange={(event) => {
                    setSubtype(event.currentTarget.value);
                    resetCategory();
                  }}>
                    <option value="">Elige una especialidad</option>
                    {establishmentTemplates.filter((item) => item.parent).map((item) => (
                      <option value={item.id} key={item.id}>{item.label}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            {selected && (
              <>
                <div key={selected.id} className="grid gap-4 rounded-2xl border border-white/10 bg-black/40 p-5 sm:grid-cols-2 sm:p-7">
                  <label>
                    <span className={labelStyle}>Nombre del establecimiento</span>
                    <input className={inputStyle} name="establishment" required maxLength={100} />
                  </label>
                  <label>
                    <span className={labelStyle}>Nombre de la empresa</span>
                    <input className={inputStyle} name="company" required maxLength={100} />
                  </label>
                  <label>
                    <span className={labelStyle}>Elige el logotipo del establecimiento (PNG o JPG, hasta 2 MB)</span>
                    <input className={inputStyle} accept="image/png,image/jpeg" type="file" required onChange={async (event) => {
                      const input = event.currentTarget;
                      const file = input.files?.[0];
                      const selection = ++logoSelection.current;
                      setLogo('');
                      setError('');
                      if (!file) return;
                      if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > maxLogoBytes) {
                        input.value = '';
                        setError('Selecciona una imagen PNG o JPG de hasta 2 MB.');
                        return;
                      }
                      try {
                        const data = await readLogo(file);
                        if (selection === logoSelection.current) setLogo(data);
                      } catch {
                        if (selection === logoSelection.current) setError('No se pudo leer el logotipo.');
                      }
                    }} />
                  </label>
                  {logo && <img src={logo} alt="Vista previa del logotipo elegido" className="max-h-24 max-w-full rounded-md object-contain sm:justify-self-start" />}
                </div>

                <div className="space-y-4 rounded-2xl border border-white/10 bg-black/40 p-5 sm:p-7">
                  <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-cyan-400">
                    <FileText className="h-4 w-4" /> Servicios de {selected.label}
                  </h3>
                  {rows.map((row, index) => (
                    <fieldset key={row.key} className="grid gap-3 rounded-xl border border-white/10 p-4 sm:grid-cols-2">
                      <legend className="px-1 text-xs font-semibold text-slate-200">Servicio {index + 1}</legend>
                      {selected.fields.map((field) => (
                        <label key={field}>
                          <span className={labelStyle}>{serviceFieldLabels[field]}</span>
                          <input className={inputStyle} required={!optionalServiceFields.includes(field)} maxLength={240}
                            placeholder={field === 'servicio' ? selected.exampleService : undefined}
                            value={row.values[field] ?? ''} onChange={(event) => {
                              const value = event.currentTarget.value;
                              setRows((previous) => previous.map((item) => item.key === row.key
                                ? { ...item, values: { ...item.values, [field]: value } } : item));
                            }} />
                        </label>
                      ))}
                      {rows.length > 1 && (
                        <button type="button" className={secondaryButton + ' inline-flex items-center gap-2 justify-self-start'} onClick={() => {
                          setRows((previous) => previous.filter((item) => item.key !== row.key));
                          markChanged();
                        }}>
                          <Trash2 className="h-3.5 w-3.5" /> Quitar servicio
                        </button>
                      )}
                    </fieldset>
                  ))}
                  <button type="button" disabled={rows.length >= maxServices} className={secondaryButton + ' inline-flex items-center gap-2'} onClick={() => {
                    const key = nextRowKey.current++;
                    setRows((previous) => [...previous, { key, values: {} }]);
                    markChanged();
                  }}>
                    <Plus className="h-4 w-4" /> Agregar servicio
                  </button>
                </div>

                <button type="submit" disabled={busy || Boolean(receipt)} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-7 py-4 font-mono text-xs font-bold uppercase text-slate-950 disabled:opacity-60">
                  <Shield className="h-4 w-4" /> {busy ? 'Guardando en Drive…' : 'Generar y guardar PDF'}
                </button>
              </>
            )}
          </fieldset>
          {error && <p role="alert" className="mt-4 flex gap-2 rounded-xl border border-red-500/30 bg-red-950/50 p-3 text-sm text-red-200"><AlertCircle className="h-5 w-5 shrink-0" />{error}</p>}
          {receipt && <p role="status" className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/50 p-3 text-sm text-emerald-200">
            <CheckCircle2 className="h-5 w-5 shrink-0" /> PDF guardado.
            <a className="underline" href={receipt.url} target="_blank" rel="noopener noreferrer">{receipt.name}</a>
          </p>}
        </form>
      </div>
    </section>
  );
}
