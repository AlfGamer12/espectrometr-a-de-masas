// Geometría común del Nanalysis 100PRO (cm, mundo). Suelo (mesa) en y = 0; el lado largo del cuerpo va de delante (+z) a atrás (−z)
// y la pantalla táctil sobresale por delante. Exterior según las fotografías de Nanalysis: cuerpo facetado con los costados gris oscuro,
// una banda superior blanca, la torreta del puerto de muestra arriba, rejillas blancas en la parte baja delantera de los costados,
// tiras luminosas verdes en las aristas superiores y pantalla de 15,6″ en un brazo articulado. Medidas del fabricante: 43,2 × 38,74 ×
// 81,28 cm (an. × al. × prof., con la pantalla); el cuerpo solo (unos 41 × 37 × 65 cm) se ha deducido de las fotografías.
// Interior: Nanalysis no publica planos del 100PRO. El imán sigue la patente EP2812901 de Nanalysis (conjunto de Halbach de imanes de
// sección hexagonal con piezas polares en la cavidad central); radios, alturas y la disposición de la electrónica son aproximados.
import * as THREE from 'three';

/* ---------------- cuerpo: secciones transversales (x, y) a lo largo de z ---------------- */
// Cada sección da la mitad derecha (x ≥ 0) de abajo arriba: a (base), b (máxima anchura), c (hombro), d (arista de la banda superior).
export const SECC = [
  { z: 32.5, p: [[18.5, 2.6], [19.3, 12], [18.3, 24], [11.0, 29.5]] },     // cara delantera
  { z: 24.5, p: [[20.0, 2.6], [20.5, 12], [19.5, 30], [12.5, 36.8]] },     // fin del chaflán delantero
  { z: -5.5, p: [[20.0, 2.6], [20.5, 12], [19.5, 30], [12.5, 36.8]] },     // fin de la parte superior plana
  { z: -25.5, p: [[20.0, 2.6], [20.5, 12], [19.6, 25.5], [13.5, 30.5]] },  // faceta trasera inclinada
  { z: -32.5, p: [[19.0, 2.6], [19.5, 12], [18.6, 24.5], [12.5, 28.8]] },  // cara trasera
];
export const ALTO = 36.8;                  // banda superior
export const BASE = 2.6;                   // borde inferior de la carcasa (cara superior del chasis)
export const PATA = { h: 2.2, r: 2.1, xs: [-15.5, 15.5], zs: [27, 0, -27] };

/** Punto (x, y) de la arista k de la sección interpolada en z (lineal entre secciones). */
export function punto(k, z) {
  for (let i = 0; i < SECC.length - 1; i++) {
    const A = SECC[i], B = SECC[i + 1];
    if (z <= A.z + 1e-6 && z >= B.z - 1e-6) { const u = (A.z - z) / (A.z - B.z); return [A.p[k][0] + (B.p[k][0] - A.p[k][0]) * u, A.p[k][1] + (B.p[k][1] - A.p[k][1]) * u]; }
  }
  return SECC[z > 0 ? 0 : SECC.length - 1].p[k];
}
/** Semiancho interior de la carcasa a la altura y y la posición z (por las facetas laterales). */
export function semiancho(y, z) {
  const P = [0, 1, 2, 3].map((k) => punto(k, z));
  for (let k = 0; k < 3; k++) {
    const [x0, y0] = P[k], [x1, y1] = P[k + 1];
    if (y >= y0 && y <= y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  }
  return P[3][0];
}

/* ---------------- imán (patente EP2812901: Halbach de imanes hexagonales + piezas polares) ---------------- */
export const ZS = 10;                       // eje vertical de la muestra (x = 0, z = ZS)
export const YC = 23.3;                     // centro magnético (centro de la bobina de RF)
export const HEX = { a: 2.8, y0: YC - 9, y1: YC + 9, Br: 1.35 };   // lado (= circunradio) de cada imán hexagonal; altura
export const D_HEX = Math.sqrt(3) * HEX.a;  // distancia entre centros de imanes vecinos (= distancia entre caras paralelas)
/** Centros (x, z relativos al eje) de los 18 imanes: dos coronas de la red hexagonal; el hueco central es la cavidad. */
export function centrosHex() {
  const out = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const x = D_HEX * (i + j / 2), z = D_HEX * j * (Math.sqrt(3) / 2), r = Math.hypot(x, z);
    if (r > 0.1 && r < 2 * D_HEX + 0.1) out.push([x, z]);
  }
  return out;
}
// piezas polares (trapecios contra las caras ±x de la cavidad hexagonal) y bobinas de shim planas en sus caras
export const POLO = { xf: 1.725, xr: 2.40, wf: 1.0, wr: 1.4, canal: [0.375, 0.45], y0: YC - 8.5, y1: YC + 8.5 };
export const SHIM = { t: 0.12, w: 1.9, y0: YC - 6.5, y1: YC + 6.5 };
// recinto termostatizado (cilindro cortado): bote de aluminio, calefactor, espuma y envolvente
export const TERM = { lata: [12.7, 12.9], calef: [12.9, 12.96], espuma: [12.96, 14.2], env: [14.2, 14.5], y0: 12.3, y1: 34.2, t: 0.3, hueco: 2.6 };

