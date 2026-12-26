import * as THREE from 'three';
import { OrbitControls } from './lib/OrbitControls.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { MESAS, LUGARES, ENTRADA, invitadosDeEjemplo } from './salon.js?v=4';

const $ = id => document.getElementById(id);
const TACTIL = matchMedia('(pointer:coarse)').matches;
const QUIETO = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Escena ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $('lienzo'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const escena = new THREE.Scene();
escena.background = new THREE.Color('#e4e6e4');
const camara = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
escena.add(new THREE.HemisphereLight('#ffffff', '#c9b5a2', 2.1));
const sol = new THREE.DirectionalLight('#fff1dc', 2.2);
sol.position.set(14, 30, 18);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.normalBias = 0.05;
Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 80 });
escena.add(sol);

let semilla = 7;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const mat = (color, extra) => new THREE.MeshLambertMaterial({ color, ...extra });
const VERTICES = new THREE.MeshLambertMaterial({ vertexColors: true });

function pinta(geo, color) {
  const g = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(color);
  const a = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) c.toArray(a, i);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  return g;
}
const caja = (w, h, d, x, y, z, color, rx = 0, rz = 0) =>
  pinta(new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z), color);
const cil = (r1, r2, h, x, y, z, color, s = 14) => pinta(new THREE.CylinderGeometry(r1, r2, h, s).translate(x, y, z), color);
const aro = (r, t, x, y, z, color, arco = Math.PI * 2, giro = 0) =>
  pinta(new THREE.TorusGeometry(r, t, 5, 18, arco).rotateX(Math.PI / 2).rotateY(giro).translate(x, y, z), color);

function malla(partes, sombra = true) {
  const m = new THREE.Mesh(mergeGeometries(partes), VERTICES);
  m.castShadow = sombra; m.receiveShadow = true;
  escena.add(m);
  return m;
}
function repetidos(geo, puntos, material = VERTICES) {
  const m = new THREE.InstancedMesh(geo, material, puntos.length), o = new THREE.Object3D();
  puntos.forEach((p, i) => {
    o.position.set(p.x, p.y || 0, p.z); o.rotation.set(0, p.r || 0, 0); o.scale.setScalar(p.s || 1);
    o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    if (p.c) m.setColorAt(i, new THREE.Color(p.c));
  });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  escena.add(m);
  return m;
}
function textura(w, h, dibuja, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dibuja(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  return t;
}

/* ---------- Pisos ---------- */
const loseta = (base, junta) => (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let f = 0; f < 4; f++) for (let k = -1; k < 3; k++) {
    g.fillStyle = `rgba(${azar() > .5 ? '255,255,255' : '90,60,40'},${azar() * .09})`;
    g.fillRect(k * w / 2 + (f % 2) * w / 4, f * h / 4, w / 2, h / 4);
    g.strokeStyle = junta; g.lineWidth = 2;
    g.strokeRect(k * w / 2 + (f % 2) * w / 4, f * h / 4, w / 2, h / 4);
  }
};
function piso(x1, x2, z1, z2, y, dibujo, m = 3.2) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1).rotateX(-Math.PI / 2),
    mat('#fff', { map: textura(512, 512, dibujo, (x2 - x1) / m, (z2 - z1) / m) }));
  p.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); p.receiveShadow = true; escena.add(p);
}
const CLARO = loseta('#dccdbc', '#bfae9d'), MADERA = loseta('#94705a', '#6f5344');
piso(-4.4, 9, -15.8, 11.3, 0, CLARO); piso(-13.6, -4.4, -3.7, 11.3, 0, CLARO); piso(-13.6, -11.2, -13.8, -3.7, 0, CLARO);
piso(9, 12.3, -15.8, .7, 0, CLARO);
piso(-11.2, -4.4, -13.8, -3.7, -.3, MADERA, 2.4);
piso(9, 19, .7, 11.3, -.3, MADERA, 2.4);
const suelo = new THREE.Mesh(new THREE.CircleGeometry(70, 48).rotateX(-Math.PI / 2), mat('#d3d5cc'));
suelo.position.y = -.42; escena.add(suelo);
malla([ // escalones y bordes
  caja(6.8, .3, .1, -7.8, -.15, -3.75, '#cbb9a6'), caja(.1, .3, 10.1, -4.45, -.15, -8.75, '#cbb9a6'),
  caja(.1, .3, 10.1, -11.15, -.15, -8.75, '#cbb9a6'), caja(.1, .3, 10.6, 8.98, -.15, 6, '#cbb9a6'),
  caja(.45, .15, 7, 9.25, -.22, 6.6, '#b3a08e'),
], false);

/* ---------- Muros: solo se ven por dentro, así no tapan la vista aérea ---------- */
function muro(ancho, alto, x, z, giro, color, y = 0, map = null) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mat(color, map ? { map } : {}));
  p.position.set(x, y + alto / 2, z); p.rotation.y = giro; escena.add(p);
  return p;
}
const E = -Math.PI / 2, O = Math.PI / 2, S = Math.PI;
muro(16.7, 3.2, 3.95, -15.8, 0, '#f1eeea');
muro(15, 3.2, -13.6, 3.8, O, '#f3f0ec');
muro(22.6, 3.2, -2.3, 11.3, S, '#f3f0ec');
muro(10.8, 6, 12.3, -10.4, E, '#f4f2ee');
muro(5.7, 3, 12.3, -2.15, E, '#e9e1d8'); muro(5.7, .7, 12.28, -2.15, E, '#17505a', 3);
muro(4.4, 3.2, 11.2, 11.3, S, '#f3f0ec', -.3); muro(4.7, 3.2, 19, 3.05, E, '#f3f0ec', -.3); muro(4.3, 3.2, 17.48, 6.92, -Math.PI * .75, '#f3f0ec', -.3); muro(6.7, 3.2, 15.65, .7, 0, '#f3f0ec', -.3);
muro(2, 3.4, -4.4, -14.8, O, '#a88b62');
const mural = textura(512, 220, (g, w, h) => {
  g.fillStyle = '#176870'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    g.save(); g.translate(w * .5, h * .95); g.rotate(-1.35 + i * .34);
    g.fillStyle = i % 2 ? '#d9b9a6' : '#eaf0ec';
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-34, -90, 0, -175 + (i % 3) * 22); g.quadraticCurveTo(34, -90, 0, 0); g.fill();
    g.strokeStyle = '#176870'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -8); g.lineTo(0, -140); g.stroke(); g.restore();
  }
});
muro(9.2, 3.6, -9, -13.8, 0, '#fff', -.3, mural);
muro(10.1, 3.4, -13.6, -8.75, O, '#fff', 0, textura(256, 256, (g, w, h) => {
  for (let i = 0; i < 32; i++) { const v = 58 + azar() * 26 | 0; g.fillStyle = `rgb(${v},${v},${v + 5})`; g.fillRect(0, i * h / 32, w, h / 32); }
}, 3, 1));
// techo de duela: visto únicamente desde abajo
const duela = (x1, x2, z1, z2) => {
  const t = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({
    map: textura(64, 64, (g, w, h) => { g.fillStyle = '#4e2c1c'; g.fillRect(0, 0, w, h); g.fillStyle = '#93583a'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 16, w, 11); }, 5, (z2 - z1) * .95) }));
  t.position.set((x1 + x2) / 2, 5.6, (z1 + z2) / 2); escena.add(t);
};
duela(-4.4, 12.3, -15.8, 8); duela(-13.6, -4.4, -3.7, 8);
const toldo = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 10.1).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d99a62' }));
toldo.position.set(-7.8, 5.2, -8.75); escena.add(toldo);

