// Datos editables del salón. Medidas en metros; x: oeste(-)/este(+), z: escenario(-)/jardín(+).
// Posiciones calculadas a partir del recorrido de la cámara (error estimado: medio metro).
// visto:true = el número se leyó en el video. Los demás se dedujeron por el orden del recorrido.
export const MESAS = [
  { n: 1, x: -2.2, z: -11.2, mantel: 'claro', silla: 'madera', centro: 'alto', visto: true },
  { n: 2, x: -1.6, z: -8.2, mantel: 'verde', silla: 'riel', centro: 'arreglo' },
  { n: 3, x: -0.9, z: -5, mantel: 'claro', silla: 'madera', centro: 'bajo', visto: true },
  { n: 4, x: -2.2, z: -2, mantel: 'verde', silla: 'cuerda', centro: 'arreglo' },
  { n: 5, x: -1.9, z: 1.2, mantel: 'claro', silla: 'madera', centro: 'alto' },
  { n: 6, x: 8, z: -12.5, mantel: 'verde', silla: 'riel', centro: 'arreglo' },
  { n: 7, x: 7.2, z: -8, mantel: 'claro', silla: 'madera', centro: 'alto' },
  { n: 8, x: 7, z: -4.9, mantel: 'verde', silla: 'riel', centro: 'arreglo' },
  { n: 9, x: 5.8, z: -0.9, mantel: 'claro', silla: 'cuerda', centro: 'alto' },
  { n: 10, x: -6.8, z: -1.8, mantel: 'claro', silla: 'madera', centro: 'bajo', visto: true },
  { n: 11, x: -5.1, z: 1.1, mantel: 'verde', silla: 'redonda', centro: 'arreglo', visto: true },
  { n: 12, x: -9.7, z: -0.7, mantel: 'claro', silla: 'madera', centro: 'alto' },
  { n: 13, x: -2.3, z: 4.3, mantel: 'verde', silla: 'cuerda', centro: 'arreglo' },
  { n: 14, x: -6.1, z: 4, mantel: 'claro', silla: 'madera', centro: 'bajo', visto: true },
  { n: 15, x: -10.3, z: 2.4, mantel: 'verde', silla: 'madera', centro: 'arreglo', visto: true },
  { n: 16, x: -3.8, z: 7.3, mantel: 'claro', silla: 'madera', centro: 'bajo', visto: true },
  { n: 17, x: -7.4, z: 7.3, mantel: 'verde', silla: 'madera', centro: 'arreglo', visto: true },
  { n: 18, x: -11.4, z: 6.5, mantel: 'claro', silla: 'cuerda', centro: 'alto', visto: true },
];
export const LUGARES = 12;
export const ENTRADA = { x: 15.8, z: 10.8 };

// Invitados inventados, solo para la prueba.
const N = ['Lucía','Mateo','Renata','Emilio','Valeria','Tomás','Camila','Bruno','Elena','Iker','Paula','Hugo','Marina','Saúl','Irene','Óscar','Julia','Darío','Noemí','Raúl'];
const A = ['Montes','Rivera','Salgado','Prado','Cortés','Luna','Vega','Ibarra','Nava','Campos','Duarte','Solís','Rojas'];
export function invitadosDeEjemplo() {
  const r = {}; let k = 0;
  for (const m of MESAS) {
    r[m.n] = Array(LUGARES).fill('');
    const cuantos = [8, 5, 10, 3, 12, 6, 9, 4, 7][m.n % 9];
    for (let i = 0; i < cuantos; i++, k++) r[m.n][i] = `${N[k % N.length]} ${A[(k * 5 + Math.floor(k / 20)) % A.length]}`;
  }
  return r;
}
