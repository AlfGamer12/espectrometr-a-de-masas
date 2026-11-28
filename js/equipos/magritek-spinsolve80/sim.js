// Simulación de RMN de sobremesa a 80 MHz (con comparación a 400 MHz): ¹H, ¹³C con y sin desacoplamiento de ¹H, DEPT y seguimiento
// de una reacción.
// · ¹H: espectro exacto. Para cada sistema de espines acoplados se diagonaliza H = Σ νᵢ Izᵢ + Σ Jᵢⱼ Iᵢ·Iⱼ (Hz) por bloques de Mz y se
//   obtienen frecuencias e intensidades |⟨b|F⁻|a⟩|² de todas las transiciones (el mismo método que la simulación del Bruker AVANCE 400,
//   generalizado a acoplamientos entre espines individuales para los sistemas magnéticamente no equivalentes, como el anillo del
//   etilbenceno). A 80 MHz Δν/J es cinco veces menor que a 400 MHz: aparecen efectos de segundo orden y solapamientos.
// · ¹³C (20,1 MHz a 1,88 T): un singlete por carbono con desacoplamiento de ¹H; sin desacoplar, multipletes por ¹J(C,H) (los
//   acoplamientos a larga distancia se omiten); DEPT-135 y DEPT-90 con las intensidades n·sen θ·cosⁿ⁻¹θ·γH/γC.
// · FID = suma de exponenciales complejas amortiguadas (detección en cuadratura); ruido gaussiano por transitorio; FFT de radix 2.
// · Señal/ruido calibrada con la especificación de Magritek para dos canales: > 200:1 para el CH₂ del etilbenceno al 1 % en CDCl₃ en un
//   transitorio (aquí S/R = altura / (2 × ruido rms), con línea de 0,35 Hz). Escala con la concentración, √NS, B₀^{3/2} y γ^{5/2}
//   (¹³C: abundancia 1,07 %). NOE, saturación y tiempos de repetición son aproximados: S/R y duraciones son orientativas.
// · Reacción: saponificación del acetato de etilo en agua (segundo orden, [AcOEt]₀ = [OH⁻]₀ = 0,05 M, k ≈ 0,11 L mol⁻¹ s⁻¹ a 25 °C,
//   valor clásico de bibliografía), sin disolvente deuterado gracias al lock externo y con la señal del agua suprimida.
import * as THREE from 'three';
import { chartColors, setupCanvas } from '../../simcore.js';
import { YC } from './geometria.js';

const GAMMA_H = 42.577478, XI_C = 0.2514502;            // MHz/T; ν(¹³C)/ν(¹H) (IUPAC, TMS)
const RG = 1 / 3.9772;                                   // γ(¹³C)/γ(¹H)
const AB_C = 0.0107;                                     // abundancia natural del ¹³C
const TR = { h: 10, c: 4 };                              // tiempos de repetición supuestos (s)
const PUNTOS = { h: { 80: 8192, 400: 32768 }, c: { 80: 16384, 400: 65536 } };
const SWP = { h: 12, c: 230 }, CEN = { h: 4.5, c: 100 }; // anchura espectral (ppm) y centro
const LB_C = 1.0;                                        // ensanchamiento exponencial aplicado al ¹³C (Hz)
const REF = { c: 0.0817, n: 0.75, sn: 200, lw: 0.35 };   // etilbenceno al 1 %: línea mayor del CH₂ (0,75 H), S/R 200 a 80 MHz
const K_SAP = 0.11, C0 = 0.05, T_REAC = 1200;            // L mol⁻¹ s⁻¹, mol/L, s

/* ---------------- muestras (CDCl₃; δ y J de bibliografía redondeados) ---------------- */
// ¹H: sistemas de espines. grupos: [δ, nº de H, etiqueta, multiplicidad de primer orden]; J entre grupos [a, b, Hz].
// Los sistemas con «espines» dan cada protón por separado [δ, grupo] y sus acoplamientos [i, j, Hz].
// ¹³C: [δ, nº de H unidos, nº de C equivalentes, etiqueta, ¹J(C,H) Hz]
export const MUESTRAS = {
  acetato: {
    nombre: 'Acetato de etilo', formula: 'CH₃COOCH₂CH₃', puro: 10.2,
    h: [
      { grupos: [[4.12, 2, 'OCH₂', 'q'], [1.26, 3, 'CH₂CH₃', 't']], J: [[0, 1, 7.1]] },
      { grupos: [[2.05, 3, 'CH₃CO', 's']], J: [] },
    ],
    c: [[171.1, 0, 1, 'C=O', 0], [60.5, 2, 1, 'OCH₂', 147], [21.0, 3, 1, 'CH₃CO', 130], [14.2, 3, 1, 'CH₃', 127]],
  },
  butilo: {
    nombre: 'Acetato de butilo', formula: 'CH₃COO(CH₂)₃CH₃', puro: 7.6,
    h: [
      { grupos: [[4.06, 2, 'OCH₂', 't'], [1.61, 2, 'OCH₂CH₂', 'quint.'], [1.38, 2, 'CH₂CH₃', 'sext.'], [0.93, 3, 'CH₃', 't']], J: [[0, 1, 6.7], [1, 2, 7.4], [2, 3, 7.4]] },
      { grupos: [[2.04, 3, 'CH₃CO', 's']], J: [] },
    ],
    c: [[171.1, 0, 1, 'C=O', 0], [64.4, 2, 1, 'OCH₂', 146], [30.7, 2, 1, 'OCH₂CH₂', 127], [21.0, 3, 1, 'CH₃CO', 130], [19.2, 2, 1, 'CH₂CH₃', 126], [13.7, 3, 1, 'CH₃', 125]],
  },
  etilbenceno: {
    nombre: 'Etilbenceno', formula: 'C₆H₅CH₂CH₃', puro: 8.2,
    h: [
      // anillo: H2/H6 (orto) 7,20 · H3/H5 (meta) 7,28 · H4 (para) 7,18; Jorto ≈ 7,6, Jmeta ≈ 1,4–1,8, Jpara ≈ 0,6 (aprox.)
      { grupos: [[7.20, 2, 'H orto', 'm'], [7.28, 2, 'H meta', 'm'], [7.18, 1, 'H para', 'm']],
        espines: [[7.20, 0], [7.28, 1], [7.18, 2], [7.28, 1], [7.20, 0]],
        Jesp: [[0, 1, 7.6], [1, 2, 7.4], [2, 3, 7.4], [3, 4, 7.6], [0, 2, 1.3], [2, 4, 1.3], [1, 3, 1.4], [0, 4, 1.8], [0, 3, 0.6], [1, 4, 0.6]] },
      { grupos: [[2.65, 2, 'CH₂', 'q'], [1.24, 3, 'CH₃', 't']], J: [[0, 1, 7.6]] },
    ],
    c: [[144.3, 0, 1, 'C ipso', 0], [128.4, 1, 2, 'CH meta', 158], [127.9, 1, 2, 'CH orto', 157], [125.7, 1, 1, 'CH para', 160], [28.9, 2, 1, 'CH₂', 127], [15.6, 3, 1, 'CH₃', 126]],
  },
};
// referencias en disolución: TMS (0,03 %) y CHCl₃ residual del CDCl₃ al 99,8 % (mol/L de H equivalentes, aprox.)
const REF_H = [[0, 0.026, 'TMS'], [7.26, 0.025, 'CHCl₃']];
const CDCL3 = { d: 77.16, c: 12.4, J: 32, f: 0.3 };      // triplete 1:1:1 del CDCl₃ (acoplamiento ¹³C–²H)
const F13 = { prot: 1.6, cuat: 0.4 };                    // NOE × saturación parcial (aprox.)
// especies de la saponificación en agua (δ en H₂O/D₂O, bibliografía redondeada)
const REAC = {
  ester: [{ grupos: [[4.14, 2, 'OCH₂ (AcOEt)', 'q'], [1.24, 3, 'CH₃ (AcOEt)', 't']], J: [[0, 1, 7.2]] }, { grupos: [[2.08, 3, 'CH₃CO (AcOEt)', 's']], J: [] }],
  etanol: [{ grupos: [[3.65, 2, 'CH₂ (EtOH)', 'q'], [1.17, 3, 'CH₃ (EtOH)', 't']], J: [[0, 1, 7.1]] }],
  acetato: [{ grupos: [[1.91, 3, 'CH₃COO⁻', 's']], J: [] }],
};