/* ---------- Arquitectura y zonas ---------- */
const AZUL = '#3d4c5e', NEGRO = '#25252a', ORO = '#b8934f';
const COLUMNAS = [[-4.1, -3.2], [-3.9, -9.6], [-3.4, -13.8], [9.3, -6.4], [9.6, -14], [7.6, 9], [-5.4, 9.7], [-12.4, .9], [-12.5, 9.4], [-10.9, -3.4]];
// desde arriba las columnas se ven recortadas para no tapar mesas
// jardineras del bar: orilla del lounge, junto al mural y esquina del árbol seco [x, z, ancho, largo]
const JARDIN = [[-4.95, -8.75, .95, 8.9], [-9.2, -13.45, 3.6, .6], [-12.65, -1.7, 1.7, 3.4]];
const columnas = malla([...COLUMNAS.map(([x, z]) => cil(.2, .2, 5.6, x, 2.8, z, AZUL)), caja(1.7, 5.6, 1.7, 9.6, 2.8, -.3, '#17505a')], false);
malla([
  caja(.08, 2.3, 1.1, 12.25, 1.15, -11.4, '#7e5431'), caja(.08, 2.3, 1.1, 12.25, 1.15, -7.8, '#7e5431'),
  caja(.06, 2.4, 1.8, 12.26, 1.2, -2.2, '#8d6f55'), caja(.35, .3, 7, 9.9, .15, -9.6, '#6d5140'),
  // escenario y DJ
  caja(3.8, 2.3, .12, 2.8, 2.3, -15.6, NEGRO), caja(2.4, 1.05, .8, 2.8, .53, -14.4, NEGRO), caja(2.6, .06, .95, 2.8, 1.08, -14.4, '#55565e'),
  ...[-.1, 5.7].flatMap(x => [caja(1, 3, .8, x, 1.5, -14.8, NEGRO), ...[.5, 1.2, 1.9, 2.6].map(y => caja(.86, .5, .05, x, y, -14.38, '#44454d'))]),
  ...[.9, 4.7].flatMap(x => [cil(.06, .06, 3, x, 1.5, -14.2, '#1c1c20', 8), caja(.34, .42, .3, x, 3.1, -14.2, '#1c1c20')]),
  // barra
  caja(.8, 1.1, 6.4, -12.2, .55, -8.9, '#4a4a50'), caja(1, .08, 6.6, -12.15, 1.14, -8.9, '#2c2c30'),
  caja(.12, 3, 1.8, -13.5, 1.6, -8.9, '#efeeec'), aro(.55, .05, 0, 0, 0, ORO).rotateZ(Math.PI / 2).translate(-13.4, 1.9, -8.9),
  caja(.7, 2.1, .9, -13.1, 1.05, -4.7, '#23303f'),
  // carrito de botanas
  caja(1.7, .95, .8, -6, .35, -13.1, '#f6f3ee'), caja(.9, .22, .5, -6, .93, -13.1, '#d9472c'),
  ...[-.6, .6].map(d => cil(.16, .16, .08, -6 + d, -.14, -12.7, NEGRO)),
  // panel de fotos y libreros
  caja(2.6, 2.5, .1, 1.5, 1.25, 10.9, '#2b2320'),
  ...[-2, 5].flatMap(x => [caja(1.1, 2.3, .4, x, 1.15, 10.95, '#f7f4ef'), ...[.5, 1, 1.5, 2].map(y => caja(.95, .3, .1, x, y, 10.73, '#d9cdbf'))]),
  // jardineras
  caja(10.6, .3, .8, -8.1, .1, 10.8, '#6d5140'), caja(.7, .25, 8, -13.2, .1, 4.6, '#6d5140'), ...JARDIN.flatMap(([x, z, a, l]) => [caja(a, .22, l, x, -.2 + (x < -12 ? .3 : 0), z, '#8b7a6b'), caja(a - .16, .06, l - .16, x, -.07 + (x < -12 ? .3 : 0), z, '#3f2f27')]),
]);
// pista
const pista = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 7.6).rotateX(-Math.PI / 2), mat('#ece0d2'));
pista.position.set(2.8, .012, -7); pista.receiveShadow = true; escena.add(pista);
function letrero(texto, x, z, ancho, y = .03) {
  const t = textura(512, 128, (g, w, h) => { g.fillStyle = '#5E1A4E'; g.font = '600 74px "Cormorant Garamond",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, w / 2, h / 2); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(ancho, ancho / 4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .75, depthWrite: false }));
  p.position.set(x, y, z); escena.add(p);
}

/* ---------- Sillas ---------- */
const patas = (h, c, g = .02, a = .19) => [[-a, -a], [a, -a], [-a, a], [a, a]].map(([x, z]) => cil(g, g, h, x, h / 2, z, c, 6));
const SILLAS = {
  madera: [...patas(.46, '#94552e', .024), caja(.44, .06, .44, 0, .47, 0, '#e8dccb'), caja(.035, .5, .035, -.2, .7, .21, '#94552e'), caja(.035, .5, .035, .2, .7, .21, '#94552e'),
    caja(.46, .07, .04, 0, .94, .21, '#94552e'), caja(.52, .03, .02, 0, .7, .21, '#94552e', 0, .72), caja(.52, .03, .02, 0, .7, .21, '#94552e', 0, -.72)],
  cuerda: [...patas(.45, '#b59a62', .016, .22), cil(.27, .25, .08, 0, .46, 0, '#dcbcae'),
    pinta(new THREE.CylinderGeometry(.33, .28, .34, 18, 1, true, -Math.PI * .55, Math.PI * 1.1).translate(0, .64, 0), '#cbab8c'),
    pinta(new THREE.CylinderGeometry(.31, .26, .34, 18, 1, true, -Math.PI * .55, Math.PI * 1.1).scale(-1, 1, 1).translate(0, .64, 0), '#cbab8c')],
  riel: [...patas(.46, '#bfa468', .014, .21), caja(.46, .07, .44, 0, .47, 0, '#ded3cf'), cil(.013, .013, .4, -.21, .66, .22, '#bfa468', 6), cil(.013, .013, .4, .21, .66, .22, '#bfa468', 6), caja(.48, .2, .04, 0, .8, .22, '#cdb199')],
  redonda: [...patas(.46, '#bd9b55', .015), cil(.23, .23, .07, 0, .47, 0, '#cdb6a6'), aro(.27, .014, 0, .64, 0, '#bd9b55', Math.PI, Math.PI), caja(.42, .24, .05, 0, .74, .24, '#cdb6a6')],
};
const HX = .95, HZ = .95;
function lugares(m) {
  const r = [], d = [-.56, 0, .56];
  for (const t of d) r.push({ x: m.x + t, z: m.z + HZ + .2, r: 0 });
  for (const t of d) r.push({ x: m.x + HX + .2, z: m.z - t, r: Math.PI / 2 });
  for (const t of d) r.push({ x: m.x - t, z: m.z - HZ - .2, r: Math.PI });
  for (const t of d) r.push({ x: m.x - HX - .2, z: m.z + t, r: -Math.PI / 2 });
  return r;
}
MESAS.forEach(m => m.lugares = lugares(m));
for (const tipo in SILLAS) repetidos(mergeGeometries(SILLAS[tipo]), MESAS.filter(m => m.silla === tipo).flatMap(m => m.lugares));

/* ---------- Mesas, platos y flores ---------- */
const flores = [], hojas = [], partesMesa = [];
const TONOS = ['#fff7f4', '#ffffff', '#f3b9cc', '#e98fb0', '#f7d3dc', '#e8a59a'];
function ramo(x, y, z, r, n) {
  for (let i = 0; i < n; i++) {
    const a = azar() * 6.283, b = Math.acos(2 * azar() - 1), k = r * (.6 + azar() * .45);
    const p = { x: x + k * Math.sin(b) * Math.cos(a), y: y + k * Math.cos(b) * .85, z: z + k * Math.sin(b) * Math.sin(a), s: .07 + azar() * .06, r: a };
    azar() < .16 ? hojas.push({ ...p, c: '#6c8a55' }) : flores.push({ ...p, c: TONOS[azar() * 6 | 0] });
  }
}
const platos = [], cajas = [];
for (const m of MESAS) {
  const tela = m.mantel === 'verde' ? '#4a4d38' : '#efe6d9';
  partesMesa.push(caja(HX * 2, .7, HZ * 2, m.x, .4, m.z, tela), caja(HX * 2 + .04, .03, HZ * 2 + .04, m.x, .76, m.z, tela));
  for (const l of m.lugares) { // un poco hacia el centro para que no se encimen en las esquinas
    const f = Math.abs(Math.sin(l.r)), dx = l.x - m.x, dz = l.z - m.z;
    platos.push({ x: m.x + dx * (f > .5 ? .62 : .72), y: .78, z: m.z + dz * (f > .5 ? .72 : .62) });
  }
  if (m.centro === 'alto') { partesMesa.push(cil(.02, .02, 1, m.x, 1.25, m.z, ORO, 6)); ramo(m.x, 1.85, m.z, .42, 80); ramo(m.x, .88, m.z, .2, 22); }
  if (m.centro === 'arreglo') { partesMesa.push(cil(.12, .3, .4, m.x, .96, m.z, ORO, 8)); ramo(m.x, 1.45, m.z, .38, 74); ramo(m.x + .12, 1.05, m.z + .1, .2, 18); }
  if (m.centro === 'bajo') ramo(m.x, .86, m.z, .2, 26);
  const c = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.6, 2.7), new THREE.MeshBasicMaterial({ visible: false }));
  c.position.set(m.x, .8, m.z); c.userData.n = m.n; escena.add(c); cajas.push(c);
}
malla(partesMesa);
repetidos(mergeGeometries([cil(.17, .17, .012, 0, 0, 0, '#7d5f3c'), cil(.11, .06, .04, 0, .025, 0, '#ffffff')]), platos);
// nube de flores sobre la pista, arcos y panel
for (let i = 0; i < 9; i++) ramo(1.5 + (i % 3) * 1.3, 4.6, -7.4 + (i / 3 | 0) * 1.3, .75, 62);
for (let i = 0; i < 90; i++) flores.push({ x: 1 + azar() * 3.6, y: 3.5 + azar() * .8, z: -7.9 + azar() * 3.6, s: .06, c: '#f3c6d8' });
/* ---------- Túnel de entrada: carpa de tela verde, arcos de flores y candelabro ----------
   Se arma derecho (x = lado, s = distancia hacia la calle) y se gira 45° para apuntar a la pista. */
