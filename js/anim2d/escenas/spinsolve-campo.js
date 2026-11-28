// Spinsolve: 80 frente a 400 MHz. La escala δ (ppm) no depende del campo, pero en hercios 1 ppm vale ν₀/10⁶: 80 Hz a 80 MHz y 400 Hz
// a 400 MHz. J (Hz) no cambia: los multipletes ocupan cinco veces más ppm a 80 MHz, se acercan entre sí y, cuando Δν/J es pequeño,
// aparecen efectos de segundo orden. Espectros exactos (diagonalización del hamiltoniano de espín) del fragmento –OCH₂CH₂CH₂CH₃ del
// acetato de butilo (δ y J de bibliografía redondeados). Sensibilidad: S/R ∝ B₀^{3/2} (orientativo; la sonda también influye).
import { tramo, suave, clamp } from '../dibujo.js';
import { num, lor } from './rmn-util.js';

/* --- hamiltoniano de espín (mismo método que la simulación del equipo) --- */
function jacobi(a) {
  const n = a.length, V = a.map((_, i) => a.map((__, j) => (i === j ? 1 : 0)));
  for (let sw = 0; sw < 60; sw++) {
    let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
    if (off < 1e-18) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-14) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
    }
  }
  return { w: a.map((r, i) => r[i]), V };
}
function lineas(grupos, Jg, SF) {
  const nu = [], gr = [];
  grupos.forEach(([d, n], g) => { for (let k = 0; k < n; k++) { nu.push(d * SF); gr.push(g); } });
  const n = nu.length, J = nu.map(() => nu.map(() => 0));
  for (const [a, b, j] of Jg) for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) if (gr[p] === a && gr[q] === b) { J[p][q] = j; J[q][p] = j; }
  const cnt = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  const bl = Array.from({ length: n + 1 }, () => []); for (let s = 0; s < 1 << n; s++) bl[cnt(s)].push(s);
  const eig = bl.map((st) => {
    const idx = new Map(st.map((s, i) => [s, i])), H = st.map(() => st.map(() => 0));
    st.forEach((s, i) => {
      let d = 0;
      for (let p = 0; p < n; p++) { const mp = (s >> p) & 1 ? 0.5 : -0.5; d += nu[p] * mp; for (let q = p + 1; q < n; q++) d += J[p][q] * mp * ((s >> q) & 1 ? 0.5 : -0.5); }
      H[i][i] = d;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (!J[p][q] || ((s >> p) & 1) === ((s >> q) & 1)) continue; H[i][idx.get(s ^ (1 << p) ^ (1 << q))] += J[p][q] / 2; }
    });
    return { st, idx, ...jacobi(H) };
  });
  const out = [], norm = 2 ** (n - 1);
  for (let m = n; m >= 1; m--) {
    const A = eig[m], B = eig[m - 1];
    for (let i = 0; i < A.st.length; i++) {
      const w = new Float64Array(B.st.length);
      A.st.forEach((s, k) => { const c = A.V[k][i]; if (!c) return; for (let p = 0; p < n; p++) if ((s >> p) & 1) w[B.idx.get(s ^ (1 << p))] += c; });
      for (let j = 0; j < B.st.length; j++) { let a = 0; for (let k = 0; k < B.st.length; k++) a += B.V[k][j] * w[k]; const I = (a * a) / norm; if (I > 1e-4) out.push([(A.w[i] - B.w[j]) / SF, I]); }
    }
  }
  return out;                                                   // [δ (ppm), intensidad]
}

