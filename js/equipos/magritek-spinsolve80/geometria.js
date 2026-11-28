// Geometría común del Magritek Spinsolve 80 (cm, mundo). Suelo (mesa) en y = 0; eje del imán vertical en x = z = 0.
// Exterior según las fotografías de Magritek: cuerpo de planta ovalada (58 × 43 × 40 cm, dato del fabricante), con el lado largo
// hacia el usuario. Interior: Magritek no publica planos; radios, alturas y disposición de la electrónica son aproximados.
// El imán Halbach se ha dimensionado con la fórmula del cilindro ideal, B = Br·ln(ro/ri): con Br ≈ 1,3 T y ro/ri = 4,24 da 1,88 T.
import * as THREE from 'three';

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

/* ---------------- carcasa ---------------- */
/** Planta: superelipse |x/a|ⁿ + |z/b|ⁿ = 1 (lado largo, a lo largo de x, hacia +z). */
export const CAJA = { a: 29, b: 21.5, n: 2.35, T: 0.35, yZ: 2.4, yT: 38.6, H: 40, zocalo: 0.8 };
/** Punto del contorno para el parámetro t (rad, desde +x hacia +z) con semiejes a, b. */
export function se(t, a = CAJA.a, b = CAJA.b, n = CAJA.n) {
  const c = Math.cos(t), s = Math.sin(t), e = 2 / n;
  return [a * Math.sign(c) * Math.abs(c) ** e, b * Math.sign(s) * Math.abs(s) ** e];
}
/** Lista de puntos del contorno entre t0 y t1 (grados). */
export function contorno(t0, t1, a, b, N = 96) {
  const out = [];
  for (let i = 0; i <= N; i++) out.push(se(((t0 + ((t1 - t0) * i) / N) * Math.PI) / 180, a, b));
  return out;
}
/** Semiancho interior de la caja (z) a la abscisa x. */
export const zInterior = (x) => (CAJA.b - CAJA.T) * Math.max(0, 1 - Math.abs(x / (CAJA.a - CAJA.T)) ** CAJA.n) ** (1 / CAJA.n);

/* ---------------- imán y bore ---------------- */
export const CHASIS = 2.92;                             // cara superior de la placa base
export const YC = 28;                                   // centro magnético (centro de la bobina de RF)
export const HAL = { ri: 2.5, ro: 10.6, y0: 20, y1: 36, n: 16, Br: 1.3 };   // cilindro Halbach de 16 segmentos
export const BLIND = { ri: 11.4, ro: 11.8, y0: 18.6, y1: 37.4, t: 0.4, hueco: 2.6 };   // envolvente de acero
export const CALEF = { ri: 11.8, ro: 11.92, y0: 20, y1: 36 };                         // calefactor de lámina
export const TERM = { ri: 13.2, ro: 13.6, y0: 15, y1: 38.2, t: 0.4, hueco: 5.0, espuma: [11.95, 13.2, 19.2, 37.8] };
export const SHIM = { ri: 2.05, ro: 2.4, y0: 16.5, y1: 37.6, brida: [4.0, 16.0, 16.5] };
export const GRAD = { ri: 1.75, ro: 1.95, y0: 21, y1: 35 };
export const SONDA = { r: 1.6, rb: 0.9, y0: 23.4, y1: 32.5, tallo: 0.9, ys: 12.5, base: { w: 6, h: 7, y0: 5.5 } };
export const BOB = { r: 0.38, h: 1.4, vueltas: 7, hilo: 0.042 };
export const TUBO = { r: 0.25, ri: 0.21, y0: 25.7, y1: 43.5, liq: [25.9, 30.0] };     // tubo de 5 mm × 7″ (17,8 cm)
export const GUIA = { ri: 0.3, ro: 0.38, y0: 32.5, y1: 40.3 };
export const LOCK = { x: -0.64, r: 0.11, h: 0.55, rb: 0.19 };