const TUNEL = { x: 12, z: 7, largo: 4.3, medio: 1.5 }, R = Math.SQRT1_2;
const enTunel = (lado, s) => [TUNEL.x + (s + lado) * R, TUNEL.z + (s - lado) * R];
const tela = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#0c5a45', emissiveIntensity: .55 });
{
  const lona = (ancho, alto, nx, ny, forma, color) => {
    const g = new THREE.PlaneGeometry(ancho, alto, nx, ny), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...forma(p.getX(i), p.getY(i)));
    g.computeVertexNormals(); return pinta(g, color);
  };
  const { largo, medio } = TUNEL, techo = x => 2.62 + .38 * (1 - Math.abs(x) / medio), partes = [];
  for (let k = 0; k < 3; k++) partes.push(lona(medio * 2, largo / 3, 12, 6, (x, y) => [x, techo(x) - .1 * Math.cos(y / (largo / 3) * Math.PI), largo * (k + .5) / 3 + y], k % 2 ? '#2a8f72' : '#35a384'));
  for (const l of [-1, 1]) {
    partes.push(lona(largo, 2.95, 90, 6, (x, y) => [l * (medio + Math.sin(x * 17) * .05 * (1.3 - y / 3)), y + 1.17, x + largo / 2], '#23785f'));
    for (const s of [0, largo]) partes.push(cil(.13, .27, 2.9, l * medio, 1.15, s, '#1f6b55', 9)); // tela recogida en los postes
  }
  for (const s of [-.02, largo + .02]) partes.push(lona(medio * 2 + .2, .5, 24, 1, (x, y) => [x, techo(x) - .1 + y * (1 + .2 * Math.cos(x * 9)), s], '#1f6b55'));
  const cristal = '#eef4f1', c = largo * .42;
  const candelabro = [cil(.012, .012, .5, 0, 2.7, c, '#26242a', 5), cil(.03, .06, .5, 0, 2.3, c, cristal, 8), pinta(new THREE.SphereGeometry(.09, 10, 8).translate(0, 2.05, c), cristal)];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, x = Math.sin(a) * .42, z = c + Math.cos(a) * .42;
    candelabro.push(pinta(new THREE.TorusGeometry(.21, .013, 5, 10, Math.PI).rotateZ(Math.PI).translate(.21, 2.24, 0).rotateY(a - Math.PI / 2).translate(0, 0, c), cristal),
      cil(.05, .02, .04, x, 2.26, z, cristal, 8), cil(.014, .014, .13, x, 2.34, z, '#fffaf0', 6), pinta(new THREE.SphereGeometry(.024, 6, 5).scale(1, 1.8, 1).translate(x, 2.44, z), '#ffcf6b'),
      cil(.004, .014, .16, x, 2.12, z, cristal, 5), cil(.004, .012, .12, x * .5, 1.98, c + (z - c) * .5, cristal, 5));
  }
  for (const [p, m] of [[partes, tela], [candelabro, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#8d9691', emissiveIntensity: .5 })]]) {
    const o = new THREE.Mesh(mergeGeometries(p), m);
    o.position.set(TUNEL.x, 0, TUNEL.z); o.rotation.y = Math.PI / 4; o.castShadow = p === partes; escena.add(o);
  }
  for (const [s, n] of [[-.1, 22], [largo * .55, 12], [largo + .1, 22]]) {
    for (let i = 0; i <= 8; i++) for (const l of [-1, 1]) if (n > 12 || i > 5) { const [x, z] = enTunel(l * (medio - .16), s); ramo(x, i * .29 - .1, z, .27, n); }
    for (let i = -4; i <= 4; i++) { const [x, z] = enTunel(i * .32, s); ramo(x, 2.38 + (i % 2) * .05, z, .3, n); }
  }
}
for (const l of [-1, 1]) for (let i = 0; i < 6; i++) ramo(1.5 + l * (1.9 + Math.sin(i / 2) * .25), .3 + i * .4, 10.7, .32, 22);
const petalo = new THREE.IcosahedronGeometry(1, 0), blanco = mat('#fff');
repetidos(petalo, flores, blanco); repetidos(petalo, hojas, blanco);

/* ---------- Lounge ---------- */
const ALTAS = [[-6.6, -5.3], [-9.3, -5.3], [-7.4, -7.4], [-9.8, -7.8], [-6.4, -9.7], [-8.8, -10]], LARGAS = [[-9.6, -11.9], [-6.45, -11.55]];
const bancos = [], lounge = [];
for (const [x, z] of ALTAS) {
  lounge.push(cil(.42, .42, .05, x, .76, z, '#2b2730', 20), cil(.035, .035, 1, x, .25, z, ORO, 8), cil(.25, .28, .03, x, -.28, z, ORO));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6; bancos.push({ x: x + Math.sin(a) * .68, y: -.3, z: z + Math.cos(a) * .68, r: a }); }
}
for (const [x, z] of LARGAS) {
  lounge.push(caja(.6, .05, 2, x, .76, z, '#2b2730'), ...[[-.25, -.9], [.25, -.9], [-.25, .9], [.25, .9]].map(([a, b]) => cil(.02, .02, 1.05, x + a, .22, z + b, ORO, 6)));
  for (const s of [-1, 1]) for (const d of [-.6, 0, .6]) bancos.push({ x: x + s * .58, y: -.3, z: z + d, r: s * Math.PI / 2 });
}
for (let i = 0; i < 6; i++) bancos.push({ x: -11.45, y: 0, z: -11.6 + i * 1.05, r: Math.PI / 2 });
malla(lounge);
repetidos(mergeGeometries([...patas(.72, ORO, .014, .17), aro(.21, .012, 0, .25, 0, ORO), cil(.19, .19, .06, 0, .74, 0, '#26242a'), aro(.2, .014, 0, 1.02, 0, ORO, Math.PI, Math.PI), cil(.012, .012, .28, -.19, .88, .03, ORO, 6), cil(.012, .012, .28, .19, .88, .03, ORO, 6)]), bancos);

