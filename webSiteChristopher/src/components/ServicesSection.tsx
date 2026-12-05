import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, X, Stethoscope, FlaskConical, ShieldAlert, Building2, Pill, AlertOctagon } from 'lucide-react';

interface ServiceDetail {
  id: string;
  icon: React.ReactNode;
  iconBg: string;
  borderColor: string;
  title: string;
  tag: string;
  summary: string;
  requisitosClave: string[];
  entregables: string[];
  normativa: string;
}

const SERVICIOS: ServiceDetail[] = [
  {
    id: 'consultorios',
    icon: <Stethoscope className="w-6 h-6 text-emerald-400" />,
    iconBg: 'bg-emerald-500/10 border-emerald-500/30',
    borderColor: 'border-emerald-500/30 hover:border-emerald-400/60',
    title: 'Consultorios Médicos & Odontológicos',
    tag: 'Tipología Básica & Especialidades',
    summary:
      'Habilitación completa de áreas de consulta clínica, ginecológica, odontológica y estética. Levantamiento de planos, manuales de esterilización y gestión de desechos biológicos.',
    requisitosClave: [
      'Área de consulta mínima de 12 m² con lavamanos no manual',
      'Baño exclusivo para pacientes con dispensadores herméticos',
      'Protocolos de bioseguridad y bitácora de autoclave / pupinel',
      'Contenedor rígido de guardianes cortopunzantes al 75%',
    ],
    entregables: [
      'Plano acotado de distribución sanitaria 1:50',
      'Cartera de Servicios y Flujograma de Atención Médica',
      'Plan simplificado de gestión de desechos bioinfecciosos',
      'Ingreso oficial en ventanilla ACESS y acompañamiento en inspección',
    ],
    normativa: 'Acuerdo Ministerial 00038 / Resolución ACESS-2023-0004',
  },
  {
    id: 'laboratorios',
    icon: <FlaskConical className="w-6 h-6 text-teal-400" />,
    iconBg: 'bg-teal-500/10 border-teal-500/30',
    borderColor: 'border-teal-500/30 hover:border-teal-400/60',
    title: 'Laboratorios Clínicos (LAC I, II, III)',
    tag: 'Bioanálisis & Patología',
    summary:
      'Bioseguridad en áreas críticas de toma de muestras, microbiología y química sanguínea. Cadena de frío, hojas de vida de analizadores y calibración técnica reglamentaria.',
    requisitosClave: [
      'Separación física estricta entre área administrativa, toma y proceso',
      'Cadena de custodia de muestras y monitoreo continuo de temperatura',
      'Doble tacho normado y contrato vigente de gestor ambiental MAATE',
      'Certificados de calibración metrológica de analizadores y centrífugas',
    ],
    entregables: [
      'Plan de Contingencia de Derrames Biológicos',
      'Manual de Procedimientos Operativos Estandarizados (POEs)',
      'Hojas de vida de equipos y bitácoras de control de calidad interno',
      'Expediente completo para habilitación LAC Nivel 1, 2 o 3',
    ],
    normativa: 'Norma Técnica de Laboratorios Clínicos MSP / ACESS',
  },
  {
    id: 'seguridad_ambiente',
    icon: <ShieldAlert className="w-6 h-6 text-cyan-400" />,
    iconBg: 'bg-cyan-500/10 border-cyan-500/30',
    borderColor: 'border-cyan-500/30 hover:border-cyan-400/60',
    title: 'Seguridad contra Incendios & Ambiente',
    tag: 'Bomberos & MAATE',
    summary:
      'Inspección y visto bueno del Cuerpo de Bomberos, cálculo de extintores, señalética fotoluminiscente y registro de generador de desechos en el SUIA.',
    requisitosClave: [
      'Cálculo de carga de fuego y dotación de extintores PQS/CO2',
      'Luces de emergencia autónomas en pasillos y salidas',
      'Registro SUIA emitido por el Ministerio del Ambiente',
      'Plan de evacuación y conformación de brigadas de emergencia',
    ],
    entregables: [
      'Plan de Emergencia y Autoprotección con sello profesional',
      'Plano de señalización, evacuación y ubicación de extintores',
      'Permiso Anual de Funcionamiento de Bomberos (ENGRIS)',
      'Manifiestos y bitácora de entrega de desechos peligrosos',
    ],
    normativa: 'Reglamento de Prevención de Incendios / COA Ambiental',
  },
  {
    id: 'centros_medicos',
    icon: <Building2 className="w-6 h-6 text-emerald-400" />,
    iconBg: 'bg-emerald-500/10 border-emerald-500/30',
    borderColor: 'border-emerald-500/30 hover:border-emerald-400/60',
    title: 'Centros Médicos & Hospitales del Día',
    tag: 'Alta Complejidad Ambulatoria',
    summary:
      'Habilitación de quirófanos de cirugía menor, salas de recuperación, botiquín de emergencias con carro de paro y validación de gases medicinales.',
    requisitosClave: [
      'Áreas asépticas con presión positiva y filtros de aire normados',
      'Carro de paro equipado con desfibrilador y medicamentos vigentes',
      'Central de esterilización con circuito unidireccional sucio/limpio',
      'Generador eléctrico de respaldo (Planta de emergencia automática)',
    ],
    entregables: [
      'Juego completo de planos arquitectónicos, hidrosanitarios y eléctricos',
      'Manual de bioseguridad hospitalaria y control de infecciones',
      'Auditoría previa in-situ tipo simulacro de inspección ACESS',
      'Acompañamiento técnico legal hasta la entrega del permiso',
    ],
    normativa: 'Norma de Hospitales del Día y Quirófanos Ambulatorios',
  },
  {
    id: 'farmacias',
    icon: <Pill className="w-6 h-6 text-teal-400" />,
    iconBg: 'bg-teal-500/10 border-teal-500/30',
    borderColor: 'border-teal-500/30 hover:border-teal-400/60',
    title: 'Farmacias & Distribuidoras de Dispositivos',
    tag: 'Control ARCSA & ACESS',
    summary:
      'Certificación de Buenas Prácticas de Almacenamiento, Distribución y Transporte (BPADT). Control de psicotrópicos, cadena de frío y recepción técnica.',
    requisitosClave: [
      'Termohigrómetros calibrados para control de temperatura (15-25°C)',
      'Estanterías inoxidables elevadas a mínimo 15 cm del suelo',
      'Área de cuarentena y medicamentos dados de baja o caducados',
      'Kardex y libro de control de medicamentos psicotrópicos',
    ],
    entregables: [
      'Manual de BPADT y Procedimientos Operativos ARCSA',
      'Contratos de Regente Farmacéutico / Bioquímico',
      'Permiso de funcionamiento ARCSA y Patente Municipal',
      'Auditoría de rotulado y registros sanitarios de productos',
    ],
    normativa: 'Resolución ARCSA-DE-002 / Ley Orgánica de Salud',
  },
  {
    id: 'subsanaciones',
    icon: <AlertOctagon className="w-6 h-6 text-cyan-400" />,
    iconBg: 'bg-cyan-500/10 border-cyan-500/30',
    borderColor: 'border-cyan-500/30 hover:border-cyan-400/60',
    title: 'Subsanación Urgente & Levantamiento de Clausuras',
    tag: 'Respuesta Inmediata 24-48h',
    summary:
      'Atención jurídica y técnica de contingencias sanitarias por observaciones de inspección in situ, clausuras preventivas o multas de ACESS y Bomberos.',
    requisitosClave: [
      'Análisis inmediato del acta de inspección o pliego de cargos',
      'Corrección de observaciones no conformes de infraestructura en 72h',
      'Escrito de descargo y solicitud formal de reinspección técnica',
      'Adecuación exprés de señalética, extintores y bitácoras',
    ],
    entregables: [
      'Informe técnico de cumplimiento y subsanación de observaciones',
      'Acompañamiento en el peritaje de reapertura oficial',
      'Blindaje regulatorio para evitar reincidencia o sanciones pecuniarias',
      'Emisión definitiva del permiso sanitario levantando sellos',
    ],
    normativa: 'Código Orgánico Administrativo / COA / Art. 180 LOS',
  },
];

