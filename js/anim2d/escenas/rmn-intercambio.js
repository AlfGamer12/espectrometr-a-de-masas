// RMN: intercambio químico del OH (etanol) y prueba del D₂O.
// Las formas de línea se calculan con las ecuaciones de Bloch-McConnell para intercambio entre n sitios: el OH (acoplado a los dos H del
// CH₂, J = 5 Hz) es un triplete cuyos componentes se intercambian al saltar el protón de una molécula a otra; el CH₂ (cuadruplete por el
// CH₃, J = 7 Hz, y doblete por el OH) pierde el doblete del OH. k (s⁻¹) recorre de 0,3 a 2000 de forma logarítmica.
import { tramo, suave, lerp } from '../dibujo.js';
import { num, pascal } from './rmn-util.js';

/** Forma de línea con intercambio: frecuencias w (Hz), poblaciones p, constante k (s⁻¹), anchura natural r (s⁻¹). Devuelve f(ν). */
function forma(w, p, k, r) {
  const n = w.length;
  return (nu) => {
    // A = i·2π(ν − w) + r − K ; K_ij = k p_i (i ≠ j), K_jj = −k(1 − p_j)
    const re = [], im = [];
    for (let i = 0; i < n; i++) {
      re.push([]); im.push([]);
      for (let j = 0; j < n; j++) {
        const K = i === j ? -k * (1 - p[j]) : k * p[i];
        re[i].push((i === j ? r : 0) - K);
        im[i].push(i === j ? 2 * Math.PI * (nu - w[i]) : 0);
      }
    }
    const br = p.slice(), bi = p.map(() => 0);
    // eliminación gaussiana compleja
    for (let c = 0; c < n; c++) {
      const dr = re[c][c], di = im[c][c], dd = dr * dr + di * di;
      for (let i = c + 1; i < n; i++) {
        const fr = (re[i][c] * dr + im[i][c] * di) / dd, fi = (im[i][c] * dr - re[i][c] * di) / dd;
        for (let j = c; j < n; j++) { const ar = re[c][j], ai = im[c][j]; re[i][j] -= fr * ar - fi * ai; im[i][j] -= fr * ai + fi * ar; }
        const ar = br[c], ai = bi[c]; br[i] -= fr * ar - fi * ai; bi[i] -= fr * ai + fi * ar;
      }
    }
    const xr = new Array(n).fill(0), xi = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let sr = br[i], si = bi[i];
      for (let j = i + 1; j < n; j++) { sr -= re[i][j] * xr[j] - im[i][j] * xi[j]; si -= re[i][j] * xi[j] + im[i][j] * xr[j]; }
      const dr = re[i][i], di = im[i][i], dd = dr * dr + di * di;
      xr[i] = (sr * dr + si * di) / dd; xi[i] = (si * dr - sr * di) / dd;
    }
    return xr.reduce((s, v) => s + v, 0);
  };
}