/* ---------- Plantas ---------- */
const palma = mergeGeometries(Array.from({ length: 13 }, (_, i) => pinta(new THREE.ConeGeometry(.07, 1.9, 4).translate(0, .95, 0).rotateX(.25 + (i % 4) * .2).rotateY(i * 2.4), i % 2 ? '#5d8a45' : '#7aa356')));
const plantas = [];
for (let i = 0; i < 13; i++) plantas.push({ x: -13 + i * .8, y: .2, z: 10.8 + azar() * .2, r: azar() * 6, s: .85 + azar() * .5 });
for (let i = 0; i < 9; i++) plantas.push({ x: -13.2, y: .2, z: 1 + i * .9, r: azar() * 6, s: .35 + azar() * .3 });
for (let i = 0; i < 9; i++) plantas.push({ x: 9.9, y: .25, z: -12.8 + i * .8, r: azar() * 6, s: .3 + azar() * .15 });
for (let i = 0; i < 6; i++) plantas.push({ x: 7 + i * .8, z: -15.3, r: azar() * 6, s: .5 + azar() * .3 });
plantas.push({ x: 11.7, z: -5.6, s: .5 }, { x: 8.4, z: 10.6, s: .6 });
repetidos(palma, plantas);
const ramas = [cil(.07, .13, 1.6, -12.6, .8, -2.3, '#a08c76', 7)];
for (let i = 0; i < 9; i++) ramas.push(pinta(new THREE.CylinderGeometry(.015, .05, 1.5, 5).translate(0, .75, 0).rotateX(.5 + (i % 3) * .25).rotateY(i * .7).translate(-12.6, 1.3 + (i % 3) * .15, -2.3), '#a08c76'));
const HIGUERAS = [[-4.95, -6.6, 3.3], [-4.95, -11.1, 3.9]];
for (const [x, z, h] of HIGUERAS) ramas.push(cil(.05, .08, h, x, h / 2 - .1, z, '#6d5140', 7));
malla(ramas);
// hoja ancha, para las higueras y las matas de las jardineras
const hoja = new THREE.SphereGeometry(1, 6, 4).scale(.8, .09, 1).translate(0, 0, 1).rotateX(.3), verdes = [], VERDES = ['#2f5b35', '#3f7142', '#558352', '#6f9a4f'];
for (const caida of [-.75, .15, 1.05]) repetidos(new THREE.SphereGeometry(1, 7, 4).scale(.72, .08, 1).translate(0, 0, 1).rotateX(caida), HIGUERAS.flatMap(([x, z, h]) => Array.from({ length: 34 }, () => {
  const k = azar(), v = .12 + .22 * Math.abs(Math.sin(k * 6 + z));
  return { x: x + (azar() - .5) * v * 2, y: .8 + k * (h - .7), z: z + (azar() - .5) * v * 2, r: azar() * 6.3, s: .17 + azar() * .11, c: VERDES[azar() * 3 | 0] };
})), blanco);
for (const [x, z, a, l] of JARDIN) {
  const n = a * l * 11 | 0, alto = x < -12 ? .3 : 0;
  for (let i = 0; i < n; i++) {
    const px = x + (azar() - .5) * (a - .3), pz = z + (azar() - .5) * (l - .3), t = .3 + azar() * .55, flor = azar() < .13; // bromelias naranjas al pie
    for (let q = 0; q < 7; q++) verdes.push({ x: px, y: alto - .05 + (flor ? .05 : t * q / 7), z: pz, r: q * 2.4 + i, s: flor ? .11 : .11 + azar() * .08, c: flor ? '#d9653f' : VERDES[(i + q) % 4] });
  }
}
repetidos(hoja, verdes, blanco);

