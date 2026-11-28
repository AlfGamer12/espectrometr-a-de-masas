// Simulación «Leer espectros con la sonda HFX» del JEOL JNM-ECZ400S/L1 (9,39 T).
// · Tres compuestos fluorados en CDCl₃ y nueve experimentos de los que JEOL cita para la ROYALPROBE HFX y para el uso rutinario:
//   ¹H, ¹H{¹⁹F}, ¹⁹F, ¹⁹F{¹H}, ¹³C{¹H}, ¹³C{¹H,¹⁹F}, HSQC editado, HSQC{¹⁹F} y HMBC.
// · ¹H: diagonalización exacta del hamiltoniano de los espines ¹H de cada sistema (H = Σ νᵢIzᵢ + Σ Jᵢⱼ Iᵢ·Iⱼ). El acoplamiento con
//   el ¹⁹F es heteronuclear (débil): se suma como un desplazamiento m_F·J(H,F) para cada estado de espín del flúor, con su peso
//   binomial. Con desacoplamiento de ¹⁹F solo queda el término homonuclear.
// · ¹⁹F y ¹³C: multipletes de primer orden. Desplazamientos y constantes, de bibliografía y redondeados.
// · Sonda: en modo automático la bobina HF pasa a sintonía simple (¹H o ¹⁹F) o doble (¹H + ¹⁹F) según el experimento; fija en ¹H
//   se comporta como una sonda convencional: el ¹⁹F casi no se observa y no puede desacoplarse (efecto cualitativo).
import { chartColors, setupCanvas } from '../../simcore.js';

/* ---------------- frecuencias a 9,39 T (Ξ de la IUPAC) ---------------- */
const SF = { H: 399.78, F: 376.17, C: 100.53 };

/* ---------------- muestras (CDCl₃; δ en ppm, J en Hz) ---------------- */
// H.sistemas: espines [δ, grupo], J [i, j, Hz], JF por espín (acoplamiento con cada ¹⁹F del grupo de flúor).
// H.grupos: [etiqueta, n.º de H, multiplicidad acoplada, multiplicidad con ¹⁹F desacoplado]. lw: anchura de línea propia (OH).
// C: [δ, etiqueta, n.º de C equivalentes, n.º de H unidos, J(C,F), grupo de H unido (o −1), texto de J].
// HMBC: [grupo de H, índice de C, 2 | 3 enlaces].
export const MUESTRAS = {
  fluorotolueno: {
    nombre: '4-Fluorotolueno', formula: 'CH₃–C₆H₄–F',
    H: {
      sistemas: [
        { espines: [[7.10, 0], [7.10, 0], [6.94, 1], [6.94, 1]],
          J: [[0, 2, 8.5], [1, 3, 8.5], [0, 1, 2.0], [2, 3, 2.6], [0, 3, 0.3], [1, 2, 0.3]], JF: [5.5, 5.5, 8.8, 8.8] },
        { espines: [[2.31, 2], [2.31, 2], [2.31, 2]], J: [], JF: [0, 0, 0] },
      ],
      grupos: [['H-2,6', 2, 'dd aparente · ³J(H,H) 8,5 · ⁴J(H,F) 5,5', 'd aparente (AA′BB′)'],
        ['H-3,5', 2, 't aparente · ³J(H,H) ≈ ³J(H,F) ≈ 8,7', 'd aparente (AA′BB′)'],
        ['CH₃', 3, 's', 's']],
    },
    F: { d: -118.5, n: 1, lab: 'Ar–F', mult: 'tt · ³J(H,F) 8,8 · ⁴J(H,F) 5,5', multD: 's' },
    C: [[161.2, 'C-4 (C–F)', 1, 0, 243, -1, 'd · ¹J(C,F) 243'], [133.4, 'C-1', 1, 0, 3.2, -1, 'd · ⁴J(C,F) 3'], [130.5, 'C-2,6', 2, 1, 7.8, 0, 'd · ³J(C,F) 8'],
      [115.0, 'C-3,5', 2, 1, 21.0, 1, 'd · ²J(C,F) 21'], [20.9, 'CH₃', 1, 3, 0, 2, 's']],
    HMBC: [[2, 1, 2], [2, 2, 3], [0, 0, 3], [0, 2, 3], [0, 4, 3], [1, 1, 3], [1, 3, 3], [1, 0, 2]],
    v1H: [7.6, 1.8], v1C: [170, 10],
  },
  tfe: {
    nombre: '2,2,2-Trifluoroetanol', formula: 'CF₃CH₂OH',
    H: {
      sistemas: [
        { espines: [[3.93, 0], [3.93, 0]], J: [], JF: [8.6, 8.6] },
        { espines: [[2.40, 1]], J: [], JF: [0], lw: 6 },
      ],
      grupos: [['CH₂', 2, 'q · ³J(H,F) 8,6', 's'], ['OH', 1, 's ancho (intercambio)', 's ancho (intercambio)']],
    },
    F: { d: -77.3, n: 3, lab: 'CF₃', mult: 't · ³J(H,F) 8,6', multD: 's' },
    C: [[124.3, 'CF₃', 1, 0, 278, -1, 'q · ¹J(C,F) 278'], [61.4, 'CH₂', 1, 2, 35.5, 0, 'q · ²J(C,F) 35']],
    HMBC: [[0, 0, 2], [1, 1, 2]],
    v1H: [4.6, 1.6], v1C: [140, 45],
  },
  tfa: {
    nombre: 'Trifluoroacetato de etilo', formula: 'CF₃COOCH₂CH₃',
    H: {
      sistemas: [{ espines: [[4.43, 0], [4.43, 0], [1.40, 1], [1.40, 1], [1.40, 1]], J: [[0, 2, 7.1], [0, 3, 7.1], [0, 4, 7.1], [1, 2, 7.1], [1, 3, 7.1], [1, 4, 7.1]], JF: [0, 0, 0, 0, 0] }],
      grupos: [['OCH₂', 2, 'q · ³J(H,H) 7,1', 'q · ³J(H,H) 7,1'], ['CH₃', 3, 't · ³J(H,H) 7,1', 't · ³J(H,H) 7,1']],
    },
    F: { d: -75.5, n: 3, lab: 'CF₃', mult: 's (sin H a menos de 5 enlaces)', multD: 's' },
    C: [[157.6, 'C=O', 1, 0, 42, -1, 'q · ²J(C,F) 42'], [114.6, 'CF₃', 1, 0, 285, -1, 'q · ¹J(C,F) 285'], [64.0, 'OCH₂', 1, 2, 0, 0, 's'], [13.8, 'CH₃', 1, 3, 0, 1, 's']],
    HMBC: [[0, 0, 3], [0, 3, 2], [1, 2, 2]],
    v1H: [5.0, 0.8], v1C: [170, 5],
  },
};

