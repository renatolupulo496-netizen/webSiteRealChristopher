export type TipologiaSanitaria =
  | 'consultorio'
  | 'centro_medico'
  | 'farmacia'
  | 'hospital';

export type TipoTramite =
  | 'nuevo'
  | 'renovacion'
  | 'modificacion'
  | 'subsanacion';

export interface CredencialVault {
  id: string;
  nombre: string;
  institucion: string;
  logo: string;
  user: string;
  pass: string;
  obligatorio: boolean;
  nota: string;
}

export interface DocumentItem {
  id: string;
  numero: number;
  nombre: string;
  descripcion: string;
  obligatorio: boolean;
  minTipologia: TipologiaSanitaria[];
  aplicaRenovacionSolo?: boolean;
  archivo?: {
    name: string;
    size: string;
    date: string;
  };
}

export interface ExpedienteData {
  id: string;
  codigoExpediente: string;
  fechaCreacion: string;
  tipoTramite: TipoTramite;
  unicodigo?: string;
  ruc: string;
  razonSocial: string;
  nombreComercial: string;
  representanteLegal: string;
  cedulaRepresentante: string;
  email: string;
  telefono: string;
  provincia: string;
  canton: string;
  direccion: string;
  tipologia: TipologiaSanitaria;
  credenciales: Record<string, { user: string; pass: string }>;
  documentosCargados: Record<string, { fileName: string; fileSize: string; uploadedAt: string }>;
  estado: 'recibido' | 'auditoria_documental' | 'en_tramite_acess' | 'inspeccion_programada' | 'aprobado';
  observaciones?: string;
}

export interface AuditQuestion {
  id: string;
  seccion: 'infraestructura' | 'desechos' | 'talento' | 'equipamiento' | 'bomberos';
  titulo: string;
  descripcion: string;
  ponderacion: number;
  normativa: string;
}

export interface TrackingRecord {
  id: string;
  codigoExpediente: string;
  ruc: string;
  razonSocial: string;
  tipologia: string;
  ciudad: string;
  fechaIngreso: string;
  estadoActual: 'recibido' | 'auditoria_documental' | 'en_tramite_acess' | 'inspeccion_programada' | 'aprobado';
  porcentaje: number;
  ultimoHito: string;
  fechaEstimadaAprobacion: string;
  pasos: {
    nombre: string;
    descripcion: string;
    completado: boolean;
    actual: boolean;
    fecha?: string;
  }[];
}
