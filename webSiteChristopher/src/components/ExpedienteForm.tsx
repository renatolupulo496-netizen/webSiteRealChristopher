import React, { useState, useMemo } from 'react';
import {
  Shield,
  Lock,
  Eye,
  EyeOff,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  Trash2,
  HelpCircle,
  Sparkles,
  Info,
} from 'lucide-react';
import { TipologiaSanitaria, TipoTramite, ExpedienteData } from '../types';
import { CREDENCIALES_DEFAULT, DOCUMENTOS_REGISTRO } from '../data/mockData';
import { ExpedienteSuccessModal } from './ExpedienteSuccessModal';

interface ExpedienteFormProps {
  onExpedienteCreated?: (expediente: ExpedienteData) => void;
  onGoToTracking?: (codigo: string) => void;
}

export const ExpedienteForm: React.FC<ExpedienteFormProps> = ({
  onExpedienteCreated,
  onGoToTracking,
}) => {
  // Step 1 states
  const [tipoTramite, setTipoTramite] = useState<TipoTramite>('nuevo');
  const [unicodigo, setUnicodigo] = useState('');
  const [ruc, setRuc] = useState('');
  const [razonSocial, setRazonSocial] = useState('');
  const [nombreComercial, setNombreComercial] = useState('');
  const [representanteLegal, setRepresentanteLegal] = useState('');
  const [cedulaRepresentante, setCedulaRepresentante] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [provincia, setProvincia] = useState('Pichincha');
  const [canton, setCanton] = useState('Quito');
  const [direccion, setDireccion] = useState('');
  const [tipologia, setTipologia] = useState<TipologiaSanitaria>('consultorio');

  // Step 2 states: 10 Credentials
  const [credenciales, setCredenciales] = useState<Record<string, { user: string; pass: string }>>({
    sri: { user: '', pass: '' },
    acess: { user: '', pass: '' },
    bomberos: { user: '', pass: '' },
    municipio: { user: '', pass: '' },
    sas: { user: '', pass: '' },
    maate: { user: '', pass: '' },
    senescyt: { user: '', pass: '' },
    arcsa: { user: '', pass: '' },
    sut: { user: '', pass: '' },
    firma_electronica: { user: '', pass: '' },
  });
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [delegarClavesAlPerito, setDelegarClavesAlPerito] = useState(false);

  // Step 3 states: Files
  const [documentosCargados, setDocumentosCargados] = useState<
    Record<string, { fileName: string; fileSize: string; uploadedAt: string }>
  >({});

  // Active Tab/Step within the form for better focus
  const [activeTab, setActiveTab] = useState<'registro' | 'boveda' | 'documentos'>('registro');

  // Success Modal
  const [submittedExpediente, setSubmittedExpediente] = useState<ExpedienteData | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Filter documents based on tipologia and tipoTramite
  const documentosVisibles = useMemo(() => {
    return DOCUMENTOS_REGISTRO.filter((doc) => {
      // If it's renewal only, verify
      if (doc.aplicaRenovacionSolo && tipoTramite !== 'renovacion') {
        return false;
      }
      return doc.minTipologia.includes(tipologia);
    });
  }, [tipologia, tipoTramite]);

  const totalRequeridos = documentosVisibles.length;
  const totalSubidos = Object.keys(documentosCargados).filter((id) =>
    documentosVisibles.some((d) => d.id === id)
  ).length;

  const handleCredencialChange = (id: string, field: 'user' | 'pass', value: string) => {
    setCredenciales((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPasswords((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleFileUpload = (docId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeInMb = (file.size / (1024 * 1024)).toFixed(2);
    setDocumentosCargados((prev) => ({
      ...prev,
      [docId]: {
        fileName: file.name,
        fileSize: `${sizeInMb} MB`,
        uploadedAt: new Date().toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' }),
      },
    }));
  };

  const removeFile = (docId: string) => {
    setDocumentosCargados((prev) => {
      const copy = { ...prev };
      delete copy[docId];
      return copy;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Validation
    if (!ruc || ruc.length < 10) {
      setErrorMessage('Por favor ingrese un RUC o Cédula válido (mínimo 10 o 13 dígitos).');
      setActiveTab('registro');
      return;
    }
    if (!razonSocial.trim()) {
      setErrorMessage('Por favor especifique la Razón Social o Nombre del Establecimiento.');
      setActiveTab('registro');
      return;
    }
    if (tipoTramite === 'renovacion' && !unicodigo.trim()) {
      setErrorMessage('Para renovación es obligatorio ingresar el Unicódigo del establecimiento.');
      setActiveTab('registro');
      return;
    }

    // Generate ticket code
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const codigoExpediente = `EXP-2026-EC${randomSuffix}`;

    const newExpediente: ExpedienteData = {
      id: `exp-${Date.now()}`,
      codigoExpediente,
      fechaCreacion: new Date().toLocaleDateString('es-EC'),
      tipoTramite,
      unicodigo: tipoTramite === 'renovacion' ? unicodigo : undefined,
      ruc,
      razonSocial,
      nombreComercial: nombreComercial || razonSocial,
      representanteLegal: representanteLegal || 'Titular Sanitario',
      cedulaRepresentante: cedulaRepresentante || ruc.substring(0, 10),
      email,
      telefono,
      provincia,
      canton,
      direccion: direccion || 'Por definir en levantamiento técnico',
      tipologia,
      credenciales,
      documentosCargados,
      estado: 'recibido',
      observaciones: 'Expediente recepcionado con éxito en la plataforma Aprobación 360°.',
    };

    // Save in LocalStorage
    try {
      const existing = JSON.parse(localStorage.getItem('aprobacion_360_expedientes') || '[]');
      existing.unshift(newExpediente);
      localStorage.setItem('aprobacion_360_expedientes', JSON.stringify(existing));
    } catch {
      // Storage fallback
    }

    if (onExpedienteCreated) {
      onExpedienteCreated(newExpediente);
    }

    setSubmittedExpediente(newExpediente);
  };

  return (
    <section id="expediente-section" className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-20 flex flex-col items-center">
      <div className="w-full glass-card p-6 sm:p-12 rounded-3xl border border-white/10 relative shadow-2xl">
        {/* Glow accent */}
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="text-center mb-8 relative z-10">
          <span className="px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider mb-3 inline-block">
            Plataforma Segura SSL / TLS 1.3
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mb-2">
            Ingreso de Expediente & Bóveda Técnica
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto font-light">
            Carga de credenciales institucionales y documentación digital para emisión, renovación o subsanación de permisos sanitarios.
          </p>
        </div>

        {/* Navigation Tabs between Form Steps */}
        <div className="flex border-b border-white/10 mb-8 overflow-x-auto gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('registro')}
            className={`pb-3 px-4 text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'registro'
                ? 'border-emerald-400 text-emerald-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] flex items-center justify-center font-bold">
              1
            </span>
            <span>Datos Operativos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('boveda')}
            className={`pb-3 px-4 text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'boveda'
                ? 'border-teal-400 text-teal-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 text-[10px] flex items-center justify-center font-bold">
              2
            </span>
            <span>Bóveda 10 Accesos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('documentos')}
            className={`pb-3 px-4 text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'documentos'
                ? 'border-cyan-400 text-cyan-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 text-[10px] flex items-center justify-center font-bold">
              3
            </span>
            <span>Documentos ({totalSubidos}/{totalRequeridos})</span>
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* TAB 1: DATOS DE REGISTRO */}
          {activeTab === 'registro' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-5 sm:p-7 rounded-2xl bg-black/40 border border-white/10 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <h3 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Paso 1: Identificación del Establecimiento & Titular
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400">Paso 1 de 3</span>
                </div>

                {/* Tipo de Trámite & Unicódigo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Tipo de Trámite Sanitario *
                    </label>
                    <select
                      value={tipoTramite}
                      onChange={(e) => setTipoTramite(e.target.value as TipoTramite)}
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400"
                    >
                      <option value="nuevo">Nuevo Registro (Establecimiento que abre por primera vez)</option>
                      <option value="renovacion">Renovación Anual (Dispone de Unicódigo previo)</option>
                      <option value="modificacion">Cambio de Tipología / Ampliación de Servicios</option>
                      <option value="subsanacion">Subsanación Urgente de Inspección o Clausura</option>
                    </select>
                  </div>

                  {tipoTramite === 'renovacion' ? (
                    <div>
                      <label className="text-xs text-emerald-300 font-medium block mb-1">
                        Unicódigo del Establecimiento (Obligatorio en Renovación) *
                      </label>
                      <input
                        type="text"
                        value={unicodigo}
                        onChange={(e) => setUnicodigo(e.target.value)}
                        placeholder="Ej: 17D01-004521"
                        required
                        className="w-full p-3 rounded-xl bg-slate-900 border border-emerald-500/50 text-white text-xs outline-none focus:border-emerald-400 font-mono"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="text-xs text-slate-400 font-medium block mb-1">
                        Unicódigo ACESS
                      </label>
                      <input
                        type="text"
                        disabled
                        placeholder="Se asignará automáticamente por el MSP"
                        className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-500 text-xs cursor-not-allowed"
                      />
                    </div>
                  )}
                </div>

                {/* RUC y Razón Social */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      RUC del Titular / Empresa (13 dígitos) *
                    </label>
                    <input
                      type="text"
                      maxLength={13}
                      value={ruc}
                      onChange={(e) => setRuc(e.target.value.replace(/\D/g, ''))}
                      placeholder="179XXXXXXXX001"
                      required
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Razón Social o Nombre Legal *
                    </label>
                    <input
                      type="text"
                      value={razonSocial}
                      onChange={(e) => setRazonSocial(e.target.value)}
                      placeholder="Ej: Centro Clínico Santa María S.A."
                      required
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                {/* Nombre Comercial y Tipología */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Nombre Comercial del Consultorio / Clínica
                    </label>
                    <input
                      type="text"
                      value={nombreComercial}
                      onChange={(e) => setNombreComercial(e.target.value)}
                      placeholder="Ej: Policentro Integral Los Valles"
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Tipología Sanitaria Reglamentaria *
                    </label>
                    <select
                      value={tipologia}
                      onChange={(e) => setTipologia(e.target.value as TipologiaSanitaria)}
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400"
                    >
                      <option value="consultorio">Consultorio Médico / Odontológico (Básico - 5 docs)</option>
                      <option value="centro_medico">Centro Médico / Especialidades (Intermedio - 8 docs)</option>
                      <option value="farmacia">Farmacia / Distribuidora de Dispositivos (Especializado - 8 docs)</option>
                      <option value="hospital">Hospital del Día / Clínica Integral (Avanzado - 12 docs)</option>
                    </select>
                  </div>
                </div>

                {/* Representante & Contacto */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Representante Legal / Director Técnico
                    </label>
                    <input
                      type="text"
                      value={representanteLegal}
                      onChange={(e) => setRepresentanteLegal(e.target.value)}
                      placeholder="Dr. Juan Pérez"
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Cédula del Representante
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      value={cedulaRepresentante}
                      onChange={(e) => setCedulaRepresentante(e.target.value.replace(/\D/g, ''))}
                      placeholder="17XXXXXXXX"
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Teléfono Móvil (WhatsApp Activo) *
                    </label>
                    <input
                      type="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="0999999999"
                      required
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400 font-mono"
                    />
                  </div>
                </div>

                {/* Ubicación Geográfica */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Provincia *
                    </label>
                    <select
                      value={provincia}
                      onChange={(e) => setProvincia(e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400"
                    >
                      <option value="Pichincha">Pichincha</option>
                      <option value="Guayas">Guayas</option>
                      <option value="Azuay">Azuay</option>
                      <option value="Tungurahua">Tungurahua</option>
                      <option value="Manabí">Manabí</option>
                      <option value="Santo Domingo">Santo Domingo</option>
                      <option value="El Oro">El Oro</option>
                      <option value="Imbabura">Imbabura</option>
                      <option value="Loja">Loja</option>
                      <option value="Chimborazo">Chimborazo</option>
                      <option value="Otra">Otra Provincia</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Cantón *
                    </label>
                    <input
                      type="text"
                      value={canton}
                      onChange={(e) => setCanton(e.target.value)}
                      placeholder="Ej: Quito / Guayaquil / Cuenca"
                      required
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">
                      Correo Electrónico Notificaciones *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contacto@miclinica.ec"
                      required
                      className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-medium block mb-1">
                    Dirección Exacta del Inmueble (Calles y Número de Consultorio/Local)
                  </label>
                  <input
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Av. República de El Salvador N34-12 y Moscú, Edificio Plaza Médica, Piso 4, Of. 402"
                    className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab('boveda')}
                  className="px-8 py-3.5 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:opacity-90"
                >
                  Continuar a Bóveda de 10 Credenciales →
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: BÓVEDA DE 10 CREDENCIALES */}
          {activeTab === 'boveda' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-5 sm:p-7 rounded-2xl bg-black/40 border border-white/10 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-3 border-b border-white/5 gap-2">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-teal-400 uppercase tracking-wider flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      Paso 2: Bóveda Institucional Segura (10 Credenciales Clave)
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Permite al equipo técnico ingresar telemáticamente las solicitudes y coordinar las inspecciones.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">Paso 2 de 3</span>
                </div>

                {/* Delegation helper checkbox */}
                <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="delegar"
                    checked={delegarClavesAlPerito}
                    onChange={(e) => setDelegarClavesAlPerito(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded text-teal-500 focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="delegar" className="text-xs text-slate-200 cursor-pointer leading-relaxed">
                    <span className="font-bold text-cyan-300">Asistencia guiada de claves:</span> Si aún no dispones de alguna de las 10 contraseñas o requieres que el ingeniero sanitario las recupere contigo por llamada o WhatsApp, marca esta casilla y completa las que tengas disponibles.
                  </label>
                </div>

                {/* 10 Credentials Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {CREDENCIALES_DEFAULT.map((cred) => {
                    const isVisible = showPasswords[cred.id];
                    return (
                      <div
                        key={cred.id}
                        className="p-4 rounded-xl bg-slate-900/80 border border-white/10 hover:border-teal-500/30 transition-all space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{cred.logo}</span>
                            <div>
                              <p className="text-xs font-mono font-bold text-white">
                                {cred.nombre}
                              </p>
                              <p className="text-[10px] text-slate-400">{cred.institucion}</p>
                            </div>
                          </div>
                          {cred.obligatorio && !delegarClavesAlPerito && (
                            <span className="text-[9px] font-mono uppercase bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded">
                              Requerido
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] text-slate-400 block mb-0.5">Usuario / RUC</label>
                            <input
                              type="text"
                              value={credenciales[cred.id]?.user || ''}
                              onChange={(e) => handleCredencialChange(cred.id, 'user', e.target.value)}
                              placeholder="Usuario o cédula"
                              className="w-full p-2 rounded-lg bg-black/60 border border-slate-700 text-white text-xs outline-none focus:border-teal-400 font-mono"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-0.5 flex justify-between">
                              <span>Contraseña</span>
                              <button
                                type="button"
                                onClick={() => togglePasswordVisibility(cred.id)}
                                className="text-slate-400 hover:text-white"
                              >
                                {isVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              </button>
                            </label>
                            <input
                              type={isVisible ? 'text' : 'password'}
                              value={credenciales[cred.id]?.pass || ''}
                              onChange={(e) => handleCredencialChange(cred.id, 'pass', e.target.value)}
                              placeholder="••••••••"
                              className="w-full p-2 rounded-lg bg-black/60 border border-slate-700 text-white text-xs outline-none focus:border-teal-400 font-mono"
                            />
                          </div>
                        </div>

                        <p className="text-[10px] text-slate-500 font-light italic">
                          {cred.nota}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setActiveTab('registro')}
                  className="px-6 py-3 rounded-xl font-mono text-xs uppercase bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                >
                  ← Volver a Datos
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('documentos')}
                  className="px-8 py-3.5 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 hover:opacity-90"
                >
                  Continuar a Documentación Digital ({totalSubidos}/{totalRequeridos}) →
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: DOCUMENTACIÓN DIGITAL ADAPTABLE */}
          {activeTab === 'documentos' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-5 sm:p-7 rounded-2xl bg-black/40 border border-white/10 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-3 border-b border-white/5 gap-2">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Paso 3: Carga de Documentación Digital ({totalRequeridos} Documentos según Tipología)
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Archivos aceptados: PDF, JPG, PNG o ZIP (hasta 25 MB por archivo).
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                      {totalSubidos} de {totalRequeridos} cargados
                    </span>
                  </div>
                </div>

                {/* Document List */}
                <div className="space-y-4">
                  {documentosVisibles.map((doc) => {
                    const loadedFile = documentosCargados[doc.id];
                    return (
                      <div
                        key={doc.id}
                        className={`p-4 rounded-xl border transition-all ${
                          loadedFile
                            ? 'bg-emerald-950/20 border-emerald-500/40'
                            : 'bg-slate-900/60 border-white/10 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-slate-800 border border-white/10 text-cyan-400 text-[10px] font-mono flex items-center justify-center font-bold">
                                {doc.numero}
                              </span>
                              <h4 className="text-xs font-semibold text-white">
                                {doc.nombre}
                              </h4>
                              {doc.obligatorio && (
                                <span className="text-[9px] font-mono uppercase bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded">
                                  Obligatorio
                                </span>
                              )}
                              {doc.aplicaRenovacionSolo && (
                                <span className="text-[9px] font-mono uppercase bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">
                                  Solo Renovación
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1 font-light">
                              {doc.descripcion}
                            </p>
                          </div>

                          {/* File input / Loaded file state */}
                          <div className="shrink-0 w-full sm:w-auto">
                            {loadedFile ? (
                              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-xs">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                <div className="text-left">
                                  <p className="text-[11px] font-mono text-emerald-300 font-bold truncate max-w-[140px]">
                                    {loadedFile.fileName}
                                  </p>
                                  <span className="text-[9px] text-slate-400">
                                    {loadedFile.fileSize}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeFile(doc.id)}
                                  className="p-1 hover:text-red-400 text-slate-400 ml-1"
                                  title="Eliminar archivo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <label className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-mono uppercase cursor-pointer transition-colors">
                                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                                <span>Subir Archivo</span>
                                <input
                                  type="file"
                                  accept=".pdf,.png,.jpg,.jpeg,.zip,.docx"
                                  onChange={(e) => handleFileUpload(doc.id, e)}
                                  className="hidden"
                                />
                              </label>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveTab('boveda')}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl font-mono text-xs uppercase bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                >
                  ← Volver a Bóveda
                </button>

                <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                  <span className="text-[11px] font-mono text-slate-400">
                    {totalSubidos === totalRequeridos
                      ? '✓ Toda la documentación obligatoria está lista'
                      : `Faltan ${totalRequeridos - totalSubidos} archivos (puedes adjuntarlos luego con tu asesor)`}
                  </span>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-9 py-4 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 hover:opacity-95 shadow-[0_0_30px_rgba(16,185,129,0.35)] flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Radicar Expediente Oficial</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Success Modal */}
      {submittedExpediente && (
        <ExpedienteSuccessModal
          expediente={submittedExpediente}
          onClose={() => setSubmittedExpediente(null)}
          onGoToTracking={(codigo) => {
            setSubmittedExpediente(null);
            if (onGoToTracking) onGoToTracking(codigo);
          }}
        />
      )}
    </section>
  );
};
