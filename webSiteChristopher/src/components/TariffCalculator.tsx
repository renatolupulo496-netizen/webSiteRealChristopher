import React, { useState } from 'react';
import { Calculator, DollarSign, Check, Info, ShieldCheck, ArrowRight } from 'lucide-react';
import { TARIFAS_OFICIALES } from '../data/mockData';

export const TariffCalculator: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [numUnidades, setNumUnidades] = useState(1);
  const [incluyeBomberos, setIncluyeBomberos] = useState(true);

  const selectedCategory = TARIFAS_OFICIALES[selectedIndex];

  // Calculate totals
  const subtotalAcess = selectedCategory.tasaAcess * numUnidades;
  const subtotalBomberos = incluyeBomberos ? selectedCategory.tasaBomberos * (numUnidades > 1 ? 1.4 : 1) : 0;
  const subtotalInspeccion = selectedCategory.inspeccion;
  const totalAranceles = subtotalAcess + subtotalBomberos + subtotalInspeccion;

  return (
    <section id="tarifario" className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-20 flex flex-col items-center">
      {/* Header */}
      <div className="text-center max-w-2xl mb-12">
        <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider mb-3 inline-block">
          Transparencia Regulatoria
        </span>
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mb-3">
          Simulador de Tasas Oficiales ACESS
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-emerald-500 to-cyan-500 mx-auto rounded-full mb-4" />
        <p className="text-slate-400 text-xs sm:text-sm font-light">
          Calcula con precisión las tasas estatales y aranceles de inspección reglamentarios según la categoría de tu establecimiento.
        </p>
      </div>

      <div className="w-full glass-card p-6 sm:p-10 rounded-3xl border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <label className="text-xs font-mono uppercase tracking-wider text-slate-300 block mb-2">
              1. Selecciona la Categoría Sanitaria:
            </label>
            <div className="space-y-2">
              {TARIFAS_OFICIALES.map((t, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`w-full p-3.5 rounded-xl text-left border transition-all flex items-center justify-between ${
                    selectedIndex === idx
                      ? 'bg-emerald-950/40 border-emerald-400 ring-1 ring-emerald-400/50'
                      : 'bg-slate-900/60 border-white/10 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <p className={`text-xs font-bold ${selectedIndex === idx ? 'text-emerald-300' : 'text-white'}`}>
                      {t.categoria}
                    </p>
                    <p className="text-[11px] text-slate-400 font-light mt-0.5 line-clamp-1">
                      {t.descripcion}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-cyan-400 font-bold ml-2">
                    ${t.tasaAcess.toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono uppercase tracking-wider text-slate-300 block mb-1">
                2. Número de Unidades / Consultorios:
              </label>
              <select
                value={numUnidades}
                onChange={(e) => setNumUnidades(Number(e.target.value))}
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400 font-mono"
              >
                <option value={1}>1 Consultorio / Unidad</option>
                <option value={2}>2 Consultorios</option>
                <option value={3}>3 a 5 Consultorios</option>
                <option value={6}>6 o más Consultorios (Políclínico)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-mono uppercase tracking-wider text-slate-300 block mb-1">
                3. Permiso de Bomberos:
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-900 border border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={incluyeBomberos}
                  onChange={(e) => setIncluyeBomberos(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-500 focus:ring-0"
                />
                <span className="text-xs text-slate-200">Incluir Visto Bueno Bomberos</span>
              </label>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/5 flex items-start gap-3 text-xs text-slate-400">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p>
              * Las tasas aquí calculadas corresponden a las tarifas gubernamentales oficiales del Ministerio de Salud Pública / ACESS y cuerpos cantonales de Bomberos. Los honorarios de ingeniería, planos y gestión integral son cotizados a la medida de tu establecimiento.
            </p>
          </div>
        </div>

        {/* Right Output Card (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-black/50 border border-white/10 relative">
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
                Resumen de Aranceles Estatales
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between text-slate-300">
                <span>Tasa ACESS / MSP:</span>
                <span className="text-white font-bold">${subtotalAcess.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Visto Bueno Bomberos:</span>
                <span className="text-white font-bold">${subtotalBomberos.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Derecho de Peritaje Técnico:</span>
                <span className="text-white font-bold">${subtotalInspeccion.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-between items-baseline">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">
                  Total Tasas Oficiales
                </span>
                <span className="text-xs text-slate-400">No incluye IVA (exento tasa pública)</span>
              </div>
              <span className="font-display text-3xl font-extrabold text-emerald-400">
                ${totalAranceles.toFixed(2)}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5 space-y-1">
              <span className="text-[10px] font-mono uppercase text-cyan-400">
                Tiempo Estimado de Emisión:
              </span>
              <p className="text-xs font-semibold text-white">
                {selectedCategory.tiempoEstimado}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 space-y-2.5">
            <a
              href="#expediente-section"
              className="w-full py-3.5 px-4 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 flex items-center justify-center gap-2 hover:opacity-90 shadow-md transition-all"
            >
              <span>Iniciar Trámite con Esta Tasa</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Garantía de Aprobación 360°</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
