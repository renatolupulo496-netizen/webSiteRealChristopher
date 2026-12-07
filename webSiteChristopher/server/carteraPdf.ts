export interface CarteraPdfData {
  category: string;
  establishment: string;
  company: string;
  columns: string[];
  rows: string[][];
  logo: { bytes: Buffer; width: number; height: number; components: number };
}

export function jpegDimensions(bytes: Buffer) {
  if (bytes.length < 16 || bytes.readUInt16BE(0) !== 0xffd8 || bytes.readUInt16BE(bytes.length - 2) !== 0xffd9) {
    throw new Error('JPEG inválido');
  }
  let offset = 2;
  while (offset + 8 < bytes.length && bytes[offset] === 0xff) {
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    const length = bytes.readUInt16BE(offset);
    if (length < 2 || offset + length > bytes.length || marker === 0xda) break;
    if ([0xc0, 0xc1, 0xc2].includes(marker) && length >= 8) {
      const height = bytes.readUInt16BE(offset + 3);
      const width = bytes.readUInt16BE(offset + 5);
      const components = bytes[offset + 7];
      if (bytes[offset + 2] === 8 && width > 0 && width <= 1400 && height > 0 && height <= 1400 && [1, 3].includes(components)) {
        return { width, height, components };
      }
      break;
    }
    offset += length;
  }
  throw new Error('JPEG inválido');
}

const winAnsiExtra = '€·‚ƒ„…†‡ˆ‰Š‹Œ·Ž··‘’“”•–—˜™š›œ·žŸ';

export function supportsCarteraText(value: string) {
  return Array.from(value.normalize('NFC')).every((character) => {
    const point = character.codePointAt(0)!;
    return (point >= 32 && point <= 255) || winAnsiExtra.includes(character);
  });
}

export function pdfText(value: string) {
  return Array.from(value.normalize('NFC'), (character) => {
    const point = character.codePointAt(0)!;
    const extra = character === '·' ? -1 : winAnsiExtra.indexOf(character);
    if (extra >= 0) return (128 + extra).toString(16).padStart(2, '0');
    return (point >= 32 && point <= 255 ? point : 63).toString(16).padStart(2, '0');
  }).join('');
}

function wrap(value: string, limit: number) {
  const lines: string[] = [];
  let line = '';
  for (let word of value.split(/\s+/)) {
    if (line && line.length + word.length + 1 > limit) {
      lines.push(line);
      line = '';
    }
    while (word.length > limit) {
      lines.push(word.slice(0, limit));
      word = word.slice(limit);
    }
    line = line ? line + ' ' + word : word;
  }
  if (line || !lines.length) lines.push(line);
  return lines;
}

export function renderCarteraPdf(data: CarteraPdfData): Buffer {
  const wide = data.columns.length > 5;
  const width = wide ? 842 : 595;
  const height = wide ? 595 : 842;
  const margin = 38;
  const area = width - 2 * margin;
  const cellWidth = area / data.columns.length;
  const logoScale = Math.min(150 / data.logo.width, 56 / data.logo.height);
  const logoWidth = Math.round(data.logo.width * logoScale);
  const logoHeight = Math.round(data.logo.height * logoScale);
  const pages: string[][] = [];
  const coordinate = (number: number) => number.toFixed(2);
  let commands: string[];
  let y = 0;

  function text(value: string, x: number, baseline: number, size: number, bold = false) {
    commands.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf 1 0 0 1 ${coordinate(x)} ${coordinate(baseline)} Tm <${pdfText(value)}> Tj ET`);
  }

  function cells(values: string[], heading: boolean) {
    const widthInCharacters = Math.max(8, Math.floor((cellWidth - 12) / 10));
    const lines = values.map((value) => wrap(value, widthInCharacters));
    const rowHeight = Math.max(...lines.map((entry) => entry.length)) * 13 + 12;
    if (!heading && y - rowHeight < margin) page();
    if (heading) commands.push('0.83 0.97 0.91 rg');
    else commands.push('1 1 1 rg');
    commands.push(`${margin} ${coordinate(y - rowHeight)} ${area} ${rowHeight} re f`, '0.81 0.86 0.86 RG 0.55 w',
      `${margin} ${coordinate(y - rowHeight)} ${area} ${rowHeight} re S`, '0.06 0.13 0.16 rg');
    lines.forEach((column, index) => {
      const x = margin + cellWidth * index;
      if (index > 0) commands.push(`${coordinate(x)} ${coordinate(y)} m ${coordinate(x)} ${coordinate(y - rowHeight)} l S`);
      column.forEach((line, lineIndex) => text(line, x + 6, y - 16 - lineIndex * 13, 10, heading));
    });
    y -= rowHeight;
  }

  function page() {
    commands = ['0.06 0.13 0.16 rg'];
    pages.push(commands);
    commands.push(`q ${logoWidth} 0 0 ${logoHeight} ${margin} ${height - margin - logoHeight} cm /Logo Do Q`);
    text('Cartera de servicios', margin + 166, height - margin - 18, 19, true);
    text(data.category, margin + 166, height - margin - 37, 11);
    y = height - margin - 76;
    for (const line of [`Establecimiento: ${data.establishment}`, `Empresa: ${data.company}`].flatMap(
      (entry) => wrap(entry, Math.floor(area / 11)),
    )) {
      text(line, margin, y, 11);
      y -= 15;
    }
    y -= 9;
    cells(data.columns, true);
  }

  page();
  for (const row of data.rows) cells(row, false);

  const stream = (dictionary: string, bytes: Buffer) => Buffer.concat([
    Buffer.from(`<< ${dictionary} /Length ${bytes.length} >>\nstream\n`),
    bytes,
    Buffer.from('\nendstream'),
  ]);
  const objects: (string | Buffer)[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${6 + i * 2} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    stream(`/Type /XObject /Subtype /Image /Width ${data.logo.width} /Height ${data.logo.height} /ColorSpace /${data.logo.components === 1 ? 'DeviceGray' : 'DeviceRGB'} /BitsPerComponent 8 /Filter /DCTDecode`, data.logo.bytes),
  ];
  pages.forEach((contents, index) => {
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Logo 5 0 R >> >> /Contents ${7 + index * 2} 0 R >>`);
    objects.push(stream('', Buffer.from(contents.join('\n'))));
  });

  return serializePdf(objects);
}

export function serializePdf(objects: (string | Buffer)[], trailerFields = '') {
  const chunks = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')];
  let offset = chunks[0].length;
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(offset);
    const block = Buffer.concat([Buffer.from(`${index + 1} 0 obj\n`), Buffer.from(object), Buffer.from('\nendobj\n')]);
    chunks.push(block);
    offset += block.length;
  });
  chunks.push(Buffer.from(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((entry) => String(entry).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R${trailerFields} >>\nstartxref\n${offset}\n%%EOF\n`));
  return Buffer.concat(chunks);
}
