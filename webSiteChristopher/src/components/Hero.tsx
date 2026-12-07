import React, { useState } from 'react';
import { ArrowRight, CheckCircle, Shield, Award, Clock, FileCheck } from 'lucide-react';
import { ThreeCanvas } from './ThreeCanvas';

export const Hero: React.FC = () => {
  const [isIntroductionVisible, setIsIntroductionVisible] = useState(true);

  return (
    <section id="inicio" className="relative min-h-[88vh] w-full flex flex-col justify-center items-center text-center overflow-hidden pt-8 pb-16">
      {/* 3D Three.js Background canvas */}
      <ThreeCanvas className="opacity-45" />

      {/* Hero content container */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-8 flex flex-col items-center">
        <div id="presentacion-inicio" hidden={!isIntroductionVisible}>
          {/* Top pill badge */}
          <div className="inline-flex items-center space-x-2.5 px-4 py-1.5 rounded-full glass-card mb-6 border border-cyan-500/30">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span className="text-xs sm:text-sm font-mono uppercase tracking-widest text-slate-200">
              Habilitación Sanitaria Oficial ACESS · MSP · Bomberos
            </span>
          </div>

          {/* Main Title */}
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.08] max-w-4xl mx-auto">
            TU PERMISO DE FUNCIONAMIENTO <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              EN BUENAS MANOS
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base md:text-lg text-slate-300/90 max-w-2xl mx-auto mb-6 font-light leading-relaxed">
            Regularización técnica, planos sanitarios, protocolos de bioseguridad y gestión de expedientes
            para consultorios médicos, laboratorios clínicos, centros de especialidades y farmacias en todo el Ecuador.
          </p>
        </div>

        <button
          type="button"
          aria-controls="presentacion-inicio"
          aria-expanded={isIntroductionVisible}
          onClick={() => setIsIntroductionVisible((visible) => !visible)}
          className="mb-6 rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
        >
          {isIntroductionVisible ? 'Ocultar presentación' : 'Mostrar presentación'}
        </button>

        {/* Call to actions */}
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto justify-center items-center mb-14">
          <a
            href="#expediente-section"
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-mono font-bold text-xs sm:text-sm uppercase tracking-wider bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 hover:opacity-95 shadow-[0_0_30px_rgba(16,185,129,0.35)] transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            <span>Ingresar Expediente</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="#diagnostico"
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-mono font-semibold text-xs sm:text-sm uppercase tracking-wider glass-card text-white hover:border-cyan-400/60 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Auditoría 360° Gratuita</span>
          </a>
        </div>

        {/* Metric stats card */}
        <div className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 glass-card p-4 sm:p-6 rounded-2xl border border-white/10">
          <div className="flex flex-col items-center justify-center p-3 text-center border-r border-white/5 last:border-0">
            <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
              <FileCheck className="w-4 h-4" />
              <span className="font-display text-2xl sm:text-3xl font-bold">480+</span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              Permisos Emitidos
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-3 text-center border-r border-white/5 last:border-0">
            <div className="flex items-center gap-1.5 text-cyan-400 mb-1">
              <Award className="w-4 h-4" />
              <span className="font-display text-2xl sm:text-3xl font-bold">100%</span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              Tasa de Aprobación
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-3 text-center border-r border-white/5 last:border-0">
            <div className="flex items-center gap-1.5 text-teal-400 mb-1">
              <Shield className="w-4 h-4" />
              <span className="font-display text-2xl sm:text-3xl font-bold">0</span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              Clausuras o Multas
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-3 text-center">
            <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
              <Clock className="w-4 h-4" />
              <span className="font-display text-2xl sm:text-3xl font-bold">15-21</span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              Días Promedio Emisión
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
