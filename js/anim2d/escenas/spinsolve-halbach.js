// Spinsolve: imán permanente de Halbach. Cilindro de 16 bloques visto desde arriba (el tubo de la muestra entra perpendicular al
// dibujo). El campo se calcula sumando los campos de dipolos 2D (B ∝ [2(m·û)û − m]/d²) de muchos elementos de cada bloque:
// · imanación de Halbach (ángulo 2ψ en el bloque de ángulo ψ): campo uniforme y horizontal en el hueco, casi nulo fuera;
// · la misma pieza con la imanación uniforme: campo nulo en el hueco y grande fuera (comparación);
// · campo del cilindro ideal B = Br·ln(rₑ/rᵢ) y homogeneidad: un 1 % de error aleatorio en los bloques da cientos de ppm de
//   inhomogeneidad, que los shims corrigen (aquí se resta el mejor ajuste polinómico de orden 6, como harían bobinas de shim de esos órdenes).
// Parámetros: p.Br (T, 1,3) · p.cociente (rₑ/rᵢ, 4,24).
import { tramo, suave, lerp, clamp, azar } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear(p = {}) {
  const Br = p.Br || 1.3, Q = p.cociente || 4.24, NS = 16;
  const T1 = 5, T2 = 10.5, T3 = 15.5, T4 = 20.5, dur = 27;
  const CX = 172, CY = 190, RO = 132, RI = RO / Q;

  /* --- elementos de imanación (posición, dirección) para una regla de orientación dada --- */
  function elementos(regla, errores = null) {
    const el = [], d = (2 * Math.PI) / NS;
    for (let k = 0; k < NS; k++) {
      const psi = k * d, e = errores ? errores[k] : [1, 0];
      const ang = regla(psi) + e[1];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) {
        const r = RI + ((i + 0.5) / 7) * (RO - RI), a = psi - d / 2 + ((j + 0.5) / 5) * d;
        const w = r * e[0];                                  // peso ∝ área del elemento (∝ r)
        el.push([CX + r * Math.cos(a), CY - r * Math.sin(a), w * Math.cos(ang), -w * Math.sin(ang)]);
      }
    }
    return el;
  }
  /** Campo 2D (unidades arbitrarias) en (x, y) de pantalla. */
  function campo(el, x, y) {
    let bx = 0, by = 0;
    for (const [ex, ey, mx, my] of el) {
      const dx = x - ex, dy = y - ey, d2 = dx * dx + dy * dy; if (d2 < 4) continue;
      const d = Math.sqrt(d2), ux = dx / d, uy = dy / d, md = mx * ux + my * uy;
      bx += (2 * md * ux - mx) / d2; by += (2 * md * uy - my) / d2;
    }
    return [bx, by];
  }
  const HAL = elementos((psi) => 2 * psi), UNI = elementos(() => 0);
  const B0 = campo(HAL, CX, CY)[0];
  // rejilla de flechas (fuera del material)
  const rej = [];
  for (let x = CX - 160; x <= CX + 160; x += 20) for (let y = CY - 160; y <= CY + 160; y += 20) {
    const r = Math.hypot(x - CX, y - CY);
    if (r < RI - 6 || (r > RO + 8 && r < 172)) rej.push([x, y]);
  }
  const vH = rej.map(([x, y]) => campo(HAL, x, y)), vU = rej.map(([x, y]) => campo(UNI, x, y));
  // homogeneidad a lo largo de x en el hueco: ideal, con errores (1 % de módulo, 1° de dirección) y tras los shims
  const R = azar(7), err = Array.from({ length: NS }, () => [1 + (R() - 0.5) * 0.02 * 1.7, ((R() - 0.5) * 2 * Math.PI) / 180]);
  const ERR = elementos((psi) => 2 * psi, err);
  const xs = Array.from({ length: 41 }, (_, i) => -0.5 * RI + (i / 40) * RI);
  const perfil = (el) => { const c = campo(el, CX, CY)[0]; return xs.map((x) => ((campo(el, CX + x, CY)[0] - c) / c) * 1e6); };
  const pIdeal = perfil(HAL), pErr = perfil(ERR);
  // ajuste polinómico (mínimos cuadrados, órdenes 0 a 6) restado: lo que quedaría tras ajustar los shims
  const ORDEN = 6;
  const ajuste = (ys) => {
    const m = ORDEN + 1, A = Array.from({ length: m }, () => new Array(m + 1).fill(0));
    xs.forEach((x, i) => { const u = x / RI; for (let a = 0; a < m; a++) { for (let b = 0; b < m; b++) A[a][b] += u ** (a + b); A[a][m] += ys[i] * u ** a; } });
    for (let c = 0; c < m; c++) {                                  // eliminación de Gauss con pivote parcial
      let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < m; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= m; k++) A[r][k] -= f * A[c][k]; }
    }
    const co = A.map((r, i) => r[m] / r[i]);
    return xs.map((x, i) => ys[i] - co.reduce((s, c, k) => s + c * (x / RI) ** k, 0));
  };
  const pShim = ajuste(pErr);
  const maxAbs = (a) => Math.max(...a.map(Math.abs));

  function anilloDibujo(g, t, regla, kFl) {
    const C = g.C, d = (2 * Math.PI) / NS;
    for (let k = 0; k < NS; k++) {
      const psi = k * d, a0 = psi - d / 2 + 0.012, a1 = psi + d / 2 - 0.012;
      const pts = [[RI, a0], [RO, a0], [RO, a1], [RI, a1]].map(([r, a]) => [CX + r * Math.cos(a), CY - r * Math.sin(a)]);
      g.linea(pts, { fill: k % 2 ? '#aeb4bb' : '#c4c9cf', color: C.metalOsc, lw: 0.8, cerrar: true });
      const ang = regla(psi), rc = (RI + RO) / 2, x = CX + rc * Math.cos(psi), y = CY - rc * Math.sin(psi), L = 20;
      g.flecha(x - (Math.cos(ang) * L) / 2, y + (Math.sin(ang) * L) / 2, x + (Math.cos(ang) * L) / 2, y - (Math.sin(ang) * L) / 2, { color: C.ion, lw: 2.2, punta: 7, alpha: kFl });
    }
  }
  function flechas(g, v, alpha, escala) {
    const C = g.C;
    rej.forEach(([x, y], i) => {
      const [bx, by] = v[i], m = Math.hypot(bx, by) / Math.abs(B0);
      if (m < 0.02) return;
      const L = clamp(m, 0, 1.6) * escala, ux = bx / Math.hypot(bx, by), uy = by / Math.hypot(bx, by);
      g.flecha(x - (ux * L) / 2, y - (uy * L) / 2, x + (ux * L) / 2, y + (uy * L) / 2, { color: C.acento, lw: 1.3, punta: 4.5, alpha: alpha * clamp(0.35 + m, 0, 1) });
    });
  }

  return {
    titulo: 'El imán de Halbach',
    dur,
    fases: [
      { t: 0, texto: 'El imán del Spinsolve es un anillo de bloques de un material magnético permanente, visto aquí desde arriba: el tubo de la muestra entra por el hueco central, perpendicular al dibujo. Cada bloque está imanado en una dirección distinta.' },
      { t: T1, texto: 'Regla de Halbach: el bloque situado a un ángulo ψ está imanado con un ángulo 2ψ. Al dar una vuelta al anillo, la imanación da dos. Los campos de todos los bloques se suman en el hueco y se cancelan fuera.' },
      { t: T2, texto: 'Si los mismos bloques estuvieran imanados todos igual, el campo en el hueco sería nulo y saldría hacia fuera. La orientación de Halbach hace lo contrario: un campo uniforme y horizontal dentro y casi nada fuera, de ahí el campo disperso tan pequeño.' },
      { t: T3, texto: `En un cilindro de Halbach ideal, B = Br · ln(rₑ/rᵢ). Con una remanencia de unos ${num(Br, 1)} T y un cociente de radios de ${num(Q, 1)} se obtienen ${num(Br * Math.log(Q), 2)} T, el campo en el que el ¹H resuena a 80 MHz.` },
      { t: T4, texto: `Los bloques reales no son perfectos: con un 1 % de error en su imanación, el campo varía cientos de ppm en unos milímetros. Las bobinas de shim restan esa variación hasta partes por mil millones; Magritek usa además una técnica de shim patentada.` },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      const halb = (psi) => 2 * psi, unif = () => 0;
      if (t < T2) {
        // fase de presentación y regla 2ψ: la flecha de cada bloque gira desde la uniforme hasta la de Halbach
        const k = t < T1 ? 1 : suave(tramo(t, T1, T1 + 3));
        const regla = (psi) => lerp(0, 2 * psi, k);
        anilloDibujo(g, t, regla, 1);
        if (t > T1 && k > 0.98) flechas(g, vH, suave(tramo(t, T1 + 3, T1 + 4.5)), 16);
        g.circulo(CX, CY, 5, { fill: C.liquido, stroke: C.metalOsc, lw: 1 });
        g.texto('tubo', CX + 9, CY + 12, { size: 9.5, color: C.tenue });
        // panel derecho: regla
        const X0 = 352;
        g.texto(t < T1 ? 'Cilindro de 16 bloques' : 'Imanación: ángulo 2ψ', X0, 40, { size: 13, weight: 700 });
        if (t >= T1) {
          const filas = [[0, '→'], [45, '↑'], [90, '←'], [135, '↓'], [180, '→']];
          filas.forEach(([ps, fl], i) => {
            const y = 76 + i * 30;
            g.texto(`ψ = ${ps}°`, X0, y, { size: 11.5, color: C.texto2 });
            g.texto(`2ψ = ${2 * ps}°`, X0 + 90, y, { size: 11.5, color: C.texto2 });
            g.texto(fl, X0 + 190, y, { size: 18, color: C.ion, weight: 700 });
          });
          g.texto('B₀ en el hueco: horizontal, hacia +x', X0, 248, { size: 11.5, color: C.acento, weight: 700, alpha: suave(tramo(t, T1 + 3, T1 + 4)) });
        } else {
          g.texto('Visto desde arriba: el tubo es el punto central', X0, 70, { size: 11, color: C.texto2 });
          g.texto('Cada flecha naranja: dirección de imanación', X0, 92, { size: 11, color: C.texto2 });
        }
        return;
      }
      if (t < T3) {
        // comparación: uniforme ↔ Halbach (alterna)
        const u = ((t - T2) % 5) / 5, halbach = u > 0.5;
        anilloDibujo(g, t, halbach ? halb : unif, 1);
        flechas(g, halbach ? vH : vU, 1, 16);
        g.circulo(CX, CY, 5, { fill: C.liquido, stroke: C.metalOsc, lw: 1 });
        const X0 = 352;
        g.texto(halbach ? 'Orientación de Halbach' : 'Imanación uniforme', X0, 40, { size: 13, weight: 700, color: halbach ? C.ok : C.mal });
        g.texto(halbach ? 'Hueco: campo intenso y uniforme' : 'Hueco: campo nulo', X0, 70, { size: 11.5, color: C.texto2 });
        g.texto(halbach ? 'Fuera: casi nulo (< 2 G según Magritek)' : 'Fuera: campo intenso alrededor', X0, 92, { size: 11.5, color: C.texto2 });
        const bIn = Math.abs((halbach ? campo(HAL, CX, CY) : campo(UNI, CX, CY))[0]) / Math.abs(B0);
        g.medidor(X0, 140, 220, bIn, { etiqueta: `campo en el centro: ${num(bIn * 100, 0)} %`, color: halbach ? C.ok : C.mal });
        return;
      }
      if (t < T4) {
        // fórmula del cilindro ideal
        anilloDibujo(g, t, halb, 0.5);
        flechas(g, vH, 0.6, 16);
        const X0 = 352, gx = X0, gw = 250, gy = 300, gh = 170;
        g.texto('B = Br · ln(rₑ / rᵢ)', X0, 40, { size: 14, weight: 700 });
        g.texto(`Br ≈ ${num(Br, 1)} T (tierras raras, aprox.)`, X0, 62, { size: 11, color: C.texto2 });
        const k = suave(tramo(t, T3, T3 + 2));
        const X = (q) => gx + ((q - 1) / 5) * gw, Y = (b) => gy - (b / 2.4) * gh;
        g.linea([[gx, gy - gh], [gx, gy], [gx + gw, gy]], { color: C.tenue, lw: 1 });
        g.linea(Array.from({ length: 51 }, (_, i) => { const q = 1 + (5 * i) / 50; return [X(q), Y(Br * Math.log(q))]; }), { color: C.acento, lw: 2, alpha: k });
        for (const q of [1, 2, 3, 4, 5, 6]) g.texto(String(q), X(q), gy + 12, { size: 10, color: C.tenue, align: 'center' });
        for (const b of [0, 1, 2]) g.texto(`${b} T`, gx - 6, Y(b), { size: 10, color: C.tenue, align: 'right' });
        g.texto('rₑ / rᵢ', gx + gw, gy + 26, { size: 10, color: C.tenue, align: 'right' });
        g.circulo(X(Q), Y(Br * Math.log(Q)), 5, { fill: C.ion, alpha: k });
        g.rotulo(`${num(Br * Math.log(Q), 2)} T → ¹H a 80 MHz`, X(Q) - 30, Y(Br * Math.log(Q)) - 18, { size: 10.5, color: C.ion });
        // radios en el anillo
        g.linea([[CX, CY], [CX + RO, CY]], { color: C.texto2, lw: 1, dash: [3, 3] });
        g.texto('rᵢ', CX + RI / 2, CY - 8, { size: 10.5, weight: 700, align: 'center', color: C.texto });
        g.texto('rₑ', CX + RO - 12, CY - 8, { size: 10.5, weight: 700, align: 'center', color: C.texto });
        return;
      }
      // homogeneidad y shims
      anilloDibujo(g, t, halb, 0.4);
      g.circulo(CX, CY, RI * 0.5, { stroke: C.acento, lw: 1.2 });
      g.linea([[CX - RI * 0.5, CY], [CX + RI * 0.5, CY]], { color: C.acento, lw: 2 });
      g.texto('zona representada: el centro del hueco', CX, CY + RO + 14, { size: 9.5, color: C.acento, align: 'center' });
      const X0 = 340, W = 280, y0 = 60, H = 230;
      const kE = suave(tramo(t, T4 + 1.5, T4 + 3)), kS = suave(tramo(t, T4 + 3.5, T4 + 5));
      const lim = Math.max(maxAbs(pErr), 50);
      const X = (i) => X0 + (i / 40) * W, Y = (v) => y0 + H / 2 - (v / lim) * (H / 2) * 0.9;
      g.texto('ΔB/B a lo largo del hueco (ppm)', X0, 40, { size: 12, weight: 700 });
      g.linea([[X0, Y(0)], [X0 + W, Y(0)]], { color: C.tenue, lw: 1 });
      g.linea([[X0, y0], [X0, y0 + H]], { color: C.tenue, lw: 1 });
      for (const v of [-lim, lim]) g.texto(`${v > 0 ? '+' : '−'}${num(Math.abs(v), 0)}`, X0 - 4, Y(v), { size: 9.5, color: C.tenue, align: 'right' });
      g.linea(pIdeal.map((v, i) => [X(i), Y(v)]), { color: C.ok, lw: 2 });
      g.linea(pErr.map((v, i) => [X(i), Y(v)]), { color: C.mal, lw: 2, alpha: kE });
      g.linea(pShim.map((v, i) => [X(i), Y(v)]), { color: C.acento, lw: 2.2, alpha: kS });
      g.leyenda([[C.ok, 'bloques ideales'], [C.mal, '1 % de error'], [C.acento, 'tras los shims (órdenes 1 a 6)']], X0, y0 + H + 22, { size: 9.5 });
      g.texto(`máx.: ${num(maxAbs(pErr), 0)} ppm → ${num(maxAbs(pShim), 2)} ppm`, X0 + W, 58, { size: 10.5, color: C.texto2, align: 'right', alpha: kS });
    },
  };
}
