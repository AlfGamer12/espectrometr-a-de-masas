// Utilidades compartidas por las escenas de RMN. No es una escena: el motor solo carga los ficheros que se le piden por nombre.
import { clamp } from '../dibujo.js';

/** Número en formato español: coma decimal y espacio fino de millares a partir de 10 000. */
export function num(x, dec = 0) {
  const s = Math.abs(x).toFixed(dec);
  let [ent, frac] = s.split('.');
  if (ent.length > 4) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (x < 0 && +s !== 0 ? '−' : '') + ent + (frac ? ',' + frac : '');
}

/** Lorentziana de altura 1 centrada en x0 con semianchura w. */
export const lor = (x, x0, w) => 1 / (1 + ((x - x0) / w) ** 2);

/** Coeficientes binomiales (fila n del triángulo de Pascal). */
export function pascal(n) {
  let r = [1];
  for (let i = 0; i < n; i++) r = [...r, 0].map((v, k) => v + (r[k - 1] || 0));
  return r;
}

/** Líneas de primer orden de un núcleo acoplado a varios grupos [{ n, J }] (J en las unidades que se quiera). → [[pos, int]] */
export function multiplete(grupos) {
  let L = [[0, 1]];
  for (const { n, J } of grupos) {
    const c = pascal(n), nu = new Map();
    for (const [x, a] of L) c.forEach((w, k) => {
      const p = +(x + (k - n / 2) * J).toFixed(6);
      nu.set(p, (nu.get(p) || 0) + a * w);
    });
    L = [...nu];
  }
  const tot = L.reduce((s, [, a]) => s + a, 0);
  return L.sort((a, b) => a[0] - b[0]).map(([p, a]) => [p, a / tot]);
}

/**
 * Espectro de un trozo de eje: dibuja la suma de lorentzianas de `lineas` [[x, int]] entre x0 (izquierda) y x1 (derecha),
 * en el rectángulo (X, Y, W, H); `w` es la semianchura en las unidades del eje y `esc` la altura de una línea de int 1.
 */
export function traza(g, lineas, { X, Y, W, H, x0, x1, w, esc = 1, color, lw = 1.4, alpha = 1, fill, n = 400 }) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    let v = 0;
    for (const [c, a] of lineas) v += a * lor(x, c, w);
    pts.push([X + (W * i) / n, Y + H - clamp(v * esc, 0, 1.1) * H]);
  }
  if (fill) g.linea([[X, Y + H], ...pts, [X + W, Y + H]], { fill, alpha: alpha * 0.25, cerrar: true });
  g.linea(pts, { color, lw, alpha });
  return pts;
}
