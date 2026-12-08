import { pdfText, serializePdf } from './carteraPdf.ts';
import {
  documentDefinitions, establishmentFields,
  type DocumentData, type DocumentDefinition, type DocumentKind, type Field, type Values,
} from '../src/data/establishmentDocuments.ts';

export function appointmentParagraphs(fields: Values) {
  const [year, month, day] = fields.appointmentDate.split('-').map(Number);
  const monthName = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][month - 1];

  // Modelo A, «3. Nombramiento de responsable tecnico.docx».
  return [
    fields.city + ', ' + day + ' de ' + monthName + ' del ' + year,
    '',
    'NOMBRAMIENTO DE RESPONSABLE TECNICO',
    '',
    'Yo, ' + fields.legalName + ', me permito poner en conocimiento para los correspondientes, que, como representante legal ' +
      fields.name + ' identificado con RUC ' + fields.ruc + ', Ubicado en ' + fields.province + ', parroquia ' +
      fields.parish + ' en la calle ' + fields.address + ', nombro RESPONSABLE TECNICA, a la ' +
      fields.technicalTitle + ' ' + fields.technicalName + ', con cédula de identidad No ' + fields.technicalId +
      ', para el establecimiento mencionado anteriormente. De acuerdo con lo exige y establece la Normativa vigente.',
    '',
    'Atentamente.',
    '',
    'Responsable Legal',
    '…………………………..',
    fields.legalName,
    'C.C. ' + fields.legalId,
    '',
    'RAZON DE ACEPTACIÓN',
    '',
    'Responsable Técnica',
    '…………………………..',
    fields.technicalTitle + ' ' + fields.technicalName,
    'C.C. ' + fields.technicalId,
  ];
}

const margin = 48;
const width = 595;
const height = 842;

export function renderDocumentPdf(title: string, paragraphs: { text: string; bold?: boolean }[]) {
  const pages: string[][] = [[]];
  let y = height - margin;

  for (const { text, bold } of paragraphs) {
    const size = bold ? 13 : 11;
    // 0.64 em per character keeps lines comfortably inside the printable width.
    const limit = Math.floor((width - 2 * margin) / (size * 0.64));
    for (const paragraph of text.split('\n')) {
      for (let line of wrapParagraph(paragraph, limit)) {
        if (y < margin) {
          pages.push([]);
          y = height - margin;
        }
        if (line) pages.at(-1)!.push('BT /' + (bold ? 'F2' : 'F1') + ' ' + size + ' Tf 1 0 0 1 ' + margin + ' ' + y + ' Tm <' + pdfText(line) + '> Tj ET');
        y -= 16;
      }
    }
  }

  const objects: (string | Buffer)[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count ' + pages.length + ' /Kids [' + pages.map((_, index) => (6 + index * 2) + ' 0 R').join(' ') + '] >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Title <' + pdfText(title) + '> >>',
  ];
  for (const [index, page] of pages.entries()) {
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + width + ' ' + height + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (7 + index * 2) + ' 0 R >>');
    const content = page.join('\n');
    objects.push('<< /Length ' + Buffer.byteLength(content) + ' >>\nstream\n' + content + '\nendstream');
  }
  return serializePdf(objects, ' /Info 5 0 R');
}

function wrapParagraph(paragraph: string, limit: number) {
  const lines: string[] = [];
  let line = '';
  for (let word of paragraph.split(/\s+/)) {
    if (line && line.length + 1 + word.length > limit) {
      lines.push(line);
      line = '';
    }
    while (word.length > limit) {
      lines.push(word.slice(0, limit));
      word = word.slice(limit);
    }
    if (word) line += (line ? ' ' : '') + word;
  }
  if (line || !lines.length) lines.push(line);
  return lines;
}

function filledFields(fields: Field[], values: Values) {
  return fields.flatMap(({ id, label }) => values[id] ? [{ text: label + ': ' + values[id] }] : []);
}

const registrationTitle = 'Registro del establecimiento';

export function renderEstablishmentRegistration(profile: Values) {
  return renderDocumentPdf(registrationTitle, [
    { text: registrationTitle, bold: true },
    { text: 'Tipo de establecimiento: ' + profile.category },
    { text: 'Unicódigo del establecimiento: ' + profile.unicodigo },
    ...establishmentFields.flatMap((field) => {
      if (field.id === 'legalFirstName' && !profile.legalFirstName) {
        return filledFields([{ id: 'legalName', label: 'Nombres y apellidos del representante legal' }], profile);
      }
      if (field.id === 'technicalFirstName' && !profile.technicalFirstName) {
        return filledFields([{ id: 'technicalName', label: 'Nombres y apellidos del responsable técnico' }], profile);
      }
      return filledFields([field], profile);
    }),
  ]);
}

export function renderEstablishmentDocument(kind: DocumentKind, profile: Values, data: DocumentData) {
  const definition: DocumentDefinition = documentDefinitions[kind];
  const paragraphs = [
    { text: definition.title, bold: true },
    { text: profile.name + ' · Unicódigo ' + profile.unicodigo },
    ...filledFields(definition.detailFields, data.details),
  ];
  if (definition.guide) {
    paragraphs.push({ text: '\nGuía de actuación', bold: true });
    definition.guide.forEach((step, index) => paragraphs.push({ text: (index + 1) + '. ' + step }));
  }
  data.rows.forEach((row, index) => {
    paragraphs.push({ text: '\n' + definition.rowTitle + ' ' + (index + 1), bold: true });
    paragraphs.push(...filledFields(definition.rowFields, row));
  });
  return renderDocumentPdf(definition.title, paragraphs);
}
