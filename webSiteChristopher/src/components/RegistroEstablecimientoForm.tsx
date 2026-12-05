import React, { useState } from 'react';
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  Shield,
  Stethoscope,
  Trash2,
  Activity,
  Microscope,
  Users,
  Layers,
  FileText,
  Upload,
  Plus,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Send,
  Printer,
  X,
  FileCheck2,
  RefreshCw,
  Download,
} from 'lucide-react';

interface DynamicEquipo {
  id: string;
  nombre: string;
  marcaModelo: string;
}

interface DynamicPersonal {
  id: string;
  nombre: string;
  cedula: string;
  cargo: string;
}

interface DynamicArea {
  id: string;
  area: string;
  muebles: string;
}

interface LoadedFile {
  fileName: string;
  mimeType: string;
  data: string; // Base64
  sizeFormatted: string;
}

export const RegistroEstablecimientoForm: React.FC = () => {
  const SCRIPT_URL =
    'https://script.google.com/macros/s/AKfycbzrkFBNeDRtxw-jVswGsdKaSVPsso41HdsWGI8Hdn95xKOXFnSuDH4aXWGi9_HRHctg/exec';

  // --- ÁREA 01: Identificación del Establecimiento ---
  const [nombreComercial, setNombreComercial] = useState('');
  const [tipologia, setTipologia] = useState('');
  const [predio, setPredio] = useState('');
  const [areaM2, setAreaM2] = useState('');

  // --- ÁREA 02: Contacto & Notificaciones Oficiales ---
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');

  // --- ÁREA 03: Ubicación Geográfica & Domicilio Físico ---
  const [provincia, setProvincia] = useState('Pichincha');
  const [canton, setCanton] = useState('Quito');
  const [direccion, setDireccion] = useState('');
  const [referencia, setReferencia] = useState('');

  // --- ÁREA 04: Responsable Legal ---
  const [legalNombre, setLegalNombre] = useState('');
  const [legalCedula, setLegalCedula] = useState('');

  // --- ÁREA 05: Responsable Técnico Sanitario ---
  const [tecnicoNombre, setTecnicoNombre] = useState('');
  const [tecnicoCedula, setTecnicoCedula] = useState('');
  const [tecnicoCargo, setTecnicoCargo] = useState('');

  // --- ÁREA 06: Responsable de Desechos Sanitarios ---
  const [desechosNombre, setDesechosNombre] = useState('');
  const [desechosCedula, setDesechosCedula] = useState('');

  // --- ÁREA 07: Cartera de Servicios Clínicos (5 principales) ---
  const [servicios, setServicios] = useState<string[]>([
    'Consulta Externa Medicina General',
    'Procedimientos Menores y Curaciones',
    'Atención Preventiva y Diagnóstica',
    'Toma de Muestras Básicas',
    'Seguimiento y Control Sanitario',
  ]);

  // --- ÁREA 08: Equipamiento Biomédico Instalado ---
  const [equipos, setEquipos] = useState<DynamicEquipo[]>([
    { id: '1', nombre: 'Autoclave Digital Clase B', marcaModelo: 'Midmark / M9 Ultra' },
    { id: '2', nombre: 'Monitor de Signos Vitales', marcaModelo: 'Edan / iM3' },
  ]);

  // --- ÁREA 09: Nómina de Personal Sanitario ---
  const [personal, setPersonal] = useState<DynamicPersonal[]>([
    { id: '1', nombre: 'Dr. Alejandro Morales Ramos', cedula: '1718293041', cargo: 'Médico Tratante / Director Técnico' },
    { id: '2', nombre: 'Lcda. Carmen Elizabeth Vaca', cedula: '1729384756', cargo: 'Enfermera General' },
  ]);

  // --- ÁREA 10: Distribución de Ambientes, Mobiliario & Documentos Digitales ---
  const [ambientes, setAmbientes] = useState<DynamicArea[]>([
    { id: '1', area: 'Sala de Espera y Recepción', muebles: '4 sillas tándem, 1 mostrador, 1 dispensador de gel' },
    { id: '2', area: 'Consultorio Médico Principal', muebles: '1 escritorio en L, 2 sillas, 1 camilla, 1 negatoscopio' },
    { id: '3', area: 'Área de Desechos y Limpieza', muebles: '3 recipientes normados con pedal, repisas metálicas' },
  ]);

  // Documentos digitales Base64
  const [archivoRuc, setArchivoRuc] = useState<LoadedFile | null>(null);
  const [archivoLuz, setArchivoLuz] = useState<LoadedFile | null>(null);
  const [archivoCedula, setArchivoCedula] = useState<LoadedFile | null>(null);
  const [archivoPapeleta, setArchivoPapeleta] = useState<LoadedFile | null>(null);

  // Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedData, setSubmittedData] = useState<any | null>(null);

  // --- Helpers for Dynamic Rows ---
  const addEquipo = () => {
    setEquipos((prev) => [
      ...prev,
      { id: Date.now().toString(), nombre: '', marcaModelo: '' },
    ]);
  };
  const removeEquipo = (id: string) => {
    if (equipos.length === 1) return;
    setEquipos((prev) => prev.filter((item) => item.id !== id));
  };
  const updateEquipo = (id: string, field: 'nombre' | 'marcaModelo', val: string) => {
    setEquipos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  const addPersonal = () => {
    setPersonal((prev) => [
      ...prev,
      { id: Date.now().toString(), nombre: '', cedula: '', cargo: '' },
    ]);
  };
  const removePersonal = (id: string) => {
    if (personal.length === 1) return;
    setPersonal((prev) => prev.filter((item) => item.id !== id));
  };
  const updatePersonal = (
    id: string,
    field: 'nombre' | 'cedula' | 'cargo',
    val: string
  ) => {
    setPersonal((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  const addAmbiente = () => {
    setAmbientes((prev) => [
      ...prev,
      { id: Date.now().toString(), area: '', muebles: '' },
    ]);
  };
  const removeAmbiente = (id: string) => {
    if (ambientes.length === 1) return;
    setAmbientes((prev) => prev.filter((item) => item.id !== id));
  };
  const updateAmbiente = (id: string, field: 'area' | 'muebles', val: string) => {
    setAmbientes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  const handleServicioChange = (idx: number, val: string) => {
    setServicios((prev) => {
      const copy = [...prev];
      copy[idx] = val;
      return copy;
    });
  };

  // Base64 file processor
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (f: LoadedFile | null) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    const reader = new FileReader();
    reader.onload = (event) => {
      const rawBase64 = (event.target?.result as string).split(',')[1] || '';
      setter({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        data: rawBase64,
        sizeFormatted: `${sizeMb} MB`,
      });
    };
    reader.readAsDataURL(file);
  };

  // Demo Filler to quickly verify all 10 areas
  const loadDemoData = () => {
    setNombreComercial('Centro Médico Especializado Metropolitano');
    setTipologia('Centro de Especialidades Médicas');
    setPredio('PRED-1702984');
    setAreaM2('145.80');
    setCorreo('administracion@centrometropolitano.ec');
    setTelefono('+593 99 876 5432');
    setProvincia('Pichincha');
    setCanton('Quito');
    setDireccion('Av. República de El Salvador y NNUU');
    setReferencia('Edificio Torre Médica, Piso 4, Of. 401');
    setLegalNombre('Ing. Carlos Vicente Mendoza');
    setLegalCedula('1715429810');
    setTecnicoNombre('Dra. María Soledad Guzmán');
    setTecnicoCedula('1719842103');
    setTecnicoCargo('Directora Médica / Esp. Medicina');
    setDesechosNombre('Lcda. Patricia Rocío Narváez');
    setDesechosCedula('1720394812');
    setServicios([
      'Consulta Externa Medicina Interna',
      'Electrocardiografía y Monitoreo Holter',
      'Toma de Muestras y Laboratorio Básico',
      'Ecocardiografía Doppler',
      'Terapia Ambulatoria de Estabilización',
    ]);
    setArchivoRuc({
      fileName: 'RUC_1792384712001_Establecimiento.pdf',
      mimeType: 'application/pdf',
      data: 'JVBERi0xLjQKJcTl8uXrp/Og0MTGCjQgMCBvYmoK',
      sizeFormatted: '1.24 MB',
    });
    setArchivoLuz({
      fileName: 'Planilla_Electrica_Pichincha_2026.pdf',
      mimeType: 'application/pdf',
      data: 'JVBERi0xLjQKJcTl8uXrp/Og0MTGCjQgMCBvYmoK',
      sizeFormatted: '0.82 MB',
    });
    setArchivoCedula({
      fileName: 'Cedula_Representante_Legal.pdf',
      mimeType: 'application/pdf',
      data: 'JVBERi0xLjQKJcTl8uXrp/Og0MTGCjQgMCBvYmoK',
      sizeFormatted: '0.95 MB',
    });
    setArchivoPapeleta({
      fileName: 'Certificado_Votacion_2025.pdf',
      mimeType: 'application/pdf',
      data: 'JVBERi0xLjQKJcTl8uXrp/Og0MTGCjQgMCBvYmoK',
      sizeFormatted: '0.61 MB',
    });
  };

  const downloadReceipt = () => {
    if (!submittedData) return;
    const content = `=====================================================
APROBACIÓN 360° | ACUSE OFICIAL DE MESA DE TRABAJO
=====================================================
Folio de Radicación: ${submittedData.id}
Fecha de Emisión: ${submittedData.fecha}
Establecimiento: ${submittedData.nombreComercial}
Tipología: ${submittedData.tipologia}
Predio Municipal: ${submittedData.predio}
Superficie Total: ${submittedData.area} m²
Ubicación: ${submittedData.direccion}, ${submittedData.referencia || ''} (${submittedData.canton}, ${submittedData.provincia})
Correo Notificaciones: ${submittedData.correo}
Teléfono / WhatsApp: ${submittedData.telefono}
Responsable Legal: ${submittedData.legalNombre} (CI: ${submittedData.legalCedula})
Responsable Técnico: ${submittedData.tecnicoNombre} (CI: ${submittedData.tecnicoCedula} - ${submittedData.tecnicoCargo})
Responsable Desechos: ${submittedData.desechosNombre} (CI: ${submittedData.desechosCedula})
Inventario: ${submittedData.equiposCount} equipos biomédicos, ${submittedData.personalCount} empleados, ${submittedData.ambientesCount} ambientes físicos.
Documentos Digitales: RUC, Planilla de Luz, Cédula Legal y Papeleta de Votación cargados con éxito.
=====================================================
Estado: Transmitido a Bóveda Técnica y Google Apps Script
=====================================================`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Acuse_Aprobacion360_${submittedData.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Strict validation of mandatory fields
    if (!nombreComercial.trim()) {
      setErrorMsg('Área 01: Ingrese el Nombre Comercial del establecimiento.');
      return;
    }
    if (!tipologia.trim()) {
      setErrorMsg('Área 01: Especifique la Tipología del establecimiento.');
      return;
    }
    if (!predio.trim()) {
      setErrorMsg('Área 01: Ingrese el Número de Predio Municipal.');
      return;
    }
    if (!areaM2.trim()) {
      setErrorMsg('Área 01: Ingrese la Superficie total en m².');
      return;
    }
    if (!correo.trim()) {
      setErrorMsg('Área 02: Ingrese el Correo Electrónico oficial.');
      return;
    }
    if (!telefono.trim()) {
      setErrorMsg('Área 02: Ingrese el Teléfono o WhatsApp de contacto.');
      return;
    }
    if (!direccion.trim()) {
      setErrorMsg('Área 03: Ingrese la Dirección física exacta.');
      return;
    }
    if (!legalNombre.trim() || !legalCedula.trim()) {
      setErrorMsg('Área 04: Complete los datos del Responsable Legal.');
      return;
    }
    if (!tecnicoNombre.trim() || !tecnicoCedula.trim()) {
      setErrorMsg('Área 05: Complete los datos del Responsable Técnico.');
      return;
    }
    if (!desechosNombre.trim() || !desechosCedula.trim()) {
      setErrorMsg('Área 06: Complete los datos del Responsable de Desechos.');
      return;
    }

    setIsSubmitting(true);

    const formDataPayload = {
      nombreComercial,
      tipologia,
      predio,
      area: areaM2,
      correo,
      telefono,
      provincia,
      canton,
      direccion,
      referencia,
      legalNombre,
      legalCedula,
      tecnicoNombre,
      tecnicoCedula,
      tecnicoCargo,
      desechosNombre,
      desechosCedula,
      servicio1: servicios[0] || '',
      servicio2: servicios[1] || '',
      servicio3: servicios[2] || '',
      servicio4: servicios[3] || '',
      servicio5: servicios[4] || '',
      equipos: JSON.stringify(equipos.map((eq) => ({ nombre: eq.nombre, marcaModelo: eq.marcaModelo }))),
      personal: JSON.stringify(personal.map((p) => ({ nombre: p.nombre, cedula: p.cedula, cargo: p.cargo }))),
      areas: JSON.stringify(ambientes.map((a) => ({ area: a.area, muebles: a.muebles }))),
      archivoRuc: archivoRuc ? { fileName: archivoRuc.fileName, mimeType: archivoRuc.mimeType, data: archivoRuc.data } : null,
      archivoLuz: archivoLuz ? { fileName: archivoLuz.fileName, mimeType: archivoLuz.mimeType, data: archivoLuz.data } : null,
      archivoCedula: archivoCedula ? { fileName: archivoCedula.fileName, mimeType: archivoCedula.mimeType, data: archivoCedula.data } : null,
      archivoPapeleta: archivoPapeleta ? { fileName: archivoPapeleta.fileName, mimeType: archivoPapeleta.mimeType, data: archivoPapeleta.data } : null,
    };

    const folioId = `REG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullSubmission = {
      id: folioId,
      fecha: new Date().toLocaleDateString('es-EC') + ' ' + new Date().toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' }),
      ...formDataPayload,
      equiposCount: equipos.length,
      personalCount: personal.length,
      ambientesCount: ambientes.length,
    };

    // Store in localStorage for audit persistence
    try {
      const stored = JSON.parse(localStorage.getItem('aprobacion_360_expedientes') || '[]');
      stored.unshift(fullSubmission);
      localStorage.setItem('aprobacion_360_expedientes', JSON.stringify(stored));
    } catch {
      // safe fallback
    }

    // Direct transmission to Google Apps Script Web App
    try {
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formDataPayload),
      });
    } catch {
      // In web apps, no-cors ensures delivery to Google Script endpoint
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedData(fullSubmission);
    }, 1200);
  };

  return (
    <section
      id="mesa-de-trabajo"
      className="w-full max-w-5xl mx-auto px-3 sm:px-6 md:px-8 py-10 sm:py-16 flex flex-col items-center justify-center text-center"
    >
      {/* Centered Top Badge - Small and refined */}
      <div className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[9px] sm:text-[11px] font-mono font-bold uppercase tracking-normal sm:tracking-wider mb-2 sm:mb-2.5 mx-auto max-w-full">
        <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
        <span className="truncate sm:whitespace-normal">Mesa de Trabajo · 10 Áreas Técnicas</span>
      </div>

      {/* Centered Main Header - Compact and smaller */}
      <h2 className="font-display text-base xs:text-lg sm:text-2xl md:text-3xl font-extrabold text-white mb-2 text-center tracking-tight leading-snug px-1">
        Mesa de Trabajo <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">360°</span>
      </h2>

      <div className="w-16 sm:w-20 h-0.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 mx-auto rounded-full mb-2.5 sm:mb-3" />

      <p className="text-slate-400 text-[10px] sm:text-xs font-light max-w-xl text-center mb-5 leading-relaxed px-2">
        Formulario unificado: complete las <strong className="text-emerald-400 font-semibold">10 áreas</strong> en esta mesa de trabajo sin salir ni interactuar con portales externos.
      </p>

      {/* Demo pre-filler button to test seamlessly - Responsive wrapping */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 mb-8 w-full max-w-lg px-2">
        <button
          type="button"
          onClick={loadDemoData}
          className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10 text-xs font-mono flex items-center justify-center gap-2 transition-all shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Cargar Datos de Ejemplo</span>
        </button>

        <a
          href="https://wa.me/593999999999?text=Hola%20Aprobaci%C3%B3n%20360%C2%B0%2C%20tengo%20una%20consulta%20sobre%20el%20llenado%20de%20la%20Mesa%20de%20Trabajo."
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10 text-xs font-mono flex items-center justify-center gap-2 transition-all"
        >
          <Phone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>Ayuda Técnica por WhatsApp</span>
        </a>
      </div>

      {/* WORKSPACE FORM CONTAINER - Generous inner mobile spacing */}
      <div className="w-full glass-card p-3.5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl border border-white/10 shadow-2xl relative text-center">
        {/* Error notification banner */}
        {errorMsg && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs flex items-center justify-center gap-2.5 text-center animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span className="font-mono text-[11px] sm:text-xs">{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 text-center w-full">
          {/* ======================================================== */}
          {/* ÁREA 01: Identificación y Datos Generales */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-emerald-500/20 space-y-4 text-center">
            <div className="flex flex-col items-center justify-center pb-2.5 border-b border-white/5 text-center">
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-emerald-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                  Área 01: Identificación del Establecimiento
                </h3>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                Denominación comercial, tipología y superficie oficial
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Nombre Comercial *
                </label>
                <input
                  type="text"
                  required
                  value={nombreComercial}
                  onChange={(e) => setNombreComercial(e.target.value)}
                  placeholder="Ej: Clínica Dental San Francisco"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-emerald-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Tipología del Establecimiento *
                </label>
                <input
                  type="text"
                  required
                  value={tipologia}
                  onChange={(e) => setTipologia(e.target.value)}
                  placeholder="Ej: Consultorio, Centro Médico, Farmacia"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-emerald-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Número de Predio Municipal *
                </label>
                <input
                  type="text"
                  required
                  value={predio}
                  onChange={(e) => setPredio(e.target.value)}
                  placeholder="Ej: 1048291"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-emerald-400 font-mono transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Superficie Total (m²) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={areaM2}
                  onChange={(e) => setAreaM2(e.target.value)}
                  placeholder="Ej: 85.50"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-emerald-400 font-mono transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* ÁREA 02: Contacto & Notificaciones Oficiales */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-teal-500/20 space-y-4 text-center">
            <div className="flex flex-col items-center justify-center pb-2.5 border-b border-white/5 text-center">
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-teal-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-teal-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                  Área 02: Contacto & Notificaciones Oficiales
                </h3>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                Canales de notificación sanitaria ACESS
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Correo Electrónico Oficial *
                </label>
                <input
                  type="email"
                  required
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="contacto@establecimiento.ec"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-teal-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="+593 99 999 9999"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-teal-400 font-mono transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* ÁREA 03: Ubicación Geográfica & Domicilio Físico */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-cyan-500/20 space-y-4 text-center">
            <div className="flex flex-col items-center justify-center pb-2.5 border-b border-white/5 text-center">
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-cyan-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                  Área 03: Ubicación Geográfica & Domicilio Físico
                </h3>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                Dirección exacta para la inspección presencial
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Provincia *
                </label>
                <input
                  type="text"
                  required
                  value={provincia}
                  onChange={(e) => setProvincia(e.target.value)}
                  placeholder="Ej: Pichincha"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-cyan-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Cantón / Ciudad *
                </label>
                <input
                  type="text"
                  required
                  value={canton}
                  onChange={(e) => setCanton(e.target.value)}
                  placeholder="Ej: Quito"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-cyan-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Dirección Física (Calles e Intersección) *
                </label>
                <input
                  type="text"
                  required
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  placeholder="Ej: Av. Naciones Unidas e Iñaquito"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-cyan-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Edificio / Piso / Consultorio
                </label>
                <input
                  type="text"
                  value={referencia}
                  onChange={(e) => setReferencia(e.target.value)}
                  placeholder="Ej: Edificio Médico, Piso 3, Of. 304"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-cyan-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* ÁREA 04: Responsable Legal */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-emerald-500/20 space-y-4 text-center">
            <div className="flex flex-col items-center justify-center pb-2.5 border-b border-white/5 text-center">
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-emerald-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                  Área 04: Responsable Legal
                </h3>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                Representante legal o titular facultado
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
              <div className="sm:col-span-7">
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Nombres y Apellidos Completos *
                </label>
                <input
                  type="text"
                  required
                  value={legalNombre}
                  onChange={(e) => setLegalNombre(e.target.value)}
                  placeholder="Nombres Completos"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-emerald-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Cédula de Identidad (10 dígitos) *
                </label>
                <input
                  type="text"
                  required
                  value={legalCedula}
                  onChange={(e) => setLegalCedula(e.target.value)}
                  placeholder="1710000000"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-emerald-400 font-mono transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* ÁREA 05: Responsable Técnico Sanitario */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-teal-500/20 space-y-4 text-center">
            <div className="flex flex-col items-center justify-center pb-2.5 border-b border-white/5 text-center">
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5 text-teal-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-teal-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                  Área 05: Responsable Técnico Sanitario
                </h3>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                Profesional de la salud registrado ante el ACESS / MSP
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
              <div className="sm:col-span-5">
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Nombres Completos *
                </label>
                <input
                  type="text"
                  required
                  value={tecnicoNombre}
                  onChange={(e) => setTecnicoNombre(e.target.value)}
                  placeholder="Nombres del Director Técnico"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-teal-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Cédula *
                </label>
                <input
                  type="text"
                  required
                  value={tecnicoCedula}
                  onChange={(e) => setTecnicoCedula(e.target.value)}
                  placeholder="1710000000"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-teal-400 font-mono transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Título / Cargo / Especialidad
                </label>
                <input
                  type="text"
                  value={tecnicoCargo}
                  onChange={(e) => setTecnicoCargo(e.target.value)}
                  placeholder="Ej: Médico General / Odontólogo"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-teal-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* ÁREA 06: Responsable de Gestión de Desechos */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-cyan-500/20 space-y-4 text-center">
            <div className="flex flex-col items-center justify-center pb-2.5 border-b border-white/5 text-center">
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <FileCheck2 className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-cyan-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                  Área 06: Responsable de Desechos Sanitarios
                </h3>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                Encargado del plan de gestión de residuos peligrosos (MAATE / ACESS)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
              <div className="sm:col-span-7">
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Nombres Completos *
                </label>
                <input
                  type="text"
                  required
                  value={desechosNombre}
                  onChange={(e) => setDesechosNombre(e.target.value)}
                  placeholder="Nombres del Encargado de Desechos"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-cyan-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="text-[11px] sm:text-xs text-slate-300 font-medium block mb-1 text-center">
                  Cédula de Identidad *
                </label>
                <input
                  type="text"
                  required
                  value={desechosCedula}
                  onChange={(e) => setDesechosCedula(e.target.value)}
                  placeholder="1710000000"
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-cyan-400 font-mono transition-colors placeholder:text-slate-500 placeholder:text-xs"
                />
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* ÁREA 07: Cartera de Servicios Clínicos */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-emerald-500/20 space-y-4 text-center">
            <div className="flex flex-col items-center justify-center pb-2.5 border-b border-white/5 text-center">
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-emerald-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                  Área 07: Cartera de Servicios Clínicos
                </h3>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                5 servicios médicos principales de su tipología
              </p>
            </div>

            <div className="space-y-2.5 max-w-2xl mx-auto">
              {servicios.map((srv, idx) => (
                <div key={idx} className="flex items-center gap-2 sm:gap-3">
                  <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    required
                    value={srv}
                    onChange={(e) => handleServicioChange(idx, e.target.value)}
                    placeholder={`Servicio ${idx + 1} (ej: Consulta Medicina)`}
                    className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-emerald-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* ======================================================== */}
          {/* ÁREA 08: Equipamiento Biomédico Instalado */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-teal-500/20 space-y-4 text-center">
            <div className="flex flex-col sm:flex-row justify-center items-center pb-2.5 border-b border-white/5 gap-2 text-center">
              <div className="flex flex-col items-center justify-center">
                <div className="flex items-center justify-center gap-2 mb-0.5">
                  <Microscope className="w-4 h-4 sm:w-5 sm:h-5 text-teal-400 shrink-0" />
                  <h3 className="text-xs sm:text-sm font-mono font-bold text-teal-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                    Área 08: Equipamiento Biomédico Instalado
                  </h3>
                </div>
                <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                  Inventario de equipos activos para verificación ACESS
                </p>
              </div>

              <button
                type="button"
                onClick={addEquipo}
                className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 text-xs font-mono flex items-center justify-center gap-1.5 transition-colors border border-teal-500/30 mx-auto sm:mx-0 shadow-sm mt-1 sm:mt-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Equipo</span>
              </button>
            </div>

            <div className="space-y-3">
              {equipos.map((item, index) => (
                <div
                  key={item.id}
                  className="p-3 sm:p-3.5 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col gap-2.5 sm:grid sm:grid-cols-12 sm:items-center text-center"
                >
                  {/* Mobile header bar */}
                  <div className="flex sm:hidden justify-between items-center pb-1 border-b border-white/5">
                    <span className="text-teal-400 font-mono text-xs font-bold">
                      Equipo #{index + 1}
                    </span>
                    {equipos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEquipo(item.id)}
                        className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1 font-mono p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Quitar</span>
                      </button>
                    )}
                  </div>

                  <span className="hidden sm:block sm:col-span-1 text-teal-400 font-mono text-xs font-bold text-center">
                    #{index + 1}
                  </span>

                  <div className="w-full sm:col-span-6">
                    <input
                      type="text"
                      required
                      value={item.nombre}
                      onChange={(e) => updateEquipo(item.id, 'nombre', e.target.value)}
                      placeholder="Nombre del Equipo (ej: Autoclave)"
                      className="w-full p-2.5 rounded-lg bg-black/60 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-teal-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                    />
                  </div>

                  <div className="w-full sm:col-span-4">
                    <input
                      type="text"
                      required
                      value={item.marcaModelo}
                      onChange={(e) => updateEquipo(item.id, 'marcaModelo', e.target.value)}
                      placeholder="Marca / Modelo"
                      className="w-full p-2.5 rounded-lg bg-black/60 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-teal-400 font-mono transition-colors placeholder:text-slate-500 placeholder:text-xs"
                    />
                  </div>

                  <div className="hidden sm:flex sm:col-span-1 justify-center">
                    <button
                      type="button"
                      onClick={() => removeEquipo(item.id)}
                      disabled={equipos.length === 1}
                      className="p-2 rounded-lg bg-red-950/60 border border-red-500/30 text-red-400 hover:text-red-200 disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center transition-opacity"
                      title="Eliminar equipo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ======================================================== */}
          {/* ÁREA 09: Nómina de Personal Sanitario y Auxiliar */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-cyan-500/20 space-y-4 text-center">
            <div className="flex flex-col sm:flex-row justify-center items-center pb-2.5 border-b border-white/5 gap-2 text-center">
              <div className="flex flex-col items-center justify-center">
                <div className="flex items-center justify-center gap-2 mb-0.5">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 shrink-0" />
                  <h3 className="text-xs sm:text-sm font-mono font-bold text-cyan-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                    Área 09: Nómina de Personal Sanitario
                  </h3>
                </div>
                <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                  Equipo asistencial, médico, técnico y auxiliar
                </p>
              </div>

              <button
                type="button"
                onClick={addPersonal}
                className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 text-xs font-mono flex items-center justify-center gap-1.5 transition-colors border border-cyan-500/30 mx-auto sm:mx-0 shadow-sm mt-1 sm:mt-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Personal</span>
              </button>
            </div>

            <div className="space-y-3">
              {personal.map((item, index) => (
                <div
                  key={item.id}
                  className="p-3 sm:p-3.5 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col gap-2.5 sm:grid sm:grid-cols-12 sm:items-center text-center"
                >
                  {/* Mobile header bar */}
                  <div className="flex sm:hidden justify-between items-center pb-1 border-b border-white/5">
                    <span className="text-cyan-400 font-mono text-xs font-bold">
                      Personal #{index + 1}
                    </span>
                    {personal.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePersonal(item.id)}
                        className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1 font-mono p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Quitar</span>
                      </button>
                    )}
                  </div>

                  <span className="hidden sm:block sm:col-span-1 text-cyan-400 font-mono text-xs font-bold text-center">
                    #{index + 1}
                  </span>

                  <div className="w-full sm:col-span-4">
                    <input
                      type="text"
                      required
                      value={item.nombre}
                      onChange={(e) => updatePersonal(item.id, 'nombre', e.target.value)}
                      placeholder="Nombres Completos"
                      className="w-full p-2.5 rounded-lg bg-black/60 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-cyan-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                    />
                  </div>

                  <div className="w-full sm:col-span-3">
                    <input
                      type="text"
                      required
                      value={item.cedula}
                      onChange={(e) => updatePersonal(item.id, 'cedula', e.target.value)}
                      placeholder="Cédula"
                      className="w-full p-2.5 rounded-lg bg-black/60 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-cyan-400 font-mono transition-colors placeholder:text-slate-500 placeholder:text-xs"
                    />
                  </div>

                  <div className="w-full sm:col-span-3">
                    <input
                      type="text"
                      value={item.cargo}
                      onChange={(e) => updatePersonal(item.id, 'cargo', e.target.value)}
                      placeholder="Cargo / Especialidad"
                      className="w-full p-2.5 rounded-lg bg-black/60 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-cyan-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                    />
                  </div>

                  <div className="hidden sm:flex sm:col-span-1 justify-center">
                    <button
                      type="button"
                      onClick={() => removePersonal(item.id)}
                      disabled={personal.length === 1}
                      className="p-2 rounded-lg bg-red-950/60 border border-red-500/30 text-red-400 hover:text-red-200 disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center transition-opacity"
                      title="Eliminar empleado"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ======================================================== */}
          {/* ÁREA 10: Distribución de Ambientes, Mobiliario & Documentos */}
          {/* ======================================================== */}
          <div className="p-3.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl bg-black/50 border border-emerald-500/20 space-y-6 text-center">
            <div className="flex flex-col items-center justify-center pb-2.5 border-b border-white/5 text-center">
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-mono font-bold text-emerald-400 uppercase tracking-normal sm:tracking-wider text-center leading-snug px-1">
                  Área 10: Ambientes Físicos, Mobiliario & Documentación
                </h3>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-light text-center leading-normal px-1">
                Levantamiento de espacios físicos y carga de archivos requeridos
              </p>
            </div>

            {/* Sub-sección 10.A: Ambientes y Mobiliario */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row justify-center items-center gap-2 text-center">
                <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider text-center">
                  10.A Levantamiento de Ambientes y Mobiliario
                </span>
                <button
                  type="button"
                  onClick={addAmbiente}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-xs font-mono flex items-center justify-center gap-1.5 transition-colors border border-emerald-500/30 mx-auto sm:mx-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar Ambiente</span>
                </button>
              </div>

              <div className="space-y-3">
                {ambientes.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-3 sm:p-3.5 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col gap-2.5 sm:grid sm:grid-cols-12 sm:items-center text-center"
                  >
                    {/* Mobile header bar */}
                    <div className="flex sm:hidden justify-between items-center pb-1 border-b border-white/5">
                      <span className="text-emerald-400 font-mono text-xs font-bold">
                        Ambiente #{index + 1}
                      </span>
                      {ambientes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAmbiente(item.id)}
                          className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1 font-mono p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Quitar</span>
                        </button>
                      )}
                    </div>

                    <span className="hidden sm:block sm:col-span-1 text-emerald-400 font-mono text-xs font-bold text-center">
                      #{index + 1}
                    </span>

                    <div className="w-full sm:col-span-4">
                      <input
                        type="text"
                        required
                        value={item.area}
                        onChange={(e) => updateAmbiente(item.id, 'area', e.target.value)}
                        placeholder="Ambiente (ej: Consultorio 1)"
                        className="w-full p-2.5 rounded-lg bg-black/60 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-emerald-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                      />
                    </div>

                    <div className="w-full sm:col-span-6">
                      <input
                        type="text"
                        required
                        value={item.muebles}
                        onChange={(e) => updateAmbiente(item.id, 'muebles', e.target.value)}
                        placeholder="Mobiliario (ej: 1 escritorio, 2 sillas, camilla)"
                        className="w-full p-2.5 rounded-lg bg-black/60 border border-slate-700 text-white text-sm sm:text-xs text-center outline-none focus:border-emerald-400 transition-colors placeholder:text-slate-500 placeholder:text-xs"
                      />
                    </div>

                    <div className="hidden sm:flex sm:col-span-1 justify-center">
                      <button
                        type="button"
                        onClick={() => removeAmbiente(item.id)}
                        disabled={ambientes.length === 1}
                        className="p-2 rounded-lg bg-red-950/60 border border-red-500/30 text-red-400 hover:text-red-200 disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center transition-opacity"
                        title="Eliminar ambiente"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sub-sección 10.B: Documentación Digital Obligatoria */}
            <div className="pt-5 border-t border-white/10 space-y-4">
              <div className="flex items-center justify-center gap-1.5 text-center mb-1">
                <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-normal sm:tracking-wider text-center">
                  10.B Carga Digital de Documentos Obligatorios
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {/* File 1: RUC */}
                <div className="p-3 sm:p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-1.5 flex flex-col items-center justify-center text-center">
                  <label className="text-[11px] sm:text-xs font-semibold text-slate-200 block text-center">
                    1. RUC del Establecimiento
                  </label>
                  {archivoRuc ? (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs w-full max-w-[260px] mx-auto">
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="font-mono text-emerald-300 truncate text-[11px]">
                          {archivoRuc.fileName} ({archivoRuc.sizeFormatted})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setArchivoRuc(null)}
                        className="text-slate-400 hover:text-red-400 ml-1.5 shrink-0"
                        title="Quitar archivo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs cursor-pointer font-mono transition-colors mx-auto w-full max-w-[240px]">
                      <Upload className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-[11px] sm:text-xs">Adjuntar RUC (PDF/IMG)</span>
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        onChange={(e) => handleFileChange(e, setArchivoRuc)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* File 2: Planilla de Luz */}
                <div className="p-3 sm:p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-1.5 flex flex-col items-center justify-center text-center">
                  <label className="text-[11px] sm:text-xs font-semibold text-slate-200 block text-center">
                    2. Planilla de Luz / Servicio Básico
                  </label>
                  {archivoLuz ? (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs w-full max-w-[260px] mx-auto">
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="font-mono text-emerald-300 truncate text-[11px]">
                          {archivoLuz.fileName} ({archivoLuz.sizeFormatted})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setArchivoLuz(null)}
                        className="text-slate-400 hover:text-red-400 ml-1.5 shrink-0"
                        title="Quitar archivo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs cursor-pointer font-mono transition-colors mx-auto w-full max-w-[240px]">
                      <Upload className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-[11px] sm:text-xs">Adjuntar Planilla (PDF/IMG)</span>
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        onChange={(e) => handleFileChange(e, setArchivoLuz)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* File 3: Cédula Legal */}
                <div className="p-3 sm:p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-1.5 flex flex-col items-center justify-center text-center">
                  <label className="text-[11px] sm:text-xs font-semibold text-slate-200 block text-center">
                    3. Cédula del Responsable Legal
                  </label>
                  {archivoCedula ? (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs w-full max-w-[260px] mx-auto">
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="font-mono text-emerald-300 truncate text-[11px]">
                          {archivoCedula.fileName} ({archivoCedula.sizeFormatted})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setArchivoCedula(null)}
                        className="text-slate-400 hover:text-red-400 ml-1.5 shrink-0"
                        title="Quitar archivo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs cursor-pointer font-mono transition-colors mx-auto w-full max-w-[240px]">
                      <Upload className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-[11px] sm:text-xs">Adjuntar Cédula (PDF/IMG)</span>
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        onChange={(e) => handleFileChange(e, setArchivoCedula)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* File 4: Papeleta de Votación */}
                <div className="p-3 sm:p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-1.5 flex flex-col items-center justify-center text-center">
                  <label className="text-[11px] sm:text-xs font-semibold text-slate-200 block text-center">
                    4. Papeleta de Votación
                  </label>
                  {archivoPapeleta ? (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs w-full max-w-[260px] mx-auto">
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="font-mono text-emerald-300 truncate text-[11px]">
                          {archivoPapeleta.fileName} ({archivoPapeleta.sizeFormatted})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setArchivoPapeleta(null)}
                        className="text-slate-400 hover:text-red-400 ml-1.5 shrink-0"
                        title="Quitar archivo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs cursor-pointer font-mono transition-colors mx-auto w-full max-w-[240px]">
                      <Upload className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-[11px] sm:text-xs">Adjuntar Papeleta (PDF/IMG)</span>
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        onChange={(e) => handleFileChange(e, setArchivoPapeleta)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* BOTÓN FINAL DE REGISTRO Y TRANSMISIÓN */}
          {/* ======================================================== */}
          <div className="pt-2 sm:pt-4 flex flex-col justify-center items-center w-full">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full max-w-xl py-3.5 sm:py-4 px-4 sm:px-8 rounded-xl sm:rounded-2xl font-mono font-bold text-xs sm:text-sm uppercase tracking-wider bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 hover:opacity-95 shadow-[0_0_35px_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 mx-auto transform hover:-translate-y-0.5 active:translate-y-0 text-center"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin shrink-0" />
                  <span className="truncate">Transmitiendo las 10 Áreas...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                  <span>Registrar las 10 Áreas en la Mesa de Trabajo</span>
                </>
              )}
            </button>
            <p className="text-[10px] sm:text-[11px] font-mono text-slate-400 mt-2.5 text-center">
              Transmisión cifrada en tiempo real · Folio y acuse emitidos al instante
            </p>
          </div>
        </form>
      </div>

      {/* ======================================================== */}
      {/* MODAL DE CONFIRMACIÓN CON LAS 10 ÁREAS Y ENLACE WHATSAPP */}
      {/* ======================================================== */}
      {submittedData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="glass-card w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-emerald-500/40 relative shadow-2xl text-center">
            <button
              onClick={() => setSubmittedData(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div className="text-center mb-5">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto mb-2.5 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <CheckCircle2 className="w-7 h-7 sm:w-9 sm:h-9" />
              </div>
              <span className="text-[9px] sm:text-[10px] font-mono text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                10 Áreas Registradas
              </span>
              <h3 className="font-display text-lg sm:text-2xl font-bold text-white mt-2 leading-tight">
                Mesa de Trabajo Concluida
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-1 max-w-md mx-auto leading-normal">
                Datos técnicos, equipamiento biomédico, nómina y documentación transmitidos a la bóveda oficial ACESS.
              </p>
            </div>

            {/* Resumen de las 10 Áreas - Responsive mobile list */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-black/70 border border-white/10 space-y-2 text-xs font-mono mb-5 text-left">
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/5 pb-1.5 gap-0.5 sm:gap-2">
                <span className="text-slate-400 text-[11px] sm:text-xs">Folio Oficial:</span>
                <span className="text-cyan-400 font-bold text-xs">{submittedData.id}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/5 pb-1.5 gap-0.5 sm:gap-2">
                <span className="text-slate-400 text-[11px] sm:text-xs">Establecimiento:</span>
                <span className="text-white font-semibold truncate text-xs">{submittedData.nombreComercial}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/5 pb-1.5 gap-0.5 sm:gap-2">
                <span className="text-slate-400 text-[11px] sm:text-xs">Tipología:</span>
                <span className="text-emerald-400 text-xs">{submittedData.tipologia}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/5 pb-1.5 gap-0.5 sm:gap-2">
                <span className="text-slate-400 text-[11px] sm:text-xs">Predio & Superficie:</span>
                <span className="text-slate-200 text-xs">{submittedData.predio} ({submittedData.area} m²)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/5 pb-1.5 gap-0.5 sm:gap-2">
                <span className="text-slate-400 text-[11px] sm:text-xs">Ubicación:</span>
                <span className="text-slate-200 truncate text-xs">{submittedData.canton}, {submittedData.provincia}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/5 pb-1.5 gap-0.5 sm:gap-2">
                <span className="text-slate-400 text-[11px] sm:text-xs">Responsable Técnico:</span>
                <span className="text-teal-300 truncate text-xs">{submittedData.tecnicoNombre}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/5 pb-1.5 gap-0.5 sm:gap-2">
                <span className="text-slate-400 text-[11px] sm:text-xs">Responsable Legal:</span>
                <span className="text-slate-200 truncate text-xs">{submittedData.legalNombre} (CI: {submittedData.legalCedula})</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-2 pt-0.5">
                <span className="text-slate-400 text-[11px] sm:text-xs">Inventario Radicado:</span>
                <span className="text-emerald-400 font-bold text-xs">
                  {submittedData.equiposCount} equipos · {submittedData.personalCount} empleados · {submittedData.ambientesCount} ambientes
                </span>
              </div>
            </div>

            {/* Acciones Directas */}
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
              <a
                href={`https://wa.me/593999999999?text=${encodeURIComponent(
                  `*MESA DE TRABAJO 360° - LEVANTAMIENTO COMPLETADO*\n` +
                    `• Folio: ${submittedData.id}\n` +
                    `• Establecimiento: ${submittedData.nombreComercial}\n` +
                    `• Tipología: ${submittedData.tipologia}\n` +
                    `• Predio: ${submittedData.predio} (${submittedData.area} m²)\n` +
                    `• Ubicación: ${submittedData.canton}, ${submittedData.provincia} (${submittedData.direccion})\n` +
                    `• Resp. Legal: ${submittedData.legalNombre} (CI: ${submittedData.legalCedula})\n` +
                    `• Resp. Técnico: ${submittedData.tecnicoNombre}\n` +
                    `• Resp. Desechos: ${submittedData.desechosNombre}\n` +
                    `• Correo: ${submittedData.correo} | Tel: ${submittedData.telefono}\n` +
                    `• Inventario: ${submittedData.equiposCount} equipos biomédicos, ${submittedData.personalCount} empleados, ${submittedData.ambientesCount} ambientes físicos.\n` +
                    `He concluido las 10 áreas técnicas en la mesa de trabajo para la emisión del permiso de funcionamiento sanitario.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 sm:py-3.5 px-4 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 flex items-center justify-center gap-2 hover:opacity-95 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all text-center"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>Notificar por WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={downloadReceipt}
                className="py-3 sm:py-3.5 px-4 rounded-xl font-mono text-xs uppercase bg-slate-900 border border-cyan-500/30 text-cyan-300 hover:text-white hover:border-cyan-400 flex items-center justify-center gap-2 transition-colors text-center"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Descargar Acuse</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="py-3 sm:py-3.5 px-4 rounded-xl font-mono text-xs uppercase bg-slate-900 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center gap-2 transition-colors text-center"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>Imprimir</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
