// Geometría común del JEOL JNM-ECZ400S/L1 (cm, mundo). Eje del imán vertical en x = z = 0; suelo en y = 0.
// Datos publicados: imán 400YH de 9,39 T con bore de 54 mm y diámetro exterior de 795 mm; consola de la serie S de 536 × 730 × 855 mm.
// JEOL no publica planos del criostato: la altura del vaso, la de las patas, los radios interiores y la posición de los cuellos son
// aproximados, tomados de las proporciones de las fotografías del fabricante.
import * as THREE from 'three';

/** Une geometrías no indexadas con posición, normal y uv (sin dependencias de los addons). */
function mergeGeometries(gs) {
  const out = new THREE.BufferGeometry();
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const len = gs.reduce((s, g) => s + g.attributes[k].array.length, 0), arr = new Float32Array(len);
    let o = 0; for (const g of gs) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new THREE.BufferAttribute(arr, n));
  }
  out.computeBoundingBox(); out.computeBoundingSphere();
  return out;
}

/** Criostato y centro magnético. R = 39,75 cm (795 mm de diámetro, dato de JEOL); alturas aproximadas. */
export const MAG = {
  R: 39.75, Y0: 72, Y1: 182,       // vaso exterior: radio y alturas de la base y de la tapa
  YC: 122,                         // centro magnético (centro de la bobina y de las bobinas de RF)
  BORE: 2.7,                       // bore a temperatura ambiente: 54 mm de diámetro
};
/** Capas del criostato, de fuera adentro: [radio interior, radio exterior, y0, y1, espesor de pared]. */
export const CAPAS = {
  ovc: [MAG.BORE, MAG.R, MAG.Y0, MAG.Y1, 0.5],
  escudoN2: [3.5, 38.2, 74.8, 179.2, 0.2],      // pantalla a 77 K unida al depósito de nitrógeno
  depositoN2: [31.2, 37.5, 130, 178.4, 0.35],   // depósito anular de nitrógeno líquido (parte alta)
  escudoHe: [3.8, 30.4, 77, 176.2, 0.2],        // pantalla de radiación enfriada por el vapor de helio
  depositoHe: [4.2, 27.8, 79, 173, 0.4],        // depósito de helio líquido a 4,2 K
};
export const NIVEL = { He: 163, N2: 171 };       // nivel de los líquidos dibujado
export const BOBINA = { ri: 5.4, ro: 9.4, y0: 100, y1: 144 };          // solenoide principal de NbTi (supuesto)
export const CRIOSHIM = { ri: 9.75, ro: 10.15, y0: 103, y1: 141 };     // bobinas de shim superconductoras (crioshims)
export const APANT = { ri: 17.6, ro: 19.3, y0: 105, y1: 139 };        // bobina de apantallamiento activo
/** Cuellos de helio (2) y de nitrógeno (2): [x, z]. En la mitad trasera, fuera del cuarto recortado. */
export const CUELLOS_HE = [[-13, -11], [13, -11]];
export const CUELLOS_N2 = [[-27, -19], [27, -19]];
/** Inserciones del bore. */
export const SHIM = { ri: 2.05, ro: 2.6, y0: 66, y1: 172, brida: [8.5, 64, 66.4] };   // brida: radio, y0, y1
export const SONDA = { r: 1.95, y0: 61, yCab: 102, y1: 125.5, base: { w: 13, h: 15, y0: 45 } };
export const BOB_RF = { r1: 0.36, h1: 1.8, r2: 0.58, h2: 2.3 };   // [interior: canal LF (X)] · [exterior: canal HF (¹H/¹⁹F)]
export const GRAD = { ri: 1.2, ro: 1.45, y0: 114, y1: 130 };      // bobina de gradiente en z, apantallada
export const TUBO = { r: 0.25, ri: 0.21, y0: 119.8, y1: 137.6, liq: [120.0, 124.0] };   // tubo de 5 mm, 4 cm de disolución
export const SPINNER = { r: 1.25, y0: 126.3, y1: 130.3 };
export const ELEV = { ri: 1.6, ro: 1.95, y0: 130, y1: 190, turbina: [1.35, 126, 130], collar: [3.4, 184, 190] };
/** Soporte: tres patas de sección cuadrada sobre una placa base triangular. Ángulos medidos desde +z hacia +x. */
export const SOPORTE = { rPata: 33, lado: 6.5, ang: [60, 180, 300], placa: { r: 52, t: 2.2 }, aro: [24, 40.3, 69.6, 72] };
export const angXZ = (a, r) => [r * Math.sin((a * Math.PI) / 180), r * Math.cos((a * Math.PI) / 180)];
/** Cambiador de muestras de acceso fácil («JackBean», 64 posiciones) junto al imán, a la altura de la cintura. */
export const ASC = { c: [58, 22], w: 30, d: 30, y0: 58, y1: 86, car: [63, 22, 10], col: [45.1, 16.4], yTop: 204, yArco: 200 };
/** Preamplificador junto al imán, sobre el suelo (frontal hacia +z). Posición supuesta. */
export const PREAMP = { x0: -64, x1: -44, z0: -52, z1: -34, y0: 3, y1: 27 };
/** Consola de la serie S (536 × 730 × 855 mm), frontal hacia +z, y unidad auxiliar a su lado. */
export const CONS = { x0: -213, x1: -159.4, z0: -60, z1: 13, y0: 4, y1: 85.5, mx0: -209, mx1: -163.4, mz0: -48, mz1: 6 };
export const MODULOS = { fuente: [7, 20], amplificadores: [22, 40], gradiente: [42, 50], shim: [52, 62], sts: [64, 80] };
export const AUX = { x0: -150, x1: -128, z0: -30, z1: 13, y0: 2.5, y1: 58 };
/** Mesa del puesto de control. */
export const MESA = { x0: 92, x1: 205, z0: 44, z1: 112, y: 74 };
/** Ordenador bajo la mesa (centro, tamaño) y punta de su conector de red, en la cara trasera (−z). */
export const PC = { x: 190, y: 23.5, z: 66, w: 18, h: 44, d: 32 };
export const PC_RED = [PC.x - 4, 34, PC.z - PC.d / 2 - 1.2];

