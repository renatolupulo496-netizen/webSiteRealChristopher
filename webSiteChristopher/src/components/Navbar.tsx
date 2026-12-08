import React, { useState } from 'react';
import { ShieldCheck, Menu, X, FileText, PhoneCall, Search } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const whatsappUrl =
    'https://wa.me/593992908881?text=' +
    encodeURIComponent(
      'Hola Aprobación 360°, requiero asesoría técnica para la regularización y permiso de funcionamiento sanitario de mi establecimiento.'
    );

  return (
    <header className="sticky top-0 z-50 w-full bg-[#020408]/90 backdrop-blur-xl border-b border-white/10 transition-all">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex justify-between items-center gap-4">
        {/* Logo */}
        <a href="#inicio" className="flex shrink-0 items-center space-x-3 group">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 group-hover:border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)] transition-all">
            <ShieldCheck className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="text-left">
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-wider text-white">
              APROBACIÓN <span className="text-cyan-400">360°</span>
            </span>
            <p className="text-[9px] font-mono tracking-widest text-slate-400 uppercase">
              Ambiente · Salud · Seguridad
            </p>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav aria-label="Menú principal" className="hidden lg:flex flex-wrap justify-center items-center gap-x-5 gap-y-2 text-xs font-mono uppercase tracking-widest text-slate-300">
          <a href="#servicios" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5">
            Servicios
          </a>
          <a href="#expediente-section" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            Expediente
          </a>
          <a href="/registro-establecimiento.html" className="hover:text-emerald-300 transition-colors">
            Registrar establecimiento
          </a>
          <a href="/establecimientos.html" className="hover:text-emerald-300 transition-colors">
            Mi establecimiento
          </a>
          <a href="#rastreador" className="hover:text-teal-300 transition-colors flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-teal-400" />
            Rastrear Trámite
          </a>
        </nav>

        {/* CTA and Mobile Hamburger */}
        <div className="flex shrink-0 items-center space-x-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] hover:scale-105 active:scale-95 transition-all"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            Contáctanos
          </a>

          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="menu-movil"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="lg:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <nav id="menu-movil" aria-label="Menú principal" hidden={!mobileMenuOpen} className="lg:hidden px-6 py-6 bg-[#030712] border-b border-white/10 space-y-4 font-mono text-xs uppercase tracking-wider">
        <a
          href="#servicios"
          onClick={() => setMobileMenuOpen(false)}
          className="block py-2 text-slate-300 hover:text-cyan-400 border-b border-white/5"
        >
          1. Servicios Especializados
        </a>
        <a
          href="#expediente-section"
          onClick={() => setMobileMenuOpen(false)}
          className="block py-2 text-emerald-400 font-bold border-b border-white/5"
        >
          2. Ingresar Expediente & Bóveda
        </a>
        <a
          href="/registro-establecimiento.html"
          className="block py-2 text-slate-300 hover:text-emerald-300 border-b border-white/5"
        >
          Registrar establecimiento
        </a>
        <a
          href="/establecimientos.html"
          className="block py-2 text-slate-300 hover:text-emerald-300 border-b border-white/5"
        >
          Mi establecimiento
        </a>
        <a
          href="#rastreador"
          onClick={() => setMobileMenuOpen(false)}
          className="block py-2 text-slate-300 hover:text-teal-400 border-b border-white/5"
        >
          3. Rastrear Expediente
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setMobileMenuOpen(false)}
          className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg text-center"
        >
          <PhoneCall className="w-4 h-4" />
          Contáctanos
        </a>
      </nav>
    </header>
  );
};
