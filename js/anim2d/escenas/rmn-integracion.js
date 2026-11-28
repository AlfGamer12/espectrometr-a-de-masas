// RMN: integración. Espectro de ¹H del acetato de etilo (esquema a 100 MHz para que se vean los multipletes): el área de cada señal
// es proporcional al número de H, no su altura. La curva integral se dibuja de izquierda a derecha; la altura de cada escalón se mide
// y las relaciones se escalan hasta enteros que sumen los 8 H de C₄H₈O₂.
import { tramo, suave, clamp } from '../dibujo.js';
import { num, multiplete } from './rmn-util.js';

export default function crear() {
  const mhz = 100, w = 0.9 / mhz;                    // semianchura en ppm
  const G = [[4.12, 2, [{ n: 3, J: 7.1 }], 'OCH₂', 'q'], [2.05, 3, [], 'CH₃CO', 's'], [1.26, 3, [{ n: 2, J: 7.1 }], 'CH₃', 't']];
  const L = G.flatMap(([d, n, gr], gi) => multiplete(gr).map(([hz, a]) => [d + hz / mhz, a * n, gi]));
  const dA = 4.8, dB = 0.6, X0 = 30, W = 580, yb = 300, H = 210;
  const px = (d) => X0 + ((dA - d) / (dA - dB)) * W;
  const N = 900;
  const espec = (d) => L.reduce((s, [c, a]) => s + a / (Math.PI * w * (1 + ((d - c) / w) ** 2)), 0);
  const ds = Array.from({ length: N + 1 }, (_, i) => dA - ((dA - dB) * i) / N);
  const ys = ds.map(espec);
  const ymax = Math.max(...ys);
  // integral acumulada (de izquierda a derecha)
  const acum = [0];
  for (let i = 1; i <= N; i++) acum.push(acum[i - 1] + ((ys[i] + ys[i - 1]) / 2) * ((dA - dB) / N));
  const total = acum[N];
  const hInt = 150;                                       // altura total de la curva integral (px)
  const T1 = 4.5, T2 = 9, T3 = 13, dur = 19;
  const alturas = [2, 3, 3].map((n) => (n / 8) * hInt);   // escalones (px)
  const mm = [24, 36, 36];                                // «lectura con regla» en mm (∝ alturas)

  return {
    titulo: 'Integración de un espectro de ¹H',
    dur,
    fases: [
      { t: 0, texto: 'Acetato de etilo, C₄H₈O₂. La altura de un pico no indica cuántos H hay: el cuadruplete del OCH₂ reparte su área entre cuatro líneas y sus picos son más bajos que el singlete, aunque tenga 2 H frente a 3.' },
      { t: T1, texto: 'Lo que es proporcional al número de H es el área. La curva integral la acumula de izquierda a derecha: sube al cruzar cada señal y queda plana entre ellas.' },
      { t: T2, texto: `Se mide la altura de cada escalón: ${mm.join(', ')} mm (o el valor numérico que da el programa).` },
      { t: T3, texto: `Se divide por el menor: ${mm.map((m) => num(m / mm[0], 2)).join(' : ')}. Para obtener enteros se multiplica por 2: 2 : 3 : 3, que suman 8, los H de la fórmula.` },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      // espectro, con las áreas sombreadas en la primera fase
      const pts = ds.map((d, i) => [px(d), yb - (ys[i] / ymax) * H * 0.92]);
      const kA = suave(tramo(t, 1.5, 2.5)) * (1 - suave(tramo(t, T2, T2 + 1)));
      if (kA > 0) G.forEach(([d, , gr], gi) => {
        const span = (multiplete(gr).at(-1)[0] - multiplete(gr)[0][0]) / mhz / 2 + 0.08;
        const seg = pts.filter((_, i) => ds[i] <= d + span && ds[i] >= d - span);
        g.linea([[seg[0][0], yb], ...seg, [seg.at(-1)[0], yb]], { fill: C.m[gi], alpha: kA * 0.35, cerrar: true });
      });
      g.linea(pts, { color: C.texto, lw: 1.2 });
      g.linea([[X0, yb], [X0 + W, yb]], { color: C.tenue, lw: 1 });
      for (let d = 1; d <= 4.5; d += 0.5) g.texto(num(d, 1), px(d), yb + 13, { size: 10, color: C.tenue, align: 'center' });
      g.texto('δ (ppm)', X0 + W, yb + 30, { size: 9.5, color: C.tenue, align: 'right' });
      G.forEach(([d, n, , lab, m], gi) => {
        const top = yb - (espec(d + (m === 'q' ? 3.55 / mhz : m === 't' ? 0 : 0)) / ymax) * H * 0.92;
        g.texto(`${lab} (${m})`, px(d), Math.max(30, top - 12), { size: 10.5, color: C.m[gi], weight: 700, align: 'center' });
      });
      // curva integral
      const kI = tramo(t, T1, T2 - 0.6);
      if (kI > 0) {
        const nI = Math.round(N * kI);
        const yI0 = yb - 20;
        const q = [];
        for (let i = 0; i <= nI; i++) q.push([px(ds[i]), yI0 - (acum[i] / total) * hInt]);
        g.linea(q, { color: C.ok, lw: 2 });
      }
      // medida de los escalones
      const kM = suave(tramo(t, T2, T2 + 1));
      if (kM > 0) {
        // mesetas de la curva integral antes y después de cada señal
        const yInt = (d) => { const i = Math.round(((dA - d) / (dA - dB)) * N); return yb - 20 - (acum[Math.max(0, Math.min(N, i))] / total) * hInt; };
        const mes = [4.65, 3.0, 1.65, 0.75].map(yInt), xs = [3.75, 1.8, 0.95].map(px);
        G.forEach((_, gi) => {
          const xm = xs[gi], y0 = mes[gi], y1 = mes[gi + 1];
          g.linea([[xm - 40, y0], [xm + 6, y0]], { color: C.m[gi], lw: 1, dash: [3, 3], alpha: kM });
          g.linea([[xm, y0], [xm, y1]], { color: C.m[gi], lw: 2, alpha: kM });
          g.linea([[xm - 5, y0], [xm + 5, y0]], { color: C.m[gi], lw: 2, alpha: kM });
          g.linea([[xm - 5, y1], [xm + 5, y1]], { color: C.m[gi], lw: 2, alpha: kM });
          g.rotulo(`${mm[gi]} mm`, xm + 30, (y0 + y1) / 2, { size: 10.5, color: C.m[gi], alpha: kM });
        });
      }
      // aritmética
      const kR = suave(tramo(t, T3, T3 + 1));
      if (kR > 0) {
        const bx = 110;
        g.rect(bx, 26, 248, 92, { fill: C.vacio, stroke: C.linea, r: 6, alpha: kR });
        g.texto(`${mm.join(' : ')}`, bx + 14, 46, { size: 12, color: C.texto, weight: 600, alpha: kR, mono: true });
        g.texto(`= ${mm.map((m) => num(m / mm[0], 1)).join(' : ')}`, bx + 14, 66, { size: 12, color: C.texto, weight: 600, alpha: clamp(kR * 1.5 - 0.2), mono: true });
        g.texto('= 2 : 3 : 3  →  8 H (C₄H₈O₂)', bx + 14, 88, { size: 12, color: C.ok, weight: 700, alpha: clamp(kR * 2 - 0.8), mono: true });
        g.texto('OCH₂ 2H · CH₃CO 3H · CH₃ 3H', bx + 14, 106, { size: 10.5, color: C.texto2, alpha: clamp(kR * 2 - 0.8) });
      }
    },
  };
}
