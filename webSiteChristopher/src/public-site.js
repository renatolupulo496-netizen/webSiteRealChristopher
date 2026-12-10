
var presentationButton = document.querySelector("[data-presentacion]");
if (presentationButton) {
  var presentation = document.getElementById(presentationButton.getAttribute("aria-controls"));
  presentationButton.addEventListener("click", function () {
    presentation.hidden = !presentation.hidden;
    presentationButton.setAttribute("aria-expanded", String(!presentation.hidden));
    presentationButton.textContent = presentation.hidden ? "Mostrar presentación" : "Ocultar presentación";
  });
}

document.querySelectorAll("[data-volver]").forEach(function (link) {
  link.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.close();
    if (!window.closed) window.location.assign(link.href);
  });
});

var appointmentForm = document.getElementById("formulario-cita");
if (appointmentForm) {
  var appointmentStatus = document.getElementById("cita-estado");
  var appointmentClear = document.getElementById("cita-limpiar");
  var appointmentSend = appointmentForm.querySelector('button[type="submit"]');
  var appointmentRequestId;

  function clearAppointment() {
    appointmentForm.querySelectorAll("input").forEach(function (field) { field.value = ""; });
    appointmentStatus.textContent = "";
    appointmentStatus.classList.remove("error");
    appointmentRequestId = undefined;
  }
  appointmentClear.addEventListener("click", clearAppointment);

  appointmentForm.addEventListener("input", function () { appointmentRequestId = undefined; });
  appointmentForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (appointmentSend.disabled) return;
    appointmentSend.disabled = true;
    appointmentClear.disabled = true;
    appointmentStatus.classList.remove("error");
    appointmentStatus.textContent = "Enviando solicitud…";
    try {
      appointmentRequestId ??= crypto.randomUUID();
      var fields = Object.fromEntries(new FormData(appointmentForm));
      var response = await fetch("/api/carteras/establecimientos/cita", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: appointmentRequestId, fields }),
      });
      var result = await response.json();
      if (!response.ok) throw new Error(result.error);
      clearAppointment();
      appointmentStatus.textContent = "Recibimos tu solicitud. Te contactaremos para confirmar la cita.";
    } catch (error) {
      appointmentStatus.classList.add("error");
      appointmentStatus.textContent = error.message || "No se pudo enviar la solicitud. Intenta de nuevo.";
    } finally {
      appointmentClear.disabled = false;
      appointmentSend.disabled = false;
    }
  });
}
