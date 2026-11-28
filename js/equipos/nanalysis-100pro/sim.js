// Simulación del Nanalysis 100PRO centrada en leer espectros: ¹H a 100 MHz comparado con 60 MHz, ¹³C{¹H} con APT y DEPT-135, mapa
// HSQC editado (¹H–¹³C) y cuantificación (qNMR) con patrón interno. Todos son experimentos de la biblioteca del equipo según Nanalysis
// (1D, DEPT, APT, HSQC, HSQC-ME…; módulo qNMR opcional).
// · ¹H: espectro exacto. Cada sistema de espines se diagonaliza con la función de la simulación del Spinsolve (hamiltoniano
//   H = Σ νᵢ Izᵢ + Σ Jᵢⱼ Iᵢ·Iⱼ por bloques de Mz); a 60 MHz Δν/J es menor y aparecen efectos de segundo orden (AA′BB′ del ibuprofeno,
//   sistema vinílico del crotonato de etilo).
// · ¹³C (25,1 MHz a 2,35 T): ¹³C{¹H} con NOE aproximado; APT (eco de espín con τ = 1/145 Hz: señal ∝ cosⁿ(πJτ), C y CH₂ positivos, CH
//   y CH₃ negativos); DEPT-135 (n·sen θ·cosⁿ⁻¹θ·γH/γC). Acoplamientos a larga distancia omitidos.
// · HSQC editado: picos de cruce (δH, δC) de los carbonos con H; CH y CH₃ positivos, CH₂ negativos. Señal/ruido estimada a partir de la
//   del ¹H (abundancia del ¹³C, eficiencia de transferencia ≈ 0,6 y reparto en multipletes ≈ 0,25; orientativo), ∝ √(NS·NI).
// · qNMR: ibuprofeno (lote simulado con 98,5 % de pureza) y 1,3,5-trimetoxibenceno como patrón interno. Cada señal se satura según
//   1 − exp(−TR/T₁) con TR = AQ + D1 (T₁ supuestos); las integrales son las áreas exactas de las líneas más el ruido del espectro.
// · Señal/ruido calibrada con la especificación de Nanalysis para dos canales: > 220:1 con etilbenceno al 1 %, un transitorio
//   (aquí S/R = altura / (2 × ruido rms), línea de 0,5 Hz). Escala con la concentración, √NS, B₀^{3/2} y, en el ¹³C, γ^{5/2} y la
//   abundancia. NOE, eficiencias y tiempos de repetición son aproximados: S/R y duraciones son orientativas.
import * as THREE from 'three';
import { chartColors, setupCanvas } from '../../simcore.js';
import { lineasSistema, MUESTRAS as SPIN } from '../magritek-spinsolve80/sim.js';
import { YC, ZS } from './geometria.js';

const GAMMA_H = 42.577478, XI_C = 0.2514502, XI_D = 0.15350609;   // MHz/T; ν(¹³C)/ν(¹H) y ν(²H)/ν(¹H)
const RG = 1 / 3.9772, AB_C = 0.0107;
const PUNTOS = { h: { 100: 8192, 60: 4096 }, c: { 100: 16384, 60: 8192 } };
const SWP = { h: 12, c: 230 }, CEN = { h: 4.5, c: 100 };
const LW_H = 0.5, LB_C = 1.0;                                       // anchura de línea del ¹H (especificación) y LB del ¹³C (Hz)
const REF = { c: 0.0817, sn: 220, lw: 0.5 };                        // etilbenceno al 1 %: S/R 220 a 100 MHz
const TR = { h: 10, c: 4, hsqc: 1.5 };                              // tiempos de repetición supuestos (s)
const NI = 128;                                                     // incrementos de t₁ del HSQC
const TAU_APT = 1 / 145;                                            // retardo del APT (s)
const POS = '#d9480f', NEG = '#1c7ed6';                             // colores de los picos del HSQC editado
const F13 = { prot: 1.6, cuat: 0.4 };                               // NOE × saturación parcial (aprox.)
// qNMR: masas pesadas, purezas y volumen
const Q = { ma: 20.0, ms: 10.0, Pa: 0.985, Ps: 0.999, V: 0.6, Ma: 206.28, Ms: 168.19, Na: 2, Ns: 3, da: 2.45, ds: 6.09, ventHz: 9 };

/* ---------------- muestras (CDCl₃; δ y J de bibliografía redondeados) ---------------- */
// ¹H: sistemas de espines (formato de la simulación del Spinsolve) con T₁ supuestos por grupo (s, para el qNMR).
// ¹³C: [δC, nº de H, nº de C equivalentes, etiqueta, ¹J(C,H) Hz, δH del H unido]
export const MUESTRAS = {
  ibuprofeno: {
    nombre: 'Ibuprofeno', formula: 'C₁₃H₁₈O₂',
    h: [
      { grupos: [[7.21, 2, 'H-2,6', 'AA′BB′'], [7.10, 2, 'H-3,5', 'AA′BB′']], t1: [3.0, 3.0],
        espines: [[7.21, 0], [7.10, 1], [7.10, 1], [7.21, 0]],
        Jesp: [[0, 1, 8.0], [2, 3, 8.0], [0, 3, 2.0], [1, 2, 2.0], [0, 2, 0.5], [1, 3, 0.5]] },
      { grupos: [[3.71, 1, 'CH (α)', 'q'], [1.50, 3, 'CH₃ (α)', 'd']], J: [[0, 1, 7.2]], t1: [2.5, 1.3] },
      { grupos: [[2.45, 2, 'ArCH₂', 'd'], [1.85, 1, 'CH (iBu)', 'm'], [0.90, 6, '(CH₃)₂', 'd']], J: [[0, 1, 7.2], [1, 2, 6.6]], t1: [1.8, 2.0, 1.5] },
    ],
    c: [[180.9, 0, 1, 'COOH', 0], [140.9, 0, 1, 'C-4', 0], [137.0, 0, 1, 'C-1', 0], [129.4, 1, 2, 'C-3,5', 158, 7.10], [127.3, 1, 2, 'C-2,6', 158, 7.21],
      [45.0, 2, 1, 'ArCH₂', 127, 2.45], [44.9, 1, 1, 'CH (α)', 130, 3.71], [30.2, 1, 1, 'CH (iBu)', 128, 1.85], [22.4, 3, 2, '(CH₃)₂', 125, 0.90], [18.1, 3, 1, 'CH₃ (α)', 129, 1.50]],
    nota: 'COOH ≈ 11–12 ppm (ancho), fuera de la ventana',
  },
  crotonato: {
    nombre: 'Crotonato de etilo (E)', formula: 'CH₃CH=CHCOOCH₂CH₃',
    h: [
      { grupos: [[6.97, 1, 'H-3', 'dq'], [5.84, 1, 'H-2', 'dq'], [1.88, 3, 'CH₃ (C-4)', 'dd']], J: [[0, 1, 15.6], [0, 2, 6.9], [1, 2, 1.7]], t1: [4, 4, 2] },
      { grupos: [[4.18, 2, 'OCH₂', 'q'], [1.28, 3, 'OCH₂CH₃', 't']], J: [[0, 1, 7.1]], t1: [3, 3] },
    ],
    c: [[166.6, 0, 1, 'C=O', 0], [144.6, 1, 1, 'C-3', 155, 6.97], [122.8, 1, 1, 'C-2', 160, 5.84], [60.1, 2, 1, 'OCH₂', 147, 4.18], [18.0, 3, 1, 'C-4', 127, 1.88], [14.3, 3, 1, 'CH₃', 127, 1.28]],
  },
};
const TMB = { nombre: '1,3,5-trimetoxibenceno', h: [{ grupos: [[6.09, 3, 'ArH (TMB)', 's']], J: [], t1: [7.0] }, { grupos: [[3.77, 9, 'OCH₃ (TMB)', 's']], J: [], t1: [2.5] }] };
const REF_H = [[0, 0.026, 'TMS'], [7.26, 0.025, 'CHCl₃']];
const CDCL3 = { d: 77.16, c: 12.4, J: 32, f: 0.3 };

