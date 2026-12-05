import React from 'react';
import { ArrowRight, CheckCircle, Shield, Award, Clock, FileCheck } from 'lucide-react';
import { ThreeCanvas } from './ThreeCanvas';

export const Hero: React.FC = () => {
  return (
    <section id="inicio" className="relative w-full flex flex-col justify-center items-center text-center overflow-hidden pt-5 pb-8 sm:pt-8 sm:pb-12">
      {/* 3D Three.js Background canvas */}
      <ThreeCanvas className="opacity-40" />

      {/* Hero content container */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-3 sm:px-6 flex flex-col items-center">
        {/* Top pill badge - Small and refined */}
        <div className="inline-flex items-center space-x-2 px-2.5 sm:px-3.5 py-1 rounded-full glass-card mb-2.5 sm:mb-3.5 border border-cyan-500/30 max-w-full">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
          <span className="text-[9px] sm:text-[11px] font-mono uppercase tracking-normal sm:tracking-wider text-slate-200 text-center truncate sm:whitespace-normal">
            Habilitación Sanitaria Oficial ACESS · MSP · Bomberos
          </span>
        </div>

        {/* Main Title - Letras más chiquitas, sutiles y elegantes */}
        <h1 className="font-display text-xs xs:text-[13px] sm:text-sm md:text-base font-bold tracking-wider uppercase text-white mb-2 sm:mb-2.5 leading-relaxed max-w-xl px-2 text-center">
          <span className="whitespace-nowrap">TU PERMISO DE FUNCIONAMIENTO</span>{' '}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent whitespace-nowrap block xs:inline mt-0.5 xs:mt-0">
            · EN BUENAS MANOS
          </span>
        </h1>

        {/* Subtitle - Clean compact text */}
        <p className="text-[10px] sm:text-xs text-slate-400 max-w-lg mb-3.5 sm:mb-5 font-light leading-relaxed px-2 text-center">
          Regularización técnica, planos sanitarios, protocolos de bioseguridad y gestión de expedientes
          para consultorios, centros médicos y farmacias en todo el Ecuador.
        </p>

        {/* Call to actions - Compact and centered */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 w-full sm:w-auto justify-center items-center mb-6 sm:mb-8 px-2">
          <a
            href="#mesa-de-trabajo"
            className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 hover:opacity-95 shadow-[0_0_25px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-1.5 text-center"
          >
            <span>Mesa de Trabajo (10 Áreas)</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </a>
          <a
            href="https://wa.me/593999999999?text=Hola%20Aprobaci%C3%B3n%20360%C2%B0%2C%20deseo%20asesor%C3%ADa%20t%C3%A9cnica%20directa%20para%20obtener%20el%20permiso%20sanitario%20de%20mi%20establecimiento."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-mono font-semibold text-xs uppercase tracking-wider glass-card text-white hover:border-cyan-400/60 transition-all flex items-center justify-center gap-1.5 text-center"
          >
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Asesoría por WhatsApp</span>
          </a>
        </div>

        {/* Metric stats card - Optimized for 2-column mobile and 4-column desktop */}
        <div className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 glass-card p-3 sm:p-6 rounded-2xl border border-white/10">
          <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 text-center border-r border-b sm:border-b-0 border-white/10">
            <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
              <FileCheck className="w-4 h-4 shrink-0" />
              <span className="font-display text-xl sm:text-3xl font-bold">480+</span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-mono text-slate-400 uppercase tracking-normal sm:tracking-wider leading-tight">
              Permisos Emitidos
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 text-center border-b sm:border-b-0 sm:border-r border-white/10">
            <div className="flex items-center gap-1.5 text-cyan-400 mb-1">
              <Award className="w-4 h-4 shrink-0" />
              <span className="font-display text-xl sm:text-3xl font-bold">100%</span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-mono text-slate-400 uppercase tracking-normal sm:tracking-wider leading-tight">
              Tasa Aprobación
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 text-center border-r border-white/10">
            <div className="flex items-center gap-1.5 text-teal-400 mb-1">
              <Shield className="w-4 h-4 shrink-0" />
              <span className="font-display text-xl sm:text-3xl font-bold">0</span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-mono text-slate-400 uppercase tracking-normal sm:tracking-wider leading-tight">
              Clausuras / Multas
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 text-center">
            <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
              <Clock className="w-4 h-4 shrink-0" />
              <span className="font-display text-xl sm:text-3xl font-bold">15-21</span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-mono text-slate-400 uppercase tracking-normal sm:tracking-wider leading-tight">
              Días Promedio
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