/* ---------------- sonda, tubo y guía ---------------- */
export const SONDA = { r: 1.3, y0: YC - 5, y1: YC + 4, rb: 0.75, tallo: 1.0, base: { w: 5, d: 5, y0: 2.75, y1: 7.6 } };
export const GRAD = { ri: 1.33, ro: 1.45, y0: YC - 4, y1: YC + 3.5 };
export const BOB = { r: 0.36, h: 1.4, vueltas: 7, hilo: 0.042 };
export const TUBO = { r: 0.25, ri: 0.21, y0: 21.2, y1: 39.0, liq: [21.4, 25.6] };    // tubo de 5 mm × 7″ (17,8 cm), ≈ 0,6 mL
export const GUIA = { ri: 0.3, ro: 0.42, y0: SONDA.y1, y1: 38.4 };
export const TORRETA = { r: 7.2, y0: ALTO - 0.25, y1: 38.7 };

/* ---------------- electrónica ---------------- */
// tarjetas verticales (plano yz) a la izquierda, detrás del imán; conectores en el canto delantero (hacia +z)
export const TARJ = { lock: -16, transmisor: -13, receptor: -10, digitalizador: -7, z0: -29, z1: -9, y0: 3.2, y1: 21 };
// tarjetas de la derecha (componentes en la cara −x): termostato y fuentes de shim y gradientes
export const DER = { control_temp: 9.5, drivers: 13.5, z0: -18, z1: -8, y0: 12.5, y1: 23.5 };
export const FUENTE = { x0: 5, x1: 17, z0: -30, z1: -19.5, y0: 2.75, y1: 11 };
export const VENT = { x: 17.2, z: 13.5, y: 7.6, lado: 6, t: 2 };
/** Panel de conexiones trasero (hueco de la cara trasera). */
export const CONEX = { x0: -8, x1: 12, y0: 4, y1: 11, z: -32.5 };
/** Pantalla táctil: centro, inclinación (desde la vertical, cara hacia arriba y adelante) y tamaño del marco. */
export const PANT = { c: [0, 25, 44], incl: (32 * Math.PI) / 180, w: 37.6, h: 23.6, t: 1.4 };

/* ---------------- corte didáctico ---------------- */
// Piezas de revolución en corte: se retira el cuarto que mira a +x, +z (φ de LatheGeometry: 0 = +z, π/2 = +x).
export const PHI0 = Math.PI / 2, PHIL = (3 * Math.PI) / 2;
/** Une geometrías no indexadas con posición, normal y uv. */
export function mergeGeometries(gs) {
  const out = new THREE.BufferGeometry();
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const len = gs.reduce((s, g) => s + g.attributes[k].array.length, 0), arr = new Float32Array(len);
    let o = 0; for (const g of gs) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new THREE.BufferAttribute(arr, n));
  }
  out.computeBoundingBox(); out.computeBoundingSphere();
  return out;
}
export function torno(loop, { phi0 = PHI0, phiL = PHIL, seg = 72 } = {}) {
  const gs = [];
  for (let i = 0; i < loop.length - 1; i++) {
    const [a, b] = [loop[i], loop[i + 1]];
    if (Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6) continue;
    if (a[0] < 1e-4 && b[0] < 1e-4) continue;
    gs.push(new THREE.LatheGeometry([new THREE.Vector2(a[0], a[1]), new THREE.Vector2(b[0], b[1])], seg, phi0, phiL));
  }
  return mergeGeometries(gs.map((g) => g.toNonIndexed()));
}
export const rect = (r0, r1, y0, y1) => [[r0, y0], [r1, y0], [r1, y1], [r0, y1], [r0, y0]];
/** Tapas del corte (planos φ = π/2 y φ = 0). */
export function tapas(loop, mat) {
  const s = new THREE.Shape(loop.map(([r, y]) => new THREE.Vector2(r, y)));
  const geo = new THREE.ShapeGeometry(s, 8);
  const a = new THREE.Mesh(geo, mat), b = new THREE.Mesh(geo, mat);
  b.rotation.y = -Math.PI / 2;
  for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = true; }
  return [a, b];
}
/** Volumen anular cortado (torno + tapas), centrado en el eje de la muestra. */
export function anillo(g, ri, ro, y0, y1, mat, matCorte, { seg = 72, phi0 = PHI0, phiL = PHIL } = {}) {
  const loop = rect(ri, ro, y0, y1);
  const m = new THREE.Mesh(torno(loop, { seg, phi0, phiL }), mat); m.castShadow = true; m.receiveShadow = true;
  const h = new THREE.Group(); h.position.set(0, 0, ZS); h.add(m);
  if (matCorte && phiL < Math.PI * 2 - 1e-3) for (const c of tapas(loop, matCorte)) h.add(c);
  g.add(h);
  return h;
}

/* ---------------- texturas ---------------- */
export function lienzo(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Logotipo de Nanalysis recreado: disco verde con franjas curvas y la palabra en minúsculas. */
export function dibujaLogo(c, x, y, s, color, conDisco = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (conDisco) {
    c.fillStyle = '#5bb446'; c.beginPath(); c.arc(40, 40, 38, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(40, 92 + i * 10, 46 + i * 12, -Math.PI * 0.78, -Math.PI * 0.22); c.stroke(); }
  }
  c.fillStyle = color; c.font = '600 64px "Segoe UI", Arial'; c.textBaseline = 'alphabetic'; c.fillText('nanalysis', conDisco ? 92 : 0, 62);
  c.restore();
}