/* ---------------- álgebra ---------------- */
/** Autovalores y autovectores de una matriz simétrica (Jacobi cíclico). a: n×n (se modifica). Devuelve { w, V } (columnas). */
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

/** Líneas [Hz respecto a 0 ppm, intensidad (1 = un protón), grupo] de un sistema de espines a la frecuencia SF (MHz). */
export function lineasSistema(sis, SF) {
  const nu = [], gr = [];
  if (sis.espines) for (const [d, g] of sis.espines) { nu.push(d * SF); gr.push(g); }
  else sis.grupos.forEach(([d, n], g) => { for (let k = 0; k < n; k++) { nu.push(d * SF); gr.push(g); } });
  const n = nu.length;
  const J = nu.map(() => nu.map(() => 0));
  if (sis.Jesp) for (const [p, q, j] of sis.Jesp) { J[p][q] = j; J[q][p] = j; }
  else for (const [a, b, j] of sis.J) for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) if (gr[p] === a && gr[q] === b) { J[p][q] = j; J[q][p] = j; }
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
        const t = s ^ (1 << p) ^ (1 << q); H[i][idx.get(t)] += J[p][q] / 2;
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
        let g = 0, best = Infinity; sis.grupos.forEach(([d], k) => { const e = Math.abs(d * SF - f); if (e < best) { best = e; g = k; } });
        out.push([f, I, g]);
      }
    }
  }
  out.sort((a, b) => a[0] - b[0]);
  const mm = [];
  for (const l of out) { const u = mm[mm.length - 1]; if (u && Math.abs(u[0] - l[0]) < 1e-3 && u[2] === l[2]) u[1] += l[1]; else mm.push([...l]); }
  return mm;
}
const CACHE = new Map();
function lineasCache(clave, sis, SF) { const k = `${clave}|${SF}`; if (!CACHE.has(k)) CACHE.set(k, lineasSistema(sis, SF)); return CACHE.get(k); }

/** FFT compleja en el sitio (radix 2). */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const p = i + k, q = p + len / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
        re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}
