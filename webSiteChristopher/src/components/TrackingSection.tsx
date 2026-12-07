import React, { useState, useEffect } from 'react';
import { Search, CheckCircle2, Clock, AlertCircle, Building2, MapPin, Calendar, QrCode, Phone, FileCheck } from 'lucide-react';
import { TrackingRecord, ExpedienteData } from '../types';
import { MOCK_TRACKING_DATA } from '../data/mockData';

interface TrackingSectionProps {
  initialCode?: string;
}

export const TrackingSection: React.FC<TrackingSectionProps> = ({ initialCode = '' }) => {
  const [searchQuery, setSearchQuery] = useState(initialCode);
  const [currentRecord, setCurrentRecord] = useState<TrackingRecord | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [availableRecords, setAvailableRecords] = useState<TrackingRecord[]>(MOCK_TRACKING_DATA);

  // Load any newly created expedientes from localStorage and merge
  useEffect(() => {
    try {
      const stored = localStorage.getItem('aprobacion_360_expedientes');
      if (stored) {
        const parsed: ExpedienteData[] = JSON.parse(stored);
        const mappedRecords: TrackingRecord[] = parsed.map((exp) => ({
          id: exp.id,
          codigoExpediente: exp.codigoExpediente,
          ruc: exp.ruc,
          razonSocial: exp.razonSocial,
          tipologia: exp.tipologia.replace('_', ' ').toUpperCase(),
          ciudad: `${exp.canton}, ${exp.provincia}`,
          fechaIngreso: exp.fechaCreacion,
          estadoActual: exp.estado,
          porcentaje: exp.estado === 'recibido' ? 25 : 60,
          ultimoHito: 'Expediente registrado en plataforma y turnado a auditoría preliminar',
          fechaEstimadaAprobacion: 'En cálculo (15 a 21 días)',
          pasos: [
            { nombre: '1. Recepción y Bóveda Documental', descripcion: 'Credenciales y recaudos cargados', completado: true, actual: false, fecha: exp.fechaCreacion },
            { nombre: '2. Auditoría Técnica de Planos', descripcion: 'Validación por ingenieros sanitarios', completado: false, actual: true, fecha: 'En curso' },
            { nombre: '3. Carga en Ventanilla ACESS', descripcion: 'Generación de orden de pago oficial', completado: false, actual: false },
            { nombre: '4. Inspección Sanitaria In-Situ', descripcion: 'Peritaje presencial de comisionados', completado: false, actual: false },
            { nombre: '5. Emisión de Permiso Definitivo', descripcion: 'Código QR y habilitación nacional', completado: false, actual: false },
          ],
        }));

        setAvailableRecords([...mappedRecords, ...MOCK_TRACKING_DATA]);
      }
    } catch {
      // storage fallback
    }
  }, []);

  // Update if initialCode prop changes
  useEffect(() => {
    if (initialCode) {
      setSearchQuery(initialCode);
      handleSearch(initialCode);
    } else {
      // Show first record by default as showcase
      setCurrentRecord(MOCK_TRACKING_DATA[0]);
    }
  }, [initialCode]);

  const handleSearch = (queryOverride?: string) => {
    const query = (queryOverride !== undefined ? queryOverride : searchQuery).trim().toLowerCase();
    setHasSearched(true);
    if (!query) {
      setCurrentRecord(null);
      return;
    }

    const found = availableRecords.find(
      (r) =>
        r.codigoExpediente.toLowerCase().includes(query) ||
        r.ruc.toLowerCase().includes(query) ||
        r.razonSocial.toLowerCase().includes(query)
    );

    setCurrentRecord(found || null);
  };

  const getStatusBadge = (estado: TrackingRecord['estadoActual']) => {
    switch (estado) {
      case 'aprobado':
        return { text: 'Permiso Emitido & Habilitado', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' };
      case 'inspeccion_programada':
        return { text: 'Inspección Sanitaria Agendada', color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/30' };
      case 'auditoria_documental':
        return { text: 'En Auditoría de Planos y POEs', color: 'text-amber-300', bg: 'bg-amber-500/10 border-amber-500/30' };
      default:
        return { text: 'Recepción & Cotejo Inicial', color: 'text-teal-400', bg: 'bg-teal-500/10 border-teal-500/30' };
    }
  };

  return (
    <section id="rastreador" className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-20 flex flex-col items-center">
      {/* Header */}
      <div className="text-center max-w-2xl mb-12">
        <span className="px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 text-xs font-mono font-bold uppercase tracking-wider mb-3 inline-block">
          Consulta Telemática 24/7
        </span>
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mb-3">
          Rastreador de Trámite en Tiempo Real
        </h2>
        <div className="w-20 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mx-auto rounded-full mb-4" />
        <p className="text-slate-400 text-xs sm:text-sm font-light">
          Ingresa tu número de Expediente (Ej: <span className="text-cyan-300 font-mono">EXP-2026-EC8942</span>) o número de RUC para consultar los avances de tu trámite.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="w-full max-w-2xl mb-10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl glass-card border border-white/15"
        >
          <div className="flex-1 flex items-center gap-3 px-4 py-2">
            <Search className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ingresa Expediente (EXP-...) o RUC (179...)"
              className="w-full bg-transparent text-white text-xs sm:text-sm outline-none placeholder:text-slate-500 font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-7 py-3 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:opacity-90 shadow-md transition-all shrink-0"
          >
            Buscar Trámite
          </button>
        </form>

        {/* Quick Demo links */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-[11px] font-mono text-slate-400">
          <span>Expedientes de prueba:</span>
          {availableRecords.slice(0, 3).map((rec) => (
            <button
              key={rec.codigoExpediente}
              onClick={() => {
                setSearchQuery(rec.codigoExpediente);
                handleSearch(rec.codigoExpediente);
              }}
              className="text-cyan-400 hover:underline bg-slate-900/60 px-2 py-0.5 rounded border border-white/5"
            >
              {rec.codigoExpediente}
            </button>
          ))}
        </div>
      </div>

      {/* Tracking Results Card */}
      {currentRecord ? (
        <div className="w-full glass-card p-6 sm:p-10 rounded-3xl border border-white/10 space-y-8 animate-fadeIn">
          {/* Top Status & Establishment Data */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center pb-6 border-b border-white/10 gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xl sm:text-2xl font-mono font-bold text-cyan-400">
                  {currentRecord.codigoExpediente}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${getStatusBadge(currentRecord.estadoActual).bg} ${getStatusBadge(currentRecord.estadoActual).color}`}>
                  {getStatusBadge(currentRecord.estadoActual).text}
                </span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                {currentRecord.razonSocial}
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2 font-mono">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  RUC: {currentRecord.ruc}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {currentRecord.ciudad}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Ingreso: {currentRecord.fechaIngreso}
                </span>
              </div>
            </div>

            {/* Progress Percentage Ring */}
            <div className="flex items-center gap-4 p-3 rounded-2xl bg-black/40 border border-white/5">
              <div className="text-right">
                <p className="text-[10px] font-mono text-slate-400 uppercase">Avance Global</p>
                <p className="text-2xl font-display font-extrabold text-emerald-400">
                  {currentRecord.porcentaje}%
                </p>
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-emerald-400 flex items-center justify-center font-mono text-xs text-white">
                {currentRecord.porcentaje}%
              </div>
            </div>
          </div>

          {/* Last Milestone Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-teal-950/40 to-slate-900 border border-teal-500/20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-teal-300">
                  Última Actualización Técnica:
                </span>
                <p className="text-xs sm:text-sm font-semibold text-white">
                  {currentRecord.ultimoHito}
                </p>
              </div>
            </div>
            <div className="hidden sm:block text-right">
              <span className="text-[10px] font-mono text-slate-400">Emisión Estimada:</span>
              <p className="text-xs font-mono font-bold text-cyan-300">
                {currentRecord.fechaEstimadaAprobacion}
              </p>
            </div>
          </div>

          {/* 5-Step Visual Timeline */}
          <div className="space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
              Ruta Crítica del Permiso Sanitario:
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {currentRecord.pasos.map((paso, idx) => {
                const isDone = paso.completado;
                const isCurrent = paso.actual;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                      isDone
                        ? 'bg-emerald-950/20 border-emerald-500/40 text-slate-300'
                        : isCurrent
                        ? 'bg-cyan-950/30 border-cyan-400 ring-1 ring-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
                        : 'bg-black/30 border-white/5 text-slate-500'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-mono uppercase text-slate-400">
                          Paso 0{idx + 1}
                        </span>
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : isCurrent ? (
                          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                        ) : (
                          <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                        )}
                      </div>

                      <h5 className={`text-xs font-bold mb-1 ${isCurrent ? 'text-white' : isDone ? 'text-slate-200' : 'text-slate-400'}`}>
                        {paso.nombre}
                      </h5>
                      <p className="text-[11px] font-light leading-relaxed">
                        {paso.descripcion}
                      </p>
                    </div>

                    {paso.fecha && (
                      <span className="text-[9px] font-mono text-cyan-400/80 mt-3 pt-2 border-t border-white/5 block">
                        {paso.fecha}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Contact Advisor Bar */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <span>Perito asignado: Ing. Carlos Viteri - Especialista en Normativa ACESS</span>
            </div>

            <a
              href={`https://wa.me/593992908881?text=${encodeURIComponent(
                `Hola, requiero consultar el estado de mi expediente ${currentRecord.codigoExpediente} (${currentRecord.razonSocial}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center gap-2 transition-all border border-slate-700"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Contactar a mi Asesor Técnico</span>
            </a>
          </div>
        </div>
      ) : hasSearched ? (
        <div className="p-8 rounded-3xl glass-card border border-red-500/30 text-center max-w-md">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h4 className="font-display font-bold text-white text-base mb-1">
            Expediente No Encontrado
          </h4>
          <p className="text-xs text-slate-400 mb-4">
            No encontramos registros con el identificador <span className="font-mono text-cyan-300 font-bold">{searchQuery}</span>. Verifica el RUC o registra un nuevo trámite.
          </p>
          <a
            href="#expediente-section"
            className="inline-block px-6 py-2.5 rounded-xl font-mono text-xs font-bold uppercase bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950"
          >
            Ingresar Nuevo Expediente
          </a>
        </div>
      ) : null}
    </section>
  );
};