/* ---------- Invitados sentados ---------- */
const figura = mergeGeometries([cil(.1, .17, .5, 0, .75, 0, '#ffffff', 10), pinta(new THREE.SphereGeometry(.12, 12, 8).translate(0, 1.13, 0), '#ffffff')]);
const gente = new THREE.InstancedMesh(figura, VERTICES, MESAS.length * LUGARES);
gente.setColorAt(0, new THREE.Color('#fff')); gente.castShadow = true; gente.frustumCulled = false; escena.add(gente);

const CLAVE = 'salon3d-mesas-v2';
let datos;
try {
  datos = JSON.parse(localStorage.getItem(CLAVE));
  if (!MESAS.every(m => Array.isArray(datos[m.n]) && datos[m.n].length === LUGARES)) datos = null;
} catch { datos = null; }
datos ||= invitadosDeEjemplo();

let elegida = null, miLugar = null;
function sienta() {
  const o = new THREE.Object3D(), c = new THREE.Color(); let i = 0;
  for (const m of MESAS) m.lugares.forEach((l, k) => {
    if (!datos[m.n][k]) return;
    o.position.set(l.x, 0, l.z); o.rotation.y = l.r; o.updateMatrix(); gente.setMatrixAt(i, o.matrix);
    gente.setColorAt(i++, c.set(miLugar && miLugar.n === m.n && miLugar.k === k ? '#DD4A7E' : '#b98aa6'));
  });
  gente.count = i; gente.instanceMatrix.needsUpdate = gente.instanceColor.needsUpdate = true;
  renderer.shadowMap.needsUpdate = true; pide();
}

/* ---------- Números ---------- */
function dibujaNumero(m, activa) {
  const g = m.lienzo.getContext('2d'), libres = datos[m.n].filter(x => !x).length;
  g.clearRect(0, 0, 128, 128);
  g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fillStyle = activa ? '#DD4A7E' : '#5E1A4E'; g.fill();
  g.lineWidth = 7; g.strokeStyle = libres ? '#fff' : '#d9b36a'; g.stroke();
  g.fillStyle = '#fff'; g.font = '700 62px "Nunito Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m.n, 64, 68);
  m.rotulo.material.map.needsUpdate = true;
}
for (const m of MESAS) {
  m.lienzo = document.createElement('canvas'); m.lienzo.width = m.lienzo.height = 128;
  const t = new THREE.CanvasTexture(m.lienzo); t.colorSpace = THREE.SRGBColorSpace;
  m.rotulo = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, sizeAttenuation: false }));
  m.rotulo.position.set(m.x, 2.6, m.z); m.rotulo.renderOrder = 5; escena.add(m.rotulo);
}
const numeros = () => { MESAS.forEach(m => dibujaNumero(m, m.n === elegida)); pide(); };
const halo = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.92, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#DD4A7E' }));
halo.position.y = .03; halo.visible = false; escena.add(halo);

/* ---------- Caminos: rejilla de medio metro ---------- */
const X0 = -14, Z0 = -16, NX = 67, NZ = 56;
const OBST = [...COLUMNAS.map(([x, z]) => [x, z, .2, .2]), [9.6, -.3, .85, .85], [2.8, -14.8, 3.5, .9], [-12.2, -8.9, .5, 3.3], [-6, -13.1, .85, .4], ...JARDIN.map(([x, z, a, l]) => [x, z, a / 2, l / 2]), [9.9, -9.6, .2, 3.5],
  [-8.1, 10.8, 5.3, .4], [-13.2, 4.6, .4, 4], [1.5, 10.9, 2.4, .3], [-2, 10.9, .6, .3], [5, 10.9, .6, .3], [-12.6, -2.3, .2, .2],
  ...[-1, 1].flatMap(l => Array.from({ length: 12 }, (_, i) => [...enTunel(l * (TUNEL.medio + .05), i * .39), .16, .16])), // lados del túnel
  ...Array.from({ length: 11 }, (_, i) => [15.9 + i * .3, 8.45 - i * .3, .15, .15]), // muro a la calle
  ...ALTAS.map(([x, z]) => [x, z, .5, .5]), ...LARGAS.map(([x, z]) => [x, z, .4, 1])];