function gauss() { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
/** Líneas que cuentan para delimitar un multiplete (se descartan las combinaciones muy débiles). */
const fuertes = (ls) => { const mx = Math.max(...ls.map((l) => l.a)); return ls.filter((l) => l.a >= 0.02 * mx); };
const fmt = (x, d = 0) => x.toFixed(d).replace('.', ',');
const pascal = (n) => { let r = [1]; for (let i = 0; i < n; i++) r = [...r, 0].map((v, k) => v + (r[k - 1] || 0)); return r; };
/** Duración en texto: s, min o h. */
function dura(s) {
  if (s < 90) return `${fmt(s, 0)} s`;
  if (s < 5400) return `${fmt(s / 60, s < 600 ? 1 : 0)} min`;
  return `${fmt(s / 3600, 1)} h`;
}
/** Altura de una línea de amplitud 1 tras la FFT (N ≫, primer punto a la mitad). */
const altura = (lw, SW) => 1 / (1 - Math.exp((-Math.PI * lw) / SW)) - 0.5;
// ruido por punto (por componente, un transitorio) en la adquisición de referencia: ¹H a 80 MHz
const SW_REF = SWP.h * 80, N_REF = PUNTOS.h[80];
let SIGMA_REF = 0;
/** Calibración: altura real (sin ruido) del CH₂ del etilbenceno al 1 % a 80 MHz con línea de 0,35 Hz → ruido que da S/R = 200. */
function calibrar() {
  if (SIGMA_REF) return SIGMA_REF;
  const L = lineasSistema(MUESTRAS.etilbenceno.h[1], 80).filter((l) => l[2] === 0);
  const N = N_REF, dt = 1 / SW_REF, re = new Float64Array(N), im = new Float64Array(N);
  for (const [f, I] of L) {
    const w = 2 * Math.PI * (f - CEN.h * 80) * dt, dec = Math.exp(-Math.PI * REF.lw * dt), cr = Math.cos(w) * dec, ci = Math.sin(w) * dec;
    let pr = I * REF.c, pi = 0;
    for (let k = 0; k < N; k++) { re[k] += pr; im[k] += pi; const t = pr * cr - pi * ci; pi = pr * ci + pi * cr; pr = t; }
  }
  re[0] *= 0.5; im[0] *= 0.5; fft(re, im);
  let mx = 0; for (let i = 0; i < N; i++) mx = Math.max(mx, re[i]);
  SIGMA_REF = (mx || REF.c * REF.n * altura(REF.lw, SW_REF)) / (2 * REF.sn) / Math.sqrt(N);
  return SIGMA_REF;
}

export class Simulacion {
  constructor(eq, els) {
    this.refs = eq;
    this.els = { c1: els.canvases[0], c2: els.canvases[1], ...els.read };
    this.exp = 'h1'; this.muestra = 'acetato'; this.campo = 80; this.conc = '1'; this.ns = 16; this.lw = 0.35;
    // vector de magnetización en la muestra; B₀ es horizontal (eje x)
    const g = new THREE.Group(); g.visible = false; g.renderOrder = 20;
    const mat = new THREE.MeshBasicMaterial({ color: 0xff8a1f, depthTest: false, transparent: true });
    const ejeM = new THREE.MeshBasicMaterial({ color: 0x5da0f5, depthTest: false, transparent: true, opacity: 0.55 });
    const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 12).translate(0, 0.4, 0), mat);
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 16).translate(0, 0.89, 0), mat);
    this.flecha = new THREE.Group(); this.flecha.add(tallo, punta);
    const b0 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 4.2, 8).rotateZ(Math.PI / 2), ejeM);
    for (const m of [tallo, punta, b0]) { m.renderOrder = 20; m.raycast = () => {}; m.userData.noSolid = true; }
    g.add(this.flecha, b0);
    g.position.set(0, YC, 0);
    (eq.root || eq.bobinasRF[0].parent).add(g);
    this.vis = g;
    this.calcular();
  }
  setTheme() { this.dirty = true; }
  start() { this.active = true; this.vis.visible = true; this.reiniciar(); }
  stop() { this.active = false; this.vis.visible = false; this.brillo(0, 0); }
  setControl(id, v) {
    if (id === 'exp') this.exp = v;
    else if (id === 'muestra') this.muestra = v;
    else if (id === 'campo') this.campo = +v;
    else if (id === 'conc') this.conc = v;
    else if (id === 'ns') this.ns = +v;
    else if (id === 'shim') this.lw = +v;
    this.calcular(); this.reiniciar();
  }
  options() { return null; }
  value() { return null; }
  keepGlow() { this.brillo(this.glow || 0, this.glowC || 0); }

  /* ---------- física ---------- */
  get nucleo() { return this.exp === 'h1' || this.exp === 'reac' ? 'h' : 'c'; }
  calcular() {
    const nuc = this.nucleo, SFH = this.campo, SF = nuc === 'h' ? SFH : SFH * XI_C;
    this.SF = SF; this.SFH = SFH; this.B0 = SFH / GAMMA_H;
    this.SW = SWP[nuc] * SF; this.N = PUNTOS[nuc][SFH]; this.AQ = this.N / this.SW; this.PPM_C = CEN[nuc];
    this.LW = nuc === 'h' ? this.lw : LB_C + this.lw * RG;                    // anchura efectiva (Hz)
    this.TR = TR[nuc];
    const sens = (SFH / 80) ** 1.5;                                          // ∝ B₀^{3/2}
    const S = MUESTRAS[this.muestra];
    const c = this.conc === 'puro' ? S.puro : +this.conc, solucion = this.conc !== 'puro';
    this.c = c;
    const L = [];                                                             // líneas { f (Hz), a (amplitud), g (grupo) }
    this.grupos = [];
    if (this.exp === 'reac') {
      this.ventana = [5.0, 0.8];
      this.especies = {};
      for (const [k, sistemas] of Object.entries(REAC)) {
        const ls = [];
        sistemas.forEach((sis, si) => {
          for (const [f, I, g] of lineasCache(`reac-${k}-${si}`, sis, SF)) ls.push({ f, a: I * sens, g: `${k}${si}${g}` });
          sis.grupos.forEach(([d, n, lab, mult], gi) => {
            const mine = fuertes(ls.filter((l) => l.g === `${k}${si}${gi}`));
            this.grupos.push({ id: `${k}${si}${gi}`, d, n, lab, mult, J: sis.J.filter(([a, b]) => a === gi || b === gi).map((x) => x[2]), f0: Math.min(...mine.map((l) => l.f)), f1: Math.max(...mine.map((l) => l.f)) });
          });
        });
        this.especies[k] = this.fidDe(ls);
      }
      // residuo del agua tras la supresión (orientativo): línea ancha a 4,79 ppm
      this.agua = this.fidDe([{ f: 4.79 * SF, a: 0.35 * sens, lw: 8 }]);
    } else if (nuc === 'h') {
      this.ventana = [8.0, -0.5];
      S.h.forEach((sis, si) => {
        for (const [f, I, g] of lineasCache(`${this.muestra}-${si}`, sis, SF)) L.push({ f, a: I * c * sens, g: si * 10 + g });
        sis.grupos.forEach(([d, n, lab, mult], gi) => {
          const ls = fuertes(L.filter((l) => l.g === si * 10 + gi));
          const J = sis.Jesp ? [] : sis.J.filter(([a, b]) => a === gi || b === gi).map((x) => x[2]);
          this.grupos.push({ id: si * 10 + gi, d, n, lab, mult, J, f0: Math.min(...ls.map((l) => l.f)), f1: Math.max(...ls.map((l) => l.f)) });
        });
      });
      if (solucion) for (const [d, a] of REF_H) L.push({ f: d * SF, a: a * sens, g: -1 });
    } else {
      this.ventana = [200, -5];
      const dept = this.exp.startsWith('dept'), th = this.exp === 'dept90' ? Math.PI / 2 : (3 * Math.PI) / 4;
      const base = AB_C * RG ** 2.5 * sens;                                  // por carbono y mol/L, relativo a un ¹H
      this.carbonos = [];
      S.c.forEach(([d, nH, nC, lab, J1], i) => {
        let k;
        if (dept) k = nH ? (1 / RG) * nH * Math.sin(th) * Math.cos(th) ** (nH - 1) * 0.7 : 0;   // transferencia desde los ¹H
        else k = nH ? F13.prot : F13.cuat;
        const a = base * c * nC * k;
        this.carbonos.push({ d, nH, nC, lab, a, i });
        if (!a) return;
        if (this.exp === 'c13c' && nH) pascal(nH).forEach((w, j) => L.push({ f: d * SF + (j - nH / 2) * J1, a: (a * w) / 2 ** nH, g: i }));
        else L.push({ f: d * SF, a, g: i });
      });
      if (solucion && !dept) for (const j of [-1, 0, 1]) L.push({ f: CDCL3.d * SF + j * CDCL3.J, a: (base * CDCL3.c * CDCL3.f) / 3, g: -1 });
    }
    this.lineas = L;
    this.nH = this.grupos.reduce((s, g) => s + g.n, 0);
    this.regiones = this.calcRegiones();
    if (this.exp !== 'reac') this.fid0 = this.fidDe(L);
    else this.fid0 = this.mezcla(C0, 0);
    // ruido por punto y por componente (un transitorio): ∝ √SW
    this.sigma = calibrar() * Math.sqrt(this.SW / SW_REF);
    // escala vertical: espectro sin ruido
    const sp = this.transformar(this.fid0[0], this.fid0[1], 0);
    const [p0, p1] = this.ventana;
    let mx = 0; for (let k = 0; k < sp.length; k++) { const p = this.ppm(k); if (p < p0 && p > p1 && Math.abs(sp[k]) > mx) mx = Math.abs(sp[k]); }
    this.escala = mx || 1;
    this.dirty = true;
  }
  /** FID sin ruido de una lista de líneas. */
  fidDe(L) {
    const N = this.N, dt = 1 / this.SW, re = new Float64Array(N), im = new Float64Array(N);
    for (const l of L) {
      const R2 = Math.PI * (l.lw || this.LW), w = 2 * Math.PI * (l.f - this.PPM_C * this.SF) * dt, dec = Math.exp(-R2 * dt);
      const cr = Math.cos(w) * dec, ci = Math.sin(w) * dec;
      let pr = l.a, pi = 0;
      for (let k = 0; k < N; k++) { re[k] += pr; im[k] += pi; const t = pr * cr - pi * ci; pi = pr * ci + pi * cr; pr = t; }
    }
    return [re, im];
  }
  /** FID de la mezcla de reacción con [AcOEt] = cE (el resto, acetato y etanol). */
  mezcla(cE, ruido) {
    const N = this.N, re = new Float64Array(N), im = new Float64Array(N), cP = C0 - cE, E = this.especies;
    for (let k = 0; k < N; k++) {
      re[k] = E.ester[0][k] * cE + (E.etanol[0][k] + E.acetato[0][k]) * cP + this.agua[0][k];
      im[k] = E.ester[1][k] * cE + (E.etanol[1][k] + E.acetato[1][k]) * cP + this.agua[1][k];
    }
    void ruido;
    return [re, im];
  }
  /** Regiones de integración: grupos cuyos multipletes se solapan se integran juntos. */
  calcRegiones() {
    if (this.nucleo !== 'h') return [];
    const m = 3 * this.LW + 2.5;
    const rs = this.grupos.map((G) => ({ a: G.f0 - m, b: G.f1 + m, gs: [G] })).sort((x, y) => x.a - y.a);
    const out = [];
    for (const r of rs) { const u = out[out.length - 1]; if (u && r.a <= u.b) { u.b = Math.max(u.b, r.b); u.gs.push(r.gs[0]); } else out.push({ ...r, gs: [...r.gs] }); }
    for (const r of out) { r.n = r.gs.reduce((s, g) => s + g.n, 0); r.d = r.gs.reduce((s, g) => s + g.d * g.n, 0) / r.n; }
    return out;
  }
  /** Espectro (parte real) de un FID con ruido de desviación s por componente. Índice 0 = frecuencia más negativa. */
  transformar(re0, im0, s) {
    const N = this.N, re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) { re[i] = re0[i] + (s ? s * gauss() : 0); im[i] = im0[i] + (s ? s * gauss() : 0); }
    re[0] *= 0.5; im[0] *= 0.5;
    this.ultimoFID = [re.slice(), im.slice()];
    fft(re, im);
    const out = new Float64Array(N);
    for (let i = 0; i < N; i++) out[i] = re[(i + N / 2) % N];
    return out;
  }
  ppm(i) { return this.PPM_C + ((i - this.N / 2) * this.SW) / this.N / this.SF; }
  idx(p) { return Math.round(((p - this.PPM_C) * this.SF * this.N) / this.SW + this.N / 2); }
  integral(sp, p0, p1) { let a = this.idx(p0), b = this.idx(p1); if (a > b) [a, b] = [b, a]; let s = 0; for (let i = Math.max(0, a); i <= Math.min(this.N - 1, b); i++) s += sp[i]; return s; }
  medirSN(sp) {
    const nuc = this.nucleo, [a, b] = nuc === 'h' ? [-1.2, -0.6] : [-12, -6];
    const ia = this.idx(a), ib = this.idx(b); let s2 = 0, c = 0, mu = 0;
    for (let i = ia; i < ib; i++) { mu += sp[i]; c++; } mu /= c;
    for (let i = ia; i < ib; i++) s2 += (sp[i] - mu) ** 2;
    const rms = Math.sqrt(s2 / c);
    const [p0, p1] = this.ventana; let mx = 0;
    const excl = nuc === 'h' ? [[0.12, -0.12], [7.3, 7.22]] : [[79, 75]];        // TMS, CHCl₃ y CDCl₃ no cuentan
    for (let i = 0; i < this.N; i++) { const p = this.ppm(i); if (p < p0 && p > p1 && !excl.some(([u, v]) => p < u && p > v) && Math.abs(sp[i]) > mx) mx = Math.abs(sp[i]); }
    return mx / (2 * rms);
  }

  reiniciar() {
    this.scan = 0; this.tf = 0; this.fase = 0; this.espectro = null; this.fidMostrado = null; this.tUlt = 0; this.dirty = true;
    this.tReac = 0; this.puntos = []; this.proxAdq = this.ns * TR.h;
  }
  dur() { const d1 = 2.8, resto = this.ns > 1 ? Math.min(7, 0.45 * (this.ns - 1)) / (this.ns - 1) : 0; return { d1, dn: Math.max(0.004, resto) }; }
  acumular() {
    this.espectro = this.transformar(this.fid0[0], this.fid0[1], this.sigma / Math.sqrt(this.scan));
    this.fidMostrado = this.ultimoFID;
    this.sn = this.medirSN(this.espectro);
  }
  /** Reacción: espectro adquirido entre t1 y t2 (s), con la concentración media de ese intervalo. */
  adquirirReac(t1, t2) {
    const a = K_SAP * C0, cE = t2 > t1 ? (C0 * Math.log((1 + a * t2) / (1 + a * t1))) / (a * (t2 - t1)) : C0 / (1 + a * t2);
    const f = this.mezcla(cE);
    this.espectro = this.transformar(f[0], f[1], this.sigma / Math.sqrt(this.ns));
    this.fidMostrado = this.ultimoFID;
    this.sn = this.medirSN(this.espectro);
    const iE = this.integral(this.espectro, 2.13, 2.02), iA = this.integral(this.espectro, 1.96, 1.85);
    const x = iE + iA > 0 ? Math.max(0, Math.min(1.2, iE / (iE + iA))) : 0;
    this.puntos.push({ t: (t1 + t2) / 2, c: x * C0, real: cE });
  }

  update(dt) {
    if (!this.active) return;
    dt = Math.min(dt, 0.05);
    this.tf += dt;
    const TP = 0.35;
    let tl = 0;
    if (this.exp === 'reac') {
      // 20 min de reacción en unos 16 s; un espectro cada NS × TR
      const v = T_REAC / 16, paso = this.ns * TR.h;
      if (this.fase < 2) {
        this.tReac += dt * v;
        while (this.tReac >= this.proxAdq && this.proxAdq <= T_REAC) { this.adquirirReac(this.proxAdq - paso, this.proxAdq); this.proxAdq += paso; this.scan = this.puntos.length; this.dirty = true; }
        if (this.tReac >= T_REAC) { this.fase = 2; this.tf = 0; }
      } else if (this.tf > 5) this.reiniciar();
      tl = (this.tf * 1.1) % 2.6;
      this.faseTxt = this.fase === 2 ? 'Reacción seguida' : `t = ${fmt(this.tReac / 60, 1)} min`;
    } else {
      const { d1, dn } = this.dur();
      if (this.fase === 0) {
        if (this.tf >= d1) { this.scan = 1; this.acumular(); this.tf = 0; this.fase = this.ns > 1 ? 1 : 2; this.dirty = true; }
      } else if (this.fase === 1) {
        const n = 1 + Math.floor(this.tf / dn);
        if (n > this.scan) { this.scan = Math.min(this.ns, n); if (this.tf - this.tUlt > 0.12 || this.scan === this.ns) { this.acumular(); this.tUlt = this.tf; this.dirty = true; } }
        if (this.scan >= this.ns) { this.acumular(); this.fase = 2; this.tf = 0; this.dirty = true; }
      } else if (this.tf > 5) this.reiniciar();
      if (this.fase === 0) tl = this.tf; else if (this.fase === 1) tl = (this.tf % dn) * (d1 / Math.max(dn, 1e-3)); else tl = d1 + this.tf;
      this.uFID = this.fase === 0 ? Math.max(0, (this.tf - TP) / (d1 - TP)) : 1;
    }
    // magnetización: pulso (giro de 90°), precesión alrededor de B₀ (x) con amortiguamiento y recuperación
    const pul = tl < TP ? tl / TP : 1, th = Math.PI / 2;
    const ang = pul < 1 ? th * pul : th, tp = Math.max(0, tl - TP), T2v = 0.7, T1v = 1.6;
    const mt = Math.sin(ang) * (pul < 1 ? 1 : Math.exp(-tp / T2v));
    const mz = pul < 1 ? Math.cos(ang) : 1 - Math.exp(-tp / T1v);
    const fi = -tp * 2 * Math.PI * 0.9;
    const vv = new THREE.Vector3(mz, mt * Math.cos(fi), mt * Math.sin(fi));
    const Lf = 2.3 * Math.max(0.04, vv.length());
    if (vv.lengthSq() > 1e-6) this.flecha.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vv.clone().normalize());
    this.flecha.scale.set(1.9, Lf, 1.9);
    const enPulso = tl < TP && this.fase < 2, recibe = !enPulso && this.fase < 2;
    this.brillo(enPulso ? 1.4 : recibe ? 0.5 : 0, enPulso ? 0xff8a1f : 0x4a8cff);
    if (this.exp !== 'reac') this.faseTxt = this.fase === 2 ? 'Espectro (FT)' : enPulso ? 'Pulso de RF' : this.fase === 0 ? 'Adquisición del FID' : 'Acumulando transitorios';
    this.frame = (this.frame || 0) + 1;
    if (this.dirty || this.frame % 3 === 0) { this.drawUI(); this.dirty = false; }
  }
  brillo(k, col) {
    this.glow = k; this.glowC = col;
    for (const m of this.refs.bobinasRF || []) { m.material.emissive.setHex(col || 0); m.material.emissiveIntensity = k; }
  }

  /* ---------- paneles ---------- */
  drawUI() {
    this.drawEspectro();
    if (this.exp === 'reac') this.drawCinetica(); else this.drawFID();
    const e = this.els, nuc = this.nucleo;
    e.nu.textContent = `${nuc === 'h' ? '¹H' : '¹³C'} ${fmt(this.SF, this.SF < 100 ? 2 : 1)} MHz`;
    e.B.textContent = `${fmt(this.B0, 2)} T`;
    if (this.exp === 'reac') {
      e.ns.textContent = `${this.puntos.length} espectros · NS ${this.ns}`;
      e.t.textContent = `1 espectro cada ${dura(this.ns * TR.h)}`;
    } else {
      e.ns.textContent = `${this.scan} / ${this.ns}`;
      e.t.textContent = `${dura(this.ns * this.TR)} (TR ${this.TR} s)`;
    }
    e.sn.textContent = this.espectro ? (this.sn < 1.5 ? '< 2' : fmt(this.sn, this.sn < 10 ? 1 : 0)) : '–';
    e.lw.textContent = nuc === 'h' ? `${fmt(this.lw, 2)} Hz · ${fmt((this.lw / this.SF) * 1000, 1)} ppb` : `${fmt(this.LW, 2)} Hz (LB 1 Hz)`;
    e.fase.textContent = this.faseTxt || '–';
  }
  drawFID() {
    const cv = this.els.c2; if (!cv.clientWidth) return;
    const [g, w, h] = setupCanvas(cv), C = chartColors();
    const L = 8, R = 8, T = 18, B = 22, pw = w - L - R, ph = h - T - B, yc = T + ph / 2;
    g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(L, yc); g.lineTo(L + pw, yc); g.stroke();
    g.strokeStyle = C.axis; g.beginPath(); g.moveTo(L, T + ph); g.lineTo(L + pw, T + ph); g.stroke();
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center';
    for (let s = 0; s <= Math.floor(this.AQ); s++) g.fillText(String(s), L + (s / this.AQ) * pw, T + ph + 12);
    g.textAlign = 'right'; g.fillText('t (s)', L + pw, T + ph + 21);
    g.textAlign = 'left'; g.font = '11px Segoe UI, sans-serif';
    const src = this.fidMostrado || this.fid0, uMax = this.fidMostrado ? 1 : this.uFID || 0;
    const N = this.N; let amp = 1e-12; for (let i = 0; i < 64; i++) amp = Math.max(amp, Math.abs(this.fid0[0][i]));
    amp = Math.max(amp, (this.sigma / Math.sqrt(Math.max(1, this.scan))) * 2.5) * 1.05;
    const re = src[0];
    g.fillStyle = C.line; g.globalAlpha = 0.85;
    const cols = Math.floor(pw * uMax);
    for (let x = 0; x < cols; x++) {
      const a = Math.floor((x / pw) * N), b = Math.max(a + 1, Math.floor(((x + 1) / pw) * N));
      let lo = Infinity, hi = -Infinity; for (let i = a; i < b; i++) { const v = re[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
      const y0 = yc - (hi / amp) * ph * 0.48, y1 = yc - (lo / amp) * ph * 0.48;
      g.fillRect(L + x, Math.max(T, y0), 1, Math.max(1, Math.min(T + ph, y1) - Math.max(T, y0)));
    }
    g.globalAlpha = 1; g.fillStyle = C.text;
    g.fillText(this.scan > 1 ? `Promedio de ${this.scan} FID (Re)` : this.scan === 1 ? '1 transitorio (Re)' : 'Adquiriendo…', L + 2, T - 6);
    g.textAlign = 'right'; g.fillText(`AQ ${fmt(this.AQ, 2)} s · SW ${fmt(this.SW / 1000, 2)} kHz`, L + pw, T - 6);
  }
  drawCinetica() {
    const cv = this.els.c2; if (!cv.clientWidth) return;
    const [g, w, h] = setupCanvas(cv), C = chartColors();
    const L = 40, R = 10, T = 18, B = 24, pw = w - L - R, ph = h - T - B;
    const X = (t) => L + (t / T_REAC) * pw, Y = (c) => T + ph - (c / (C0 * 1.08)) * ph;
    g.strokeStyle = C.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(L, T); g.lineTo(L, T + ph); g.lineTo(L + pw, T + ph); g.stroke();
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center';
    for (let m = 0; m <= 20; m += 5) g.fillText(String(m), X(m * 60), T + ph + 12);
    g.textAlign = 'right'; g.fillText('t (min)', L + pw, T + ph + 22);
    for (const c of [0, 0.025, 0.05]) { g.fillText(fmt(c, 3), L - 4, Y(c) + 3); g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L, Y(c)); g.lineTo(L + pw, Y(c)); g.stroke(); }
    // curva de segundo orden y producto
    g.lineWidth = 1.2; g.strokeStyle = C.grid; g.beginPath();
    for (let i = 0; i <= 120; i++) { const t = (i / 120) * T_REAC, c = C0 / (1 + K_SAP * C0 * t); i ? g.lineTo(X(t), Y(c)) : g.moveTo(X(t), Y(c)); }
    g.stroke();
    g.fillStyle = C.line; for (const p of this.puntos) { g.beginPath(); g.arc(X(p.t), Y(p.c), 2.6, 0, 7); g.fill(); }
    g.fillStyle = C.peak; for (const p of this.puntos) { g.beginPath(); g.arc(X(p.t), Y(C0 - p.c), 2.2, 0, 7); g.fill(); }
    // ajuste lineal de 1/[AcOEt] frente a t: pendiente = k
    g.textAlign = 'left'; g.font = '11px Segoe UI, sans-serif'; g.fillStyle = C.text;
    const ps = this.puntos.filter((p) => p.c > 0.003);
    let txt = 'Integrales: CH₃CO del acetato de etilo (2,08 ppm) y CH₃COO⁻ (1,91 ppm)';
    if (ps.length >= 3) {
      const xs = ps.map((p) => p.t), ys = ps.map((p) => 1 / p.c), n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
      let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
      txt = `1/[AcOEt] frente a t: pendiente k = ${fmt(sxy / sxx, 3)} L mol⁻¹ s⁻¹ (simulado con ${fmt(K_SAP, 2)})`;
    }
    g.fillText(txt, L + 2, T - 6);
    g.textAlign = 'right'; g.fillStyle = C.line; g.fillText('● [AcOEt]', L + pw, T + 10); g.fillStyle = C.peak; g.fillText('● [CH₃COO⁻]', L + pw, T + 24);
  }
  drawEspectro() {
    const [g, w, h] = setupCanvas(this.els.c1), C = chartColors();
    const nuc = this.nucleo, dept = this.exp.startsWith('dept');
    const L = 10, R = 10, T = nuc === 'h' ? 82 : 40, B = 30, pw = w - L - R, ph = h - T - B, yb = T + ph * (this.exp === 'dept135' ? 0.5 : 1);
    const [p0, p1] = this.ventana, X = (p) => L + ((p0 - p) / (p0 - p1)) * pw;
    g.strokeStyle = C.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(L, T + ph); g.lineTo(L + pw, T + ph); g.stroke();
    if (yb < T + ph) { g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L, yb); g.lineTo(L + pw, yb); g.stroke(); }
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center';
    const paso = nuc === 'h' ? (p0 - p1 > 5 ? 1 : 0.5) : 20;
    for (let p = Math.ceil(p1 / paso) * paso; p <= p0; p += paso) { g.fillText(fmt(p, paso < 1 ? 1 : 0), X(p), T + ph + 12); g.beginPath(); g.moveTo(X(p), T + ph); g.lineTo(X(p), T + ph + 3); g.stroke(); }
    g.textAlign = 'right'; g.fillText('δ (ppm)', L + pw, T + ph + 24);
    const S = MUESTRAS[this.muestra];
    const nomExp = { h1: '¹H', c13: '¹³C{¹H}', c13c: '¹³C acoplado', dept135: 'DEPT-135', dept90: 'DEPT-90', reac: '¹H · saponificación del acetato de etilo en H₂O' }[this.exp];
    const disol = this.exp === 'reac' ? 'agua suprimida' : this.conc === 'puro' ? 'líquido puro' : `${fmt(this.c, this.c < 1 ? 2 : 0)} M en CDCl₃`;
    g.textAlign = 'left'; g.font = '11px Segoe UI, sans-serif';
    g.fillText(this.exp === 'reac' ? `${nomExp} · ${fmt(this.SF, 0)} MHz` : w > 560 ? `${nomExp} · ${S.nombre} (${S.formula}) · ${disol} · ${fmt(this.SF, this.SF < 100 ? 1 : 0)} MHz`
      : `${nomExp} · ${S.nombre} · ${fmt(this.SF, 0)} MHz`, L, 12);
    if (!this.espectro) { g.fillText(this.exp === 'reac' ? (this.ns * TR.h > T_REAC ? `Con NS = ${this.ns}, cada espectro tardaría ${dura(this.ns * TR.h)}: más que toda la reacción. Usa 1, 4 o 16 transitorios.` :'Mezcla recién preparada: el primer espectro llega al terminar su adquisición…') : 'El espectro aparece al terminar el primer transitorio y su transformada de Fourier…', L + 6, T + ph / 2); return; }
    const sp = this.espectro, k0 = (this.exp === 'dept135' ? 0.46 : 0.86) * ph, Y = (v) => yb - (v / this.escala) * k0;
    g.strokeStyle = C.line; g.lineWidth = 1.1; g.beginPath();
    let first = true;
    for (let x = 0; x <= pw; x++) {
      const pa = p0 - (x / pw) * (p0 - p1), pb = p0 - ((x + 1) / pw) * (p0 - p1);
      let a = this.idx(pb), b = this.idx(pa); if (a > b) [a, b] = [b, a]; a = Math.max(0, a); b = Math.min(this.N - 1, Math.max(a, b));
      let lo = Infinity, hi = -Infinity; for (let i = a; i <= b; i++) { if (sp[i] < lo) lo = sp[i]; if (sp[i] > hi) hi = sp[i]; }
      const yh = Math.max(T - 4, Y(hi)), yl = Math.min(T + ph + 4, Y(lo));
      if (first) { g.moveTo(L + x, yh); first = false; } else g.lineTo(L + x, yh);
      if (yl - yh > 1) g.lineTo(L + x, yl);
    }
    g.stroke();
    g.font = '9.5px Segoe UI, sans-serif'; g.fillStyle = C.text; g.textAlign = 'center';
    if (nuc === 'h' && this.exp !== 'reac' && this.conc !== 'puro') for (const [d, , lab] of REF_H) g.fillText(lab, X(d), T + ph - 6);
    if (this.exp === 'reac') g.fillText('H₂O (suprimida)', X(4.79), T + ph - 6);
    if (nuc === 'c') this.rotulosC(g, C, X, Y, T, ph, yb);
    else this.rotulosH(g, C, X, T, ph, pw, L, sp);
    if (this.sn < 3) {
      g.fillStyle = C.bad || C.text; g.font = '600 11px Segoe UI, sans-serif'; g.textAlign = 'center';
      g.fillText(nuc === 'c' ? `S/R ≈ ${fmt(this.sn, 1)}: con ${this.ns} transitorios el ¹³C apenas sale del ruido. Prueba con 1024 o 4096.` : 'Señal casi enterrada en el ruido: aumenta NS o la concentración.', L + pw / 2, T + ph * 0.3);
    }
  }
  rotulosC(g, C, X, Y, T, ph, yb) {
    g.font = '9.5px Segoe UI, sans-serif'; g.textAlign = 'center';
    // rótulos escalonados en cuatro alturas cuando las señales están cerca
    const dept = this.exp.startsWith('dept'), usados = [];
    for (const cb of [...this.carbonos].sort((a, b) => b.d - a.d)) {
      const x = X(cb.d);
      const nivel = usados.filter((u) => Math.abs(u - x) < 70).length % 4;
      usados.push(x);
      const tipo = cb.nH === 0 ? 'C' : cb.nH === 1 ? 'CH' : `CH${cb.nH === 2 ? '₂' : '₃'}`;
      const vis = cb.a !== 0;
      g.fillStyle = dept ? (vis ? C.peak : C.grid) : C.text;
      g.fillText(dept ? `${fmt(cb.d, 1)} ${tipo} ${vis ? (cb.a > 0 ? '↑' : '↓') : '(no aparece)'}` : `${fmt(cb.d, 1)} ${cb.lab}`, x, T + 2 + 11 * nivel);
    }
    if (this.conc !== 'puro' && !dept) { g.fillStyle = C.text; g.fillText('CDCl₃ (t, ¹J C–D)', X(CDCL3.d), T + ph - 6); }
    if (this.exp === 'c13c') { g.fillStyle = C.peak; g.font = '600 10px Segoe UI, sans-serif'; g.textAlign = 'left';
      g.fillText(`¹J(C,H) ≈ 125–160 Hz = ${fmt(125 / this.SF, 1)}–${fmt(160 / this.SF, 1)} ppm a ${fmt(this.SF, 1)} MHz: los multipletes se solapan`, 14, yb - ph * 0.86 + 34); }
  }
  rotulosH(g, C, X, T, ph, pw, L, sp) {
    // integrales por región (las señales que se solapan se integran juntas)
    const df = this.SW / this.N, reac = this.exp === 'reac';
    const yb = T + ph;
    const ints = this.regiones.map((r) => {
      const a = this.idx(r.a / this.SF), b = this.idx(r.b / this.SF); let s = 0; const acc = [];
      for (let i = a; i <= b; i++) { s += sp[i] * df; acc.push(s); } return { r, a, s, acc };
    });
    const tot = ints.reduce((q, x) => q + x.s, 0), kmax = Math.max(...ints.map((x) => x.s), 1e-12);
    if (!reac && this.sn >= 5 && tot > 0) {
      g.strokeStyle = C.peak; g.lineWidth = 1.2;
      for (const it of ints) {
        g.beginPath(); it.acc.forEach((v, j) => { const x = X(this.ppm(it.a + j)), y = yb - 8 - (v / kmax) * ph * 0.42; j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
        g.fillStyle = C.peak; g.font = '600 10px Segoe UI, sans-serif'; g.textAlign = 'center';
        g.fillText(fmt((it.s / tot) * this.nH, 2), X(it.r.d), yb + 24);
      }
    }
    // ampliaciones de cada región (en Hz) con su asignación
    const cajas = this.regiones.map((r) => ({ r, x: X(r.d) })).sort((a, b) => a.x - b.x);
    const n = cajas.length, wc = Math.min(130, (pw - 8 * (n - 1)) / n), hc = 38;
    let prev = L - 8;
    cajas.forEach((c, i) => { c.x0 = Math.max(prev + 8, Math.min(c.x - wc / 2, L + pw - (n - i) * (wc + 8) + 8)); prev = c.x0 + wc; });
    for (const c of cajas) {
      const r = c.r, m = Math.max(3, 2 * this.LW), fa = r.a + 2.5 - m, fb = r.b - 2.5 + m, ya = 38, yz = ya + hc;
      g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(c.x0, ya, wc, hc);
      g.beginPath(); g.moveTo(c.x0 + wc / 2, yz); g.lineTo(c.x, Math.max(yz + 2, T - 2)); g.stroke();
      const ia = this.idx(fa / this.SF), ib = this.idx(fb / this.SF);
      let mx = 1e-12; for (let i = ia; i <= ib; i++) mx = Math.max(mx, sp[i]);
      const ref = Math.max(mx, this.escala * 0.08);
      g.save(); g.beginPath(); g.rect(c.x0, ya, wc, hc); g.clip();
      g.strokeStyle = C.line; g.lineWidth = 1; g.beginPath();
      for (let i = ia; i <= ib; i++) { const f = this.ppm(i) * this.SF, x = c.x0 + wc - ((f - fa) / (fb - fa)) * wc, y = yz - 2 - (sp[i] / ref) * (hc - 15); i === ia ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke(); g.restore();
      const G = r.gs;
      g.fillStyle = C.text; g.font = '600 9.5px Segoe UI, sans-serif'; g.textAlign = 'left';
      const ds = G.map((q) => q.d), dmin = Math.min(...ds), dmax = Math.max(...ds);
      g.fillText(G.length === 1 ? `${fmt(G[0].d, 2)} ${G[0].lab}` : `${fmt(dmax, 2)}–${fmt(dmin, 2)} · ${G.length} señales`, c.x0 + 1, ya - 9);
      g.fillStyle = C.peak; g.font = '9px Segoe UI, sans-serif';
      g.fillText(G.length === 1 ? `${G[0].mult}${G[0].J.length ? ` · J ${G[0].J.map((j) => fmt(j, 1)).join('/')}` : ''}` : G.map((q) => q.lab).join(' + ').slice(0, 34), c.x0 + 1, ya - 0.5);
      const w10 = (10 / (fb - fa)) * wc;
      if (w10 < wc * 0.6) { g.strokeStyle = C.text; g.lineWidth = 1.4; g.beginPath(); g.moveTo(c.x0 + 3, yz - 3); g.lineTo(c.x0 + 3 + w10, yz - 3); g.stroke(); g.lineWidth = 1;
        g.fillStyle = C.text; g.textAlign = 'left'; g.font = '8.5px Segoe UI'; g.fillText('10 Hz', c.x0 + 5 + w10, yz - 1); }
    }
  }
}

const NO_REAC = (v) => v.exp !== 'reac';
export const PANEL = {
  titulo: 'Simulación RMN de sobremesa',
  controles: [
    { id: 'exp', label: 'Experimento', value: 'h1', opciones: [['h1', '¹H'], ['c13', '¹³C{¹H} desacoplado'], ['c13c', '¹³C acoplado (sin desacoplar)'], ['dept135', 'DEPT-135'], ['dept90', 'DEPT-90'], ['reac', 'Seguimiento de reacción (¹H)']] },
    { id: 'muestra', label: 'Muestra', value: 'acetato', opciones: Object.entries(MUESTRAS).map(([k, m]) => [k, m.nombre]), visible: NO_REAC },
    { id: 'campo', label: 'Campo', value: '80', opciones: [['80', 'Spinsolve · 80 MHz (1,88 T)'], ['400', 'Comparación · 400 MHz (9,4 T)']] },
    { id: 'conc', label: 'Concentración', value: '1', opciones: [['0.08', '0,08 M (≈ 1 %)'], ['1', '1 M'], ['puro', 'Líquido puro']], visible: NO_REAC },
    { id: 'ns', label: 'Transitorios (NS)', value: '16', opciones: [['1', '1'], ['4', '4'], ['16', '16'], ['64', '64'], ['256', '256'], ['1024', '1024'], ['4096', '4096']] },
    { id: 'shim', label: 'Homogeneidad (¹H)', value: '0.35', opciones: [['0.2', 'ULTRA · 0,2 Hz'], ['0.35', 'Especificación · 0,35 Hz'], ['1', 'Shim regular · 1 Hz']] },
  ],
  lecturas: [['nu', 'Frecuencia'], ['B', 'Campo B₀'], ['ns', 'Transitorios'], ['t', 'Duración'], ['sn', 'S/R (pico mayor)'], ['lw', 'Anchura de línea'], ['fase', 'Fase']],
  nota: 'Espectros de ¹H exactos (hamiltoniano de espín; δ y J de bibliografía redondeados). S/R calibrada con la especificación de Magritek (> 200:1, CH₂ del etilbenceno al 1 %, un transitorio, dos canales) y escalada como √NS, B₀^{3/2} y γ^{5/2}; NOE, saturación y tiempos de repetición (10 s para ¹H, 4 s para ¹³C) aproximados. Reacción: k de bibliografía (≈ 0,11 L mol⁻¹ s⁻¹, 25 °C).',
  leyenda: [['#ff8a1f', 'magnetización M y pulso de RF'], ['#4a8cff', 'recepción · eje de B₀ (horizontal)']],
  graficas: ['Espectro tras la transformada de Fourier', 'FID (señal de inducción libre) · cinética en el seguimiento de reacción'],
};