/* ---------------- experimentos ---------------- */
// obs: núcleo observado · dec: núcleos desacoplados · dosD: 2D · modo: sintonía que pide a la bobina HF en modo automático
const EXP = {
  h: { nombre: '¹H', obs: 'H', dec: [], modo: 'H' },
  hf: { nombre: '¹H{¹⁹F}', obs: 'H', dec: ['F'], modo: 'HF' },
  f: { nombre: '¹⁹F', obs: 'F', dec: [], modo: 'F' },
  fh: { nombre: '¹⁹F{¹H}', obs: 'F', dec: ['H'], modo: 'HF' },
  c: { nombre: '¹³C{¹H}', obs: 'C', dec: ['H'], modo: 'H' },
  chf: { nombre: '¹³C{¹H,¹⁹F}', obs: 'C', dec: ['H', 'F'], modo: 'HF' },
  hsqc: { nombre: 'HSQC editado', obs: 'H', dec: [], modo: 'H', dosD: 'hsqc' },
  hsqcf: { nombre: 'HSQC{¹⁹F}', obs: 'H', dec: ['F'], modo: 'HF', dosD: 'hsqc' },
  hmbc: { nombre: 'HMBC', obs: 'H', dec: [], modo: 'H', dosD: 'hmbc' },
};
const LW = { H: 0.5, F: 0.8, C: 1.0 };
const SN = { H: 450, F: 380, C: 28 };            // S/R orientativa del pico mayor
const COL_HF = 0xff8a1f, COL_LF = 0x3d8bff, COL_SW = 0x37d67a;

/* ---------------- álgebra ---------------- */
function jacobi(a) {
  const n = a.length, V = a.map((_, i) => a.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
    if (off < 1e-18) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-14) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
  }
  return { w: a.map((r, i) => r[i]), V };
}
const bits = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
const binom = (n) => { let r = [1]; for (let i = 0; i < n; i++) r = [...r, 0].map((v, k) => v + (r[k - 1] || 0)); return r; };

/** Líneas [Hz, intensidad, espín de referencia] de un sistema de espines con frecuencias nu (Hz) y matriz J (Hz). Σ intensidades = n. */
function lineasExactas(nu, J) {
  const n = nu.length;
  const bloques = Array.from({ length: n + 1 }, () => []);
  for (let s = 0; s < 1 << n; s++) bloques[bits(s)].push(s);
  const eig = bloques.map((st) => {
    const idx = new Map(st.map((s, i) => [s, i]));
    const H = st.map(() => st.map(() => 0));
    st.forEach((s, i) => {
      let d = 0;
      for (let p = 0; p < n; p++) { const mp = (s >> p) & 1 ? 0.5 : -0.5; d += nu[p] * mp; for (let q = p + 1; q < n; q++) d += J[p][q] * mp * ((s >> q) & 1 ? 0.5 : -0.5); }
      H[i][i] = d;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (!J[p][q] || ((s >> p) & 1) === ((s >> q) & 1)) continue;
        H[i][idx.get(s ^ (1 << p) ^ (1 << q))] += J[p][q] / 2;
      }
    });
    return { st, idx, ...jacobi(H) };
  });
  const out = [], norm = 2 ** (n - 1);
  for (let m = n; m >= 1; m--) {
    const A = eig[m], B = eig[m - 1];
    for (let i = 0; i < A.st.length; i++) {
      const w = new Float64Array(B.st.length);
      A.st.forEach((s, k) => { const c = A.V[k][i]; if (!c) return; for (let p = 0; p < n; p++) if ((s >> p) & 1) w[B.idx.get(s ^ (1 << p))] += c; });
      for (let j = 0; j < B.st.length; j++) {
        let amp = 0; for (let k = 0; k < B.st.length; k++) amp += B.V[k][j] * w[k];
        const I = (amp * amp) / norm;
        if (I < 1e-5) continue;
        const f = A.w[i] - B.w[j];
        let e = 0, best = Infinity; nu.forEach((v, k) => { const d = Math.abs(v - f); if (d < best) { best = d; e = k; } });
        out.push([f, I, e]);
      }
    }
  }
  return out;
}
/** Fusiona líneas casi coincidentes del mismo grupo. */
function fundir(L, tol = 0.02) {
  L.sort((a, b) => a.g - b.g || a.hz - b.hz);
  const m = [];
  for (const l of L) { const u = m[m.length - 1]; if (u && u.g === l.g && Math.abs(u.hz - l.hz) < tol) u.I += l.I; else m.push({ ...l }); }
  return m;
}

function gauss(r) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
function azar(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const fmt = (x, d = 0) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ',');

