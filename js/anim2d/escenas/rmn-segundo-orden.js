// RMN: de AX a AB y A₂. Sistema de dos espines con J = 8 Hz; Δν disminuye desde 120 Hz (Δν/J = 15) hasta 0. Líneas exactas:
// ±D/2 ± J/2 (D = √(Δν² + J²)), intensidades 1 − J/D (externas) y 1 + J/D (internas). Al final, el mismo par a 60 y a 600 MHz.
import { tramo, suave, lerp, clamp } from '../dibujo.js';
import { num, lor } from './rmn-util.js';

export default function crear(p = {}) {
  const J = p.J || 8;
  const T1 = 4, T2 = 9.5, T3 = 13.5, T4 = 17, dur = 23;
  const dnuDe = (t) => (t < T1 ? 120 : t < T3 ? 120 * Math.pow(1 - suave(tramo(t, T1, T3 - 0.6)), 2.4) : 0);

  function lineas(dnu) {
    if (dnu < 1e-6) return [[0, 2]];
    const D = Math.hypot(dnu, J), q = J / D;
    return [[-D / 2 - J / 2, 1 - q], [-D / 2 + J / 2, 1 + q], [D / 2 - J / 2, 1 + q], [D / 2 + J / 2, 1 - q]];
  }
  function espectro(g, x, y, w, h, L, rango, { color, alpha = 1, marcas, ancho = 0.9 } = {}) {
    const C = g.C, pts = [];
    for (let i = 0; i <= 500; i++) {
      const nu = rango - (2 * rango * i) / 500;            // frecuencias altas a la izquierda, como en el eje δ
      let v = 0; for (const [c, a] of L) v += a * lor(nu, c, ancho);
      pts.push([x + (w * i) / 500, y + h - clamp(v / 2.05) * h]);
    }
    g.linea([[x, y + h], [x + w, y + h]], { color: C.tenue, lw: 1, alpha });
    g.linea(pts, { color: color || C.texto, lw: 1.6, alpha });
    if (marcas) for (const [nu, l] of marcas) {
      const xx = x + ((rango - nu) / (2 * rango)) * w;
      g.flecha(xx, y - 4, xx, y + 10, { color: C.acento, lw: 1.4, punta: 6, alpha });
      g.texto(l, xx, y - 12, { size: 10.5, color: C.acento, weight: 700, align: 'center', alpha });
    }
  }

  return {
    titulo: 'Efectos de segundo orden: de AX a AB',
    dur,
    fases: [
      { t: 0, texto: `Dos protones acoplados con J = ${J} Hz y separados Δν = 120 Hz (Δν/J = 15). Es un sistema AX: dos dobletes simétricos, centrados en los desplazamientos de A y de X.` },
      { t: T1, texto: 'Al acercarse los desplazamientos (Δν/J más pequeño), las líneas internas crecen y las externas se debilitan: es el efecto tejado. El sistema pasa a llamarse AB.' },
      { t: T2, texto: 'Con Δν/J ≈ 1, las líneas externas tienen ya solo ≈ 1/6 de la intensidad de las internas y el conjunto puede confundirse con un doblete. Los desplazamientos reales (flechas) ya no coinciden con los centros de cada «doblete».' },
      { t: T3, texto: 'Si Δν = 0, los dos protones son equivalentes (A₂): se ve un singlete. Su acoplamiento existe, pero no se manifiesta en el espectro.' },
      { t: T4, texto: 'Δν en hercios es proporcional al campo y J no. El mismo par de protones (Δδ = 0,13 ppm, J = 8 Hz) da un AB muy distorsionado a 60 MHz y casi un AX a 600 MHz. Las escalas en hercios de los dos paneles son distintas.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < T4) {
        const dnu = dnuDe(t), L = lineas(dnu), r = dnu / J;
        const rango = 110;
        espectro(g, 30, 70, 580, 190, L, rango, { marcas: dnu > 0.5 ? [[-dnu / 2, r >= 10 ? 'X' : 'B'], [dnu / 2, 'A']] : [[0, 'δA = δB']] });
        for (let hz = -100; hz <= 100; hz += 25) g.texto(`${hz > 0 ? '+' : hz < 0 ? '−' : ''}${Math.abs(hz)}`, 30 + ((rango - hz) / (2 * rango)) * 580, 274, { size: 10, color: C.tenue, align: 'center' });
        g.texto('ν (Hz, respecto al centro)', 610, 292, { size: 9.5, color: C.tenue, align: 'right' });
        // indicador Δν/J
        const tipo = dnu < 0.5 ? 'A₂' : r >= 10 ? 'AX' : 'AB';
        g.texto(`Δν = ${num(dnu, 0)} Hz   ·   J = ${J} Hz   ·   Δν/J = ${num(r, 1)}`, 30, 32, { size: 12.5, color: C.texto, weight: 700 });
        g.rotulo(tipo, 590, 32, { size: 13, color: tipo === 'AX' ? C.ok : tipo === 'AB' ? C.foton : C.acento });
        g.medidor(30, 318, 300, clamp(Math.log10(1 + r) / Math.log10(16)), { etiqueta: 'Δν/J  (0 → 15)', color: C.acento });
        if (dnu > 0.5 && L.length === 4) {
          const q = (1 + J / Math.hypot(dnu, J)) / (1 - J / Math.hypot(dnu, J));
          g.texto(`internas / externas = ${num(q, q < 10 ? 2 : 0)}`, 380, 324, { size: 11, color: C.texto2, weight: 600 });
        }
      } else {
        const k = suave(tramo(t, T4, T4 + 1));
        [[60, 0], [600, 1]].forEach(([mhz, i]) => {
          const dnu = 0.13 * mhz, L = lineas(dnu);
          const x = 30 + i * 300, rango = i ? 56 : 24;
          g.texto(`${mhz} MHz: Δν = ${num(dnu, 1)} Hz, Δν/J = ${num(dnu / J, 1)}`, x, 46, { size: 11.5, color: C.texto, weight: 700, alpha: k });
          espectro(g, x, 90, 280, 170, L, rango, { alpha: k, color: i ? C.ok : C.foton });
          for (const hz of i ? [-40, 0, 40] : [-20, 0, 20]) g.texto(`${hz > 0 ? '+' : hz < 0 ? '−' : ''}${Math.abs(hz)} Hz`, x + ((rango - hz) / (2 * rango)) * 280, 274, { size: 10, color: C.tenue, align: 'center', alpha: k });
          g.texto(i ? 'casi AX: dos dobletes' : 'AB fuerte: efecto tejado muy marcado',x + 140, 300, { size: 11, color: i ? C.ok : C.foton, weight: 700, align: 'center', alpha: k });
        });
      }
    },
  };
}
