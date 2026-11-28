// Criosonda: de la ganancia en señal/ruido al ahorro de tiempo. Al promediar NS transitorios, S/R ∝ √NS ∝ √t. Si la sonda multiplica la
// S/R de cada transitorio por g, la misma S/R final se alcanza en t/g²: g = 2 → 4 veces menos tiempo; g = 3 → 9 veces menos
// (Bruker: g = 2 a 3 para los núcleos X de la CryoProbe Prodigy BBO). Ejemplo: un ¹³C de 8 h con sonda a temperatura ambiente.
import { tramo, suave, lerp, azar, clamp } from '../dibujo.js';
import { num, lor } from './rmn-util.js';

export default function crear(p = {}) {
  const horas = p.horas || 8;
  const T1 = 5, T2 = 10.5, T3 = 15.5, dur = 22;
  const R = azar(41);
  const ruido = Array.from({ length: 301 }, () => (R() + R() + R() + R() - 2) * 0.9);
  const hm = (h) => (h >= 1 ? `${num(h, h < 10 && h % 1 ? 1 : 0)} h` : `${num(h * 60, 0)} min`);

  return {
    titulo: 'Ganancia de señal/ruido y ahorro de tiempo',
    dur,
    fases: [
      { t: 0, texto: 'Al sumar transitorios, la señal crece con su número y el ruido con su raíz cuadrada: la relación señal/ruido aumenta como √NS, es decir, como la raíz del tiempo de medida. Para triplicarla hacen falta nueve veces más transitorios.' },
      { t: T1, texto: 'Una criosonda multiplica por g la S/R de cada transitorio. Su curva está g veces más arriba: alcanza la misma S/R en un tiempo g² veces menor. Con g = 2, cuatro veces menos; con g = 3, nueve veces menos.' },
      { t: T2, texto: `Ejemplo: un espectro de ¹³C que con la sonda a temperatura ambiente necesita ${horas} horas se obtiene en ${hm(horas / 4)} con g = 2 o en ${hm(horas / 9)} con g = 3 (Bruker indica entre 2 y 3 para la CryoProbe Prodigy BBO).` },
      { t: T3, texto: 'Visto de otro modo: en el mismo tiempo, la criosonda da un espectro con g veces menos ruido. Las señales débiles, como las de los carbonos cuaternarios, salen del ruido.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      if (t < T2) {
        g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
        const gx = 70, gw = 520, gy = 300, gh = 250, tMax = 9;
        const X = (tt) => gx + (tt / tMax) * gw, Y = (s) => gy - (s / 3.3) * gh;
        g.linea([[gx, gy - gh - 6], [gx, gy], [gx + gw + 6, gy]], { color: C.tenue, lw: 1.2 });
        g.texto('S/R', gx - 10, gy - gh, { size: 11, color: C.tenue, align: 'right' });
        g.texto('tiempo de medida (∝ NS)', gx + gw, gy + 26, { size: 10.5, color: C.tenue, align: 'right' });
        for (let k = 0; k <= 9; k++) g.texto(String(k), X(k), gy + 13, { size: 9.5, color: C.tenue, align: 'center' });
        const curva = (gan, col, lw, k) => g.linea(Array.from({ length: 121 }, (_, i) => { const tt = (i / 120) * tMax; return [X(tt), Y(clamp(gan * Math.sqrt(tt / 9) * 1, 0, 3.3))]; }), { color: col, lw, alpha: k });
        const k0 = suave(tramo(t, 0.3, 1.5));
        curva(1, C.texto2, 2.2, k0);
        g.texto('sonda a temperatura ambiente', X(9) - 4, Y(1) + 16, { size: 10.5, color: C.texto2, align: 'right', weight: 700, alpha: k0 });
        // NS × 9 → S/R × 3
        if (t < T1) {
          const k = suave(tramo(t, 1.8, 3));
          g.circulo(X(1), Y(1 / 3), 4, { fill: C.texto2, alpha: k }); g.circulo(X(9), Y(1), 4, { fill: C.texto2, alpha: k });
          g.rotulo('t', X(1), Y(1 / 3) - 16, { size: 10, alpha: k }); g.rotulo('9 t → S/R × 3', X(9) - 30, Y(1) - 18, { size: 10, alpha: k });
          return;
        }
        const k1 = suave(tramo(t, T1, T1 + 1)), k2 = suave(tramo(t, T1 + 1.5, T1 + 2.5));
        curva(2, C.acento, 2.2, k1); curva(3, C.ion, 2.4, k2);
        g.texto('criosonda, g = 2', X(9) - 4, Y(2) + 16, { size: 10.5, color: C.acento, align: 'right', weight: 700, alpha: k1 });
        g.texto('criosonda, g = 3', X(9) - 4, Y(3) + 16, { size: 10.5, color: C.ion, align: 'right', weight: 700, alpha: k2 });
        // misma S/R (= 1): tiempos 9, 9/4, 1
        const ky = suave(tramo(t, T1 + 2.6, T1 + 3.4));
        g.linea([[gx, Y(1)], [gx + gw, Y(1)]], { color: C.foton, lw: 1.4, dash: [5, 4], alpha: ky });
        for (const [tt, col, lab] of [[9, C.texto2, 't'], [9 / 4, C.acento, 't/4'], [1, C.ion, 't/9']]) {
          g.linea([[X(tt), Y(1)], [X(tt), gy]], { color: col, lw: 1.2, dash: [3, 3], alpha: ky });
          g.circulo(X(tt), Y(1), 4.5, { fill: col, alpha: ky });
          g.rotulo(lab, X(tt), gy - 14, { size: 10.5, color: col, alpha: ky });
        }
        g.texto('misma S/R', gx + 6, Y(1) - 8, { size: 10, color: C.foton, weight: 700, alpha: ky });
        return;
      }
      if (t < T3) {
        // relojes: horas necesarias con cada sonda
        g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
        g.texto(`Mismo espectro de ¹³C, misma S/R`, 30, 36, { size: 13, weight: 700, color: C.texto });
        const filas = [['Sonda a temperatura ambiente', horas, C.texto2], ['CryoProbe, g = 2', horas / 4, C.acento], ['CryoProbe, g = 3', horas / 9, C.ion]];
        filas.forEach(([n, h, col], i) => {
          const y = 96 + i * 82, k = suave(tramo(t, T2 + 0.3 + i * 0.7, T2 + 1.3 + i * 0.7));
          g.texto(n, 30, y, { size: 12, weight: 600, color: C.texto, alpha: Math.max(0.3, k) });
          g.rect(30, y + 14, 520, 24, { fill: C.rejilla, r: 5 });
          g.rect(30, y + 14, 520 * (h / horas) * k, 24, { fill: col, r: 5, alpha: 0.85 });
          g.texto(hm(h), 40 + 520 * (h / horas) * k, y + 27, { size: 12.5, weight: 700, color: col, alpha: k });
        });
        g.texto('tiempo ∝ 1/g²', 30, 336, { size: 11, color: C.tenue });
        return;
      }
      // mismo tiempo: espectros con ruido 1 y 1/3
      const k = suave(tramo(t, T3, T3 + 0.8));
      const picos = [[0.12, 0.35], [0.3, 0.42], [0.42, 1], [0.44, 0.9], [0.52, 0.6], [0.72, 0.8], [0.86, 0.75], [0.875, 0.8]];
      for (const [j, nom, s, col] of [[0, `Temperatura ambiente · ${horas} h`, 1, C.texto2], [1, `CryoProbe (g = 3) · ${horas} h`, 1 / 3, C.ion]]) {
        const y0 = 14 + j * 170, X = 30, W = 580, yb = y0 + 140;
        g.rect(10, y0 - 4, 620, 162, { fill: C.panel, stroke: C.linea, r: 8, alpha: k });
        g.texto(nom, 24, y0 + 10, { size: 11, weight: 700, color: col, alpha: k });
        const pts = [];
        for (let i = 0; i <= 300; i++) {
          const u = i / 300; let v = 0;
          for (const [c, a] of picos) v += a * lor(u, c, 0.0035);
          pts.push([X + u * W, yb - clamp(v * 0.45 + ruido[i] * 0.1 * s, -0.15, 1.05) * 110]);   // misma escala de señal; ruido × 1/g
        }
        g.linea([[X, yb], [X + W, yb]], { color: C.rejilla, alpha: k });
        g.linea(pts, { color: C.texto, lw: 1.1, alpha: k });
      }
      void lerp;
    },
  };
}