/* ---------------- espectros ---------------- */
/** Líneas de ¹H: {hz (respecto a 0 ppm), I, g (grupo), lw}. decF: ¹⁹F desacoplado. */
export function lineasH(S, decF) {
  const nF = S.F.n, out = [];
  const estados = decF ? [[0, 1]] : binom(nF).map((c, k) => [k - nF / 2, c / 2 ** nF]);
  for (const sis of S.H.sistemas) {
    const n = sis.espines.length, J = sis.espines.map(() => sis.espines.map(() => 0));
    for (const [a, b, j] of sis.J) { J[a][b] = j; J[b][a] = j; }
    for (const [mF, w] of estados) {
      const nu = sis.espines.map(([d], i) => d * SF.H + mF * sis.JF[i]);
      for (const [hz, I, e] of lineasExactas(nu, J)) out.push({ hz, I: I * w, g: sis.espines[e][1], lw: sis.lw || LW.H });
    }
    void n;
  }
  return fundir(out);
}
/** Líneas de ¹⁹F a primer orden. decH: ¹H desacoplado. */
function lineasF(S, decH) {
  let L = [[0, S.F.n]];
  if (!decH) for (const sis of S.H.sistemas) for (const j of sis.JF) if (j) L = L.flatMap(([x, a]) => [[x - j / 2, a / 2], [x + j / 2, a / 2]]);
  return fundir(L.map(([x, a]) => ({ hz: S.F.d * SF.F + x, I: a, g: 0, lw: LW.F })));
}
/** Líneas de ¹³C{¹H} a primer orden (con o sin ¹⁹F desacoplado). Intensidades orientativas (NOE y relajación). */
function lineasC(S, decF) {
  const out = [];
  S.C.forEach(([d, , nC, nH, J], g) => {
    const peso = nC * (nH ? 1 : 0.45);
    const nF = J && !decF ? S.F.n : 0, co = binom(nF), tot = 2 ** nF;
    co.forEach((c, k) => out.push({ hz: d * SF.C + (k - nF / 2) * J, I: (peso * c) / tot, g, lw: LW.C }));
  });
  // CDCl₃: triplete 1:1:1 por el ²H (J ≈ 32 Hz)
  [-1, 0, 1].forEach((k) => out.push({ hz: 77.16 * SF.C + k * 32, I: 0.2, g: -1, lw: LW.C }));
  return out;
}

export class Simulacion {
  constructor(eq, els) {
    this.refs = eq;
    this.els = { c1: els.canvases[0], c2: els.canvases[1], ...els.read };
    this.muestra = 'fluorotolueno'; this.exp = 'h'; this.sonda = 'auto';
    this.dips = this.dipsDe(this.modoHF()); this.dips0 = this.dips;
    this.calcular();
    this.reiniciar(false);
  }
  setTheme() { this.dirty = true; }
  start() { this.active = true; this.reiniciar(false); }
  stop() { this.active = false; this.brillo(0, 0, 0); }
  setControl(id, v) {
    const modoAntes = this.modoHF();
    if (id === 'muestra') this.muestra = v;
    else if (id === 'exp') this.exp = v;
    else if (id === 'sonda') this.sonda = v;
    this.calcular();
    this.reiniciar(this.modoHF() !== modoAntes);
  }
  options() { return null; }
  value() { return null; }
  keepGlow() { this.brillo(this.gHF || 0, this.gLF || 0, this.gSW || 0); }

  /* ---------- sonda ---------- */
  /** Sintonía de la bobina HF: 'H', 'F' (simple) o 'HF' (doble). */
  modoHF() { return this.sonda === 'fijaH' ? 'H' : EXP[this.exp].modo; }
  dipsDe(m) { return m === 'HF' ? [SF.F, SF.H] : m === 'F' ? [SF.F] : [SF.H]; }
  /** ¿Puede la bobina HF trabajar con este núcleo? */
  hfOk(n) { const m = this.modoHF(); return m === 'HF' || m === n; }

