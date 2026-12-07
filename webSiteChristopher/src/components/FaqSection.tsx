import React, { useState } from 'react';
import { ChevronDown, HelpCircle, PhoneCall } from 'lucide-react';

interface FaqItem {
  pregunta: string;
  respuesta: string;
  categoria: string;
}

const FAQS: FaqItem[] = [
  {
    pregunta: '¿Qué es el Unicódigo del establecimiento y cómo saber si ya cuento con uno?',
    respuesta:
      'El Unicódigo es un identificador alfanumérico único (por ejemplo: 17D01-004521) que la Autoridad Sanitaria (MSP / ACESS) asigna a cada infraestructura de salud en el Registro Nacional. Si tu consultorio o clínica ya obtuvo un permiso en años anteriores, tu Unicódigo aparece en la esquina superior del certificado o en el sistema telemático con tu RUC. Si abres por primera vez, el trámite es de Nuevo Registro y se te creará uno nuevo.',
    categoria: 'General',
  },
  {
    pregunta: '¿Qué sucede si mi permiso de funcionamiento ya venció? ¿Puedo ser clausurado?',
    respuesta:
      'De acuerdo con la Ley Orgánica de Salud (LOS), los permisos de funcionamiento tienen vigencia de un año fiscal. Operar con el permiso caducado expone al establecimiento a multas de hasta cinco salarios básicos (SBU) o a sellos de clausura preventiva durante inspecciones de rutina. En Aprobación 360° gestionamos renovaciones urgentes ingresando la orden para obtener el salvoconducto de trámite en curso.',
    categoria: 'Sanciones & Legal',
  },
  {
    pregunta: '¿Cuáles son las observaciones técnicas más comunes en la inspección de ACESS?',
    respuesta:
      'Las observaciones no conformes más habituales son: 1) Falta de bitácora o cintas testigo en el equipo de esterilización (autoclave/pupinel); 2) Guardianes de cortopunzantes llenos a más del 75% o sin rotulación de fecha; 3) Ausencia de lavamanos con accionamiento no manual (codo, pedal o sensor); 4) Medicamentos de botiquín o reactivos caducados; 5) Personal de salud sin registro activo en SENESCYT.',
    categoria: 'Inspección',
  },
  {
    pregunta: '¿Es obligatorio el contrato con un gestor ambiental de desechos peligrosos?',
    respuesta:
      'Sí. Todo generador de desechos sanitarios (infecciosos, biológicos o cortopunzantes) debe contar con el Registro de Generador en el MAATE (SUIA) y mantener contrato vigente con una empresa gestora autorizada que emita manifiestos de recolección y custodia final.',
    categoria: 'Ambiente & Desechos',
  },
  {
    pregunta: '¿Necesito permiso del Cuerpo de Bomberos si mi consultorio está dentro de un edificio médico?',
    respuesta:
      'Sí. Aunque el edificio matriz cuente con permiso global para áreas comunales, cada RUC o establecimiento independiente debe contar con su propio Visto Bueno de Bomberos (ENGRIS), inspección de extintor propio dentro del consultorio, detector de humo y señalética reglamentaria.',
    categoria: 'Bomberos',
  },
  {
    pregunta: '¿Qué garantía me brinda Aprobación 360° durante todo el proceso?',
    respuesta:
      'Brindamos garantía técnica de aprobación total (100%). Nuestros ingenieros sanitarios y arquitectos realizan un simulacro previo de inspección in-situ, subsanando cualquier brecha antes de que llegue el funcionario público. Además, te acompañamos presencial o telemáticamente el día de la inspección técnica.',
    categoria: 'Garantía',
  },
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="w-full max-w-4xl mx-auto px-4 sm:px-8 py-20 flex flex-col items-center">
      <div className="text-center max-w-2xl mb-12">
        <span className="px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider mb-3 inline-block">
          Resolución de Dudas
        </span>
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mb-3">
          Preguntas Frecuentes sobre Permisos ACESS
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-teal-500 to-cyan-500 mx-auto rounded-full mb-4" />
        <p className="text-slate-400 text-xs sm:text-sm font-light">
          Normativa sanitaria, inspecciones, requisitos arquitectónicos y prevención de clausuras.
        </p>
      </div>

      <div className="w-full space-y-3.5">
        {FAQS.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className={`rounded-2xl transition-all border ${
                isOpen
                  ? 'glass-card border-cyan-500/40 shadow-[0_10px_30px_rgba(6,182,212,0.15)]'
                  : 'bg-black/40 border-white/10 hover:border-slate-700'
              }`}
            >
              <button
                onClick={() => toggle(idx)}
                className="w-full p-5 sm:p-6 text-left flex justify-between items-center gap-4 focus:outline-none"
              >
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                  <span className="text-xs sm:text-sm font-bold text-white leading-snug">
                    {faq.pregunta}
                  </span>
                </div>
                <div
                  className={`w-7 h-7 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center shrink-0 transition-transform duration-300 ${
                    isOpen ? 'rotate-180 bg-cyan-500/20 text-cyan-400' : 'text-slate-400'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </button>

              {isOpen && (
                <div className="px-5 sm:px-6 pb-6 pt-1 text-xs text-slate-300 font-light leading-relaxed border-t border-white/5 animate-fadeIn">
                  <p>{faq.respuesta}</p>
                  <span className="inline-block mt-3 text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">
                    Categoría: {faq.categoria}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Direct assistance prompt */}
      <div className="mt-10 p-6 rounded-2xl glass-card border border-white/10 w-full flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-white">
            ¿Tienes un caso regulatorio especial o acta de inspección pendiente?
          </h4>
          <p className="text-xs text-slate-400 font-light mt-0.5">
            Analizamos tu situación jurídica y técnica sin costo en menos de 2 horas.
          </p>
        </div>
        <a
          href="https://wa.me/593992908881?text=Hola,%20tengo%20un%20caso%20especial%20con%20ACESS%20y%20necesito%20asesor%C3%ADa%20t%C3%A9cnica."
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 px-6 py-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 flex items-center gap-2 hover:opacity-90 shadow-md"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Consultar Caso Urgente</span>
        </a>
      </div>
    </section>
  );
};