function libre(x, z, margen, sillas) {
  const dentro = x > -13.3 && x < 9.1 && z > -15.5 && z < 11, pasillo = x >= 9 && x < 12 && z > -15.5 && z < .4, patio = x >= 9 && x < 18.7 && z > 1 && z < 11;
  if (!dentro && !pasillo && !patio) return false;
  if (OBST.some(o => Math.abs(x - o[0]) < o[2] + margen && Math.abs(z - o[1]) < o[3] + margen)) return false;
  const e = sillas ? .42 : 0;
  return !MESAS.some(m => Math.abs(x - m.x) < HX + e + margen && Math.abs(z - m.z) < HZ + e + margen);
}
const pasa = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) pasa.push(libre(X0 + i * .5, Z0 + j * .5, .12, true));
function ruta(desde, m) {
  const idx = (x, z) => Math.round((z - Z0) / .5) * NX + Math.round((x - X0) / .5);
  const cerca = p => { let b = -1, d = 1e9; pasa.forEach((ok, k) => { if (!ok) return; const e = Math.hypot(X0 + k % NX * .5 - p.x, Z0 + (k / NX | 0) * .5 - p.z); if (e < d) { d = e; b = k; } }); return b; };
  const ini = pasa[idx(desde.x, desde.z)] ? idx(desde.x, desde.z) : cerca(desde), costo = new Float32Array(NX * NZ).fill(1e9), prev = new Int32Array(NX * NZ).fill(-1), abiertos = new Set([ini]);
  costo[ini] = 0; let fin = -1;
  while (abiertos.size) {
    let k = -1; for (const a of abiertos) if (k < 0 || costo[a] < costo[k]) k = a;
    abiertos.delete(k);
    const x = k % NX, z = k / NX | 0, wx = X0 + x * .5, wz = Z0 + z * .5;
    if (Math.abs(wx - m.x) < 2.2 && Math.abs(wz - m.z) < 2.2) { fin = k; break; }
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const i = x + a, j = z + b, q = j * NX + i;
      if ((!a && !b) || i < 0 || j < 0 || i >= NX || j >= NZ || !pasa[q] || !pasa[z * NX + i] || !pasa[j * NX + x]) continue;
      const c = costo[k] + Math.hypot(a, b); if (c < costo[q]) { costo[q] = c; prev[q] = k; abiertos.add(q); }
    }
  }
  if (fin < 0) return null;
  const pts = []; for (let k = fin; k >= 0; k = prev[k]) pts.unshift(new THREE.Vector3(X0 + k % NX * .5, 0, Z0 + (k / NX | 0) * .5));
  const suaves = pts.map((p, i) => i && i < pts.length - 1 ? p.clone().add(pts[i - 1]).add(pts[i + 1]).divideScalar(3) : p);
  if (suaves.length < 2) suaves.push(suaves[0].clone().add(new THREE.Vector3(.01, 0, 0)));
  return new THREE.CatmullRomCurve3(suaves);
}
const alturaPiso = (x, z) => (x > -11.2 && x < -4.4 && z < -3.7) || (x > 9 && z > .7) ? -.3 : 0;
const huellas = new THREE.InstancedMesh(new THREE.CircleGeometry(.11, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#DD4A7E' }), 160);
huellas.count = 0; huellas.frustumCulled = false; escena.add(huellas);
function marca(curva) {
  const n = curva ? Math.min(160, curva.getLength() / .45 | 0) : 0, o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const p = curva.getPointAt(n > 1 ? i / (n - 1) : 0); o.position.set(p.x, alturaPiso(p.x, p.z) + .035, p.z); o.updateMatrix(); huellas.setMatrixAt(i, o.matrix); }
  huellas.count = n; huellas.instanceMatrix.needsUpdate = true;
}

/* ---------- Cámara ---------- */
const orbita = new OrbitControls(camara, renderer.domElement);
Object.assign(orbita, { enableDamping: true, dampingFactor: .09, minDistance: 5, maxDistance: 85, maxPolarAngle: 1.42, screenSpacePanning: false });
let modo = 'aerea', yaw = 0, pitch = 0, vuelo = null, paseo = null;
const teclas = new Set(), palanca = { x: 0, y: 0 };
const estrecha = () => innerWidth <= 760;
function vistaGeneral() {
  const vertical = innerWidth / innerHeight < .9;
  const d = Math.min(82, 15.7 / (.466 * innerWidth / innerHeight));
  return vertical ? { p: new THREE.Vector3(1.9, d * .92, -1 + d * .39), t: new THREE.Vector3(1.9, 0, -1) } : { p: new THREE.Vector3(7.6, 24.5, 25.5), t: new THREE.Vector3(2.2, 0, -.9) };
}
function vuela(p, t, seg = 1.1) {
  if (QUIETO) { camara.position.copy(p); orbita.target.copy(t); orbita.update(); return pide(); }
  vuelo = { a: camara.position.clone(), b: p, c: orbita.target.clone(), d: t, k: 0, seg }; pide();
}
function ayuda(t) { $('ayuda').textContent = t; $('ayuda').classList.remove('fuera'); clearTimeout(ayuda.t); ayuda.t = setTimeout(() => $('ayuda').classList.add('fuera'), 6000); }
function cambiaModo(nuevo, colocar = true) {
  modo = nuevo; vuelo = paseo = null; teclas.clear();
  $('m-aerea').setAttribute('aria-pressed', modo === 'aerea'); $('m-pie').setAttribute('aria-pressed', modo === 'pie');
  orbita.enabled = modo === 'aerea'; $('palanca').hidden = !(modo === 'pie' && TACTIL);
  document.body.classList.toggle('a-pie', modo === 'pie'); columnas.scale.y = modo === 'pie' ? 1 : .2;
  escala();
  if (modo === 'aerea') {
    camara.fov = 50; const v = vistaGeneral();
    if (colocar) { orbita.target.copy(camara.position).setY(0); vuela(v.p, v.t); }
    ayuda(TACTIL ? 'Gira con un dedo, acerca con dos. Toca una mesa.' : 'Arrastra para girar, rueda para acercar. Haz clic en una mesa.');
  } else {
    camara.fov = 68; 
    if (colocar) { camara.position.set(ENTRADA.x, 1.35, ENTRADA.z); yaw = Math.PI / 4; pitch = -.03; }
    ayuda(TACTIL ? 'Camina con la palanca. Arrastra para mirar.' : 'Camina con las flechas o W A S D. Arrastra para mirar.');
  }
  camara.updateProjectionMatrix(); pide();
}
function escala() { const s = (modo === 'pie' ? .085 : .062) * (estrecha() ? (modo === 'pie' ? .8 : .66) : 1); MESAS.forEach(m => m.rotulo.scale.setScalar(m.n === elegida ? s * 1.35 : s)); }
function medida() {
  const w = innerWidth, h = innerHeight, abierto = !$('panel').hidden;
  renderer.setSize(w, h, false); camara.aspect = w / h;
  // deja la mesa visible en el espacio que no cubre el panel
  if (abierto) camara.setViewOffset(w, h, estrecha() ? 0 : 170, estrecha() ? h * .17 : 0, w, h); else camara.clearViewOffset();
  camara.updateProjectionMatrix(); escala(); pide();
}

/* ---------- Panel ---------- */
function abre(n, k = null, acercar = true) {
  elegida = n; miLugar = k === null ? null : { n, k };
  const m = MESAS.find(x => x.n === n);
  $('panel').hidden = false; document.body.classList.add('con-panel');
  halo.position.set(m.x, .03, m.z); halo.visible = true; marca(ruta(ENTRADA, m));
  $('p-aviso').textContent = ''; $('panel').scrollTop = 0;
  llena(); sienta(); medida();
  if (modo === 'aerea' && acercar) vuela(new THREE.Vector3(m.x + 2.8, 7.4, m.z + 8), new THREE.Vector3(m.x, .5, m.z));
  $('p-titulo').focus({ preventScroll: true });
}
function cierra() {
  elegida = miLugar = null; $('panel').hidden = true; document.body.classList.remove('con-panel');
  halo.visible = false; marca(null); numeros(); sienta(); medida();
}
function llena() {
  const g = datos[elegida], ocupados = g.filter(Boolean).length, libres = LUGARES - ocupados;
  $('p-titulo').textContent = 'Mesa ' + elegida;
  $('p-cuenta').textContent = `${ocupados} de ${LUGARES} lugares ocupados` + (libres ? `, ${libres} ${libres === 1 ? 'libre' : 'libres'}` : ', mesa completa');
  $('p-lugar').hidden = !miLugar;
  if (miLugar) $('p-lugar').textContent = `${g[miLugar.k]}, tu lugar es el ${miLugar.k + 1}`;
  $('p-lista').replaceChildren(...g.map((nombre, k) => {
    const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
    b.textContent = k + 1; s.textContent = nombre || 'Libre'; li.append(b, s);
    if (!nombre) li.className = 'libre';
    else {
      if (miLugar?.k === k) li.className = 'yo';
      const q = document.createElement('button'); q.textContent = 'Quitar'; q.setAttribute('aria-label', 'Quitar a ' + nombre);
      q.onclick = () => { g[k] = ''; if (miLugar?.k === k) miLugar = null; guarda(`${nombre} ya no está en esta mesa.`); };
      li.append(q);
    }
    return li;
  }));
  numeros();
}
function guarda(aviso) {
  let ok = true; try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { ok = false; }
  $('p-aviso').textContent = ok ? aviso : aviso + ' No se pudo guardar en este navegador.';
  llena(); sienta();
}
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
$('p-form').onsubmit = e => {
  e.preventDefault();
  const nombre = $('p-nombre').value.trim().replace(/\s+/g, ' '), k = datos[elegida].indexOf('');
  if (!nombre) return void ($('p-aviso').textContent = 'Escribe un nombre.');
  const otra = MESAS.find(m => datos[m.n].some(x => llano(x) === llano(nombre)));
  if (otra) return void ($('p-aviso').textContent = `${nombre} ya está en la mesa ${otra.n}.`);
  if (k < 0) return void ($('p-aviso').textContent = 'Esta mesa está completa. Quita a alguien o elige otra.');
  datos[elegida][k] = nombre; $('p-nombre').value = ''; guarda(`${nombre} quedó en el lugar ${k + 1}.`);
};
$('p-cerrar').onclick = () => { cierra(); if (modo === 'aerea') { const v = vistaGeneral(); vuela(v.p, v.t); } };
$('p-reset').onclick = () => { if (confirm('Se borrarán tus cambios y volverán los invitados de ejemplo. ¿Restaurar?')) { datos = invitadosDeEjemplo(); miLugar = null; guarda('Volvieron los invitados de ejemplo.'); } };
$('p-enlace').onclick = async () => {
  const u = `${location.origin}${location.pathname}?mesa=${elegida}`;
  try { await navigator.clipboard.writeText(u); $('p-enlace').textContent = 'Enlace copiado'; setTimeout(() => $('p-enlace').textContent = 'Copiar enlace de la mesa', 2000); }
  catch { prompt('Copia este enlace:', u); }
};
$('p-ir').onclick = () => {
  const m = MESAS.find(x => x.n === elegida), c = ruta(ENTRADA, m);
  if (!c) return;
  cambiaModo('pie'); $('ayuda').classList.add('fuera');
  if (estrecha()) { $('panel').hidden = true; document.body.classList.remove('con-panel'); medida(); }
  paseo = { c, m, d: 0, largo: c.getLength() }; if (QUIETO) paseo.d = paseo.largo;
  const t = c.getPointAt(Math.min(1, 1.5 / paseo.largo)); yaw = Math.atan2(ENTRADA.x - t.x, ENTRADA.z - t.z); pide();
};
$('m-aerea').onclick = () => cambiaModo('aerea'); $('m-pie').onclick = () => cambiaModo('pie');

$('buscar').oninput = () => {
  const q = llano($('buscar').value), ul = $('resultados'); ul.replaceChildren(); ul.hidden = q.length < 2; if (q.length < 2) return;
  const r = MESAS.flatMap(m => datos[m.n].map((x, k) => ({ n: m.n, k, x }))).filter(o => o.x && llano(o.x).includes(q)).slice(0, 8);
  if (!r.length) { const li = document.createElement('li'), p = document.createElement('p'); p.textContent = 'No encontramos ese nombre. Revisa cómo lo escribiste.'; li.append(p); ul.append(li); }
  for (const o of r) {
    const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('span');
    b.textContent = o.x; s.textContent = 'Mesa ' + o.n; b.append(s); li.append(b); ul.append(li);
    b.onclick = () => { $('buscar').value = ''; ul.hidden = true; $('buscar').blur(); if (modo === 'pie') cambiaModo('aerea', false); abre(o.n, o.k); };
  }
};

/* ---------- Entradas ---------- */
const el = renderer.domElement, rayo = new THREE.Raycaster(); let toque = null;
el.addEventListener('pointerdown', e => {
  toque = { id: e.pointerId, x: e.clientX, y: e.clientY, ux: e.clientX, uy: e.clientY, movio: !e.isPrimary };
  vuelo = null; if (modo === 'pie') el.setPointerCapture(e.pointerId);
});
el.addEventListener('pointermove', e => {
  if (!toque || toque.id !== e.pointerId) return;
  if (Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 7) toque.movio = true;
  if (modo === 'pie' && toque.movio) { paseo = null; yaw += (e.clientX - toque.ux) * .0045; pitch = Math.max(-1, Math.min(.9, pitch + (e.clientY - toque.uy) * .0035)); pide(); }
  toque.ux = e.clientX; toque.uy = e.clientY;
});
el.addEventListener('pointerup', e => {
  if (toque && toque.id === e.pointerId && !toque.movio) {
    const p = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    // primero los números (siempre visibles), luego el mueble
    let n = null, mejor = 30;
    for (const m of MESAS) { const v = m.rotulo.position.clone().project(camara); if (v.z > 1) continue; const d = Math.hypot((v.x - p.x) * innerWidth / 2, (v.y - p.y) * innerHeight / 2); if (d < mejor) { mejor = d; n = m.n; } }
    if (n === null) { rayo.setFromCamera(p, camara); n = rayo.intersectObjects(cajas)[0]?.object.userData.n ?? null; }
    if (n !== null) abre(n);
  }
  toque = null;
});
el.addEventListener('pointercancel', () => toque = null);
const DIR = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', w: 'w', a: 'a', s: 's', d: 'd' };
const tecla = e => DIR[e.key.length === 1 ? e.key.toLowerCase() : e.key];
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('panel').hidden) return $('p-cerrar').click();
  if (e.target.matches('input') || modo !== 'pie' || e.ctrlKey || e.metaKey) return;
  const t = tecla(e); if (t) { teclas.add(t); paseo = null; e.preventDefault(); pide(); }
});
addEventListener('keyup', e => teclas.delete(tecla(e))); addEventListener('blur', () => teclas.clear());
const base = $('palanca'), bola = base.firstElementChild;
const mueve = e => { const r = base.getBoundingClientRect(); let x = (e.clientX - r.left) / 54 - 1, y = (e.clientY - r.top) / 54 - 1; const l = Math.max(1, Math.hypot(x, y)); palanca.x = x / l; palanca.y = y / l; bola.style.transform = `translate(${palanca.x * 32}px,${palanca.y * 32}px)`; paseo = null; pide(); };
const suelta = () => { palanca.x = palanca.y = 0; bola.style.transform = ''; };
base.addEventListener('pointerdown', e => { base.setPointerCapture(e.pointerId); mueve(e); });
base.addEventListener('pointermove', e => base.hasPointerCapture(e.pointerId) && mueve(e));
base.addEventListener('pointerup', suelta); base.addEventListener('pointercancel', suelta);