export default function crear(p = {}) {
  const T1 = 6, T2 = 12.5, T3 = 20, dur = 26;
  const BUT = [[4.06, 2], [1.61, 2], [1.38, 2], [0.93, 3]], JB = [[0, 1, 6.7], [1, 2, 7.4], [2, 3, 7.4]];
  const cache = {};
  const esp = (mhz) => (cache[mhz] ||= lineas(BUT, JB, mhz));
  const J = 7.4, dd = 1.61 - 1.38;

  function traza(g, L, mhz, x, y, w, h, p0, p1, { color, alpha = 1, lw = 0.5 } = {}) {
    const C = g.C, pts = [], wppm = lw / mhz;
    let mx = 0; const vals = [];
    for (let i = 0; i <= 600; i++) { const pp = p0 - ((p0 - p1) * i) / 600; let v = 0; for (const [d, a] of L) if (Math.abs(d - pp) < 40 * wppm) v += a * lor(pp, d, wppm); vals.push(v); mx = Math.max(mx, v); }
    vals.forEach((v, i) => pts.push([x + (w * i) / 600, y + h - (v / mx) * h * 0.92]));
    g.linea([[x, y + h], [x + w, y + h]], { color: C.tenue, lw: 1, alpha });
    g.linea(pts, { color: color || C.texto, lw: 1.3, alpha });
    for (let q = Math.ceil(p1 * 10) / 10; q <= p0 + 1e-9; q += 0.1) {
      const xx = x + ((p0 - q) / (p0 - p1)) * w;
      if (Math.abs(Math.round(q * 10) % 2) === 0) g.texto(num(q, 1), xx, y + h + 11, { size: 9.5, color: C.tenue, align: 'center', alpha });
    }
  }

  return {
    titulo: '80 MHz frente a 400 MHz',
    dur,
    fases: [
      { t: 0, texto: 'El desplazamiento químico en ppm no depende del imán, pero su valor en hercios sí: 1 ppm son 80 Hz a 80 MHz y 400 Hz a 400 MHz. Las constantes de acoplamiento J, en cambio, son las mismas en los dos equipos.' },
      { t: T1, texto: `A 80 MHz un multiplete con J = ${num(J, 1)} Hz ocupa cinco veces más ppm. Los dos CH₂ centrales del acetato de butilo están separados ${num(dd, 2)} ppm: ${num(dd * 80, 0)} Hz a 80 MHz (Δν/J ≈ ${num((dd * 80) / J, 1)}) y ${num(dd * 400, 0)} Hz a 400 MHz (Δν/J ≈ ${num((dd * 400) / J, 0)}).` },
      { t: T2, texto: 'Con Δν/J pequeño, el sistema es de segundo orden: las intensidades se descompensan, aparecen líneas de más y los dos multipletes se funden en un bloque que no sigue la regla n + 1. A 400 MHz se ven un quintuplete y un sextuplete casi ideales.' },
      { t: T3, texto: 'La sensibilidad crece como B₀ elevado a 3/2: a 400 MHz la relación señal/ruido es unas once veces mayor, y para igualarla a 80 MHz harían falta unas 125 veces más transitorios. A cambio, el equipo de sobremesa no necesita criógenos y cabe en la mesa.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < T2) {
        // reglas de ppm y Hz para los dos campos
        const k1 = suave(tramo(t, T1, T1 + 1.5));
        [[80, C.foton, 0], [400, C.ok, 1]].forEach(([mhz, col, i]) => {
          const y = 80 + i * 130, x0 = 40, w = 560, rango = 1.0;    // 1 ppm a lo ancho
          g.texto(`${mhz} MHz · B₀ = ${num(mhz / 42.577, 2)} T`, x0, y - 30, { size: 12.5, weight: 700, color: col });
          g.linea([[x0, y], [x0 + w, y]], { color: C.texto2, lw: 1.4 });
          for (let q = 0; q <= 10; q++) { const x = x0 + (q / 10) * w; g.linea([[x, y - (q % 5 ? 4 : 8)], [x, y]], { color: C.texto2, lw: 1 }); }
          g.texto(`1 ppm = ${mhz} Hz`, x0 + w, y - 14, { size: 11, color: C.texto2, align: 'right' });
          // J como barra en la misma escala de ppm
          const wj = (J / mhz / rango) * w;
          g.rect(x0, y + 10, wj, 9, { fill: col, r: 2 });
          g.texto(`J = ${num(J, 1)} Hz = ${num(J / mhz, 3)} ppm`, x0 + wj + 8, y + 15, { size: 11, color: col, weight: 700 });
          // separación de los dos CH₂ centrales
          const wd = (dd / rango) * w;
          g.rect(x0, y + 30, wd, 9, { fill: C.acento, r: 2, alpha: k1 });
          g.texto(`Δδ = ${num(dd, 2)} ppm = ${num(dd * mhz, 0)} Hz  →  Δν/J = ${num((dd * mhz) / J, 1)}`, x0 + wd + 8, y + 35, { size: 11, color: C.acento, weight: 700, alpha: k1 });
        });
        return;
      }
      if (t < T3) {
        const k = suave(tramo(t, T2, T2 + 1));
        [[80, C.foton, 0], [400, C.ok, 1]].forEach(([mhz, col, i]) => {
          const y = 40 + i * 155;
          g.texto(`${mhz} MHz · CH₂–CH₂ del acetato de butilo (1,8–1,2 ppm)`, 30, y, { size: 12, weight: 700, color: col, alpha: k });
          traza(g, esp(mhz), mhz, 30, y + 10, 580, 105, 1.8, 1.2, { color: col, alpha: k });
          const xa = 30 + ((1.8 - 1.61) / 0.6) * 580, xb = 30 + ((1.8 - 1.38) / 0.6) * 580;
          for (const [xx, l] of [[xa, '1,61'], [xb, '1,38']]) g.flecha(xx, y + 2, xx, y + 14, { color: C.acento, lw: 1.2, punta: 5, alpha: k * 0.8 });
          g.texto(i ? 'quintuplete y sextuplete separados' : 'segundo orden: un solo bloque', 610, y, { size: 10.5, color: col, align: 'right', alpha: k });
        });
        g.texto('δ (ppm)', 610, 345, { size: 9.5, color: C.tenue, align: 'right' });
        return;
      }
      // sensibilidad
      const k = suave(tramo(t, T3, T3 + 1));
      const r = (400 / 80) ** 1.5;
      g.texto('Relación señal/ruido ∝ B₀ elevado a 3/2', 30, 40, { size: 13, weight: 700 });
      const base = 300, hmax = 220;
      g.rect(120, base - hmax / r, 90, hmax / r, { fill: C.foton, r: 4, alpha: k });
      g.rect(300, base - hmax, 90, hmax, { fill: C.ok, r: 4, alpha: k });
      g.texto('80 MHz', 165, base + 16, { size: 11.5, weight: 700, align: 'center' });
      g.texto('400 MHz', 345, base + 16, { size: 11.5, weight: 700, align: 'center' });
      g.texto('1', 165, base - hmax / r - 10, { size: 12, weight: 700, align: 'center', alpha: k });
      g.texto(`× ${num(r, 1)}`, 345, base - hmax - 10, { size: 12, weight: 700, align: 'center', alpha: k });
      g.texto('Para igualar la S/R a 80 MHz:', 430, 110, { size: 11, color: C.texto2, alpha: k });
      g.texto(`${num(r, 1)}² ≈ ${num(r * r, 0)} veces más transitorios`, 430, 130, { size: 12, color: C.texto, weight: 700, alpha: k });
      g.texto('S/R ∝ √NS · orientativo:', 430, 156, { size: 10, color: C.tenue, alpha: k });
      g.texto('la sonda también influye', 430, 171, { size: 10, color: C.tenue, alpha: k });
      g.texto('A cambio: sin criógenos,', 430, 214, { size: 11, color: C.texto2, weight: 600, alpha: k });
      g.texto('sobre la mesa del laboratorio', 430, 232, { size: 11, color: C.texto2, weight: 600, alpha: k });
    },
  };
}
