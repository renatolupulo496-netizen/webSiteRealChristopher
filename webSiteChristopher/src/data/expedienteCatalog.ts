const fieldLabels = {
  tipo: 'Tipo',
  servicio: 'Servicio',
  prestacion: 'Prestación',
  subprestacion: 'Subprestación',
  procedimiento: 'Procedimiento',
  horario: 'Horario',
  responsable: 'Responsable',
} as const;

export type ServiceField = keyof typeof fieldLabels;
export type ServiceRow = Partial<Record<ServiceField, string>>;

const simple = ['servicio', 'responsable', 'horario'] as const;
const detailed = ['tipo', 'servicio', 'prestacion', 'procedimiento', 'horario', 'responsable'] as const;
const dental = ['tipo', 'servicio', 'prestacion', 'subprestacion', 'procedimiento', 'horario', 'responsable'] as const;

export const generalConsultingGroup = 'consultorio-general';

export interface EstablishmentTemplate {
  id: string;
  label: string;
  sourceFileId: string;
  exampleService: string;
  fields: readonly ServiceField[];
  parent?: typeof generalConsultingGroup;
}

export const establishmentTemplates: readonly EstablishmentTemplate[] = [
  { id: 'medicina-general', label: 'Medicina General', parent: generalConsultingGroup, fields: detailed, exampleService: 'Consulta externa', sourceFileId: '151uxn4XHQ6dS7wt9kI5XYdGd8LOt6fNn' },
  { id: 'obstetricia', label: 'Obstetricia', parent: generalConsultingGroup, fields: detailed, exampleService: 'Consulta obstétrica', sourceFileId: '1jBKixFqTZb4rj8g3Hct6pJwnCtbQn9UO' },
  { id: 'odontologia-general', label: 'Odontología General', parent: generalConsultingGroup, fields: detailed, exampleService: 'Consulta odontológica', sourceFileId: '1hV1-P9E65c_ViuAB7R4p9kwYInQQo_Hd' },
  { id: 'psicologia', label: 'Psicología', parent: generalConsultingGroup, fields: simple, exampleService: 'Evaluación psicológica', sourceFileId: '1-DJs7fTk8C44j9FioXDipsRMD6-9FNrO' },
  { id: 'nutricion', label: 'Nutrición', parent: generalConsultingGroup, fields: detailed, exampleService: 'Consulta externa de nutrición', sourceFileId: '128EMXFc2yHA39EvL-3jhuO8TSb5aU6qf' },
  { id: 'podologia', label: 'Podología', parent: generalConsultingGroup, fields: simple, exampleService: 'Profilaxis podal', sourceFileId: '1iwqJcqTNpHFZAfByWGkaF0x6j-1jBc8p' },
  { id: 'consultorio-especialidad-medica', label: 'Consultorio de Especialidad Médica', fields: simple, exampleService: 'Consulta externa de traumatología', sourceFileId: '18c3qa1Af-sMQ0bSWFFEArhdhFKBDlZZ9' },
  { id: 'consultorio-especialidad-odontologica', label: 'Consultorio de Especialidad Odontológica', fields: dental, exampleService: 'Consulta de cirugía bucal', sourceFileId: '1BP2ZWvfshO5kmtbhLh3O8We0inCm2RAN' },
  { id: 'centro-especialidades-medicas', label: 'Centro de Especialidades Médicas', fields: simple, exampleService: 'Consulta de pediatría', sourceFileId: '1ylBE_CZvjyDYdk8XphOEPQy7JzmgadKD' },
  { id: 'centro-especialidades-odontologicas', label: 'Centro de Especialidades Odontológicas', fields: dental, exampleService: 'Consulta de especialidad odontológica', sourceFileId: '1bkzdtRMEv2EzjAfalNg9ygryGZeoMfj0' },
  { id: 'hospital-del-dia', label: 'Hospital del Día', fields: simple, exampleService: 'Cirugía plástica y reconstructiva', sourceFileId: '1Rhf0IInGaJdUbsj_5kYKj5iBeNWsc7Dj' },
  { id: 'centro-especializado-fertilidad', label: 'Centro Especializado de Fertilidad', fields: simple, exampleService: 'Consulta de ginecología y obstetricia', sourceFileId: '1M4cQ5j1G_iySEGNl_mKGHXxQXkmQEW9B' },
  { id: 'rehabilitacion-integral', label: 'Centro de Rehabilitación Integral', fields: simple, exampleService: 'Termoterapia', sourceFileId: '1tbsfDZD5LYozu7UhtnNyl7PbDzE1-kOS' },
  { id: 'rehabilitacion-fisica', label: 'Centro de Rehabilitación Física', fields: simple, exampleService: 'Gimnasio terapéutico', sourceFileId: '1ORQ1sU1cIhaXNptxHWogr5apO2hpVKD_' },
];

export const serviceFieldLabels = fieldLabels;
export const optionalServiceFields: readonly ServiceField[] = ['subprestacion'];
export const maxLogoBytes = 2 * 1024 * 1024;
export const maxServices = 20;