export default function crear() {
  const JOH = 5, JCH = 7, r = 2.5;
  const TK = 4, TR = 11, TD = 14.5, dur = 22;
  const kDe = (t) => 0.3 * Math.pow(2000 / 0.3, tramo(t, TK, TR));

  function grafico(g, x, y, w, h, f, rango, color, titulo, alpha = 1) {
    const C = g.C;
    g.rect(x, y, w, h, { fill: C.vacio, stroke: C.linea, r: 5, alpha });
    g.texto(titulo, x + 8, y + 12, { size: 10.5, color: C.texto2, weight: 700, alpha });
    const n = 220, vals = [];
    for (let i = 0; i <= n; i++) vals.push(f(rango - (2 * rango * i) / n));
    const mx = Math.max(...vals, 1e-9);
    const pts = vals.map((v, i) => [x + 8 + ((w - 16) * i) / n, y + h - 12 - (v / mx) * (h - 34)]);
    g.linea(pts, { color, lw: 1.5, alpha });
    g.linea([[x + 8, y + h - 12], [x + w - 8, y + h - 12]], { color: C.tenue, lw: 0.8, alpha });
  }

  return {
    titulo: 'Intercambio de protones y prueba del D₂O',
    dur,
    fases: [
      { t: 0, texto: 'Los protones de los grupos OH saltan de una molécula a otra (y al agua de la muestra), catalizados por trazas de ácido o de base. Cada salto lleva el protón a un entorno con otros vecinos.' },
      { t: TK, texto: 'Si el intercambio es lento (pocas veces por segundo), el OH «ve» los dos H del CH₂ y da un triplete (³J ≈ 5 Hz); el CH₂ se acopla con el CH₃ y con el OH. Así se observa en DMSO-d₆ o en muestras muy puras.' },
      { t: TK + 3.2, texto: 'Al acelerarse el intercambio, el OH cambia de vecinos antes de que su acoplamiento pueda medirse: las líneas se ensanchan y se funden en una sola señal promedio.' },
      { t: TR, texto: 'Con intercambio rápido —lo habitual en CDCl₃— el OH es un singlete, a menudo ancho, y el CH₂ es un cuadruplete limpio: el acoplamiento con el OH ha desaparecido.' },
      { t: TD, texto: 'Prueba del D₂O: se añaden unas gotas de D₂O y se agita. El intercambio sustituye los OH por OD; la señal del OH desaparece del espectro y aparece la del HOD, hacia 4,7–4,8 ppm.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      /* --- moléculas --- */
      g.rect(10, 10, 300, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      const kD = suave(tramo(t, TD, TD + 1.5)), kS = suave(tramo(t, TD + 1.5, TD + 4));
      g.texto(t < TD ? 'Etanol: el H del OH se intercambia' : 'Se añade D₂O', 22, 28, { size: 11, color: C.texto2, weight: 700 });
      const mols = [[90, 92], [220, 128], [110, 218], [228, 262]];
      const vel = t < TK ? 0.6 : t < TD ? lerp(0.25, 1.8, tramo(t, TK, TR)) : 1.2;
      mols.forEach(([x, y], i) => {
        g.linea([[x - 50, y], [x - 22, y], [x, y]], { color: C.metalOsc, lw: 2.4 });
        g.circulo(x - 50, y, 9, { fill: C.metalOsc }); g.circulo(x - 22, y, 9, { fill: C.metalOsc });
        g.texto('CH₃', x - 50, y + 20, { size: 9, color: C.tenue, align: 'center' }); g.texto('CH₂', x - 22, y + 20, { size: 9, color: C.tenue, align: 'center' });
        g.circulo(x, y, 9, { fill: C.mal }); g.texto('O', x, y + 0.5, { size: 9.5, color: '#fff', weight: 700, align: 'center' });
        // protón del OH: salta periódicamente a la molécula siguiente
        const fase = (t * vel + i * 0.37) % 1, dest = mols[(i + 1) % mols.length];
        const salto = suave(tramo(fase, 0.75, 1));
        const hx = lerp(x + 16, dest[0] + 16, salto), hy = lerp(y - 10, dest[1] - 10, salto) - Math.sin(salto * Math.PI) * 18;
        const esD = kS > 0 && (i + Math.floor(t * 2)) % 4 < 1 + Math.round(kS * 3);
        g.circulo(hx, hy, 6, { fill: esD ? C.anion : C.ion });
        g.texto(esD ? 'D' : 'H', hx, hy + 0.5, { size: 8.5, color: '#fff', weight: 700, align: 'center' });
      });
      if (kD > 0) {
        // gotas de D₂O
        for (let i = 0; i < 4; i++) { const yy = lerp(-10, 300, tramo(t, TD + i * 0.3, TD + 1.4 + i * 0.3)); if (yy < 300) g.gota(60 + i * 60, yy, 7, { alpha: kD * 0.9 }); }
        g.rotulo('R–OH + D₂O ⇄ R–OD + HOD', 160, 324, { size: 10.5, color: C.anion, alpha: kD });
      }
      g.leyenda([[C.ion, 'H intercambiable'], [C.anion, 'D']], 22, 342, { size: 9.5 });

      /* --- espectros --- */
      const X0 = 320, W = 310;
      g.rect(X0, 10, W, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < TD) {
        const k = kDe(t);
        g.texto(`velocidad de intercambio k ≈ ${k < 10 ? num(k, 1) : num(k, 0)} s⁻¹`, X0 + 12, 28, { size: 11, color: C.acento, weight: 700 });
        // OH: triplete por los dos H del CH₂; sus componentes se intercambian
        const fOH = forma([-JOH, 0, JOH], [0.25, 0.5, 0.25], k, r);
        grafico(g, X0 + 12, 42, W - 24, 130, fOH, 16, C.ion, 'OH (zoom ±16 Hz)');
        // CH₂: cuadruplete (CH₃) × doblete (OH) con intercambio entre los dos estados del OH
        const q = pascal(3);
        const fq = q.map((c, i) => [c / 8, forma([(i - 1.5) * JCH - JOH / 2, (i - 1.5) * JCH + JOH / 2], [0.5, 0.5], k, r)]);
        grafico(g, X0 + 12, 186, W - 24, 130, (nu) => fq.reduce((s, [c, f]) => s + c * f(nu), 0), 22, C.e, 'CH₂ (zoom ±22 Hz)');
        const reg = k < 3 ? 'lento: triplete y doblete de cuadrupletes' : k < 60 ? 'intermedio: líneas anchas que se funden' : 'rápido: singlete y cuadruplete';
        g.texto(`Intercambio ${reg}`, X0 + 12, 334, { size: 10.5, color: C.texto2, weight: 600 });
      } else {
        g.texto('Espectro de ¹H del etanol (CDCl₃)', X0 + 12, 28, { size: 11, color: C.texto2, weight: 700 });
        const xa = X0 + 18, xb = X0 + W - 18, yb = 270, X = (d) => xa + ((6 - d) / 6) * (xb - xa);
        g.linea([[xa, yb], [xb, yb]], { color: C.tenue, lw: 1 });
        for (let d = 0; d <= 6; d++) g.texto(String(d), X(d), yb + 13, { size: 10, color: C.tenue, align: 'center' });
        g.texto('δ (ppm)', xb, yb + 28, { size: 9.5, color: C.tenue, align: 'right' });
        const multi = (d, n, alto, col, alpha = 1) => { const c = pascal(n), m = Math.max(...c); c.forEach((v, i) => g.linea([[X(d) + (i - n / 2) * 5, yb], [X(d) + (i - n / 2) * 5, yb - (v / m) * alto]], { color: col, lw: 2, alpha })); };
        multi(3.72, 3, 70, C.e); multi(1.25, 2, 130, C.e);
        g.texto('CH₂', X(3.72), yb - 84, { size: 10, color: C.texto2, align: 'center' }); g.texto('CH₃', X(1.25), yb - 144, { size: 10, color: C.texto2, align: 'center' });
        const aOH = 1 - kS;
        g.linea([[X(2.6), yb], [X(2.6), yb - 60 * aOH]], { color: C.ion, lw: 4, alpha: Math.max(0.05, aOH) });
        g.texto('OH', X(2.6), yb - 60 * aOH - 12, { size: 10, color: C.ion, weight: 700, align: 'center', alpha: Math.max(0.15, aOH) });
        g.linea([[X(4.75), yb], [X(4.75), yb - 60 * kS]], { color: C.anion, lw: 4, alpha: kS });
        g.texto('HOD', X(4.75), yb - 60 * kS - 12, { size: 10, color: C.anion, weight: 700, align: 'center', alpha: kS });
        if (kS > 0.6) g.texto('la señal del OH desaparece', X0 + 12, 312, { size: 11, color: C.ion, weight: 700, alpha: kS });
      }
    },
  };
}
