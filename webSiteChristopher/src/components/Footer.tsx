import React from 'react';
import { ShieldCheck, MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer id="contacto" className="w-full bg-[#010204] border-t border-white/10 pt-10 sm:pt-16 pb-8 sm:pb-12 relative z-10">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-8 text-center flex flex-col items-center">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8 sm:mb-12 w-full text-center">
          {/* Col 1: Brand & Bio */}
          <div className="space-y-3 sm:space-y-4 flex flex-col items-center text-center">
            <div className="flex items-center justify-center space-x-2.5">
              <div className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 text-emerald-400">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="font-display text-base sm:text-lg font-extrabold tracking-wider text-white">
                APROBACIÓN <span className="text-cyan-400">360°</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 font-light leading-relaxed max-w-xs mx-auto text-center px-1">
              Consultora técnica líder en regularización, acreditación y gestión de permisos sanitarios oficiales para el sector salud y farmacéutico en el Ecuador.
            </p>
            <div className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] sm:text-[11px] font-mono mx-auto">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Garantía de Aprobación 100%</span>
            </div>
          </div>

          {/* Col 2: Sedes & Ciudades */}
          <div className="space-y-2.5 sm:space-y-3 text-xs flex flex-col items-center text-center">
            <h4 className="font-mono text-xs uppercase tracking-wider text-white font-bold text-center">
              Cobertura Nacional
            </h4>
            <ul className="space-y-2 text-slate-400 font-light text-center text-xs">
              <li className="flex items-center justify-center gap-1.5 text-center">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Quito: Av. de los Shyris y NNUU</span>
              </li>
              <li className="flex items-center justify-center gap-1.5 text-center">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Guayaquil: WTC, Torre A</span>
              </li>
              <li className="flex items-center justify-center gap-1.5 text-center">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Cuenca: Av. Remigio Crespo</span>
              </li>
              <li className="flex items-center justify-center gap-1.5 text-center">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Ambato & Santo Domingo</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Enlaces Institucionales */}
          <div className="space-y-2.5 sm:space-y-3 text-xs flex flex-col items-center text-center">
            <h4 className="font-mono text-xs uppercase tracking-wider text-white font-bold text-center">
              Portales Estatales
            </h4>
            <ul className="space-y-1.5 sm:space-y-2 text-slate-400 font-mono text-[11px] flex flex-col items-center text-center">
              <li>
                <a
                  href="http://www.calidadsalud.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>ACESS - Calidad en Salud</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.salud.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>Ministerio de Salud Pública</span>
                </a>
              </li>
              <li>
                <a
                  href="https://sri.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>SRI en Línea</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.ambiente.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>MAATE - SUIA Desechos</span>
                </a>
              </li>
              <li>
                <a
                  href="https://controlsanitario.gob.ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>ARCSA - Control Sanitario</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Horario & Contacto */}
          <div className="space-y-2.5 sm:space-y-3 text-xs flex flex-col items-center text-center">
            <h4 className="font-mono text-xs uppercase tracking-wider text-white font-bold text-center">
              Atención Técnica Inmediata
            </h4>
            <div className="space-y-2 text-slate-400 font-light flex flex-col items-center text-center px-1">
              <p className="flex items-center justify-center gap-1.5 text-center">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-mono text-xs break-all">+593 99 999 9999 / (02) 290-0000</span>
              </p>
              <p className="flex items-center justify-center gap-1.5 text-center">
                <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="font-mono text-xs break-all">expedientes@aprobacion360.ec</span>
              </p>
              <p className="flex items-center justify-center gap-1.5 text-center">
                <Clock className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span className="text-xs">Lunes a Viernes: 08:00 - 18:00</span>
              </p>
            </div>

            <div className="pt-1.5 w-full flex justify-center">
              <a
                href="https://wa.me/593999999999?text=Hola,%20solicito%20asistencia%20t%C3%A9cnica."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full max-w-[220px] py-2.5 px-4 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider bg-slate-900 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10 flex items-center justify-center gap-1.5 transition-all mx-auto"
              >
                <span>Guardia Urgencias 24/7</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal bar */}
        <div className="pt-6 sm:pt-8 border-t border-white/5 flex flex-col items-center justify-center text-[10px] sm:text-[11px] text-slate-500 font-mono gap-1.5 sm:gap-2 text-center w-full px-2">
          <p>© 2026 Aprobación 360° | Ambiente · Salud · Seguridad. Todos los derechos reservados.</p>
          <p className="text-slate-600 max-w-xl mx-auto leading-relaxed">
            Tratamiento de credenciales protegido bajo estándares de confidencialidad médica y secreto profesional.
          </p>
        </div>
      </div>
    </footer>
  );
};