  /* ---------- física ---------- */
  calcular() {
    const S = MUESTRAS[this.muestra], E = EXP[this.exp];
    this.avisos = [];
    // desacoplamientos efectivos: el de ¹⁹F exige que la bobina HF esté sintonizada a ¹⁹F
    const decF = E.dec.includes('F') && this.hfOk('F');
    const decH = E.dec.includes('H') && this.hfOk('H');
    if (E.dec.includes('F') && !decF) this.avisos.push('La bobina HF está fija en ¹H: el ¹⁹F no se puede irradiar y los acoplamientos con el flúor siguen ahí.');
    this.decF = decF; this.decH = decH;
    this.obs = E.obs;
    let factor = 1;
    if (E.obs === 'F' && !this.hfOk('F')) { factor = 0.04; this.avisos.push('La bobina HF está sintonizada a ¹H: a 376 MHz casi toda la potencia se refleja y la señal de ¹⁹F apenas se ve.'); }
    this.factor = factor;
    if (E.dosD) { this.calc2D(S, E); this.dirty = true; return; }
    this.dos = null;
    let lineas, nuc = E.obs, win;
    if (nuc === 'H') {
      lineas = lineasH(S, decF);
      lineas.push({ hz: 7.26 * SF.H, I: 0.03, g: -1, lw: LW.H }, { hz: 0, I: 0.06, g: -1, lw: LW.H });
      win = [8.0, -0.4];
    } else if (nuc === 'F') {
      lineas = lineasF(S, decH);
      win = [S.F.d + 1.5, S.F.d - 1.5];
    } else {
      lineas = lineasC(S, decF);
      win = [180, -2];
    }
    this.nuc = nuc; this.lineas = lineas; this.win = win;
    // espectro sobre una rejilla fina
    const N = nuc === 'C' ? 65536 : 32768, sf = SF[nuc], [p0, p1] = win;
    const sp = new Float64Array(N), dp = (p0 - p1) / (N - 1);
    for (const l of lineas) {
      const c = l.hz / sf, w = l.lw / 2 / sf, i0 = Math.max(0, Math.floor((p0 - (c + 60 * w)) / dp)), i1 = Math.min(N - 1, Math.ceil((p0 - (c - 60 * w)) / dp));
      for (let i = i0; i <= i1; i++) { const x = (p0 - i * dp - c) / w; sp[i] += (l.I * factor) / (1 + x * x); }
    }
    // escala: pico mayor sin atenuar; ruido según la S/R orientativa del núcleo
    let mx = 0; for (let i = 0; i < N; i++) if (sp[i] > mx) mx = sp[i];
    this.escala = (mx / factor) || 1;
    const r = azar(7 + this.exp.length * 13 + this.muestra.length), sigma = this.escala / SN[nuc];
    this.ruido = new Float64Array(N); for (let i = 0; i < N; i++) this.ruido[i] = sigma * gauss(r);
    this.sp = sp; this.N = N; this.dp = dp;
    this.sn = mx / sigma;
    // grupos para las ampliaciones
    this.grupos = [];
    if (nuc === 'H') S.H.grupos.forEach(([lab, n, mA, mD], g) => this.grupos.push({ g, lab, n, mult: decF ? mD : mA }));
    else if (nuc === 'F') this.grupos.push({ g: 0, lab: S.F.lab, n: S.F.n, mult: decH ? S.F.multD : S.F.mult });
    else S.C.forEach(([d, lab, , , J, , tx], g) => { if (J) this.grupos.push({ g, lab, mult: decF ? 's (¹⁹F desacoplado)' : tx, d }); });
    for (const G of this.grupos) {
      const ls = lineas.filter((l) => l.g === G.g);
      G.f0 = Math.min(...ls.map((l) => l.hz)); G.f1 = Math.max(...ls.map((l) => l.hz)); G.lw = Math.max(...ls.map((l) => l.lw));
      G.area = ls.reduce((s, l) => s + l.I, 0);
      G.d = (G.f0 + G.f1) / 2 / sf;
    }
    this.dirty = true;
  }
  calc2D(S, E) {
    // HSQC: un pico por C–H directo (editado: CH₂ con signo opuesto). HMBC: correlaciones a 2 y 3 enlaces.
    const H = lineasH(S, this.decF), picos = [];
    const multC = (J) => (J && !this.decF ? binom(S.F.n).map((c, k) => [(k - S.F.n / 2) * J, c / 2 ** S.F.n]) : [[0, 1]]);
    const dH = S.H.grupos.map((_, g) => { const ls = H.filter((l) => l.g === g); return ls.reduce((s, l) => s + l.hz * l.I, 0) / ls.reduce((s, l) => s + l.I, 0) / SF.H; });
    if (E.dosD === 'hsqc') S.C.forEach(([d, lab, , nH, J, hg]) => { if (hg >= 0) picos.push({ dH: dH[hg], dC: d, hg, J, signo: nH === 2 ? -1 : 1, lab: `${S.H.grupos[hg][0]} / ${lab}`, k: 1 }); });
    else for (const [hg, ci, n] of S.HMBC) { const [d, lab, , , J] = S.C[ci]; picos.push({ dH: dH[hg], dC: d, hg, J, signo: 1, lab: `${S.H.grupos[hg][0]} → ${lab} (${n}J)`, k: n === 3 ? 1 : 0.7 }); }
    for (const p of picos) {
      p.f2 = fundir(H.filter((l) => l.g === p.hg).map((l) => ({ ...l, g: 0 })), 0.6);
      p.f1 = multC(p.J);
    }
    // ampliación: el pico con el mayor acoplamiento C–F (o el primero)
    this.zoom = picos.slice().sort((a, b) => (b.J || 0) - (a.J || 0))[0];
    this.dos = { tipo: E.dosD, picos, H, win1: S.v1H, win2: S.v1C, C: lineasC(S, this.decF) };
    this.sn = null; this.nuc = 'H';
  }

  reiniciar(conmuta) {
    this.tf = 0;
    this.fase = conmuta ? 0 : 1;            // 0 conmutando · 1 adquiriendo · 2 espectro
    this.dips0 = conmuta ? this.dipsActuales || this.dips : this.dipsDe(this.modoHF());
    this.dips = this.dipsDe(this.modoHF());
    this.u = 0; this.dirty = true;
  }
  update(dt) {
    if (!this.active) return;
    dt = Math.min(dt, 0.05);
    this.tf += dt;
    const TS = 1.4, TA = this.dos ? 2.6 : 1.8;
    if (this.fase === 0 && this.tf >= TS) { this.fase = 1; this.tf = 0; this.dips0 = this.dips; }
    else if (this.fase === 1) { this.u = Math.min(1, this.tf / TA); if (this.tf >= TA) { this.fase = 2; this.tf = 0; this.u = 1; } }
    // curva de sintonía (interpolada durante la conmutación)
    const k = this.fase === 0 ? Math.min(1, this.tf / TS) : 1;
    this.kSw = k;
    // brillo: bobina HF (¹H/¹⁹F), bobina LF (X) y conmutador en modo doble
    const E = EXP[this.exp], usaLF = E.obs === 'C' || E.dosD;
    const puls = this.fase === 1 ? 1.3 : this.fase === 2 ? 0.45 : 0.2;
    const sw = this.modoHF() === 'HF' ? (this.fase === 0 ? 0.8 + 0.6 * Math.sin(this.tf * 18) : 1.0) : this.fase === 0 ? 0.6 * Math.abs(Math.sin(this.tf * 18)) : 0;
    this.brillo(puls, usaLF ? puls : 0, sw);
    this.faseTxt = this.fase === 0 ? 'Conmutando y sintonizando' : this.fase === 1 ? (this.dos ? 'Adquiriendo incrementos t₁' : 'Adquiriendo') : this.dos ? 'Mapa 2D' : 'Espectro';
    this.frame = (this.frame || 0) + 1;
    if (this.dirty || this.fase < 2 || this.frame % 10 === 0) { this.drawUI(); this.dirty = false; }
  }
  brillo(hf, lf, sw) {
    this.gHF = hf; this.gLF = lf; this.gSW = sw;
    const [bLF, bHF] = this.refs.bobinasRF || [];
    if (bHF) { bHF.material.emissive.setHex(COL_HF); bHF.material.emissiveIntensity = hf; }
    if (bLF) { bLF.material.emissive.setHex(COL_LF); bLF.material.emissiveIntensity = lf; }
    for (const m of this.refs.reles || []) { m.material.emissive.setHex(COL_SW); m.material.emissiveIntensity = sw; }
  }

