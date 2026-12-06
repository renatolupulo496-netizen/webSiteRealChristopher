# Carteras de servicios en AI GABELITA

El formulario usa los campos de las carteras registradas en `src/data/expedienteCatalog.ts`. En `server/carteras.ts` cada gestor recibe la solicitud y la pasa al siguiente cuando no coincide la categoría. El gestor correspondiente valida los datos. Node genera el PDF con el logotipo seleccionado y la tabla de servicios y lo sube a AI GABELITA mediante la API REST de Drive. La carpeta de Obstetricia contiene una copia de la cartera de Medicina General, por lo que su formulario conserva las seis columnas de esa copia.

Habilita la API de Drive en el proyecto OAuth y autoriza la cuenta que puede escribir en AI GABELITA. Guarda `CARTERAS_GOOGLE_CLIENT_ID`, `CARTERAS_GOOGLE_CLIENT_SECRET` y `CARTERAS_GOOGLE_REFRESH_TOKEN` fuera del repositorio. La cuenta necesita poder leer la carpeta de destino y sus permisos, crear subcarpetas y guardar archivos. Si la raíz tiene acceso general, el servidor restringe las carpetas nuevas de primer nivel, conserva el acceso del propietario y verifica los permisos antes de subir el PDF.

Configura `CARTERAS_PUBLIC_ORIGIN` con el origen público del sitio. La opción `CARTERAS_PORT` es 3847 por defecto. Inicia `node server/carteras.ts` con Node 24 y dirige `/api/carteras` desde Nginx al servicio en loopback. El proxy debe fijar `X-Real-IP` con la dirección del cliente, aceptar hasta 3 MB de JSON y permitir el tiempo de las operaciones de Drive.

Para comprobar el recorrido, envía una cartera de Medicina General y otra de Hospital del Día con logotipos y datos ficticios. Abre los archivos desde AI GABELITA y verifica la categoría, el nombre, la imagen y las columnas. Repetir el envío con el mismo identificador y datos debe devolver el mismo PDF.
