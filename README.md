# Rumbo a la licencia

App web para estudiar en español el examen teórico de licencia de Florida (Class E), que se da en inglés. No necesita cuenta ni instalación.

- `datos.js`: palabras, preguntas y glosario. Para corregir o añadir contenido, edita este archivo.
- `dibujos.js`: señales, calles y el manatí, en SVG.
- `audio/` y `audio.js`: audiolibro y el texto sincronizado. Si cambias `datos.js`, el audio no se actualiza solo.
- `app.js`: lecciones, repaso, examen, reproductor y avance.
- `sw.js`: uso sin internet.

El avance se guarda en el navegador de cada persona. No se envía a ningún servidor. Se puede pasar a otro teléfono con el enlace de "Mi avance".

Contenido basado en el Official Florida Driver License Handbook (rev. 08/2023). No es una app oficial del estado de Florida; las preguntas no son las oficiales.
