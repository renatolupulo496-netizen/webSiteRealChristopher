/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { ExpedienteForm } from './components/ExpedienteForm';
import { AuditCalculator } from './components/AuditCalculator';
import { TrackingSection } from './components/TrackingSection';
import { TariffCalculator } from './components/TariffCalculator';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { CustomCursor } from './components/CustomCursor';
import { ExpedienteData } from './types';
import { MessageCircle } from 'lucide-react';

export default function App() {
  const [selectedTrackingCode, setSelectedTrackingCode] = useState<string>('');

  const handleExpedienteCreated = (newExpediente: ExpedienteData) => {
    setSelectedTrackingCode(newExpediente.codigoExpediente);
  };

  const handleGoToTracking = (codigo: string) => {
    setSelectedTrackingCode(codigo);
    const element = document.getElementById('rastreador');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const whatsappEmergencyUrl =
    'https://wa.me/593999999999?text=' +
    encodeURIComponent('Hola Aprobación 360°, requiero asistencia técnica urgente para un establecimiento de salud.');

  return (
    <div className="relative min-h-screen bg-[#020408] text-slate-100 flex flex-col justify-between selection:bg-cyan-500 selection:text-black">
      {/* Custom Vector Cursor on fine pointers */}
      <CustomCursor />

      {/* Atmospheric radial gradient glow */}
      <div className="ambient-overlay" />

      {/* Content wrapper */}
      <div className="relative z-10 w-full flex flex-col flex-1">
        <Navbar />

        <main className="w-full flex-1">
          <Hero />
          <ServicesSection />
          <ExpedienteForm
            onExpedienteCreated={handleExpedienteCreated}
            onGoToTracking={handleGoToTracking}
          />
          <AuditCalculator />
          <TrackingSection initialCode={selectedTrackingCode} />
          <TariffCalculator />
          <FaqSection />
        </main>

        <Footer />
      </div>

      {/* Floating WhatsApp Quick Action Button */}
      <a
        href={whatsappEmergencyUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        className="fixed bottom-6 right-6 z-40 flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.5)] hover:scale-110 active:scale-95 transition-all group"
      >
        <MessageCircle className="w-7 h-7" />
        <span className="sr-only">WhatsApp</span>
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-400 text-[9px] font-bold text-slate-950 items-center justify-center">
            1
          </span>
        </span>
      </a>
    </div>
  );
}