/* ---------------- utilidades ---------------- */
const CACHE = new Map();
function lineas(clave, sis, SF) { const k = `${clave}|${SF}`; if (!CACHE.has(k)) CACHE.set(k, lineasSistema(sis, SF)); return CACHE.get(k); }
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
const fmt = (x, d = 0) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ',');
const pascal = (n) => { let r = [1]; for (let i = 0; i < n; i++) r = [...r, 0].map((v, k) => v + (r[k - 1] || 0)); return r; };
const fuertes = (ls) => { const mx = Math.max(...ls.map((l) => l.a)); return ls.filter((l) => l.a >= 0.02 * mx); };
function dura(s) {
  if (s < 90) return `${fmt(s, 0)} s`;
  if (s < 5400) return `${fmt(s / 60, s < 600 ? 1 : 0)} min`;
  if (s < 172800) return `${fmt(s / 3600, 1)} h`;
  return `${fmt(s / 86400, 1)} días`;
}
const tipoC = (n) => (n === 0 ? 'C' : n === 1 ? 'CH' : `CH${n === 2 ? '₂' : '₃'}`);

/** FID sin ruido de una lista de líneas { f (Hz), a, lw? } con la portadora en cen·SF. */
function fidDe(L, N, SW, SF, cen, lw) {
  const dt = 1 / SW, re = new Float64Array(N), im = new Float64Array(N);
  for (const l of L) {
    const w = 2 * Math.PI * (l.f - cen * SF) * dt, dec = Math.exp(-Math.PI * (l.lw || lw) * dt);
    const cr = Math.cos(w) * dec, ci = Math.sin(w) * dec;
    let pr = l.a, pi = 0;
    for (let k = 0; k < N; k++) { re[k] += pr; im[k] += pi; const t = pr * cr - pi * ci; pi = pr * ci + pi * cr; pr = t; }
  }
  return [re, im];
}
/** Calibración: ruido por punto (un transitorio, ¹H a 100 MHz) que da S/R = 220 al CH₂ del etilbenceno al 1 %. */
let SIGMA_REF = 0;
const SW_REF = SWP.h * 100, N_REF = PUNTOS.h[100];
function calibrar() {
  if (SIGMA_REF) return SIGMA_REF;
  const L = lineasSistema(SPIN.etilbenceno.h[1], 100).filter((l) => l[2] === 0).map(([f, I]) => ({ f, a: I * REF.c }));
  const [re, im] = fidDe(L, N_REF, SW_REF, 100, CEN.h, REF.lw);
  re[0] *= 0.5; im[0] *= 0.5; fft(re, im);
  let mx = 0; for (let i = 0; i < N_REF; i++) mx = Math.max(mx, re[i]);
  SIGMA_REF = mx / (2 * REF.sn) / Math.sqrt(N_REF);
  return SIGMA_REF;
}

