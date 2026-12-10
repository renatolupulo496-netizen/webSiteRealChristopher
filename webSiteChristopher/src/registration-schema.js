
export var generalFields = [
  ["ruc", "RUC", "ruc", "RUC válido"],
  ["nombreComercial", "Nombre Comercial", "text", "Ej. Consultorio del Parque"],
  ["nombres", "Nombres", "text", "Campo de texto"],
  ["apellidos", "Apellidos", "text", "Campo de texto"],
  ["correo", "Correo", "email", "Ej. contacto@ejemplo.com"],
  ["telefono", "Teléfono", "tel", "Ej. 0991234567"],
  ["direccion", "Dirección", "text", "Ej. Av. Amazonas y Wilson"],
  ["numero", "N° Establecimiento", "numero", "Ejemplo: 001"],
];

export var responsibleFields = [
  ["representanteLegal", "Nombres Completos Representante Legal", "text", "Campo de texto"],
  ["cedulaLegal", "Cédula del Representante Legal", "cedula", "Número de cédula válido"],
  ["representanteTecnico", "Nombres Completos del Representante Técnico", "text", "Campo de texto"],
  ["cedulaTecnico", "Cédula del Representante Técnico", "cedula", "Número de cédula válido"],
  ["responsableDesechos", "Nombres Completos del Responsable de Desechos", "text", "Campo de texto"],
  ["cedulaDesechos", "Cédula del Responsable de Desechos", "cedula", "Número de cédula válido"],
];

export var registrationTables = [
  { id: "servicios", label: "Los Servicios que Ofrecen", columns: [
    ["servicio", "Servicios", "text", "Ej. Consulta Externa / Odontología"],
    ["persona", "Nombres y Apellido de Quien Ofrece", "text", "Nombres y Apellidos"],
    ["horario", "Horarios", "text", "Ej. Lun - Vie 08:00 a 17:00"],
  ] },
  { id: "nomina", label: "La Nómina del Personal", columns: [
    ["persona", "Nombres y Apellidos", "text", "Nombres y Apellidos del personal"],
    ["cedula", "Cédula", "cedula", "Número de cédula válido"],
    ["cargo", "Cargo", "text", "Ej. Médico / Enfermera / Recepción"],
  ] },
  { id: "areas", label: "Áreas del Establecimiento de Salud", columns: [
    ["area", "Nombre del Área", "text", "Ej. Sala de Espera / Consultorio 1"],
    ["mobiliario", "Mobiliario", "text", "Detalle del mobiliario existente en el área"],
  ] },
  { id: "equipos", label: "Equipos Biomédicos", columns: [
    ["equipo", "Nombre del Equipo", "text", "Nombre del equipo biomédico"],
    ["marca", "Marca", "text", "Marca"],
    ["modelo", "Modelo", "text", "Modelo"],
  ] },
];

var municipalBase = [
  ["patente", "Patente", "text", "Campo de texto / número"],
  ["predio", "Predio", "text", "Campo de texto / número"],
];

export var registrationVariants = {
  primera: {
    municipio: municipalBase,
    acess: [
      ["tipologia", "Tipología", "text", "Ej. Consultorio general"],
      ["especialidad", "Especifica la Especialidad", "text", "Ej. Odontología"],
    ],
  },
  renovacion: {
    municipio: [
      ["usuarioMunicipio", "Usuario Municipio", "text", "Usuario de la plataforma municipal"],
      ["contrasenaMunicipio", "Contraseña Municipio", "password", "Contraseña de la plataforma"],
      ...municipalBase,
      ["caducidadMunicipio", "Fecha de Caducidad Municipio", "date"],
    ],
    acess: [
      ["contrasenaAcess", "Contraseña ACESS", "password", "Contraseña de la plataforma"],
      ["tipologia", "Tipología", "text", "Ej. Consultorio general"],
      ["tipoSolicitud", "Tipo de Solicitud", "solicitud"],
      ["estadoAcess", "Estado del Trámite ACESS", "text", "Ej. En revisión"],
      ["unicodigo", "UNICÓDIGO", "text", "Unicódigo del establecimiento"],
      ["caducidadAcess", "Fecha de Caducidad ACESS", "date"],
      ...responsibleFields.slice(0, 4),
    ],
  },
};

export var platformGroups = [
  { label: "RUES", fields: [
    ["usuarioRue", "Usuario RUE", "text"],
    ["contrasenaRue", "Contraseña RUE", "password"],
  ] },
  { label: "Moodle ACESS Prescripción de Medicamentos", fields: [
    ["usuarioMoodle", "Usuario Moodle ACESS", "text"],
    ["contrasenaMoodle", "Contraseña Moodle ACESS", "password"],
  ] },
  { label: "EMGIRS y Curso de Desechos MSP", fields: [
    ["codigoDactilar", "Código Dactilar / Tactilar", "text"],
    ["contrasenaEmgirs", "Contraseña EMGIRS", "password"],
    ["usuarioDesechos", "Usuario Curso Desechos", "text"],
    ["contrasenaDesechos", "Contraseña Curso Desechos", "password"],
  ] },
];

export var documentUploads = [
  { id: "logo", label: "Logo del Establecimiento", format: "PNG", types: ["image/png"] },
  { id: "ruc", label: "RUC del Establecimiento", format: "PDF o PNG", types: ["application/pdf", "image/png"] },
  { id: "planilla", label: "Planilla de Luz o de Agua", format: "PDF o PNG", types: ["application/pdf", "image/png"] },
  { id: "legal", label: "Cédula y Papeleta del Responsable Legal", format: "PNG o PDF", types: ["image/png", "application/pdf"] },
  { id: "tecnico", label: "Cédula del Responsable Técnico", format: "PNG o PDF", types: ["image/png", "application/pdf"] },
  { id: "desechos", label: "Cédula del Responsable de Desechos", format: "PNG o PDF", types: ["image/png", "application/pdf"] },
  { id: "vacunas", label: "Certificado de Vacunación de Hepatitis B y Tétanos de todo el personal de nómina de salud", format: "PDF o PNG (Múltiple)", types: ["application/pdf", "image/png"], multiple: true },
  { id: "titulos", label: "Título registrado en el ACESS de todo el personal sanitario (Médicos, Licenciados, Enfermeras, etc.)", format: "PDF (Múltiple)", types: ["application/pdf"], multiple: true },
];

export var fieldPatterns = {
  ruc: "[0-9]{13}",
  cedula: "[0-9]{10}",
  numero: "[0-9]{3}",
  tel: "[0-9]{7,15}",
};
