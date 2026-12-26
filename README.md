# Salón 3D con asignación de mesas

Prueba de Invita Xalapa: un salón navegable en 3D donde cada invitado busca su nombre y ve su mesa.

- `salon.js`: posición, número, mantel y sillas de cada mesa, y los invitados de ejemplo.
- `app.js`: escena 3D, caminos, cámara y panel.
- `?mesa=7` abre la página directamente en esa mesa.

Las posiciones se calcularon con el recorrido de la cámara en los videos, con un error estimado de medio metro. Los números 1, 3, 10, 11 y 14 a 18 se leyeron en los letreros; los demás se dedujeron.
Los nombres son inventados y los cambios se guardan solo en el navegador de cada persona.

Usa [Three.js](https://threejs.org) (licencia MIT, incluida en `lib/`).
