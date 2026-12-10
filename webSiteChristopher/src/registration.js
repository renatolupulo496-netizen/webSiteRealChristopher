
import {
  documentUploads,
  fieldPatterns,
  generalFields,
  platformGroups,
  registrationTables,
  registrationVariants,
  responsibleFields,
} from "./registration-schema.js";

var form = document.getElementById("registro-establecimiento");
var status = document.getElementById("registro-estado");
var submitButton = document.getElementById("enviar-registro");
var states = new Map();
var rowNumber = 0;
var requestId;

function element(tag, text, className) {
  var node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function control(definition, prefix, required) {
  var [key, name, type, placeholder] = definition;
  var wrapper = element("div", "", "field");
  var label = element("label", name + (required ? " *" : ""));
  var input = element(type === "solicitud" ? "select" : "input");
  input.id = prefix + "-" + key;
  input.name = prefix + "." + key;
  label.htmlFor = input.id;
  input.required = Boolean(required);
  if (type === "solicitud") {
    for (var [value, text] of [["", "Selecciona una opción"], ["primera", "1. Primera vez"], ["renovacion", "2. Renovación"]]) {
      var option = element("option", text);
      option.value = value;
      input.append(option);
    }
  } else {
    var pattern = fieldPatterns[type];
    input.type = pattern && type !== "tel" ? "text" : type;
    if (pattern) {
      input.pattern = pattern;
      input.inputMode = "numeric";
    }
    if (type !== "password") input.maxLength = { ruc: 13, numero: 3, cedula: 10, tel: 15 }[type] || 160;
    if (placeholder && type !== "date") input.placeholder = placeholder;
    if (type === "password") input.autocomplete = "new-password";
  }
  wrapper.append(label, input);
  return wrapper;
}

var nameParts = [
  ["primerNombre", "Primer nombre", "Ej. Juan"],
  ["segundoNombre", "Segundo nombre", "Ej. Andrés"],
  ["primerApellido", "Primer apellido", "Ej. González"],
  ["segundoApellido", "Segundo apellido", "Ej. Vera"],
];
var completeNameFields = new Set(["representanteLegal", "representanteTecnico", "responsableDesechos", "persona"]);

function partsFor(field) {
  if (field[0] === "nombres") return nameParts.slice(0, 2);
  if (field[0] === "apellidos") return nameParts.slice(2);
  if (completeNameFields.has(field[0])) return nameParts;
  return [];
}

function fieldControl(field, prefix, required) {
  var parts = partsFor(field);
  if (!parts.length) return control(field, prefix, required);
  var group = element("div", "", "name-group");
  var heading = element("span", field[1], "name-group-label");
  heading.id = prefix + "-" + field[0] + "-label";
  group.setAttribute("role", "group");
  group.setAttribute("aria-labelledby", heading.id);
  group.append(heading);
  var controls = element("div", "", "name-controls");
  for (var [part, label, example] of parts) {
    var compulsory = required && (part === "primerNombre" || part === "primerApellido");
    var text = part.startsWith("segundo") ? label + " (opcional)" : label;
    controls.append(control([field[0] + "-" + part, text, "text", example], prefix, compulsory));
  }
  group.append(controls);
  return group;
}

function fill(container, fields, prefix, required) {
  container.append(...fields.map(function (field) { return fieldControl(field, prefix, required); }));
}

function readFields(fields, prefix) {
  return Object.fromEntries(fields.map(function (field) {
    var key = field[0];
    var parts = partsFor(field);
    if (!parts.length) return [key, form.elements.namedItem(prefix + "." + key).value];
    var names = parts.map(function ([part]) {
      return form.elements.namedItem(prefix + "." + key + "-" + part).value.trim();
    });
    return [key, names.filter(Boolean).join(" ")];
  }));
}

fill(document.getElementById("campos-generales"), generalFields, "general", true);
fill(document.getElementById("campos-responsables"), responsibleFields, "responsables", true);

for (var group of ["municipio", "acess"]) {
  var host = document.getElementById("campos-" + group);
  for (var [type, groups] of Object.entries(registrationVariants)) {
    var block = element("div");
    block.dataset.variant = type;
    var groupTitle = group === "municipio" ? "Municipales" : "ACESS";
    var typeTitle = type === "primera" ? "Primera Vez" : "Renovación";
    block.append(element("h3", "Opción " + (type === "primera" ? "A" : "B") + ". Si seleccionó «Es " + typeTitle + "»"));
    var fields = element("div", "", "form-grid");
    fill(fields, groups[group], group + "-" + type, false);
    block.append(element("div", "Datos " + groupTitle + " — " + typeTitle, "table-caption"), fields);
    host.append(block);
  }
}

var platforms = document.getElementById("campos-plataformas");
platforms.dataset.variant = "renovacion";
for (var platform of platformGroups) {
  var platformFields = element("div", "", "form-grid");
  fill(platformFields, platform.fields, "plataformas", false);
  platforms.append(element("h4", "Subsección: " + platform.label), platformFields);
}

function selectVariant() {
  var type = form.elements.tipo.value;
  form.querySelectorAll("[data-conditional]").forEach(function (section) {
    var visible = false;
    section.querySelectorAll("[data-variant]").forEach(function (variant) {
      var active = variant.dataset.variant === type;
      variant.hidden = !active;
      variant.querySelectorAll("input, select").forEach(function (input) { input.disabled = !active; });
      visible ||= active;
    });
    section.hidden = !visible;
  });
}

function appendRow(body, table, focus) {
  var row = body.insertRow();
  rowNumber += 1;
  row.dataset.rowPrefix = table.id + "-" + rowNumber;
  for (var field of table.columns) {
    var cell = row.insertCell();
    var block = fieldControl(field, row.dataset.rowPrefix, false);
    block.firstElementChild.classList.add("visually-hidden");
    cell.append(block);
  }
  var remove = element("button", "Quitar fila", "secondary");
  remove.type = "button";
  remove.setAttribute("aria-label", "Quitar fila de " + table.label);
  remove.addEventListener("click", function () {
    row.remove();
    requestId = undefined;
    if (!body.rows.length) appendRow(body, table, true);
    else body.closest(".row-group").querySelector("[data-add-row]").focus();
  });
  row.insertCell().append(remove);
  if (focus) row.querySelector("input").focus();
}

registrationTables.forEach(function (table, index) {
  var group = element("div", "", "row-group");
  group.append(element("h3", "3." + (index + 1) + ". " + table.label));
  var grid = element("table", "", "row-sheet");
  var header = grid.createTHead().insertRow();
  for (var field of table.columns) {
    var th = element("th", field[1]);
    th.scope = "col";
    header.append(th);
  }
  var action = element("th", "Acción", "action-cell");
  action.scope = "col";
  header.append(action);
  var body = grid.createTBody();
  body.id = "filas-" + table.id;
  appendRow(body, table, false);
  var add = element("button", "+ Agregar fila");
  add.type = "button";
  add.dataset.addRow = "";
  add.setAttribute("aria-label", "Agregar fila a " + table.label);
  add.addEventListener("click", function () { appendRow(body, table, true); });
  group.append(grid, add);
  document.getElementById("tablas-registro").append(group);
});

function imagePdf(jpeg, width, height) {
  var encoder = new TextEncoder();
  var chunks = [];
  var offsets = [0];
  var length = 0;
  function append(value) {
    var bytes = typeof value === "string" ? encoder.encode(value) : value;
    chunks.push(bytes);
    length += bytes.byteLength;
  }
  function object(value) {
    offsets.push(length);
    append((offsets.length - 1) + " 0 obj\n");
    for (var part of value) append(part);
    append("\nendobj\n");
  }

  var scale = Math.min(525 / width, 770 / height);
  var drawingWidth = (width * scale).toFixed(2);
  var drawingHeight = (height * scale).toFixed(2);
  var positionX = ((595 - Number(drawingWidth)) / 2).toFixed(2);
  var positionY = ((842 - Number(drawingHeight)) / 2).toFixed(2);
  var stream = "q " + drawingWidth + " 0 0 " + drawingHeight + " " + positionX + " " + positionY + " cm /Foto Do Q";
  append("%PDF-1.4\n");
  object(["<< /Type /Catalog /Pages 2 0 R >>"]);
  object(["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"]);
  object(["<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Foto 4 0 R >> >> /Contents 5 0 R >>"]);
  object(["<< /Type /XObject /Subtype /Image /Width " + width + " /Height " + height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpeg.byteLength + " >>\nstream\n", jpeg, "\nendstream"]);
  object(["<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream"]);
  var start = length;
  append("xref\n0 " + offsets.length + "\n0000000000 65535 f \n");
  for (var offset of offsets.slice(1)) append(String(offset).padStart(10, "0") + " 00000 n \n");
  append("trailer\n<< /Size " + offsets.length + " /Root 1 0 R >>\nstartxref\n" + start + "\n%%EOF\n");
  return new Blob(chunks, { type: "application/pdf" });
}

async function cameraFile(file, documentType) {
  var bitmap = await createImageBitmap(file);
  var canvas = document.createElement("canvas");
  try {
    var scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    var context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    var asPng = documentType.types.includes("image/png");
    var photo = await new Promise(function (resolve) { canvas.toBlob(resolve, asPng ? "image/png" : "image/jpeg", .88); });
    if (!photo) throw new Error("No se pudo convertir la foto.");
    var blob = asPng ? photo : imagePdf(new Uint8Array(await photo.arrayBuffer()), canvas.width, canvas.height);
    return new File([blob], asPng ? "Foto.png" : "Foto.pdf", { type: blob.type });
  } finally {
    bitmap.close();
  }
}

function attachmentRow(documentType, index) {
  var row = document.getElementById("adjuntos-registro").insertRow();
  var heading = element("th", (index + 1) + ". " + documentType.label);
  heading.scope = "row";
  row.append(heading);
  row.insertCell().textContent = documentType.format;
  var cell = row.insertCell();
  var actions = element("div", "", "attachment-actions");
  var summary = element("div", "Ningún archivo seleccionado", "note");
  summary.id = "adjuntos-" + documentType.id;
  summary.setAttribute("aria-live", "polite");
  var state = { files: [], summary, pending: false, version: 0 };
  states.set(documentType.id, state);

  function updateSummary() {
    summary.classList.remove("error");
    summary.textContent = state.files.map(function (file) { return file.name; }).join(", ") || "Ningún archivo seleccionado";
  }

  for (var mode of ["archivo", "camara"]) {
    var isCamera = mode === "camara";
    var button = element("button", isCamera ? "Tomar foto con cámara" : (documentType.multiple ? "Subir archivos" : "Subir archivo"), "secondary");
    var picker = element("input");
    picker.type = "file";
    picker.hidden = true;
    picker.accept = isCamera ? "image/*" : documentType.types.join(",");
    if (isCamera) picker.setAttribute("capture", "environment");
    else picker.multiple = Boolean(documentType.multiple);
    button.type = "button";
    button.setAttribute("aria-label", button.textContent + " — " + documentType.label);
    button.setAttribute("aria-describedby", summary.id);
    if (!isCamera) state.focus = button;
    button.addEventListener("click", function (event) { event.currentTarget.nextElementSibling.click(); });
    picker.addEventListener("change", async function (event) {
      var source = event.currentTarget;
      var files = Array.from(source.files);
      if (!files.length) return;
      var currentVersion = ++state.version;
      var fromCamera = source.hasAttribute("capture");
      state.pending = true;
      try {
        if (fromCamera) files = [await cameraFile(files[0], documentType)];
        if (files.some(function (file) { return !documentType.types.includes(file.type) || !file.size; })) {
          throw new Error("Selecciona un archivo válido en formato " + documentType.format + ".");
        }
        if (currentVersion !== state.version) return;
        var selected = documentType.multiple ? state.files.concat(files) : files;
        state.files = selected;
        requestId = undefined;
        updateSummary();
      } catch (error) {
        if (currentVersion !== state.version) return;
        summary.classList.add("error");
        summary.textContent = error.message || "No se pudo leer la foto.";
      } finally {
        if (currentVersion === state.version) state.pending = false;
        source.value = "";
      }
    });
    actions.append(button, picker);
  }
  var clear = element("button", "Quitar selección", "secondary");
  clear.type = "button";
  clear.addEventListener("click", function () {
    state.version++;
    state.pending = false;
    state.files = [];
    requestId = undefined;
    updateSummary();
  });
  actions.append(clear);
  cell.append(actions, summary);
}
documentUploads.forEach(attachmentRow);
form.elements.tipo.forEach(function (choice) { choice.addEventListener("change", selectVariant); });
selectVariant();

function resultMessage(message, isError) {
  status.textContent = message;
  status.toggleAttribute("data-error", Boolean(isError));
}

form.addEventListener("input", function () { if (!submitButton.disabled) requestId = undefined; });
form.addEventListener("reset", function () {
  submitButton.disabled = false;
  for (var state of states.values()) {
    state.version++;
    state.pending = false;
    state.files = [];
    state.summary.textContent = "Ningún archivo seleccionado";
    state.summary.classList.remove("error");
  }
  requestId = undefined;
  resultMessage("");
  for (var table of registrationTables) {
    var body = document.getElementById("filas-" + table.id);
    body.replaceChildren();
    appendRow(body, table, false);
  }
  requestAnimationFrame(selectVariant);
});

document.getElementById("cancelar-registro").addEventListener("click", function () {
  if (window.confirm("¿Descartar los datos y volver a la página principal?")) window.location.assign("/#registro");
});

function formPayload() {
  var type = form.elements.tipo.value;
  var tables = {};
  for (var table of registrationTables) {
    tables[table.id] = Array.from(document.getElementById("filas-" + table.id).rows).map(function (row) {
      return readFields(table.columns, row.dataset.rowPrefix);
    }).filter(function (row) { return Object.values(row).some(function (value) { return value.trim(); }); });
  }
  return {
    id: requestId,
    type,
    general: readFields(generalFields, "general"),
    responsables: readFields(responsibleFields, "responsables"),
    municipio: readFields(registrationVariants[type].municipio, "municipio-" + type),
    acess: readFields(registrationVariants[type].acess, "acess-" + type),
    plataformas: type === "renovacion" ? readFields(platformGroups.flatMap(function (group) { return group.fields; }), "plataformas") : {},
    tables,
  };
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  if (submitButton.disabled) return;
  for (var doc of documentUploads) {
    var state = states.get(doc.id);
    if (state.pending || !state.files.length) {
      resultMessage(state.pending ? "Espera a que termine de prepararse la foto." : "Adjunta el documento «" + doc.label + "».", true);
      state.focus.focus();
      return;
    }
  }

  requestId ??= crypto.randomUUID();
  var body = new FormData();
  body.append("registro", new Blob([JSON.stringify(formPayload())], { type: "application/json" }), "registro.json");
  for (var [key, state] of states) {
    for (var file of state.files) body.append(key, file);
  }
  var formSections = Array.from(form.children).filter(function (child) { return child !== status; });
  formSections.forEach(function (child) { child.inert = true; });
  submitButton.disabled = true;
  resultMessage("Enviando el registro y los documentos…");
  var completed = false;
  try {
    var response = await fetch("/api/carteras/establecimientos/registro", { method: "POST", body });
    var result = await response.json();
    if (!response.ok) throw new Error(result.error);
    completed = true;
    resultMessage(result.status === "guardado" ? "El expediente se guardó en Drive." : "Recibimos tus datos. El guardado de los documentos en Drive quedó en cola.");
  } catch (error) {
    resultMessage(error.message || "No se pudo enviar el registro. Intenta nuevamente.", true);
  } finally {
    formSections.forEach(function (child) { child.inert = false; });
    if (!completed) submitButton.disabled = false;
    else {
      var submittedId = requestId;
      var checks = 0;
      async function updateArchiveStatus() {
        if (submittedId !== requestId || ++checks > 6) return;
        try {
          var check = await fetch("/api/carteras/establecimientos/estado/" + submittedId, { cache: "no-store" });
          if (check.ok && (await check.json()).status === "guardado") {
            if (submittedId === requestId) resultMessage("El expediente se guardó en Drive.");
            return;
          }
        } catch {
          // El envío quedó guardado localmente y la sincronización continúa.
        }
        setTimeout(updateArchiveStatus, 7000);
      }
      setTimeout(updateArchiveStatus, 1500);
    }
  }
});
