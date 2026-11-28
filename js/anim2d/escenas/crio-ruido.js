// Criosonda: ruido térmico (de Johnson-Nyquist). Una resistencia R a temperatura T genera una tensión de ruido v = √(4 k T R Δf).
// En una sonda de RMN el ruido procede sobre todo de la bobina y del preamplificador, y en menor medida de la muestra. Al enfriar bobina
// y preamplificador baja T y también la resistencia del metal: el ruido total disminuye mientras la señal no cambia. La muestra sigue
// caliente y su contribución se mantiene, lo que limita la ganancia. Contribuciones del diagrama: ilustrativas (ganancia total ≈ 2,3,
// dentro del intervalo de 2 a 3 que indica Bruker para la CryoProbe Prodigy en ¹³C).
import { tramo, suave, lerp, azar, clamp } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear() {
  const T1 = 4.5, T2 = 9.5, T3 = 15, dur = 21;
  const R = azar(29);
  const ruido = Array.from({ length: 900 }, () => (R() + R() + R() + R() + R() + R() - 3) * 0.8);
  const el = Array.from({ length: 22 }, () => ({ x: R(), y: R(), a: R() * 6.283, w: 2 + R() * 3 }));
  // contribuciones al ruido (rms, unidades arbitrarias): caliente y frío
  const CAL = { bobina: 1.0, pre: 0.45, mue: 0.3 }, FRI = { bobina: 0.334, pre: 0.2, mue: 0.3 };
  const tot = (o) => Math.sqrt(o.bobina ** 2 + o.pre ** 2 + o.mue ** 2);
  const G = tot(CAL) / tot(FRI);

  return {
    titulo: 'Ruido térmico: por qué se enfría la sonda',
    dur,
    fases: [
      { t: 0, texto: 'Los electrones de cualquier conductor se agitan con la temperatura. Esa agitación produce en sus extremos una tensión aleatoria: el ruido de Johnson, v = √(4 k T R Δf), que crece con la temperatura T, con la resistencia R y con la anchura de banda Δf.' },
      { t: T1, texto: 'La señal de RMN que induce la muestra en la bobina es de microvoltios. A temperatura ambiente, el ruido de la bobina y del preamplificador es comparable a la señal de un ¹³C diluido: la relación señal/ruido es pequeña.' },
      { t: T2, texto: 'En la criosonda, la bobina y el preamplificador se enfrían con nitrógeno líquido (en Cornell, a 83 K). Baja T y también baja R, porque el cobre conduce mejor en frío: su ruido cae mucho. La muestra sigue a temperatura ambiente y su pequeña contribución se mantiene.' },
      { t: T3, texto: `La señal es la misma y el ruido total es menor: en este esquema, la S/R mejora unas ${num(G, 1)} veces. Bruker indica entre 2 y 3 para el ¹³C con la CryoProbe Prodigy. Si la muestra es conductora (sales), su ruido pesa más y la ganancia baja.` },
    ],
    dibujar(g, t) {
      const C = g.C;
      const kF = suave(tramo(t, T2 + 0.3, T2 + 2.6));             // enfriamiento 0 → 1
      const Tk = lerp(298, 83, kF);
      /* --- conductor con electrones agitados --- */
      g.rect(10, 10, 250, 200, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto(kF < 0.5 ? 'Bobina a temperatura ambiente' : 'Bobina fría', 22, 26, { size: 11, color: C.texto2, weight: 700 });
      const bx = 30, by = 60, bw = 210, bh = 70;
      const col = kF < 0.5 ? C.calor : C.frio;
      g.rect(bx, by, bw, bh, { fill: col, alpha: 0.12 + 0.08 * Math.abs(kF - 0.5) * 2, r: 6, stroke: C.metalOsc });
      for (let i = 0; i < 9; i++) g.linea([[bx + 10 + i * 24, by + 4], [bx + 10 + i * 24, by + bh - 4]], { color: '#b87342', lw: 3, alpha: 0.45 });
      const amp = 9 * Math.sqrt(Tk / 298);
      for (const e of el) {
        const x = bx + 8 + e.x * (bw - 16) + amp * Math.sin(t * e.w * 3 + e.a), y = by + 8 + e.y * (bh - 16) + amp * 0.7 * Math.cos(t * e.w * 2.6 + e.a * 1.7);
        g.electron(clamp(x, bx + 3, bx + bw - 3), clamp(y, by + 3, by + bh - 3), { r: 2.4 });
      }
      g.texto(`T = ${num(Tk, 0)} K`, bx, by + bh + 22, { size: 13, weight: 700, color: col });
      g.texto(`R ${kF > 0.5 ? 'menor' : ''}`, bx + 120, by + bh + 22, { size: 12, color: C.texto2 });
      g.texto('v_ruido = √(4 k T R Δf)', bx, by + bh + 50, { size: 13, weight: 700, color: C.texto });
      /* --- osciloscopio: señal + ruido --- */
      const X0 = 270, W = 360;
      g.rect(X0, 10, W, 200, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('Tensión en la bobina tras el preamplificador', X0 + 12, 26, { size: 11, color: C.texto2, weight: 700 });
      const yc = 118, A = 34;
      const kS = suave(tramo(t, T1, T1 + 1));
      const nAmp = 26 * lerp(tot(CAL), tot(FRI), kF) / tot(CAL);
      const off = Math.floor(t * 40) % 300;
      const pts = [];
      for (let i = 0; i <= 300; i++) {
        const u = i / 300, s = kS * A * Math.exp(-u * 1.6) * Math.sin(u * 52);
        pts.push([X0 + 14 + u * (W - 28), yc - s - nAmp * ruido[(i + off) % 900] * (t < T1 ? 1 : 0.8)]);
      }
      g.linea([[X0 + 14, yc], [X0 + W - 14, yc]], { color: C.rejilla });
      g.linea(pts, { color: C.e, lw: 1.1 });
      if (kS > 0) {
        const s = [];
        for (let i = 0; i <= 150; i++) { const u = i / 150; s.push([X0 + 14 + u * (W - 28), yc - A * Math.exp(-u * 1.6) * Math.sin(u * 52)]); }
        g.linea(s, { color: C.ion, lw: 1.6, alpha: 0.55 * kS });
        g.leyenda([[C.ion, 'señal (FID)'], [C.e, 'señal + ruido']], X0 + 14, 196, { size: 10 });
      }
      /* --- contribuciones al ruido --- */
      g.rect(10, 218, 620, 132, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('Contribuciones al ruido (rms, esquema)', 22, 234, { size: 11, color: C.texto2, weight: 700 });
      const filas = [['Bobina', 'bobina'], ['Preamplificador', 'pre'], ['Muestra (sigue caliente)', 'mue']];
      const k = suave(tramo(t, T1 + 0.5, T1 + 1.5));
      filas.forEach(([n, id], i) => {
        const y = 256 + i * 26, v = lerp(CAL[id], FRI[id], kF);
        g.texto(n, 22, y + 5, { size: 11, color: C.texto, alpha: k });
        g.rect(200, y - 4, 300 * CAL[id], 16, { fill: C.calor, r: 3, alpha: 0.18 * k });
        g.rect(200, y - 4, 300 * v, 16, { fill: id === 'mue' ? C.calor : kF > 0.5 ? C.frio : C.calor, r: 3, alpha: 0.85 * k });
      });
      const ntot = lerp(tot(CAL), tot(FRI), kF);
      g.texto(`Ruido total √(Σ v²): ${num(ntot / tot(CAL) * 100, 0)} %`, 200, 340, { size: 11.5, weight: 700, color: C.texto, alpha: k });
      if (t >= T3) {
        const kk = suave(tramo(t, T3, T3 + 1));
        const Gr = Math.round(G * 10) / 10;
        g.rotulo(`S/R × ${num(Gr, 1)}  ·  tiempo ÷ ${num(Gr * Gr, 1)}`, 525, 340, { size: 12.5, color: C.ok, alpha: kk });
      }
    },
  };
}