export class Simulacion {
  constructor(eq, els) {
    this.refs = eq;
    this.els = { c1: els.canvases[0], c2: els.canvases[1], ...els.read };
    this.exp = 'h1'; this.muestra = 'ibuprofeno'; this.campo = 100; this.conc = '0.25'; this.ns = 16; this.d1 = 30;
    // vector de magnetización en la muestra; B₀ es horizontal (eje x)
    const g = new THREE.Group(); g.visible = false; g.renderOrder = 20;
    const mat = new THREE.MeshBasicMaterial({ color: 0xff8a1f, depthTest: false, transparent: true });
    const ejeM = new THREE.MeshBasicMaterial({ color: 0x5da0f5, depthTest: false, transparent: true, opacity: 0.55 });
    const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 12).translate(0, 0.4, 0), mat);
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 16).translate(0, 0.89, 0), mat);
    this.flecha = new THREE.Group(); this.flecha.add(tallo, punta);
    const b0 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 3.2, 8).rotateZ(Math.PI / 2), ejeM);
    for (const m of [tallo, punta, b0]) { m.renderOrder = 20; m.raycast = () => {}; m.userData.noSolid = true; }
    g.add(this.flecha, b0);
    g.position.set(0, YC, ZS);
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
    else if (id === 'd1') this.d1 = +v;
    this.calcular(); this.reiniciar();
  }
  options() { return null; }
  value() { return null; }
  keepGlow() { this.brillo(this.glow || 0, this.glowC || 0); }

  /* ---------- física ---------- */
  get nucleo() { return this.exp === 'h1' || this.exp === 'qnmr' || this.exp === 'hsqc' ? 'h' : 'c'; }
  get nsEf() { return this.exp === 'hsqc' ? Math.max(2, this.ns) : this.ns; }
  calcular() {
    const nuc = this.nucleo, SFH = this.campo, SF = nuc === 'h' ? SFH : SFH * XI_C;
    this.SF = SF; this.SFH = SFH; this.B0 = SFH / GAMMA_H;
    this.SW = SWP[nuc] * SF; this.N = PUNTOS[nuc][SFH]; this.AQ = this.N / this.SW; this.PPM_C = CEN[nuc];
    this.LW = nuc === 'h' ? LW_H : LB_C + LW_H * RG;
    this.TRe = this.exp === 'qnmr' ? this.AQ + this.d1 : this.exp === 'hsqc' ? TR.hsqc : TR[nuc];
    const sens = (SFH / 100) ** 1.5;
    const S = MUESTRAS[this.exp === 'qnmr' ? 'ibuprofeno' : this.muestra];
    const c = +this.conc;
    this.c = c; this.S = S;
    const L = [];
    this.grupos = []; this.carbonos = []; this.cruces = [];
    /** Añade las líneas de ¹H de una lista de sistemas con concentración cc y factor de saturación por grupo. */
    const anadeH = (clave, sistemas, cc, satur = () => 1) => sistemas.forEach((sis, si) => {
      const id0 = `${clave}${si}`;
      for (const [f, I, gq] of lineas(`${clave}-${si}`, sis, SFH)) L.push({ f, a: I * cc * sens * satur(sis, gq), g: `${id0}-${gq}` });
      sis.grupos.forEach(([d, n, lab, mult], gi) => {
        const mine = fuertes(L.filter((l) => l.g === `${id0}-${gi}`));
        const J = sis.Jesp ? [] : sis.J.filter(([a, b]) => a === gi || b === gi).map((x) => x[2]);
        this.grupos.push({ id: `${id0}-${gi}`, d, n, lab, mult, J, f0: Math.min(...mine.map((l) => l.f)), f1: Math.max(...mine.map((l) => l.f)) });
      });
    });
    if (this.exp === 'h1') {
      this.ventana = [8.0, -0.5];
      anadeH(this.muestra, S.h, c);
      for (const [d, a] of REF_H) L.push({ f: d * SF, a: a * sens, g: 'ref' });
    } else if (this.exp === 'qnmr') {
      this.ventana = [8.0, -0.5];
      const ca = (Q.ma * 1e-3 * Q.Pa) / Q.Ma / (Q.V * 1e-3), cs = (Q.ms * 1e-3 * Q.Ps) / Q.Ms / (Q.V * 1e-3);
      const sat = (sis, gq) => 1 - Math.exp(-this.TRe / sis.t1[gq]);
      anadeH('ibuprofeno', MUESTRAS.ibuprofeno.h, ca, sat);
      anadeH('tmb', TMB.h, cs, sat);
      for (const [d, a] of REF_H) L.push({ f: d * SF, a: a * sens, g: 'ref' });
      this.qn = { ca, cs, fa: sat(MUESTRAS.ibuprofeno.h[2], 0), fs: sat(TMB.h[0], 0) };
      // áreas exactas (sin ruido) de las dos señales que se integran
      const area = (d) => L.filter((l) => l.g !== 'ref' && Math.abs(l.f - d * SF) <= Q.ventHz).reduce((s, l) => s + l.a, 0);
      this.qn.Ia0 = area(Q.da); this.qn.Is0 = area(Q.ds);
    } else if (this.exp === 'hsqc') {
      this.ventana = [8.0, -0.2];
      anadeH(this.muestra, S.h, c);
      // picos de cruce: señal/ruido por transitorio e incremento (orientativa), signo editado
      const k1 = REF.sn / (REF.c * 0.375 * 2);                       // S/R de un singlete de 1 M·H (altura de la línea mayor del cuadruplete)
      for (const [dc, nH, nC, lab, , dh] of S.c) {
        if (!nH) continue;
        const sn1 = k1 * c * nC * nH * AB_C * 0.6 * 0.25 * sens;
        this.cruces.push({ dc, dh, nH, lab, signo: nH === 2 ? -1 : 1, sn1 });
      }
    } else {
      this.ventana = [200, -5];
      const base = AB_C * RG ** 2.5 * sens;
      S.c.forEach(([d, nH, nC, lab, J1], i) => {
        let k;
        if (this.exp === 'dept135') { const th = (3 * Math.PI) / 4; k = nH ? (1 / RG) * nH * Math.sin(th) * Math.cos(th) ** (nH - 1) * 0.7 : 0; }
        else if (this.exp === 'apt') k = (nH ? F13.prot : F13.cuat) * 0.85 * (nH ? Math.cos(Math.PI * J1 * TAU_APT) ** nH : 1);
        else k = nH ? F13.prot : F13.cuat;
        const a = base * c * nC * k;
        this.carbonos.push({ d, nH, nC, lab, a, i });
        if (a) L.push({ f: d * SF, a, g: `c${i}` });
      });
      if (this.exp !== 'dept135') for (const j of [-1, 0, 1]) L.push({ f: CDCL3.d * SF + j * CDCL3.J, a: (base * CDCL3.c * CDCL3.f * (this.exp === 'apt' ? 0.85 : 1)) / 3, g: 'ref' });
    }
    this.lineas = L;
    this.nH = this.grupos.reduce((s, g) => s + g.n, 0);
    this.regiones = this.calcRegiones();
    this.fid0 = fidDe(L, this.N, this.SW, this.SF, this.PPM_C, this.LW);
    this.sigma = calibrar() * Math.sqrt(this.SW / SW_REF);
    this.limpio = this.transformar(this.fid0[0], this.fid0[1], 0);
    const [p0, p1] = this.ventana;
    let mx = 0; for (let k = 0; k < this.N; k++) { const p = this.ppm(k); if (p < p0 && p > p1 && Math.abs(this.limpio[k]) > mx) mx = Math.abs(this.limpio[k]); }
    this.escala = mx || 1;
    this.dirty = true;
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
  suma(sp, p0, p1) { let a = this.idx(p0), b = this.idx(p1); if (a > b) [a, b] = [b, a]; let s = 0; for (let i = Math.max(0, a); i <= Math.min(this.N - 1, b); i++) s += sp[i]; return s; }
  medirSN(sp) {
    const nuc = this.nucleo, [a, b] = nuc === 'h' ? [-1.2, -0.6] : [-12, -6];
    const ia = this.idx(a), ib = this.idx(b); let s2 = 0, c = 0, mu = 0;
    for (let i = ia; i < ib; i++) { mu += sp[i]; c++; } mu /= c;
    for (let i = ia; i < ib; i++) s2 += (sp[i] - mu) ** 2;
    const rms = Math.sqrt(s2 / c);
    const [p0, p1] = this.ventana; let mx = 0;
    const excl = nuc === 'h' ? [[0.12, -0.12], [7.3, 7.22]] : [[79, 75]];
    for (let i = 0; i < this.N; i++) { const p = this.ppm(i); if (p < p0 && p > p1 && !excl.some(([u, v]) => p < u && p > v) && Math.abs(sp[i]) > mx) mx = Math.abs(sp[i]); }
    this.rms = rms;
    return mx / (2 * rms);
  }

  reiniciar() { this.scan = 0; this.tf = 0; this.fase = 0; this.espectro = null; this.fidMostrado = null; this.tUlt = 0; this.dirty = true; }
  dur() { const d1 = 2.8, n = this.exp === 'hsqc' ? NI : this.ns, resto = n > 1 ? Math.min(6, 0.45 * (n - 1)) / (n - 1) : 0; return { d1, dn: Math.max(0.004, resto) }; }
  acumular() {
    const nsA = this.exp === 'hsqc' ? this.nsEf : this.scan;
    this.espectro = this.transformar(this.fid0[0], this.fid0[1], this.sigma / Math.sqrt(Math.max(1, nsA)));
    this.fidMostrado = this.ultimoFID;
    this.sn = this.medirSN(this.espectro);
    if (this.exp === 'qnmr') {
      // integrales: área exacta + parte de ruido medida en el espectro (diferencia con el espectro limpio)
      // la suma de los puntos del espectro de una línea de amplitud a vale a·N/2
      const w = Q.ventHz / this.SF, ruido = (d) => ((this.suma(this.espectro, d + w, d - w) - this.suma(this.limpio, d + w, d - w)) * 2) / this.N;
      const q = this.qn;
      q.Ia = q.Ia0 + ruido(Q.da); q.Is = q.Is0 + ruido(Q.ds);
      q.P = (q.Ia / q.Is) * (Q.Ns / Q.Na) * (Q.Ma / Q.Ms) * (Q.ms / Q.ma) * Q.Ps;
    }
  }

  update(dt) {
    if (!this.active) return;
    dt = Math.min(dt, 0.05);
    this.tf += dt;
    const TP = 0.35;
    const { d1, dn } = this.dur(), nTot = this.exp === 'hsqc' ? NI : this.ns;
    if (this.fase === 0) {
      if (this.tf >= d1) { this.scan = 1; if (this.exp !== 'hsqc') this.acumular(); this.tf = 0; this.fase = nTot > 1 ? 1 : 2; if (this.fase === 2) this.acumular(); this.dirty = true; }
    } else if (this.fase === 1) {
      const n = 1 + Math.floor(this.tf / dn);
      if (n > this.scan) { this.scan = Math.min(nTot, n); if (this.exp !== 'hsqc' && (this.tf - this.tUlt > 0.12 || this.scan === nTot)) { this.acumular(); this.tUlt = this.tf; } this.dirty = true; }
      if (this.scan >= nTot) { this.acumular(); this.fase = 2; this.tf = 0; this.dirty = true; }
    } else if (this.tf > 6) this.reiniciar();
    let tl;
    if (this.fase === 0) tl = this.tf; else if (this.fase === 1) tl = (this.tf % dn) * (d1 / Math.max(dn, 1e-3)); else tl = d1 + this.tf;
    this.uFID = this.fase === 0 ? Math.max(0, (this.tf - TP) / (d1 - TP)) : 1;
    // magnetización: pulso de 90°, precesión alrededor de B₀ (x), amortiguamiento y recuperación
    const pul = tl < TP ? tl / TP : 1, th = Math.PI / 2;
    const ang = th * pul, tp = Math.max(0, tl - TP), T2v = 0.7, T1v = 1.6;
    const mt = Math.sin(ang) * (pul < 1 ? 1 : Math.exp(-tp / T2v));
    const mz = pul < 1 ? Math.cos(ang) : 1 - Math.exp(-tp / T1v);
    const fi = -tp * 2 * Math.PI * 0.9;
    const vv = new THREE.Vector3(mz, mt * Math.cos(fi), mt * Math.sin(fi));
    const Lf = 2.3 * Math.max(0.04, vv.length());
    if (vv.lengthSq() > 1e-6) this.flecha.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vv.clone().normalize());
    this.flecha.scale.set(1.9, Lf, 1.9);
    const enPulso = tl < TP && this.fase < 2, recibe = !enPulso && this.fase < 2;
    this.brillo(enPulso ? 1.4 : recibe ? 0.5 : 0, enPulso ? 0xff8a1f : 0x4a8cff);
    this.faseTxt = this.fase === 2 ? (this.exp === 'hsqc' ? 'Mapa 2D (doble FT)' : 'Espectro (FT)') : enPulso ? 'Pulso de RF'
      : this.exp === 'hsqc' ? `Incremento de t₁ ${this.scan} / ${NI}` : this.fase === 0 ? 'Adquisición del FID' : 'Acumulando transitorios';
    this.frame = (this.frame || 0) + 1;
    if (this.dirty || this.frame % 3 === 0) { this.drawUI(); this.dirty = false; }
  }
  brillo(k, col) {
    this.glow = k; this.glowC = col;
    for (const m of this.refs.bobinasRF || []) { m.material.emissive.setHex(col || 0); m.material.emissiveIntensity = k; }
  }

  /* ---------- paneles ---------- */
  drawUI() {
    if (this.exp === 'hsqc') { this.drawHSQC(); this.drawSecuencia(); }
    else { this.drawEspectro(); if (this.exp === 'qnmr') this.drawQNMR(); else this.drawFID(); }
    const e = this.els, nuc = this.nucleo;
    e.nu.textContent = this.exp === 'hsqc' ? `¹H ${fmt(this.SFH, 0)} · ¹³C ${fmt(this.SFH * XI_C, 2)} MHz` : `${nuc === 'h' ? '¹H' : '¹³C'} ${fmt(this.SF, this.SF < 100 ? 2 : 0)} MHz`;
    e.B.textContent = `${fmt(this.B0, 3)} T · lock ²H ${fmt(this.SFH * XI_D, 2)} MHz`;
    const tot = this.exp === 'hsqc' ? this.nsEf * NI * this.TRe : this.ns * this.TRe;
    e.ns.textContent = this.exp === 'hsqc' ? `${this.nsEf} × ${NI} incrementos` : `${this.scan} / ${this.ns}`;
    e.t.textContent = `${dura(tot)} (TR ${fmt(this.TRe, this.TRe < 10 ? 1 : 0)} s)`;
    if (this.exp === 'hsqc') {
      const vis = this.cruces.filter((c) => this.snCruce(c) >= 5).length;
      e.sn.textContent = this.cruces.length ? fmt(Math.max(...this.cruces.map((c) => this.snCruce(c))), 0) : '–';
      e.res.textContent = `${vis} de ${this.cruces.length} picos de cruce`;
    } else {
      e.sn.textContent = this.espectro ? (this.sn < 1.5 ? '< 2' : fmt(this.sn, this.sn < 10 ? 1 : 0)) : '–';
      if (this.exp === 'qnmr') e.res.textContent = this.espectro ? `Pureza ${fmt(this.qn.P * 100, 1)} % (real 98,5 %)` : '–';
      else if (nuc === 'c') e.res.textContent = `${this.carbonos.filter((c) => c.a).length} de ${this.carbonos.length} carbonos visibles`;
      else e.res.textContent = `${this.regiones.length} regiones integradas`;
    }
    e.fase.textContent = this.faseTxt || '–';
  }
  snCruce(c) { return c.sn1 * Math.sqrt(this.nsEf * NI); }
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
  /** Panel de cálculo del qNMR: integrales, fórmula, saturación de cada señal y resultado. */
  drawQNMR() {
    const cv = this.els.c2; if (!cv.clientWidth) return;
    const [g, w, h] = setupCanvas(cv), C = chartColors(), q = this.qn;
    // líneas cortas: el lienzo puede medir menos de 300 px de ancho
    const lh = h < 150 ? 12 : 14, fs = w < 380 ? 9.5 : 10.5;
    let y = 12;
    const linea = (s, peso = 400, col = C.text) => { g.font = `${peso} ${fs}px Segoe UI, sans-serif`; g.fillStyle = col; g.fillText(s, 6, y); y += lh; };
    g.textAlign = 'left';
    linea('P = (Ia/Is)·(Ns/Na)·(Ma/Ms)·(ms/ma)·Ps', 600);
    linea(`Analito: ibuprofeno, ArCH₂ (Na = 2) · ${fmt(Q.ma, 1)} mg`);
    linea(`Patrón: TMB, ArH (Ns = 3) · ${fmt(Q.ms, 1)} mg · 99,9 %`);
    linea(this.espectro ? `Ia/Is = ${fmt(q.Ia / q.Is, 4)} → P = ${fmt(q.P * 100, 2)} %` : 'Integrales: al terminar la adquisición…', 600);
    // barras de saturación: fracción de la magnetización recuperada en cada transitorio
    const xl = 92, bw = Math.max(60, Math.min(240, w - xl - 48));
    [['ArCH₂ · T₁ 1,8 s', q.fa], ['TMB · T₁ 7 s', q.fs]].forEach(([lab, f]) => {
      g.fillStyle = C.grid; g.fillRect(xl, y - 8, bw, 8);
      g.fillStyle = f > 0.99 ? C.line : C.bad || C.peak; g.fillRect(xl, y - 8, bw * f, 8);
      g.font = `${fs}px Segoe UI, sans-serif`; g.fillStyle = C.text; g.fillText(lab, 6, y); g.fillText(`${fmt(f * 100, 1)} %`, xl + bw + 4, y);
      y += lh;
    });
    const rec = 5 * 7 - this.AQ;
    linea(`TR = AQ + D1 = ${fmt(this.AQ, 1)} + ${fmt(this.d1, 0)} s; TR ≥ 5·T₁ → D1 ≥ ${fmt(rec, 0)} s`);
    if (this.espectro) {
      const err = (q.P / Q.Pa - 1) * 100, mal = Math.abs(err) > 1;
      linea(`Error ${err > 0 ? '+' : ''}${fmt(err, 1)} % ${mal ? '(patrón sin relajar: su integral sale baja)' : '(relajación casi completa)'}`, 600, mal ? C.bad || C.peak : C.line);
    }
  }
  drawEspectro() {
    const [g, w, h] = setupCanvas(this.els.c1), C = chartColors();
    const nuc = this.nucleo, cen = this.exp === 'dept135' || this.exp === 'apt';
    const L = 10, R = 10, T = nuc === 'h' ? 82 : 40, B = 30, pw = w - L - R, ph = h - T - B, yb = T + ph * (cen ? 0.55 : 1);
    const [p0, p1] = this.ventana, X = (p) => L + ((p0 - p) / (p0 - p1)) * pw;
    g.strokeStyle = C.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(L, T + ph); g.lineTo(L + pw, T + ph); g.stroke();
    if (yb < T + ph) { g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L, yb); g.lineTo(L + pw, yb); g.stroke(); }
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center';
    const paso = nuc === 'h' ? 1 : 20;
    for (let p = Math.ceil(p1 / paso) * paso; p <= p0; p += paso) { g.fillText(fmt(p, 0), X(p), T + ph + 12); g.beginPath(); g.moveTo(X(p), T + ph); g.lineTo(X(p), T + ph + 3); g.stroke(); }
    g.textAlign = 'right'; g.fillText('δ (ppm)', L + pw, T + ph + 24);
    const S = this.S;
    const nomExp = { h1: '¹H', c13: '¹³C{¹H}', apt: 'APT (¹³C)', dept135: 'DEPT-135', qnmr: '¹H qNMR · ibuprofeno + patrón interno (TMB)' }[this.exp];
    g.textAlign = 'left'; g.font = '11px Segoe UI, sans-serif';
    const tit = this.exp === 'qnmr' ? `${nomExp} · ${fmt(this.SF, 0)} MHz · D1 ${fmt(this.d1, 0)} s`
      : `${nomExp} · ${S.nombre}${w > 560 ? ` (${S.formula})` : ''} · ${fmt(this.c, 2)} M en CDCl₃ · ${fmt(this.SF, this.SF < 100 ? 1 : 0)} MHz`;
    g.fillText(tit, L, 12);
    if (cen) { g.fillStyle = C.peak; g.font = '600 10px Segoe UI, sans-serif'; g.fillText(this.exp === 'apt' ? '↑ C y CH₂   ↓ CH y CH₃' : '↑ CH y CH₃   ↓ CH₂   (C sin H: no aparecen)', L, 27); }
    if (!this.espectro) { g.fillStyle = C.text; g.font = '11px Segoe UI, sans-serif'; g.fillText('El espectro aparece al terminar el primer transitorio y su transformada de Fourier…', L + 6, T + ph / 2); return; }
    const sp = this.espectro, k0 = (cen ? 0.5 : 0.86) * ph, Y = (v) => yb - (v / this.escala) * k0;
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
    if (nuc === 'h') for (const [d, , lab] of REF_H) g.fillText(lab, X(d), T + ph - 6);
    if (nuc === 'c') this.rotulosC(g, C, X, T, ph);
    else if (this.exp === 'qnmr') this.rotulosQ(g, C, X, T, ph, sp);
    else this.rotulosH(g, C, X, T, ph, pw, L, sp);
    if (this.sn < 3) {
      g.fillStyle = C.bad || C.text; g.font = '600 11px Segoe UI, sans-serif'; g.textAlign = 'center';
      g.fillText(nuc === 'c' ? `S/R ≈ ${fmt(this.sn, 1)}: con ${this.ns} transitorios el ¹³C apenas sale del ruido. Prueba con 1024 o 4096.` : 'Señal casi enterrada en el ruido: aumenta NS o la concentración.', L + pw / 2, T + ph * 0.3);
    }
  }
  rotulosC(g, C, X, T, ph) {
    g.font = '9.5px Segoe UI, sans-serif'; g.textAlign = 'center';
    const edit = this.exp !== 'c13', usados = [];
    for (const cb of [...this.carbonos].sort((a, b) => b.d - a.d)) {
      const x = X(cb.d), nivel = usados.filter((u) => Math.abs(u - x) < 70).length % 4;
      usados.push(x);
      const vis = cb.a !== 0;
      g.fillStyle = edit ? (vis ? C.peak : C.grid) : C.text;
      g.fillText(edit ? `${fmt(cb.d, 1)} ${tipoC(cb.nH)} ${vis ? (cb.a > 0 ? '↑' : '↓') : '(no aparece)'}` : `${fmt(cb.d, 1)} ${cb.lab}`, x, T + 2 + 11 * nivel);
    }
    if (this.exp !== 'dept135') { g.fillStyle = C.text; g.fillText('CDCl₃', X(CDCL3.d), T + ph - 6); }
    const par = this.carbonos.filter((c) => Math.abs(c.d - 45) < 0.2);
    if (par.length === 2 && this.exp !== 'c13') {
      g.fillStyle = C.peak; g.font = '600 10px Segoe UI, sans-serif'; g.textAlign = 'left';
      g.fillText(`45,0 (CH₂) y 44,9 (CH): separados ${fmt(0.1 * this.SF, 1)} Hz; ${this.exp === 'apt' ? 'en el APT salen con signos opuestos' : 'en el DEPT-135, uno hacia abajo y otro hacia arriba'}`, 14, T + ph * 0.92);
    }
  }
  rotulosQ(g, C, X, T, ph, sp) {
    const yb = T + ph, w = Q.ventHz / this.SF;
    for (const [d, lab] of [[Q.da, 'ArCH₂ · 2 H (analito)'], [Q.ds, 'ArH · 3 H (patrón TMB)']]) {
      const a = X(d + w), b = X(d - w);
      g.fillStyle = C.region || 'rgba(120,160,255,0.15)'; g.fillRect(a, T, b - a, ph);
      g.fillStyle = C.peak; g.font = '600 10px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText(lab, (a + b) / 2, T - 6);
      // curva integral
      const ia = this.idx(d + w), ib = this.idx(d - w); let s = 0, tot = 0; const acc = [];
      for (let i = Math.min(ia, ib); i <= Math.max(ia, ib); i++) { s += sp[i]; acc.push([i, s]); } tot = s || 1;
      g.strokeStyle = C.peak; g.lineWidth = 1.2; g.beginPath();
      acc.forEach(([i, v], j) => { const x = X(this.ppm(i)), y = yb - 8 - (v / tot) * ph * 0.35 * (d === Q.ds ? 1 : (this.qn.Ia || 1) / (this.qn.Is || 1)); j ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
    }
    g.fillStyle = C.text; g.font = '9.5px Segoe UI, sans-serif'; g.textAlign = 'center';
    g.fillText('OCH₃ (TMB)', X(3.77), T + 10); g.fillText('ibuprofeno', X(1.2), T + 10);
  }
  rotulosH(g, C, X, T, ph, pw, L, sp) {
    const df = this.SW / this.N, yb = T + ph;
    const ints = this.regiones.map((r) => {
      const a = this.idx(r.a / this.SF), b = this.idx(r.b / this.SF); let s = 0; const acc = [];
      for (let i = a; i <= b; i++) { s += sp[i] * df; acc.push(s); } return { r, a, s, acc };
    });
    const tot = ints.reduce((q, x) => q + x.s, 0), kmax = Math.max(...ints.map((x) => x.s), 1e-12);
    if (this.sn >= 5 && tot > 0) {
      g.strokeStyle = C.peak; g.lineWidth = 1.2;
      for (const it of ints) {
        g.beginPath(); it.acc.forEach((v, j) => { const x = X(this.ppm(it.a + j)), y = yb - 8 - (v / kmax) * ph * 0.42; j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
        g.fillStyle = C.peak; g.font = '600 10px Segoe UI, sans-serif'; g.textAlign = 'center';
        g.fillText(fmt((it.s / tot) * this.nH, 1), X(it.r.d), yb + 24);
      }
    }
    // ampliaciones de cada región (en Hz) con su asignación
    const cajas = this.regiones.map((r) => ({ r, x: X(r.d) })).sort((a, b) => a.x - b.x);
    const n = cajas.length, wc = Math.min(130, (pw - 6 * (n - 1)) / n), hc = 38;
    let prev = L - 6;
    cajas.forEach((c, i) => { c.x0 = Math.max(prev + 6, Math.min(c.x - wc / 2, L + pw - (n - i) * (wc + 6) + 6)); prev = c.x0 + wc; });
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
      const ds = G.map((q) => q.d);
      g.fillText(G.length === 1 ? `${fmt(G[0].d, 2)} ${G[0].lab}` : `${fmt(Math.max(...ds), 2)}–${fmt(Math.min(...ds), 2)}`, c.x0 + 1, ya - 9);
      g.fillStyle = C.peak; g.font = '9px Segoe UI, sans-serif';
      g.fillText(G.length === 1 ? `${G[0].mult}${G[0].J.length ? ` · J ${G[0].J.map((j) => fmt(j, 1)).join('/')}` : ''}` : G.map((q) => q.lab).join(' + ').slice(0, 26), c.x0 + 1, ya - 0.5);
      const w10 = (10 / (fb - fa)) * wc;
      if (w10 < wc * 0.6) { g.strokeStyle = C.text; g.lineWidth = 1.4; g.beginPath(); g.moveTo(c.x0 + 3, yz - 3); g.lineTo(c.x0 + 3 + w10, yz - 3); g.stroke(); g.lineWidth = 1;
        g.fillStyle = C.text; g.font = '8.5px Segoe UI'; g.fillText('10 Hz', c.x0 + 5 + w10, yz - 1); }
    }
    if (this.S.nota) { g.fillStyle = C.text; g.font = '9.5px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText(this.S.nota, X(5.3), T + ph * 0.55); }
  }
  /** Mapa HSQC editado: contornos de los picos de cruce, proyección de ¹H arriba y escala de ¹³C a la izquierda. */
  drawHSQC() {
    const [g, w, h] = setupCanvas(this.els.c1), C = chartColors();
    const L = 44, R = 10, T = 64, B = 30, pw = w - L - R, ph = h - T - B;
    const H0 = 8.0, H1 = -0.2, C0 = 150, C1 = 0;
    const X = (p) => L + ((H0 - p) / (H0 - H1)) * pw, Y = (p) => T + ((p - C1) / (C0 - C1)) * ph;   // δC crece hacia abajo
    g.fillStyle = C.text; g.font = '11px Segoe UI, sans-serif'; g.textAlign = 'left';
    g.fillText(`HSQC editado · ${this.S.nombre} · ${fmt(this.c, 2)} M · ¹H ${fmt(this.SFH, 0)} MHz / ¹³C ${fmt(this.SFH * XI_C, 1)} MHz`, 4, 12);
    g.strokeStyle = C.axis; g.lineWidth = 1; g.strokeRect(L, T, pw, ph);
    g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center';
    for (let p = 0; p <= 8; p++) { g.fillText(String(p), X(p), T + ph + 12); g.strokeStyle = C.grid; g.beginPath(); g.moveTo(X(p), T); g.lineTo(X(p), T + ph); g.stroke(); }
    g.textAlign = 'right'; g.fillText('δ ¹H (ppm)', L + pw, T + ph + 24);
    for (let p = 0; p <= 150; p += 25) { g.fillText(String(p), L - 4, Y(p) + 3); g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L, Y(p)); g.lineTo(L + pw, Y(p)); g.stroke(); }
    g.save(); g.translate(10, T + ph / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText('δ ¹³C (ppm)', 0, 0); g.restore();
    // proyección de ¹H (espectro sin ruido) encima del mapa
    const sp = this.limpio; let mx = 1e-12;
    for (let i = 0; i < this.N; i++) { const p = this.ppm(i); if (p < H0 && p > H1) mx = Math.max(mx, sp[i]); }
    g.strokeStyle = C.line; g.lineWidth = 1; g.beginPath();
    for (let x = 0; x <= pw; x++) {
      const pa = H0 - (x / pw) * (H0 - H1), pb = H0 - ((x + 1) / pw) * (H0 - H1);
      let a = this.idx(pb), b = this.idx(pa); if (a > b) [a, b] = [b, a]; let hi = 0; for (let i = a; i <= b; i++) hi = Math.max(hi, sp[i]);
      const y = T - 4 - (hi / mx) * 36; x ? g.lineTo(L + x, y) : g.moveTo(L + x, y);
    }
    g.stroke();
    g.fillStyle = POS; g.font = '600 10px Segoe UI, sans-serif'; g.textAlign = 'left';
    g.fillText('● CH, CH₃ (+)', L + pw - 160, 26); g.fillStyle = NEG; g.fillText('● CH₂ (−)', L + pw - 70, 26);
    if (this.fase < 2) {
      g.fillStyle = C.text; g.font = '11px Segoe UI, sans-serif'; g.textAlign = 'center';
      g.fillText(`Incremento de t₁ ${this.scan} de ${NI}`, L + pw / 2, T + ph / 2 - 10);
      g.fillText('El mapa aparece tras la doble transformada de Fourier…', L + pw / 2, T + ph / 2 + 36);
      const k = this.scan / NI; g.fillStyle = C.grid; g.fillRect(L + pw * 0.2, T + ph / 2 + 12, pw * 0.6, 6); g.fillStyle = C.line; g.fillRect(L + pw * 0.2, T + ph / 2 + 12, pw * 0.6 * k, 6);
      return;
    }
    // contornos: niveles 5σ·2^k; semiejes de una lorentziana 2D a ese nivel
    const hwH = 0.035 * (100 / this.SFH) + 0.01, hwC = 1.0;
    for (const c of this.cruces) {
      const sn = this.snCruce(c), col = c.signo > 0 ? POS : NEG;
      if (sn < 5) { g.strokeStyle = C.grid; g.setLineDash([2, 3]); g.beginPath(); g.ellipse(X(c.dh), Y(c.dc), 7, 7, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); continue; }
      g.strokeStyle = col; g.lineWidth = 1.1;
      for (let lev = 5; lev < sn; lev *= 2) {
        const f = Math.sqrt(sn / lev - 1);
        g.beginPath(); g.ellipse(X(c.dh), Y(c.dc), Math.max(1.5, ((hwH * f) / (H0 - H1)) * pw), Math.max(1.5, ((hwC * f) / (C0 - C1)) * ph), 0, 0, Math.PI * 2); g.stroke();
      }
    }
    // rótulos (escalonados)
    g.font = '9.5px Segoe UI, sans-serif'; g.textAlign = 'left';
    const usados = [];
    for (const c of [...this.cruces].sort((a, b) => a.dc - b.dc)) {
      let y = Y(c.dc) - 8; while (usados.some((u) => Math.abs(u.y - y) < 11 && Math.abs(u.x - X(c.dh)) < 90)) y += 11;
      usados.push({ x: X(c.dh), y });
      g.fillStyle = this.snCruce(c) < 5 ? C.grid : c.signo > 0 ? POS : NEG;
      g.fillText(`${c.lab} ${fmt(c.dh, 2)}/${fmt(c.dc, 1)}`, X(c.dh) + 8, y);
    }
    const debiles = this.cruces.filter((c) => this.snCruce(c) < 5);
    if (debiles.length) { g.fillStyle = C.bad || C.text; g.font = '600 10.5px Segoe UI, sans-serif'; g.textAlign = 'left'; g.fillText(`${debiles.length} picos por debajo de 5σ (círculos punteados): sube NS o la concentración.`, L + 6, T + ph - 8); }
  }
  /** Esquema de la secuencia HSQC (sin gradientes) con el t₁ que se incrementa. */
  drawSecuencia() {
    const cv = this.els.c2; if (!cv.clientWidth) return;
    const [g, w, h] = setupCanvas(cv), C = chartColors();
    const L = 46, R = 10, pw = w - L - R, yH = h * 0.36, yC = h * 0.78;
    g.strokeStyle = C.axis; g.lineWidth = 1;
    for (const y of [yH, yC]) { g.beginPath(); g.moveTo(L, y); g.lineTo(L + pw, y); g.stroke(); }
    g.fillStyle = C.text; g.font = '600 11px Segoe UI, sans-serif'; g.textAlign = 'right';
    g.fillText('¹H', L - 8, yH + 4); g.fillText('¹³C', L - 8, yC + 4);
    const X = (u) => L + u * pw, k = this.fase < 2 ? this.scan / NI : 1;
    const pulso = (u, y, ancho, alto, col) => { g.fillStyle = col; g.fillRect(X(u), y - alto, ancho, alto); };
    // INEPT
    pulso(0.02, yH, 4, 22, C.line); pulso(0.12, yH, 8, 30, C.line); pulso(0.12, yC, 8, 30, C.peak); pulso(0.22, yH, 4, 22, C.line); pulso(0.22, yC, 4, 22, C.peak);
    // t₁ (evolución del ¹³C): su anchura crece con el incremento
    const t1 = 0.04 + 0.16 * k;
    g.fillStyle = C.region || 'rgba(120,160,255,0.18)'; g.fillRect(X(0.25), yC - 34, t1 * pw, 34);
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText('t₁', X(0.25 + t1 / 2), yC - 38);
    const u2 = 0.25 + t1;
    pulso(u2, yH, 4, 22, C.line); pulso(u2, yC, 4, 22, C.peak); pulso(u2 + 0.06, yH, 8, 30, C.line); pulso(u2 + 0.06, yC, 8, 30, C.peak);
    // adquisición con desacoplamiento de ¹³C
    const ua = u2 + 0.13;
    g.strokeStyle = C.line; g.beginPath();
    for (let i = 0; i <= 160; i++) { const u = i / 160, x = X(ua) + u * (X(0.98) - X(ua)), y = yH - 14 * Math.exp(-u * 3) * Math.cos(u * 60); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    g.fillStyle = C.peak; g.globalAlpha = 0.35; g.fillRect(X(ua), yC - 8, X(0.98) - X(ua), 8); g.globalAlpha = 1;
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'left';
    const corto = w < 420;
    g.fillText(corto ? 'INEPT' : 'INEPT ¹H→¹³C', X(0.02), 14); g.fillText(corto ? 'vuelta' : 'INEPT de vuelta', X(u2), 14);
    g.fillText(corto ? 'FID ¹H (t₂)' : 'FID de ¹H (t₂), desacoplando ¹³C', X(ua), 28);
    g.fillText(`${this.fase < 2 ? `Incremento ${this.scan}/${NI}` : `${NI} incrementos de t₁`} · NS ${this.nsEf}${corto ? '' : ' por incremento (ciclo de fases)'}`, 4, h - 6);
  }
}

const VIS = { muestra: (v) => v.exp !== 'qnmr', conc: (v) => v.exp !== 'qnmr', d1: (v) => v.exp === 'qnmr' };
export const PANEL = {
  titulo: 'Simulación RMN de 100 MHz',
  controles: [
    { id: 'exp', label: 'Experimento', value: 'h1', opciones: [['h1', '¹H'], ['c13', '¹³C{¹H} desacoplado'], ['apt', 'APT (¹³C editado)'], ['dept135', 'DEPT-135'], ['hsqc', 'HSQC editado (¹H–¹³C, 2D)'], ['qnmr', 'qNMR con patrón interno']] },
    { id: 'muestra', label: 'Muestra', value: 'ibuprofeno', opciones: Object.entries(MUESTRAS).map(([k, m]) => [k, m.nombre]), visible: VIS.muestra },
    { id: 'campo', label: 'Campo', value: '100', opciones: [['100', '100PRO · 100 MHz (2,35 T)'], ['60', 'Comparación · 60 MHz (1,41 T)']] },
    { id: 'conc', label: 'Concentración', value: '0.25', opciones: [['0.05', '0,05 M'], ['0.25', '0,25 M (≈ 30 mg en 0,6 mL)'], ['1', '1 M']], visible: VIS.conc },
    { id: 'ns', label: 'Transitorios (NS)', value: '16', opciones: [['1', '1'], ['4', '4'], ['16', '16'], ['64', '64'], ['256', '256'], ['1024', '1024'], ['4096', '4096']] },
    { id: 'd1', label: 'Espera D1 (qNMR)', value: '30', opciones: [['1', '1 s'], ['10', '10 s'], ['30', '30 s'], ['60', '60 s']], visible: VIS.d1 },
  ],
  lecturas: [['nu', 'Frecuencia'], ['B', 'Campo B₀'], ['ns', 'Transitorios'], ['t', 'Duración'], ['sn', 'S/R (pico mayor)'], ['res', 'Resultado'], ['fase', 'Fase']],
  nota: 'Espectros de ¹H exactos (hamiltoniano de espín; δ y J de bibliografía redondeados). S/R calibrada con la especificación de Nanalysis (> 220:1, etilbenceno al 1 %, un transitorio, dos canales) y escalada como √NS y B₀^{3/2}; ¹³C con γ^{5/2} y la abundancia. NOE, eficiencias del HSQC, T₁ del qNMR y tiempos de repetición son supuestos orientativos. Lote de ibuprofeno simulado con 98,5 % de pureza.',
  leyenda: [['#ff8a1f', 'magnetización M y pulso de RF'], ['#4a8cff', 'recepción · eje de B₀ (horizontal)']],
  graficas: ['Espectro tras la transformada de Fourier · mapa HSQC', 'FID · secuencia HSQC · cálculo del qNMR'],
};
