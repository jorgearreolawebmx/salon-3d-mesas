// Datos editables del salón. Medidas en metros; x: oeste(-)/este(+), z: norte(-)/sur(+).
// visto:true = el número se leyó en el video. Los demás se dedujeron por el orden del recorrido.
export const MESAS = [
  { n: 1,  x: -2,    z: 6,    mantel: 'claro', silla: 'madera',  centro: 'alto' },
  { n: 2,  x: -2,    z: 2,    mantel: 'verde', silla: 'cuerda',  centro: 'arreglo' },
  { n: 3,  x: -2,    z: -2,   mantel: 'claro', silla: 'madera',  centro: 'bajo', visto: true },
  { n: 4,  x: -2,    z: -6,   mantel: 'verde', silla: 'riel',    centro: 'arreglo' },
  { n: 5,  x: -2,    z: -10,  mantel: 'claro', silla: 'madera',  centro: 'alto' },
  { n: 6,  x: 10,    z: -5.6, mantel: 'verde', silla: 'riel',    centro: 'arreglo' },
  { n: 7,  x: 11,    z: -1,   mantel: 'claro', silla: 'madera',  centro: 'alto' },
  { n: 8,  x: 11,    z: 3.5,  mantel: 'verde', silla: 'riel',    centro: 'arreglo' },
  { n: 9,  x: 10,    z: 8,    mantel: 'claro', silla: 'cuerda',  centro: 'alto' },
  { n: 10, x: -10.8, z: -2.2, mantel: 'claro', silla: 'madera',  centro: 'bajo', visto: true },
  { n: 11, x: -6.4,  z: 0,    mantel: 'verde', silla: 'redonda', centro: 'arreglo', visto: true },
  { n: 12, x: -15,   z: 0.8,  mantel: 'claro', silla: 'madera',  centro: 'alto' },
  { n: 13, x: -2,    z: 10,   mantel: 'verde', silla: 'cuerda',  centro: 'arreglo' },
  { n: 14, x: -6.4,  z: 4.3,  mantel: 'claro', silla: 'madera',  centro: 'bajo', visto: true },
  { n: 15, x: -10.8, z: 4,    mantel: 'verde', silla: 'madera',  centro: 'arreglo', visto: true },
  { n: 16, x: -6.4,  z: 8.6,  mantel: 'claro', silla: 'madera',  centro: 'bajo', visto: true },
  { n: 17, x: -10.8, z: 8.6,  mantel: 'verde', silla: 'madera',  centro: 'arreglo', visto: true },
  { n: 18, x: -15,   z: 7,    mantel: 'claro', silla: 'cuerda',  centro: 'alto', visto: true },
];
export const LUGARES = 12;
export const ENTRADA = { x: 6, z: 19 };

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
