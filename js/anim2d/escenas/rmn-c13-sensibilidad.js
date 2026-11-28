// RMN de ¹³C: por qué es poco sensible. Abundancia natural 1,07 % y γ(¹³C) ≈ γ(¹H)/4 → receptividad 1,7·10⁻⁴ de la del ¹H.
// Se compensa acumulando transitorios (S/R ∝ √NS). Consecuencia útil: casi nunca hay dos ¹³C contiguos → sin acoplamiento C–C.
import { tramo, suave, azar, clamp } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear() {
  const T1 = 4.5, T2 = 9.5, T3 = 15, dur = 20;
  const R = azar(13);
  const ruido = Array.from({ length: 4 }, () => Array.from({ length: 301 }, () => (R() + R() + R() + R() - 2) * 0.9));
  const NSs = [1, 16, 256, 4096];

  return {
    titulo: 'Sensibilidad del ¹³C',
    dur,
    fases: [
      { t: 0, texto: 'De cada cien átomos de carbono, solo uno (1,07 %) es ¹³C. El resto es ¹²C, que no tiene espín y no da señal.' },
      { t: T1, texto: 'Además, γ(¹³C) es unas cuatro veces menor que γ(¹H). La receptividad es proporcional a γ³ y a la abundancia: (1/4)³ × 0,0107 ≈ 1,7 × 10⁻⁴. El ¹³C da unas 5900 veces menos señal que el ¹H.' },
      { t: T2, texto: 'Para compensarlo se suman muchos transitorios. La señal crece como NS y el ruido como √NS: con 4096 transitorios, la relación señal/ruido es 64 veces mayor que con uno.' },
      { t: T3, texto: 'La baja abundancia tiene una ventaja: la probabilidad de que un ¹³C tenga otro ¹³C al lado es de ≈ 1 %. Por eso no se ven acoplamientos ¹³C–¹³C y cada carbono da una sola línea.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < T1) {
        const k = suave(tramo(t, 1, 2.2));
        for (let i = 0; i < 100; i++) {
          const x = 70 + (i % 20) * 26, y = 80 + Math.floor(i / 20) * 44, es13 = i === 47;
          g.circulo(x, y, es13 ? 10 + 2 * k : 9, { fill: es13 ? C.ion : C.neutro, alpha: es13 ? 1 : 1 - 0.55 * k });
          if (es13 && k > 0) g.texto('¹³C', x, y + 0.5, { size: 8.5, color: '#fff', weight: 700, align: 'center' });
        }
        g.rotulo('¹³C: 1,07 %', 70 + 7 * 26, 312, { size: 12, color: C.ion, alpha: k });
        g.rotulo('¹²C: I = 0, sin señal', 70 + 14 * 26, 312, { size: 12, color: C.texto2, alpha: k });
      } else if (t < T2) {
        const k = suave(tramo(t, T1, T1 + 1));
        g.texto('Señal relativa (escala logarítmica)', 40, 40, { size: 12, color: C.texto2, weight: 700, alpha: k });
        const filas = [['¹H (99,99 %)', 1, C.e, '1'], ['¹³C si fuera 100 %: (γC/γH)³', 0.0159, C.foton, '1,6 × 10⁻²'], ['¹³C natural: × 0,0107', 1.7e-4, C.ion, '1,7 × 10⁻⁴']];
        filas.forEach(([n, v, col, txt], i) => {
          const y = 90 + i * 76, w = clamp((Math.log10(v) + 4.5) / 4.5) * 420 * suave(tramo(t, T1 + 0.4 + i * 0.8, T1 + 1.4 + i * 0.8));
          g.texto(n, 40, y, { size: 12, color: C.texto, weight: 600, alpha: k });
          g.rect(40, y + 12, w, 22, { fill: col, r: 4, alpha: 0.85 });
          g.texto(txt, 48 + w, y + 23, { size: 12, color: col, weight: 700, alpha: k });
        });
        for (const [e, l] of [[0, '1'], [-2, '10⁻²'], [-4, '10⁻⁴']]) { const x = 40 + ((e + 4.5) / 4.5) * 420; g.linea([[x, 300], [x, 306]], { color: C.tenue }); g.texto(l, x, 318, { size: 10, color: C.tenue, align: 'center', alpha: k }); }
        g.linea([[40, 300], [460, 300]], { color: C.tenue, alpha: k });
        g.texto('γ(¹³C)/γ(¹H) = 6,728/26,752 ≈ 0,25', 40, 60, { size: 11, color: C.texto2, alpha: k });
        g.texto('≈ 1/5900 del ¹H',470, 270, { size: 13, color: C.ion, weight: 700, alpha: k });
      } else if (t < T3) {
        const fase = Math.min(3, Math.floor(tramo(t, T2 + 0.4, T3 - 0.6) * 4));
        const ns = NSs[fase], sn = Math.sqrt(ns);
        g.texto(`NS = ${num(ns)} transitorios   ·   S/R × ${num(sn, 0)}`, 40, 40, { size: 13, color: C.acento, weight: 700 });
        const X = 40, W = 560, yb = 270, H = 180;
        const picos = [[0.18, 0.7], [0.42, 0.35], [0.55, 1], [0.8, 0.85]];
        const pts = [];
        for (let i = 0; i <= 300; i++) {
          const u = i / 300;
          let v = 0; for (const [c, a] of picos) v += a / (1 + ((u - c) / 0.004) ** 2);
          pts.push([X + u * W, yb - clamp(v * 0.55 + (ruido[fase][i] * 0.32) / sn, -0.3, 1.1) * H]);
        }
        g.linea([[X, yb], [X + W, yb]], { color: C.rejilla });
        g.linea(pts, { color: C.texto, lw: 1.1 });
        g.texto('(misma escala: la señal se normaliza y el ruido relativo baja como 1/√NS)', 40, 330, { size: 10.5, color: C.tenue });
      } else {
        const k = suave(tramo(t, T3, T3 + 1));
        g.texto('Cadena de carbonos de una molécula típica', 40, 40, { size: 12, color: C.texto2, weight: 700, alpha: k });
        for (let i = 0; i < 9; i++) {
          const x = 80 + i * 62, y = 150 + (i % 2) * 34;
          if (i < 8) g.linea([[x, y], [x + 62, 150 + ((i + 1) % 2) * 34]], { color: C.metalOsc, lw: 2.4, alpha: k });
          const es13 = i === 4;
          g.circulo(x, y, 13, { fill: es13 ? C.ion : C.neutro, alpha: k });
          g.texto(es13 ? '¹³C' : '¹²C', x, y + 0.5, { size: 9, color: '#fff', weight: 700, align: 'center', alpha: k });
        }
        g.rotulo('vecinos: ¹²C (sin espín) → ningún acoplamiento C–C', 330, 240, { size: 11.5, color: C.texto2, alpha: k });
        g.rotulo('P(vecino ¹³C) ≈ 1,1 % por cada carbono contiguo', 330, 276, { size: 11.5, color: C.ion, alpha: k });
      }
    },
  };
}