/* ---------------- electrónica ---------------- */
// placas verticales (plano yz) a la izquierda del imán; fuente y placas de control a la derecha
export const PLACAS = { receptor: -17.5, transmisor: -20.5, digitalizador: -23.5, z0: -9, z1: 9, y0: 3.2, y1: 21 };
export const DER = { x: 20.5, drivers: [0, 8], control: [-12, -4], y0: 12, y1: 22 };
export const FUENTE = { x0: 17, x1: 26, z0: -1, z1: 9, y0: 2.92, y1: 10.8 };
export const VENT = { x0: 14.5, x1: 20.5, z0: -16, z1: -14, y0: 28, y1: 34 };
/** Panel de conexiones: tramo de la pared trasera entre estos parámetros (grados). */
export const CONEX = { t0: 258, t1: 282, y0: 2.4, y1: 11 };
/** Puesto de trabajo: portátil a la derecha del equipo. */
export const PORTATIL = { x0: 35, x1: 69, z0: -8, z1: 16, h: 1.8 };

/* ---------------- corte didáctico ---------------- */
// Las piezas en corte tienen retirado el cuarto que mira a +x, +z: φ ∈ [π/2, 2π] (φ de LatheGeometry: 0 = +z, π/2 = +x).
export const PHI0 = Math.PI / 2, PHIL = (3 * Math.PI) / 2;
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
export function tapas(loop, huecos, mat) {
  const s = new THREE.Shape(loop.map(([r, y]) => new THREE.Vector2(r, y)));
  for (const h of huecos) s.holes.push(new THREE.Path(h.map(([r, y]) => new THREE.Vector2(r, y))));
  const geo = new THREE.ShapeGeometry(s, 8);
  const a = new THREE.Mesh(geo, mat), b = new THREE.Mesh(geo, mat);
  b.rotation.y = -Math.PI / 2;
  for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = true; m.userData.decal = false; }
  return [a, b];
}
/** Volumen anular macizo cortado. */
export function anillo(g, ri, ro, y0, y1, mat, matCorte, { seg = 72, phi0 = PHI0, phiL = PHIL } = {}) {
  const loop = rect(ri, ro, y0, y1);
  const m = new THREE.Mesh(torno(loop, { seg, phi0, phiL }), mat); m.castShadow = true; m.receiveShadow = true; g.add(m);
  if (matCorte && phiL < Math.PI * 2 - 1e-3) for (const c of tapas(loop, [], matCorte)) g.add(c);
  return m;
}

/* ---------------- texturas ---------------- */
export function lienzo(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Logotipo de Magritek recreado: haz de arcos y palabra en minúsculas. */
export function dibujaLogo(c, x, y, s, color) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = color; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    c.lineWidth = 5 - i * 0.5; c.beginPath();
    c.moveTo(10 + i * 7, 100); c.quadraticCurveTo(30 + i * 9, 40 - i * 3, 70 + i * 6, 6 + i * 4); c.stroke();
  }
  c.fillStyle = color; c.font = '600 64px "Segoe UI", Arial'; c.textBaseline = 'alphabetic'; c.fillText('magritek', 92, 92);
  c.restore();
}
/** «Spinsolve» con la «o» como diana (círculo y punto), como en el rótulo del equipo. */
export function dibujaSpinsolve(c, x, y, size, color, rojo = null) {
  c.save(); c.fillStyle = color; c.font = `500 ${size}px "Segoe UI", Arial`; c.textBaseline = 'alphabetic';
  const a = 'Spins', b = 'lve';
  c.fillText(a, x, y);
  const wa = c.measureText(a).width, wo = size * 0.56;
  const cx = x + wa + wo / 2, cy = y - size * 0.25, r = size * 0.24;
  c.strokeStyle = color; c.lineWidth = size * 0.07; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  c.fillStyle = rojo || color; c.beginPath(); c.arc(cx, cy, r * 0.42, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(cx, cy - r * 1.05, r * 0.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = color; c.fillText(b, x + wa + wo, y);
  const w = wa + wo + c.measureText(b).width;
  c.restore();
  return w;
}
