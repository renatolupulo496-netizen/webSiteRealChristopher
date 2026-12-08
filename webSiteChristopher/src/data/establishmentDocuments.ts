import { establishmentTemplates } from './expedienteCatalog.ts';

export const establishmentCategories = [
  ...establishmentTemplates.map(({ id, label, parent }) => ({ id, label, parent })),
  { id: 'hospital-basico', label: 'Hospital Básico', parent: undefined },
];

export interface Field {
  id: string;
  label: string;
  type?: 'text' | 'textarea' | 'date' | 'time' | 'month' | 'number' | 'email' | 'tel' | 'select' | 'password';
  options?: readonly string[];
  optional?: boolean;
  maxLength?: number;
}

export type Values = Record<string, string>;
export interface DocumentData { details: Values; rows: Values[] }

export const contactUrl = 'https://wa.me/593992908881';
export const accessFields: Field[] = [
  { id: 'unicodigo', label: 'Unicódigo del establecimiento', maxLength: 32 },
  { id: 'password', label: 'Contraseña', type: 'password', maxLength: 128 },
];

export const establishmentFields: Field[] = [
  { id: 'name', label: 'Nombre del establecimiento', maxLength: 100 },
  { id: 'company', label: 'Razón social', maxLength: 100 },
  { id: 'ruc', label: 'RUC', maxLength: 13 },
  { id: 'province', label: 'Provincia' },
  { id: 'city', label: 'Cantón' },
  { id: 'parish', label: 'Parroquia' },
  { id: 'address', label: 'Dirección del establecimiento' },
  { id: 'email', label: 'Correo institucional', type: 'email' },
  { id: 'phone', label: 'Teléfono institucional', type: 'tel', maxLength: 25 },
  { id: 'legalFirstName', label: 'Primer nombre del representante legal' },
  { id: 'legalSecondName', label: 'Segundo nombre del representante legal', optional: true },
  { id: 'legalFirstSurname', label: 'Primer apellido del representante legal' },
  { id: 'legalSecondSurname', label: 'Segundo apellido del representante legal', optional: true },
  { id: 'legalId', label: 'Cédula del representante legal', maxLength: 10 },
  { id: 'technicalFirstName', label: 'Primer nombre del responsable técnico' },
  { id: 'technicalSecondName', label: 'Segundo nombre del responsable técnico', optional: true },
  { id: 'technicalFirstSurname', label: 'Primer apellido del responsable técnico' },
  { id: 'technicalSecondSurname', label: 'Segundo apellido del responsable técnico', optional: true },
  { id: 'technicalId', label: 'Cédula del responsable técnico', maxLength: 10 },
  { id: 'technicalTitle', label: 'Título profesional del responsable técnico' },
  { id: 'appointmentDate', label: 'Fecha del nombramiento', type: 'date' },
];

const date = (label: string): Field => ({ id: 'date', label, type: 'date' });
const time: Field = { id: 'time', label: 'Hora', type: 'time' };
const responsible: Field = { id: 'responsible', label: 'Nombre del responsable' };
const notes: Field = { id: 'notes', label: 'Observaciones', type: 'textarea', optional: true };

export interface DocumentDefinition {
  title: string;
  detailFields: Field[];
  rowTitle: string;
  rowFields: Field[];
  guide?: string[];
}