/* ---------- Ciclo: solo dibuja cuando algo cambia ---------- */
let pedido = false, antes = 0;
function pide() { if (!pedido) { pedido = true; requestAnimationFrame(cuadro); } }
function cuadro(t) {
  pedido = false; const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t; let sigue = false;
  if (modo === 'aerea') {
    if (vuelo) {
      vuelo.k = Math.min(1, vuelo.k + dt / vuelo.seg); const s = 1 - (1 - vuelo.k) ** 3;
      camara.position.lerpVectors(vuelo.a, vuelo.b, s); orbita.target.lerpVectors(vuelo.c, vuelo.d, s);
      if (vuelo.k === 1) vuelo = null; sigue = true;
    }
    orbita.target.x = THREE.MathUtils.clamp(orbita.target.x, -14, 19); orbita.target.z = THREE.MathUtils.clamp(orbita.target.z, -16, 12);
    orbita.update();
  } else {
    if (paseo) {
      const { c, m, largo } = paseo; paseo.d = Math.min(largo, paseo.d + dt * 2.7);
      const p = c.getPointAt(paseo.d / largo), final = largo - paseo.d < 1.6, v = final ? m : c.getPointAt(Math.min(1, (paseo.d + 1.8) / largo));
      camara.position.x = p.x; camara.position.z = p.z;
      let dif = Math.atan2(p.x - v.x, p.z - v.z) - yaw; dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      const f = QUIETO ? 1 : Math.min(1, dt * 3.2); yaw += dif * f; pitch += ((final ? -.3 : -.06) - pitch) * f;
      if (paseo.d === largo && Math.abs(dif) < .01) { paseo = null; if ($('panel').hidden) { $('panel').hidden = false; document.body.classList.add('con-panel'); medida(); } }
      sigue = true;
    }
    const lado = teclas.has('d') - teclas.has('a') + palanca.x, frente = teclas.has('w') - teclas.has('s') - palanca.y;
    if (lado || frente) {
      const v = 3.2 * dt, dx = (lado * Math.cos(yaw) - frente * Math.sin(yaw)) * v, dz = (-lado * Math.sin(yaw) - frente * Math.cos(yaw)) * v, q = camara.position;
      if (libre(q.x + dx, q.z, .3)) q.x += dx; if (libre(q.x, q.z + dz, .3)) q.z += dz; sigue = true;
    }
    const y = alturaPiso(camara.position.x, camara.position.z) + 1.65, d = y - camara.position.y;
    camara.position.y += Math.abs(d) < .005 ? d : d * Math.min(1, dt * 8); if (Math.abs(d) >= .005) sigue = true;
    camara.rotation.set(pitch, yaw, 0, 'YXZ');
  }
  renderer.render(escena, camara);
  if (sigue) pide();
}
orbita.addEventListener('change', pide);
addEventListener('resize', medida);

/* ---------- Arranque ---------- */
renderer.shadowMap.autoUpdate = false;
await Promise.race([Promise.all([document.fonts.load('700 62px "Nunito Sans"'), document.fonts.load('600 74px "Cormorant Garamond"')]).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
letrero('Pista', 2.8, -8.6, 2.8); letrero('Escenario', 2.8, -12.6, 2.8); letrero('Entrada', 17.2, 10.4, 2.6, -.27); letrero('Jardín', -8, 9.4, 2.4);
numeros(); sienta(); medida();
const v0 = vistaGeneral(); camara.position.copy(v0.p); orbita.target.copy(v0.t); cambiaModo('aerea', false);
const pedida = +new URLSearchParams(location.search).get('mesa');
if (MESAS.some(m => m.n === pedida)) abre(pedida);
const sinRuta = MESAS.filter(m => !ruta(ENTRADA, m)).map(m => m.n);
if (sinRuta.length) console.warn('Mesas sin camino desde la entrada:', sinRuta);