export const ServicesSection: React.FC = () => {
  const [selectedService, setSelectedService] = useState<ServiceDetail | null>(null);

  return (
    <section id="servicios" className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-20 flex flex-col items-center">
      {/* Header */}
      <div className="text-center max-w-2xl mb-14">
        <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider mb-3 inline-block">
          Áreas de Cobertura Integral
        </span>
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mb-3">
          Especialidades Sanitarias & Regulatorias
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-emerald-500 to-cyan-500 mx-auto rounded-full mb-4" />
        <p className="text-slate-400 text-xs sm:text-sm font-light">
          Adecuamos la infraestructura documental, arquitectónica y operativa a las exigencias normativas vigentes en Ecuador.
        </p>
      </div>

      {/* Grid of 6 services */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
        {SERVICIOS.map((item) => (
          <div
            key={item.id}
            className={`glass-card p-6 sm:p-7 rounded-2xl flex flex-col justify-between group transition-all duration-300 border ${item.borderColor}`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${item.iconBg} group-hover:scale-110 transition-transform`}>
                  {item.icon}
                </div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 bg-slate-900/60 px-2.5 py-1 rounded-md border border-white/5">
                  {item.tag}
                </span>
              </div>

              <h3 className="font-display text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                {item.title}
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-6 font-light">
                {item.summary}
              </p>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between">
              <button
                onClick={() => setSelectedService(item)}
                className="text-xs font-mono uppercase tracking-wider text-cyan-400 hover:text-cyan-300 flex items-center gap-1 group/btn"
              >
                <span>Ver Requisitos</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
              </button>

              <a
                href="#expediente-section"
                className="text-xs font-mono uppercase tracking-wider text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                Tramitar →
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Detail Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-8 border border-cyan-500/30 relative">
            <button
              onClick={() => setSelectedService(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${selectedService.iconBg}`}>
                {selectedService.icon}
              </div>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                  {selectedService.tag}
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {selectedService.title}
                </h3>
              </div>
            </div>

            <p className="text-slate-300 text-xs sm:text-sm mb-6 leading-relaxed">
              {selectedService.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10">
                <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider mb-3">
                  Requisitos Clave Inspección
                </h4>
                <ul className="space-y-2">
                  {selectedService.requisitosClave.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10">
                <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-3">
                  Entregables de Aprobación 360°
                </h4>
                <ul className="space-y-2">
                  {selectedService.entregables.map((ent, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{ent}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-black/40 border border-white/5 mb-6 text-xs text-slate-400 flex items-center justify-between">
              <span className="font-mono text-[11px] text-slate-500 uppercase">Base Legal Vigente:</span>
              <span className="font-mono text-[11px] text-cyan-300">{selectedService.normativa}</span>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setSelectedService(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-mono uppercase bg-slate-800 text-slate-300 hover:text-white"
              >
                Cerrar
              </button>
              <a
                href="#expediente-section"
                onClick={() => setSelectedService(null)}
                className="px-6 py-2.5 rounded-xl text-xs font-mono font-bold uppercase bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 hover:opacity-90"
              >
                Iniciar Expediente para este Servicio
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