export const documentDefinitions = {
  mantenimiento: {
    title: 'Plan de mantenimiento de equipos',
    detailFields: [
      { id: 'start', label: 'Inicio del período del plan', type: 'month' },
      { id: 'end', label: 'Fin del período del plan', type: 'month' },
    ],
    rowTitle: 'Equipo y actividad de mantenimiento',
    rowFields: [
      { id: 'equipment', label: 'Equipo biomédico' },
      { id: 'activity', label: 'Actividad a realizar', type: 'textarea' },
      { id: 'frequency', label: 'Periodicidad' },
      date('Fecha de mantenimiento'), time, responsible,
      { id: 'signature', label: 'Nombre o iniciales de quien firma el registro' }, notes,
    ],
  },
  'protocolo-limpieza': {
    title: 'Protocolo de limpieza',
    detailFields: [date('Fecha de elaboración'), responsible],
    rowTitle: 'Procedimiento de limpieza y desinfección',
    rowFields: [
      { id: 'category', label: 'Grupo', type: 'select', options: ['Áreas', 'Equipos', 'Mobiliario', 'Recipientes y contenedores de residuos'] },
      { id: 'target', label: 'Área, equipo, mobiliario o recipiente' },
      { id: 'supplies', label: 'Insumos y productos' },
      { id: 'cleaning', label: 'Pasos de limpieza', type: 'textarea' },
      { id: 'disinfection', label: 'Pasos de desinfección', type: 'textarea' },
      { id: 'frequency', label: 'Frecuencia de ejecución' }, responsible, notes,
    ],
  },
  'registro-limpieza': {
    title: 'Registro de limpieza de áreas',
    detailFields: [{ id: 'month', label: 'Mes y año del registro', type: 'month' }],
    rowTitle: 'Casilla del registro mensual',
    rowFields: [
      { id: 'group', label: 'Grupo', type: 'select', options: ['Áreas', 'Equipos', 'Mobiliario'] },
      { id: 'target', label: 'Área, equipo o mobiliario' },
      date('Día de la casilla'),
      { id: 'record', label: 'Anotación en la casilla' },
    ],
  },
  plagas: {
    title: 'PROTOCOLO DE CONTROL DE PLAGAS',
    guide: [
      'Identifica la plaga o los indicios encontrados. Anota la fecha y hora de detección y el área afectada.',
      'Informa al responsable del establecimiento. Identifica el foco, los riesgos y las áreas próximas que deben protegerse. Señaliza el área antes de intervenir.',
      'Registra la medida de control ejecutada y el responsable. Si se usaron cebos o insecticida, documenta el producto y las cantidades reales. Para aplicaciones que lo requieran, sigue las indicaciones del personal autorizado y la etiqueta.',
      'Registra la verificación posterior, la limpieza del área y las recomendaciones. Usa el cronograma del establecimiento para programar el seguimiento preventivo.',
    ],
    detailFields: [
      responsible,
      { id: 'schedule', label: 'Cronograma preventivo (áreas, actividades, mes y periodicidad)', type: 'textarea', optional: true },
    ],
    rowTitle: 'Detección e intervención',
    rowFields: [
      { id: 'pest', label: 'Plaga o indicios identificados' },
      date('Fecha de detección'), { id: 'detectedTime', label: 'Hora de detección', type: 'time' },
      { id: 'area', label: 'Nombre del área atendida' },
      { id: 'interventionDate', label: 'Fecha de intervención', type: 'date' }, time,
      { id: 'actions', label: 'Medidas de control realizadas', type: 'textarea' },
      { id: 'bait', label: 'Nombre del producto de cebo', optional: true },
      { id: 'placed', label: 'Número de cebos colocados', type: 'number', optional: true },
      { id: 'consumed', label: 'Número de cebos consumidos', type: 'number', optional: true },
      { id: 'insecticide', label: 'Producto insecticida', optional: true },
      { id: 'quantity', label: 'Cantidad aplicada y unidad', optional: true },
      { id: 'recommendations', label: 'Recomendaciones y verificación posterior', type: 'textarea' },
    ],
  },
} satisfies Record<string, DocumentDefinition>;

export type DocumentKind = keyof typeof documentDefinitions;
export const documentKinds = Object.keys(documentDefinitions) as DocumentKind[];
export function maxDocumentRows(kind: DocumentKind) {
  return kind === 'registro-limpieza' ? 600 : 60;
}

export const cleaningRegisterItems: Record<string, readonly string[]> = {
  'Áreas': ['Admisión y sala de espera', 'Baño', 'Consultorio médico', 'Apoyo de enfermería', 'Procedimientos', 'Oficina', 'Almacenamiento final', 'Área de limpieza'],
  'Equipos': ['Computadoras', 'Balanza y tallímetro', 'Radio frecuencia', 'Reloj'],
  'Mobiliario': ['Escritorio', 'Sillas', 'Lavamanos e inodoro', 'Mesón', 'Colchonetas', 'Recibidor'],
};

export function documentIssues(kind: DocumentKind, { details, rows }: DocumentData): string[] {
  const definition = documentDefinitions[kind];
  const required = (fields: Field[], values: Values) => fields.filter((field) => !field.optional && !values[field.id]?.trim());
  const issues = required(definition.detailFields, details).map(({ label }) => 'Completa «' + label + '».');
  if (!rows.length) issues.push('Agrega al menos una entrada.');
  const registered = new Set<string>();
  rows.forEach((row, index) => {
    const entry = 'Entrada ' + (index + 1) + '. ';
    const missing = required(definition.rowFields, row);
    if (missing.length) issues.push(entry + 'Completa «' + missing[0].label + '».');
    if (kind === 'registro-limpieza' && row.date && details.month) {
      if (!row.date.startsWith(details.month + '-')) issues.push(entry + 'El día debe pertenecer al mes del registro.');
      if (row.group && row.target) {
        const key = JSON.stringify([row.group, row.target.trim().toLowerCase(), row.date]);
        if (registered.has(key)) issues.push(entry + 'Ya hay una anotación para ese elemento y día.');
        registered.add(key);
      }
    }
    if (kind === 'plagas') {
      if (row.interventionDate && row.date && row.interventionDate + 'T' + (row.time || '') < row.date + 'T' + (row.detectedTime || '') && row.time && row.detectedTime) {
        issues.push(entry + 'La intervención debe ser posterior o igual a la detección.');
      }
      if (row.bait && (!row.placed || !row.consumed)) issues.push(entry + 'Indica los cebos colocados y consumidos.');
      if (!row.bait && (row.placed || row.consumed)) issues.push(entry + 'Indica el nombre del cebo.');
      if (Boolean(row.insecticide) !== Boolean(row.quantity)) issues.push(entry + 'Completa el producto insecticida y su cantidad.');
    }
  });
  if (kind === 'mantenimiento' && details.start && details.end && details.end < details.start) {
    issues.push('El fin del período debe ser posterior o igual al inicio.');
  }
  return issues;
}

export interface StoredDocument {
  id: string;
  kind: DocumentKind;
  revision: number;
  data: DocumentData;
  file?: { name: string; url: string };
  syncedRevision?: number;
}
