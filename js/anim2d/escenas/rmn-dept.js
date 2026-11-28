// RMN de ¹³C: DEPT. La intensidad de cada tipo de carbono depende del ángulo θ del último pulso de ¹H:
// CH ∝ sen θ · CH₂ ∝ 2 sen θ cos θ · CH₃ ∝ 3 sen θ cos²θ (normalizadas aquí a su máximo); los C cuaternarios no aparecen.
// Se barre θ de 0 a 180° y se detiene en 45°, 90° y 135°. Señales: etilbenceno (δ aproximados).
import { tramo, suave, lerp } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear() {
  const S = [[144.2, 'C'], [128.4, 'CH'], [127.9, 'CH'], [125.7, 'CH'], [28.9, 'CH2'], [15.6, 'CH3']];
  const f = {
    C: () => 0,
    CH: (th) => Math.sin(th),
    CH2: (th) => Math.sin(2 * th),
    CH3: (th) => (3 * Math.sin(th) * Math.cos(th) ** 2) / 1.155,      // máx. de 3 sen θ cos²θ = 2/√3 · … ≈ 1,155
  };
  const T1 = 4, T2 = 10, T3 = 13.2, T4 = 16.4, dur = 20.5;
  const thDe = (t) => {
    if (t < T1) return 0;
    if (t < T2) return Math.PI * suave(tramo(t, T1, T2 - 0.6));
    if (t < T3) return lerp(Math.PI, Math.PI / 4, suave(tramo(t, T2, T2 + 1.2)));
    if (t < T4) return lerp(Math.PI / 4, Math.PI / 2, suave(tramo(t, T3, T3 + 1)));
    return lerp(Math.PI / 2, (3 * Math.PI) / 4, suave(tramo(t, T4, T4 + 1)));
  };
  const COL = { C: 'tenue', CH: 'm0', CH2: 'm1', CH3: 'm2' };

  return {
    titulo: 'DEPT: el signo de cada carbono depende de θ',
    dur,
    fases: [
      { t: 0, texto: 'El DEPT transfiere polarización de los ¹H a los ¹³C unidos a ellos. Tras una serie de pulsos sobre ambos núcleos, un último pulso de ¹H de ángulo θ decide con qué intensidad y signo aparece cada tipo de carbono.' },
      { t: T1, texto: 'Al variar θ: CH ∝ sen θ, CH₂ ∝ sen 2θ, CH₃ ∝ 3 sen θ cos²θ. Los carbonos cuaternarios, sin H, no reciben polarización y no aparecen nunca.' },
      { t: T2, texto: 'DEPT-45 (θ = 45°): CH, CH₂ y CH₃ aparecen todos positivos.' },
      { t: T3, texto: 'DEPT-90 (θ = 90°): sen 2θ y cos θ se anulan; solo quedan los CH.' },
      { t: T4, texto: 'DEPT-135 (θ = 135°): CH y CH₃ positivos, CH₂ negativos. Con DEPT-90 y DEPT-135 se clasifica cada carbono; el cuaternario se reconoce porque solo está en el espectro normal.' },
    ],
    dibujar(g, t) {
      const C = g.C, th = thDe(t), deg = (th * 180) / Math.PI;
      const col = (tp) => (COL[tp] === 'tenue' ? C.tenue : C.m[+COL[tp][1]]);
      /* --- secuencia (esquema) --- */
      g.rect(10, 10, 620, 74, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('¹H', 24, 34, { size: 11.5, weight: 700 }); g.texto('¹³C', 24, 66, { size: 11.5, weight: 700 });
      g.linea([[54, 40], [610, 40]], { color: C.tenue }); g.linea([[54, 72], [610, 72]], { color: C.tenue });
      const pul = (x, y, w, h, l, c) => { g.rect(x, y - h, w, h, { fill: c }); g.texto(l, x + w / 2, y - h - 7, { size: 9, color: C.texto2, align: 'center' }); };
      pul(80, 40, 8, 18, '90°', C.acento); pul(170, 40, 14, 18, '180°', C.acento); pul(260, 40, 8 + 6 * (th / Math.PI), 18, `θ = ${num(deg, 0)}°`, C.foton);
      pul(170, 72, 8, 18, '90°', C.ion); pul(260, 72, 14, 18, '180°', C.ion);
      for (let x = 290; x < 600; x += 8) g.rect(x, 26, 5, 14, { fill: C.acento, alpha: 0.35 });
      g.texto('desacoplamiento', 440, 20, { size: 9, color: C.tenue, align: 'center' });
      const fid = []; for (let i = 0; i <= 150; i++) { const u = i / 150; fid.push([290 + u * 310, 64 - 8 * Math.exp(-u * 3) * Math.sin(u * 60)]); }
      g.linea(fid, { color: C.e, lw: 1 });
      g.texto('τ = 1/(2J)', 125, 52, { size: 9, color: C.tenue, align: 'center' }); g.texto('τ', 220, 52, { size: 9, color: C.tenue, align: 'center' });

      /* --- curvas de intensidad frente a θ --- */
      const X = 50, Wc = 230, Yc = 210, Hc = 90;
      g.rect(10, 92, 290, 258, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('Intensidad frente a θ', 22, 108, { size: 11, color: C.texto2, weight: 700 });
      const pxT = (a) => X + (a / Math.PI) * Wc, pyI = (v) => Yc - v * Hc;
      g.linea([[X, Yc], [X + Wc, Yc]], { color: C.tenue }); g.linea([[X, Yc - Hc - 6], [X, Yc + Hc + 6]], { color: C.tenue });
      for (const a of [45, 90, 135, 180]) { const x = pxT((a * Math.PI) / 180); g.linea([[x, Yc - Hc], [x, Yc + Hc]], { color: C.rejilla, dash: [3, 3] }); g.texto(`${a}°`, x, Yc + Hc + 16, { size: 9.5, color: C.tenue, align: 'center' }); }
      g.texto('+', X - 10, Yc - Hc + 4, { size: 11, color: C.tenue, align: 'center' }); g.texto('−', X - 10, Yc + Hc - 4, { size: 11, color: C.tenue, align: 'center' });
      for (const tp of ['CH', 'CH2', 'CH3']) {
        const pts = Array.from({ length: 91 }, (_, i) => { const a = (i / 90) * Math.PI; return [pxT(a), pyI(f[tp](a))]; });
        g.linea(pts, { color: col(tp), lw: 2 });
      }
      g.linea([[X, Yc], [X + Wc, Yc]], { color: C.tenue, lw: 2.5, dash: [2, 3] });
      g.leyenda([[col('CH'), 'CH'], [col('CH2'), 'CH₂'], [col('CH3'), 'CH₃'], [C.tenue, 'C']], 26, 336, { size: 10 });
      if (t >= T1) { const x = pxT(th); g.linea([[x, Yc - Hc - 4], [x, Yc + Hc + 4]], { color: C.foton, lw: 2 }); for (const tp of ['CH', 'CH2', 'CH3']) g.circulo(x, pyI(f[tp](th)), 4.5, { fill: col(tp) }); }

      /* --- espectro resultante --- */
      const X0 = 310, W = 320, sx = X0 + 16, sw = W - 32, yb = 222, hm = 82;
      g.rect(X0, 92, W, 258, { fill: C.panel, stroke: C.linea, r: 8 });
      const nom = Math.abs(deg - 45) < 1 ? 'DEPT-45' : Math.abs(deg - 90) < 1 ? 'DEPT-90' : Math.abs(deg - 135) < 1 ? 'DEPT-135' : `θ = ${num(deg, 0)}°`;
      g.texto(t < T1 ? 'Espectro DEPT' : nom, X0 + 12, 108, { size: 11, color: C.texto2, weight: 700 });
      const px = (d) => sx + ((160 - d) / 160) * sw;
      g.linea([[sx, yb], [sx + sw, yb]], { color: C.tenue });
      for (let d = 0; d <= 160; d += 40) g.texto(String(d), px(d), 334, { size: 9.5, color: C.tenue, align: 'center' });
      g.texto('δ (ppm)', sx + sw, 346, { size: 9, color: C.tenue, align: 'right' });
      for (const [d, tp] of S) {
        const v = f[tp](th) * 0.95;
        if (tp === 'C') { g.linea([[px(d), yb], [px(d), yb - 4]], { color: C.tenue, lw: 2, dash: [2, 2] }); g.texto('C (no aparece)', px(d), yb + 14, { size: 9, color: C.tenue, align: 'center' }); continue; }
        g.linea([[px(d), yb], [px(d), yb - v * hm]], { color: col(tp), lw: 3 });
        if (tp !== 'CH' || d === 125.7) g.texto(tp.replace('2', '₂').replace('3', '₃'), px(d), v >= 0 ? yb - v * hm - 10 : yb - v * hm + 12, { size: 10, color: col(tp), weight: 700, align: 'center' });
      }
    },
  };
}
