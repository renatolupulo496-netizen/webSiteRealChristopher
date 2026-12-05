import React from 'react';
import { ShieldCheck, MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer id="contacto" className="w-full bg-[#010204] border-t border-white/10 pt-16 pb-12 relative z-10">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Brand & Bio */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-display text-lg font-extrabold tracking-wider text-white">
                APROBACIÓN <span className="text-cyan-400">360°</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              Consultora técnica líder en regularización, acreditación y gestión de permisos sanitarios oficiales para el sector salud y farmacéutico en el Ecuador.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Garantía de Aprobación 100%</span>
            </div>
          </div>

          {/* Col 2: Sedes & Ciudades */}
          <div className="space-y-3 text-xs">
            <h4 className="font-mono text-xs uppercase tracking-wider text-white font-bold">
              Cobertura Nacional
            </h4>
            <ul className="space-y-2 text-slate-400 font-light">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>Quito: Av. de los Shyris y Naciones Unidas, Edif. Alianza Médica.</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>Guayaquil: Av. Francisco de Orellana, World Trade Center, Torre A.</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>Cuenca: Av. Remigio Crespo y Federico Proaño.</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>Ambato & Santo Domingo: Asistencia técnica zonal.</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Enlaces Institucionales */}
          <div className="space-y-3 text-xs">
            <h4 className="font-mono text-xs uppercase tracking-wider text-white font-bold">
              Portales Estatales
            </h4>
            <ul className="space-y-2 text-slate-400 font-mono text-[11px]">
              <li>
                <a
                  href="http://www.calidadsalud.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400" />
                  <span>ACESS - Aseguramiento de Calidad</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.salud.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400" />
                  <span>Ministerio de Salud Pública (MSP)</span>
                </a>
              </li>
              <li>
                <a
                  href="https://sri.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400" />
                  <span>SRI en Línea</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.ambiente.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400" />
                  <span>MAATE - SUIA Desechos Peligrosos</span>
                </a>
              </li>
              <li>
                <a
                  href="https://controlsanitario.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400" />
                  <span>ARCSA - Regulación y Control</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Horario & Contacto */}
          <div className="space-y-3 text-xs">
            <h4 className="font-mono text-xs uppercase tracking-wider text-white font-bold">
              Atención Técnica Inmediata
            </h4>
            <div className="space-y-2 text-slate-400 font-light">
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-mono">+593 99 999 9999 / (02) 290-0000</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="font-mono">expedientes@aprobacion360.ec</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span>Lunes a Viernes: 08:00 - 18:00</span>
              </p>
            </div>

            <div className="pt-2">
              <a
                href="https://wa.me/593999999999?text=Hola,%20solicito%20asistencia%20t%C3%A9cnica."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider bg-slate-900 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10 flex items-center justify-center gap-1.5 transition-all"
              >
                <span>Guardia de Urgencias 24/7</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-500 font-mono gap-3 text-center sm:text-left">
          <p>© 2026 Aprobación 360° | Ambiente · Salud · Seguridad. Todos los derechos reservados.</p>
          <p>
            Tratamiento de credenciales protegido bajo estándares de confidencialidad médica y secreto profesional.
          </p>
        </div>
      </div>
    </footer>
  );
};