/* ---------------- corte didáctico ---------------- */
// Las piezas interiores se dibujan con un cuarto de revolución retirado (el que mira a +x, +z): φ ∈ [π/2, 2π].
export const PHI0 = Math.PI / 2, PHIL = (3 * Math.PI) / 2;

/** Superficie de revolución de un polígono (r, y) sin suavizar las aristas: un torneado por lado. */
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

/** Tapas del corte (en los planos φ = π/2 y φ = 0) para un contorno y sus huecos. */
export function tapas(loop, huecos, mat) {
  const s = new THREE.Shape(loop.map(([r, y]) => new THREE.Vector2(r, y)));
  for (const h of huecos) s.holes.push(new THREE.Path(h.map(([r, y]) => new THREE.Vector2(r, y))));
  const geo = new THREE.ShapeGeometry(s, 8);
  const a = new THREE.Mesh(geo, mat), b = new THREE.Mesh(geo, mat);
  b.rotation.y = -Math.PI / 2;
  for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = true; m.userData.decal = false; }
  return [a, b];
}
/** Vaso anular de pared delgada, cortado: paredes interior y exterior, tapa y fondo. */
export function vaso(g, [ri, ro, y0, y1, t], mat, matCorte, { seg = 72 } = {}) {
  const ext = rect(ri, ro, y0, y1), int = rect(ri + t, ro - t, y0 + t, y1 - t);
  const m1 = new THREE.Mesh(torno(ext, { seg }), mat), m2 = new THREE.Mesh(torno(int, { seg }), mat);
  for (const m of [m1, m2]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  for (const m of tapas(ext, [int.slice(0, 4)], matCorte)) g.add(m);
  return [m1, m2];
}
/** Volumen anular macizo, cortado (bobinas, líquidos). */
export function anillo(g, ri, ro, y0, y1, mat, matCorte, { seg = 72, phi0 = PHI0, phiL = PHIL } = {}) {
  const loop = rect(ri, ro, y0, y1);
  const m = new THREE.Mesh(torno(loop, { seg, phi0, phiL }), mat); m.castShadow = true; m.receiveShadow = true; g.add(m);
  if (phiL < Math.PI * 2 - 1e-3 && matCorte) for (const c of tapas(loop, [], matCorte)) g.add(c);
  return m;
}

/* ---------------- texturas ---------------- */
export function lienzo(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Emblema de JEOL recreado de forma esquemática (anillo abierto + palabra), en el color indicado. */
export function dibujaLogoJEOL(c, x, y, s, color) {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.fillStyle = color;
  c.lineWidth = s * 0.16; c.lineCap = 'round';
  c.beginPath(); c.arc(0, -s * 0.55, s * 0.42, -0.35 * Math.PI, 1.35 * Math.PI); c.stroke();
  c.beginPath(); c.arc(s * 0.08, -s * 0.62, s * 0.16, 0, Math.PI * 2); c.fill();
  c.font = `700 ${s * 0.62}px Arial, Segoe UI`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JEOL', 0, s * 0.42);
  c.restore();
}