  /* ---------- paneles ---------- */
  drawUI() {
    if (this.dos) this.draw2D(); else this.draw1D();
    this.drawSintonia();
    const e = this.els, E = EXP[this.exp], m = this.modoHF();
    const nom = { H: '¹H', F: '¹⁹F', C: '¹³C' };
    e.obs.textContent = E.dosD ? `¹H (F2) · ¹³C (F1)` : `${nom[E.obs]} · ${fmt(SF[E.obs], 2)} MHz`;
    const hf = [];
    if (E.obs === 'H') hf.push('¹H obs.'); if (E.obs === 'F') hf.push('¹⁹F obs.');
    if (E.dec.includes('H')) hf.push(this.decH ? '¹H desac.' : '¹H desac. (sin sintonía)');
    if (E.dec.includes('F')) hf.push(this.decF ? '¹⁹F desac.' : '¹⁹F desac. (sin sintonía)');
    e.hf.textContent = hf.join(' + ');
    e.lf.textContent = E.obs === 'C' ? `¹³C obs. · ${fmt(SF.C, 2)} MHz` : E.dosD ? `pulsos de ¹³C · ${fmt(SF.C, 2)} MHz` : 'sin uso';
    e.modo.textContent = m === 'HF' ? 'Doble · ¹H + ¹⁹F' : m === 'F' ? 'Simple · ¹⁹F' : this.sonda === 'fijaH' ? 'Simple · ¹H (fija)' : 'Simple · ¹H';
    e.sn.textContent = this.sn == null ? '—' : this.fase < 2 ? '…' : this.sn < 3 ? '< 3' : fmt(this.sn, 0);
    e.fase.textContent = this.faseTxt || '–';
  }
  /** Curva de reflexión (S₁₁) de la bobina HF entre 360 y 412 MHz y de la LF alrededor de su núcleo. */
  drawSintonia() {
    const cv = this.els.c2; if (!cv.clientWidth) return;
    const [g, w, h] = setupCanvas(cv), C = chartColors();
    const L = 34, R = 10, T = 18, B = 22, pw = w - L - R, ph = h - T - B;
    const f0 = 360, f1 = 412, X = (f) => L + ((f - f0) / (f1 - f0)) * pw, Y = (db) => T + (-db / 30) * ph;
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (const db of [0, -10, -20, -30]) { g.beginPath(); g.moveTo(L, Y(db)); g.lineTo(L + pw, Y(db)); g.stroke(); }
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'right';
    for (const db of [0, -10, -20, -30]) g.fillText(`${db}`, L - 4, Y(db) + 3);
    g.textAlign = 'center'; for (let f = 360; f <= 410; f += 10) g.fillText(String(f), X(f), T + ph + 12);
    g.textAlign = 'right'; g.fillText('MHz', L + pw, T + ph + 21);
    // dips: interpolación entre la sintonía anterior y la nueva
    const k = this.kSw ?? 1, a = this.dips0 || this.dips, b = this.dips;
    let dips;
    if (a.length === b.length) dips = b.map((f, i) => [a[i] + (f - a[i]) * k, 1]);
    else dips = [...a.map((f) => [f, 1 - k]), ...b.map((f) => [f, k])];
    this.dipsActuales = k < 1 && a.length === b.length ? dips.map((d) => d[0]) : b;
    const s11 = (f) => { let r = 1; for (const [fc, p] of dips) r *= 1 - 0.997 * p / (1 + ((f - fc) / 0.9) ** 2); return 10 * Math.log10(Math.max(r, 1e-3)); };
    g.strokeStyle = '#ff8a1f'; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i <= pw; i++) { const f = f0 + (i / pw) * (f1 - f0), y = Y(s11(f)); i ? g.lineTo(L + i, y) : g.moveTo(L + i, y); }
    g.stroke();
    // marcas de las frecuencias que pide el experimento
    const E = EXP[this.exp], pide = [];
    if (E.obs === 'H' || E.dec.includes('H') || E.obs === 'C' || E.dosD) pide.push(['¹H', SF.H]);
    if (E.obs === 'F' || E.dec.includes('F')) pide.push(['¹⁹F', SF.F]);
    g.font = '600 10px Segoe UI, sans-serif'; g.textAlign = 'center';
    for (const [n, f] of pide) {
      const ok = s11(f) < -15;
      g.strokeStyle = ok ? '#2f9e44' : C.bad || '#c92a4a'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(f), T); g.lineTo(X(f), T + ph); g.stroke(); g.setLineDash([]);
      g.fillStyle = g.strokeStyle; g.fillText(`${n} ${ok ? 'sintonizado' : 'reflejado'}`, X(f), T - 5);
    }
    g.fillStyle = C.text; g.textAlign = 'left'; g.font = '10px Segoe UI, sans-serif';
    g.fillText('S₁₁ (dB)', 2, T - 5);
    if (E.obs === 'C' || E.dosD) { g.textAlign = 'right'; g.fillStyle = '#3d8bff'; g.font = '600 10px Segoe UI, sans-serif'; g.fillText('bobina LF: ¹³C 100,53 MHz', L + pw, T + ph - 6); }
  }
  draw1D() {
    const [g, w, h] = setupCanvas(this.els.c1), C = chartColors();
    const L = 10, R = 10, T = 94, B = 30, pw = w - L - R, ph = h - T - B, yb = T + ph;
    const [p0, p1] = this.win, X = (p) => L + ((p0 - p) / (p0 - p1)) * pw;
    const S = MUESTRAS[this.muestra], E = EXP[this.exp], sf = SF[this.nuc];
    g.strokeStyle = C.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(L, yb); g.lineTo(L + pw, yb); g.stroke();
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center';
    const paso = this.nuc === 'C' ? 20 : this.nuc === 'F' ? 0.5 : 1;
    for (let p = Math.ceil(p1 / paso) * paso; p <= p0 + 1e-9; p += paso) { g.fillText(fmt(p, paso < 1 ? 1 : 0), X(p), yb + 12); g.beginPath(); g.moveTo(X(p), yb); g.lineTo(X(p), yb + 3); g.stroke(); }
    g.textAlign = 'right'; g.fillText(this.nuc === 'F' ? 'δ (ppm, CFCl₃ = 0)' : 'δ (ppm)', L + pw, yb + 24);
    g.textAlign = 'left'; g.font = '11px Segoe UI, sans-serif';
    g.fillText(`${E.nombre} · ${S.nombre} (${S.formula}) en CDCl₃ · ${fmt(sf, 2)} MHz`, L, 12);
    if (this.avisos.length) { g.fillStyle = C.bad || '#c92a4a'; g.font = '600 10.5px Segoe UI, sans-serif'; g.fillText(this.avisos[0], L, 25); }
    if (this.fase === 0) { g.fillStyle = C.text; g.fillText('Conmutando la bobina HF y resintonizando la sonda…', L + 6, T + ph / 2); return; }
    const u = this.fase === 1 ? this.u : 1, sp = this.sp, rd = this.ruido, N = this.N, esc = this.escala;
    const Yv = (v) => yb - (v / esc) * ph * 0.86;
    // el ruido baja a medida que se acumulan transitorios (√n)
    const kr = 1 / Math.sqrt(Math.max(0.06, u));
    g.strokeStyle = C.line; g.lineWidth = 1.1; g.beginPath();
    for (let x = 0; x <= pw; x++) {
      let a = Math.floor((x / pw) * (N - 1)), b = Math.max(a, Math.floor(((x + 1) / pw) * (N - 1))); b = Math.min(N - 1, b);
      let lo = Infinity, hi = -Infinity; for (let i = a; i <= b; i++) { const v = sp[i] + rd[i] * kr; if (v < lo) lo = v; if (v > hi) hi = v; }
      const yh = Math.max(T - 4, Yv(hi)), yl = Math.min(yb + 6, Yv(lo));
      if (x === 0) g.moveTo(L + x, yh); else g.lineTo(L + x, yh);
      if (yl - yh > 1) g.lineTo(L + x, yl);
    }
    g.stroke();
    g.font = '9.5px Segoe UI, sans-serif'; g.fillStyle = C.text; g.textAlign = 'center';
    if (this.nuc === 'H') { g.fillText('CHCl₃', X(7.26), yb - 6); g.fillText('TMS', X(0), yb - 6); }
    if (this.nuc === 'C') {
      g.fillText('CDCl₃', X(77.16), yb - 0.12 * ph - 6);
      S.C.forEach(([d, lab]) => { g.fillStyle = C.peak; g.font = '600 9.5px Segoe UI, sans-serif'; g.fillText(lab, X(d), yb - ph * 0.92 + 8); });
    }
    if (this.nuc === 'H' && this.fase === 2) {
      const tot = this.grupos.reduce((s, G) => s + G.area, 0), nH = this.grupos.reduce((s, G) => s + G.n, 0);
      g.fillStyle = C.peak; g.font = '600 10px Segoe UI, sans-serif';
      let xPrev = -Infinity;
      for (const G of this.grupos.slice().sort((a, b) => X(a.d) - X(b.d))) {
        const x = Math.max(X(G.d), xPrev + 34); xPrev = x;
        g.fillText(fmt((G.area / tot) * nH, 2), x, yb + 24);
      }
    }
    if (this.fase === 2) this.ampliaciones(g, C, X, sf, T);
  }
  /** Ampliaciones de los multipletes (en Hz) con su asignación y su multiplicidad. */
  ampliaciones(g, C, X, sf, T) {
    const L = 10, pw = this.els.c1.clientWidth - 20;
    const cajas = this.grupos.map((G) => ({ G, x: X(G.d) })).sort((a, b) => a.x - b.x);
    const n = cajas.length; if (!n) return;
    const wc = Math.min(130, (pw - 8 * (n - 1)) / n), hc = 38;
    let prev = L - 8;
    cajas.forEach((c, i) => { c.x0 = Math.max(prev + 8, Math.min(c.x - wc / 2, L + pw - (n - i) * (wc + 8) + 8)); prev = c.x0 + wc; });
    const sp = this.sp, p0 = this.win[0], dp = this.dp;
    const idx = (p) => Math.max(0, Math.min(this.N - 1, Math.round((p0 - p) / dp)));
    for (const c of cajas) {
      const G = c.G, m = Math.max(4 * G.lw + 4, 8, (G.f1 - G.f0) * 0.15), fa = G.f0 - m, fb = G.f1 + m, ya = 50, yz = ya + hc;
      g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(c.x0, ya, wc, hc);
      g.beginPath(); g.moveTo(c.x0 + wc / 2, yz); g.lineTo(c.x, Math.max(yz + 2, T - 2)); g.stroke();
      const ia = idx(fb / sf), ib = idx(fa / sf), paso = Math.max(1, Math.floor((ib - ia) / 400));
      let mx = 1e-9; for (let i = ia; i <= ib; i++) mx = Math.max(mx, sp[i]);
      mx = Math.max(mx, this.escala * 0.06);
      g.save(); g.beginPath(); g.rect(c.x0, ya, wc, hc); g.clip();
      g.strokeStyle = C.line; g.lineWidth = 1; g.beginPath();
      for (let i = ia; i <= ib; i += paso) { const f = (p0 - i * dp) * sf, x = c.x0 + wc - ((f - fa) / (fb - fa)) * wc, y = Math.max(ya + 1, yz - 2 - ((sp[i] + this.ruido[i]) / mx) * (hc - 8)); i === ia ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke(); g.restore();
      g.fillStyle = C.text; g.font = '600 9.5px Segoe UI, sans-serif'; g.textAlign = 'left';
      g.fillText(`${fmt(G.d, this.nuc === 'C' ? 1 : 2)} ${G.lab}`, c.x0 + 1, ya - 10);
      g.fillStyle = C.peak; g.font = '9px Segoe UI, sans-serif';
      const t = G.mult.length > 34 && wc < 125 ? G.mult.split(' · ')[0] : G.mult;
      g.fillText(t, c.x0 + 1, ya - 1);
      // barra de escala en Hz
      const ref = fb - fa > 200 ? 100 : 10, wr = (ref / (fb - fa)) * wc;
      if (wr < wc * 0.6) { g.strokeStyle = C.text; g.lineWidth = 1.4; g.beginPath(); g.moveTo(c.x0 + 3, yz - 3); g.lineTo(c.x0 + 3 + wr, yz - 3); g.stroke(); g.lineWidth = 1;
        g.fillStyle = C.text; g.font = '8.5px Segoe UI'; g.fillText(`${ref} Hz`, c.x0 + 5 + wr, yz - 1); }
    }
  }
  draw2D() {
    const [g, w, h] = setupCanvas(this.els.c1), C = chartColors(), D = this.dos, S = MUESTRAS[this.muestra], E = EXP[this.exp];
    const Lp = 46, L = Lp + 8, R = 40, T = 70, B = 28, pw = w - L - R, ph = h - T - B;
    const [a0, a1] = D.win1, [c0, c1] = D.win2;
    const X = (p) => L + ((a0 - p) / (a0 - a1)) * pw, Y = (p) => T + ((p - c1) / (c0 - c1)) * ph;
    g.fillStyle = C.text; g.font = '11px Segoe UI, sans-serif'; g.textAlign = 'left';
    g.fillText(`${E.nombre} ¹H–¹³C · ${S.nombre} en CDCl₃ · ${E.dosD === 'hsqc' ? 'correlaciones a un enlace' : 'correlaciones a 2 y 3 enlaces'}`, 10, 12);
    if (this.avisos.length) { g.fillStyle = C.bad || '#c92a4a'; g.font = '600 10.5px Segoe UI, sans-serif'; g.fillText(this.avisos[0], 10, 26); }
    // marco y ejes
    g.strokeStyle = C.axis; g.lineWidth = 1; g.strokeRect(L, T, pw, ph);
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center';
    for (let p = Math.ceil(a1); p <= a0; p++) { g.fillText(String(p), X(p), T + ph + 12); g.strokeStyle = C.grid; g.beginPath(); g.moveTo(X(p), T); g.lineTo(X(p), T + ph); g.stroke(); }
    g.textAlign = 'right'; g.fillText('δ ¹H (ppm)', L + pw, T + ph + 24);
    const pasoC = c0 - c1 > 100 ? 40 : 20;
    g.textAlign = 'left';
    for (let p = Math.ceil(c1 / pasoC) * pasoC; p <= c0; p += pasoC) { g.fillStyle = C.text; g.fillText(String(p), L + pw + 4, Y(p) + 3); g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L, Y(p)); g.lineTo(L + pw, Y(p)); g.stroke(); }
    g.save(); g.translate(w - 6, T + ph / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = C.text; g.fillText('δ ¹³C (ppm)', 0, 0); g.restore();
    // proyecciones: ¹H arriba, ¹³C a la izquierda
    const proy = (lineas, sf, p0, p1, n, f) => { const out = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { const p = p0 - ((p0 - p1) * i) / n; let v = 0; for (const l of lineas) { const x = (p * sf - l.hz) / Math.max(1.2, l.lw * 1.5); v += l.I / (1 + x * x); } out[i] = v; } return f(out); };
    const top = proy(D.H.filter((l) => l.g >= 0), SF.H, a0, a1, pw, (v) => v), mt = Math.max(...top);
    g.strokeStyle = C.line; g.lineWidth = 1; g.beginPath();
    top.forEach((v, i) => { const y = T - 6 - (v / mt) * 26; i ? g.lineTo(L + i, y) : g.moveTo(L + i, y); }); g.stroke();
    const izq = proy(D.C.filter((l) => l.g >= 0), SF.C, c1, c0, ph, (v) => v), mi = Math.max(...izq);
    g.beginPath(); izq.forEach((v, i) => { const x = L - 6 - (v / mi) * (Lp - 10); i ? g.lineTo(x, T + i) : g.moveTo(x, T + i); }); g.stroke();
    if (this.fase === 0) { g.fillStyle = C.text; g.textAlign = 'left'; g.fillText('Conmutando la bobina HF y resintonizando la sonda…', L + 10, T + ph / 2); return; }
    // picos de cruce: curvas de nivel elípticas; se van formando según avanza la adquisición
    const u = this.fase === 1 ? this.u : 1;
    const colP = '#1d63c9', colN = '#d9480f';
    for (const p of D.picos) {
      const x = X(p.dH), y = Y(p.dC), col = p.signo < 0 ? colN : colP;
      // en F1 el acoplamiento C–F separa el pico (visible si es grande frente a la escala del mapa)
      for (const [dHz, wgt] of p.f1) {
        const yy = Y(p.dC + dHz / SF.C);
        for (const [r, a] of [[7, 0.18], [4.6, 0.35], [2.4, 0.7]]) {
          g.globalAlpha = a * u * Math.min(1, 0.4 + wgt * 1.2) * p.k; g.fillStyle = col; g.beginPath(); g.ellipse(x, yy, r * 1.1, r * 0.9, 0, 0, Math.PI * 2); g.fill();
        }
      }
      g.globalAlpha = 1;
      g.strokeStyle = C.grid; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(x, T); g.lineTo(x, y - 8); g.moveTo(L, y); g.lineTo(x - 8, y); g.stroke(); g.setLineDash([]);
      if (u > 0.6) { g.fillStyle = C.text; g.font = '9px Segoe UI, sans-serif'; g.textAlign = x > L + pw * 0.6 ? 'right' : 'left'; g.fillText(p.lab, x + (g.textAlign === 'right' ? -9 : 9), y - 7); }
    }
    if (E.dosD === 'hsqc') {
      g.font = '600 9.5px Segoe UI, sans-serif'; g.textAlign = 'left';
      g.fillStyle = colP; g.fillText('● CH y CH₃', L + 6, T + ph - 20); g.fillStyle = colN; g.fillText('● CH₂ (signo opuesto)', L + 6, T + ph - 8);
    }
    if (this.fase === 2 && this.zoom) {
      // la ampliación va en la esquina del mapa con menos picos de cruce
      const wz = Math.min(146, pw * 0.38), hz = Math.min(104, ph * 0.62);
      const esquinas = [[L + pw - wz - 4, T + 4], [L + 4, T + 4], [L + pw - wz - 4, T + ph - hz - 4], [L + 4, T + ph - hz - 4]];
      const tapa = ([x, y]) => D.picos.filter((p) => { const px = X(p.dH), py = Y(p.dC); return px > x - 40 && px < x + wz + 10 && py > y - 12 && py < y + hz + 12; }).length;
      const [ex, ey] = esquinas.reduce((m, e) => (tapa(e) < tapa(m) ? e : m), esquinas[0]);
      this.ampliacion2D(g, C, ex, ey, wz, hz, colP, colN);
    }
  }
  /** Ampliación de un pico de cruce en hercios: en F2, el multiplete de ¹H (con o sin ¹⁹F); en F1, el multiplete C–F. */
  ampliacion2D(g, C, x0, y0, wz, hz, colP, colN) {
    const p = this.zoom;
    g.fillStyle = C.panel || 'rgba(255,255,255,0.92)'; g.globalAlpha = 0.94; g.fillRect(x0, y0, wz, hz); g.globalAlpha = 1;
    g.strokeStyle = C.axis; g.strokeRect(x0, y0, wz, hz);
    const h2 = p.f2.map((l) => l.hz), cH = (Math.min(...h2) + Math.max(...h2)) / 2, rH = Math.max(14, (Math.max(...h2) - Math.min(...h2)) / 2 + 8);
    const v1 = p.f1.map((l) => l[0]), rC = Math.max(30, (Math.max(...v1) - Math.min(...v1)) / 2 * 1.35 + 15);
    const X = (hzv) => x0 + wz / 2 - ((hzv - cH) / rH) * (wz / 2 - 8), Y = (d) => y0 + 14 + (hz - 22) / 2 + (d / rC) * ((hz - 22) / 2 - 6);
    const col = p.signo < 0 ? colN : colP, iMax = Math.max(...p.f2.map((l) => l.I));
    for (const [d, wc] of p.f1) for (const l of p.f2) {
      const a = (l.I / iMax) * Math.min(1, wc * 2 + 0.2);
      g.globalAlpha = 0.25 + 0.7 * a; g.fillStyle = col; g.beginPath(); g.ellipse(X(l.hz), Y(d), 2.2, 2.6, 0, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1; g.fillStyle = C.text; g.font = '600 9px Segoe UI, sans-serif'; g.textAlign = 'left';
    g.fillText(`Ampliación · ${p.lab}`.slice(0, 34), x0 + 4, y0 + 10);
    g.font = '8.5px Segoe UI, sans-serif';
    g.fillText(`F2 ±${fmt(rH, 0)} Hz`, x0 + 4, y0 + hz - 3);
    g.textAlign = 'right'; g.fillText(`F1 ±${fmt(rC, 0)} Hz`, x0 + wz - 4, y0 + hz - 3);
  }
}

export const PANEL = {
  titulo: 'Leer espectros con la sonda HFX',
  controles: [
    { id: 'muestra', label: 'Muestra', value: 'fluorotolueno', opciones: Object.entries(MUESTRAS).map(([k, m]) => [k, m.nombre]) },
    { id: 'exp', label: 'Experimento', value: 'h', opciones: Object.entries(EXP).map(([k, e]) => [k, e.nombre]) },
    { id: 'sonda', label: 'Bobina HF', value: 'auto', opciones: [['auto', 'Conmutación automática (HFX)'], ['fijaH', 'Fija en ¹H (sonda convencional)']] },
  ],
  lecturas: [['obs', 'Núcleo observado'], ['hf', 'Canal HF (bobina HF)'], ['lf', 'Canal LF (bobina LF)'], ['modo', 'Sintonía de la bobina HF'], ['sn', 'S/R (pico mayor)'], ['fase', 'Fase']],
  nota: 'Espectros calculados: ¹H por diagonalización exacta de los espines ¹H, con el acoplamiento débil al ¹⁹F sumado por estados del flúor; ¹⁹F y ¹³C a primer orden. δ y J de bibliografía, redondeados. Intensidades de ¹³C, S/R y efecto de la sintonía incorrecta, orientativos.',
  leyenda: [['#ff8a1f', 'bobina HF (¹H/¹⁹F) y curva S₁₁'], ['#3d8bff', 'bobina LF (¹³C)'], ['#37d67a', 'conmutador HFX en modo doble']],
  graficas: ['Espectro (1D) o mapa de correlación (2D)', 'Sintonía de la bobina HF: reflexión S₁₁ frente a la frecuencia'],
};
