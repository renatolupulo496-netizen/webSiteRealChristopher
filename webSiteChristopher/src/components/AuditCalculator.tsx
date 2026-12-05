import React, { useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle, ShieldCheck, HelpCircle, ArrowRight, RefreshCw, Send } from 'lucide-react';
import { PREGUNTAS_AUDITORIA } from '../data/mockData';

export const AuditCalculator: React.FC = () => {
  const [respuestas, setRespuestas] = useState<Record<string, 'si' | 'en_proceso' | 'no'>>({});

  const handleSelect = (id: string, value: 'si' | 'en_proceso' | 'no') => {
    setRespuestas((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // Compute total score out of 100
  const totalMaxScore = PREGUNTAS_AUDITORIA.reduce((acc, q) => acc + q.ponderacion, 0);

  const currentScore = PREGUNTAS_AUDITORIA.reduce((acc, q) => {
    const r = respuestas[q.id];
    if (r === 'si') return acc + q.ponderacion;
    if (r === 'en_proceso') return acc + Math.round(q.ponderacion * 0.5);
    return acc;
  }, 0);

  const percentage = Math.round((currentScore / totalMaxScore) * 100);

  // Status interpretation
  const getStatus = () => {
    if (percentage >= 85) {
      return {
        label: 'Apto para Inspección Favorable',
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10 border-emerald-500/30',
        badge: 'Bajo Riesgo Regulatorio',
        icon: <CheckCircle className="w-6 h-6 text-emerald-400" />,
        action: 'Tu consultorio cumple con los pilares esenciales de ACESS. Te recomendamos proceder con el ingreso formal del expediente.',
      };
    }
    if (percentage >= 60) {
      return {
        label: 'Observaciones Menores Detectadas',
        color: 'text-amber-300',
        bg: 'bg-amber-500/10 border-amber-500/30',
        badge: 'Riesgo Moderado',
        icon: <AlertTriangle className="w-6 h-6 text-amber-300" />,
        action: 'Tienes áreas susceptibles a observaciones técnicas. Es indispensable levantar bitácoras y calibraciones antes de recibir al inspector.',
      };
    }
    return {
      label: 'Riesgo Alto de Clausura o Sanción',
      color: 'text-red-400',
      bg: 'bg-red-500/10 border-red-500/30',
      badge: 'Riesgo Crítico',
      icon: <XCircle className="w-6 h-6 text-red-400" />,
      action: 'Existen incumplimientos graves en bioseguridad, desechos o títulos. No solicites inspección sin antes regularizar estos puntos.',
    };
  };

  const status = getStatus();

  const resetAudit = () => {
    setRespuestas({});
  };

  const whatsappMessage = encodeURIComponent(
    `*RESULTADO DE AUDITORÍA 360° - ACESS*\n` +
      `Puntaje Obtenido: ${percentage}%\n` +
      `Diagnóstico: ${status.label} (${status.badge})\n` +
      `Deseo que un técnico me ayude a subsanar los puntos pendientes para habilitar mi permiso sanitario.`
  );

  return (
    <section id="diagnostico" className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-20 flex flex-col items-center">
      {/* Header */}
      <div className="text-center max-w-2xl mb-12">
        <span className="px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider mb-3 inline-block">
          Simulador Normativo ACESS · MSP
        </span>
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mb-3">
          Auditoría 360° de Cumplimiento Sanitario
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-teal-500 to-cyan-500 mx-auto rounded-full mb-4" />
        <p className="text-slate-400 text-xs sm:text-sm font-light">
          Evalúa en 3 minutos el nivel de preparación técnica de tu consultorio, clínica o laboratorio frente a una inspección in-situ.
        </p>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 cols: Questions list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center pb-2">
            <span className="text-xs font-mono text-slate-400 uppercase">
              Responde las 9 preguntas de verificación:
            </span>
            <button
              onClick={resetAudit}
              className="text-[11px] font-mono text-slate-400 hover:text-white flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              Reiniciar
            </button>
          </div>

          {PREGUNTAS_AUDITORIA.map((q, idx) => {
            const resp = respuestas[q.id];
            return (
              <div
                key={q.id}
                className="p-5 rounded-2xl glass-card border border-white/10 hover:border-cyan-500/30 transition-all space-y-3"
              >
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-slate-900 border border-white/10 text-cyan-400 font-mono text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs sm:text-sm font-semibold text-white">
                        {q.titulo}
                      </h4>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {q.ponderacion} pts
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-light mt-1">
                      {q.descripcion}
                    </p>
                    <p className="text-[10px] font-mono text-cyan-400/80 mt-1">
                      Ref: {q.normativa}
                    </p>
                  </div>
                </div>

                {/* Response Options */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => handleSelect(q.id, 'si')}
                    className={`py-2 px-3 rounded-xl text-xs font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                      resp === 'si'
                        ? 'bg-emerald-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(16,185,129,0.35)]'
                        : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Sí Cumple</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelect(q.id, 'en_proceso')}
                    className={`py-2 px-3 rounded-xl text-xs font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                      resp === 'en_proceso'
                        ? 'bg-amber-400 text-slate-950 font-bold shadow-[0_0_15px_rgba(251,191,36,0.35)]'
                        : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>En Proceso</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelect(q.id, 'no')}
                    className={`py-2 px-3 rounded-xl text-xs font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                      resp === 'no'
                        ? 'bg-red-500 text-white font-bold shadow-[0_0_15px_rgba(239,68,68,0.35)]'
                        : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>No Cumple</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right 1 col: Live Scorecard */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-6">
            <div className="text-center">
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                Puntaje Global Estimado
              </span>
              <div className="mt-2 flex items-center justify-center">
                <span className={`font-display text-5xl sm:text-6xl font-extrabold ${status.color}`}>
                  {percentage}%
                </span>
              </div>
              <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden mt-3 border border-white/5">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 transition-all duration-500 rounded-full"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>

            {/* Diagnostic Box */}
            <div className={`p-4 rounded-2xl border ${status.bg} space-y-2`}>
              <div className="flex items-center gap-2">
                {status.icon}
                <span className={`font-display font-bold text-sm ${status.color}`}>
                  {status.badge}
                </span>
              </div>
              <p className="text-xs text-white font-semibold">
                {status.label}
              </p>
              <p className="text-[11px] text-slate-300 font-light leading-relaxed">
                {status.action}
              </p>
            </div>

            {/* Key breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Preguntas Respondidas:</span>
                <span className="font-mono text-white">
                  {Object.keys(respuestas).length} de {PREGUNTAS_AUDITORIA.length}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total Puntos Acumulados:</span>
                <span className="font-mono text-emerald-400 font-bold">
                  {currentScore} / {totalMaxScore} pts
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-2.5 pt-2">
              <a
                href="#expediente-section"
                className="w-full py-3.5 px-4 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 flex items-center justify-center gap-2 hover:opacity-95 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              >
                <span>Habilitar mi Permiso Ahora</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href={`https://wa.me/593999999999?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl font-mono text-xs uppercase tracking-wider glass-card text-white hover:border-cyan-400 flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5 text-cyan-400" />
                <span>Consultar Dudas con un Perito</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
