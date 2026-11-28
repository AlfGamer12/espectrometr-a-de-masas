// Simulación de RMN de ¹³C con criosonda: espectros desacoplados de ¹H (con y sin NOE), acoplados, DEPT-135 y DEPT-90 de compuestos
// reales, con el número de transitorios, la sonda (temperatura ambiente o CryoProbe Prodigy) y el campo (600 o 400 MHz).
// · Desplazamientos químicos de ¹³C en CDCl₃ (bibliografía, ver MUESTRAS[].fuente); CDCl₃ como triplete 1:1:1 a 77,16 ppm (J(C,D) ≈ 32 Hz).
// · ¹J(C,H): valores típicos dentro de los intervalos tabulados (alifáticos 125–135 Hz, C–O 135–155 Hz, aromáticos 155–165 Hz).
//   Se omiten los acoplamientos a larga distancia (²J, ³J de unos pocos Hz).
// · Intensidad por carbono: nº de carbonos equivalentes × NOE (1 + η; máximo teórico 1 + γH/2γC ≈ 2,99) × saturación parcial de los
//   cuaternarios (T₁ largo) — factores orientativos. DEPT: transferencia de polarización ∝ γH/γC ≈ 3,98 y n·sen θ·cos^(n−1) θ.
// · S/R ∝ √NS, ∝ B₀^{3/2} (misma sonda) y × g con la criosonda; g = 2 o 3 (Bruker: 2 a 3 para los núcleos X de la Prodigy BBO).
//   El tiempo para alcanzar una S/R dada escala con 1/g²: 4 o 9 veces menos. Valores absolutos de S/R orientativos.
// · Espectro: suma de lorentzianas (FWHM 1,5 Hz, equivalente a un ensanchamiento exponencial de 1 Hz) + ruido gaussiano blanco.
import * as THREE from 'three';
import { chartColors, setupCanvas } from '../../simcore.js';

const T = { C: 'C', CH: 'CH', CH2: 'CH₂', CH3: 'CH₃' };
/** Señales: [δ (ppm), tipo, nº de C equivalentes, etiqueta, ¹J(C,H) (Hz)]. */
export const MUESTRAS = {
  fenilbutanona: {
    nombre: '4-Fenilbutan-2-ona', formula: 'C₆H₅CH₂CH₂COCH₃',
    senales: [[208.0, 'C', 1, 'C=O', 0], [141.0, 'C', 1, 'C ipso', 0], [128.5, 'CH', 2, 'CH meta', 158], [128.3, 'CH', 2, 'CH orto', 158],
      [126.1, 'CH', 1, 'CH para', 160], [45.2, 'CH2', 1, 'CH₂CO', 127], [30.1, 'CH3', 1, 'CH₃CO', 127], [29.7, 'CH2', 1, 'CH₂Ph', 128]],
    fuente: 'Hempel et al., J. Org. Chem. 2025, 90, 2036 (¹³C a 100 MHz en CDCl₃: 208,0; 141,0; 128,5; 128,3; 126,1; 45,2; 30,1; 29,7)',
  },
  butanol: {
    nombre: 'Butan-2-ol', formula: 'CH₃CH₂CH(OH)CH₃',
    senales: [[69.3, 'CH', 1, 'CHOH', 140], [32.1, 'CH2', 1, 'CH₂', 126], [22.8, 'CH3', 1, 'CH₃ (C1)', 126], [10.0, 'CH3', 1, 'CH₃ (C4)', 125]],
    fuente: 'PubChem CID 6568, espectro del HMDB en CDCl₃ (69,28; 32,07; 22,83; 10,01)',
  },
  acetato: {
    nombre: 'Acetato de etilo', formula: 'CH₃COOCH₂CH₃',
    senales: [[171.4, 'C', 1, 'C=O', 0], [60.5, 'CH2', 1, 'OCH₂', 147], [21.0, 'CH3', 1, 'CH₃CO', 129], [14.2, 'CH3', 1, 'CH₂CH₃', 127]],
    fuente: 'Gottlieb, Kotlyar y Nudelman, J. Org. Chem. 1997, 62, 7512 (CDCl₃: 171,36; 60,49; 21,04; 14,19)',
  },
};
const CDCL3 = { d: 77.16, J: 32, area: 5 };                 // triplete del disolvente (C–D no se desacopla)
const NOE = { C: 1.5, CH: 2.8, CH2: 2.8, CH3: 2.7 };         // factores 1 + η orientativos
const SAT = { C: 0.5, CH: 1, CH2: 1, CH3: 1 };               // saturación parcial de los cuaternarios con D1 = 2 s (orientativo)
const DEPT_G = 39.76 / 10.0;                                 // γH/γC ≈ 3,98 (γ en 10⁷ rad s⁻¹ T⁻¹: 26,752 / 6,728)
const XI_C = 0.25145020;                                    // relación de frecuencias IUPAC del ¹³C (Ξ)
const SF_H = { 600: 600.13, 400: 400.13 };
const GAMMA_H = 42.577478;                                   // MHz/T
const GANANCIA = { ta: 1, crio2: 2, crio3: 3 };
const SN_REF = 0.4;                                         // S/R de un carbono sin NOE, 1 transitorio, sonda TA, 600 MHz (muestra diluida, orientativo)
const TR = 3.1;                                              // s por transitorio: AQ ≈ 1,1 s + D1 = 2 s
const PPM = [225, -5], N = 65536, FWHM = 1.5;

function gauss() { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
const fmt = (x, d = 0) => x.toFixed(d).replace('.', ',');
const pascal = (n) => { let r = [1]; for (let i = 0; i < n; i++) r = [...r, 0].map((v, k) => v + (r[k - 1] || 0)); return r; };
const nH = (tp) => ({ C: 0, CH: 1, CH2: 2, CH3: 3 })[tp];
function duracion(s) {
  if (s < 90) return `${fmt(s, 0)} s`;
  if (s < 3600) return `${fmt(s / 60, s < 600 ? 1 : 0)} min`;
  if (s < 86400 * 2) return `${fmt(s / 3600, s < 36000 ? 1 : 0)} h`;
  return `${fmt(s / 86400, 1)} días`;
}

export class Simulacion {
  constructor(eq, els) {
    this.refs = eq;
    this.els = { c1: els.canvases[0], c2: els.canvases[1], ...els.read };
    this.muestra = 'fenilbutanona'; this.exp = 'cpd'; this.sonda = 'crio3'; this.campo = 600; this.ns = 256;
    const root = eq.root;
    this.frios = [];
    for (const id of ['intercambiador', 'preamp_frio']) root.getObjectByName(id)?.traverse((o) => { if (o.isMesh && o.material.emissive) this.frios.push(o); });
    this.calcular();
  }
  setTheme() { this.dirty = true; }
  start() { this.active = true; this.reiniciar(); }
  stop() { this.active = false; this.brillo(0, 0, 0); }
  setControl(id, v) {
    if (id === 'muestra') this.muestra = v;
    else if (id === 'exp') this.exp = v;
    else if (id === 'sonda') this.sonda = v;
    else if (id === 'campo') this.campo = +v;
    else if (id === 'ns') this.ns = +v;
    this.calcular(); this.reiniciar();
  }
  options() { return null; }
  value() { return null; }
  keepGlow() { this.brillo(this.gX || 0, this.gH || 0, this.gF || 0); }

  /* ---------- física ---------- */
  calcular() {
    const S = MUESTRAS[this.muestra];
    this.SFH = SF_H[this.campo]; this.SF = this.SFH * XI_C; this.B0 = this.SFH / GAMMA_H;
    this.g = GANANCIA[this.sonda];
    const kB = (this.SF / (SF_H[600] * XI_C)) ** 1.5;
    // líneas [ppm, altura por transitorio en unidades de un carbono de referencia, índice de señal]
    const L = [], e = this.exp;
    S.senales.forEach(([d, tp, n, , J], i) => {
      let a;
      if (e === 'dept135') a = tp === 'C' ? 0 : DEPT_G * n * nH(tp) * Math.sin((3 * Math.PI) / 4) * Math.cos((3 * Math.PI) / 4) ** (nH(tp) - 1);
      else if (e === 'dept90') a = tp === 'CH' ? DEPT_G * n : 0;
      else a = n * SAT[tp] * (e === 'ig' ? 1 : NOE[tp]);
      if (!a) return;
      if (e === 'acoplado' && nH(tp)) {
        const c = pascal(nH(tp)), tot = 2 ** nH(tp);
        c.forEach((w, k) => L.push([d + ((k - nH(tp) / 2) * J) / this.SF, (a * w) / tot, i]));
      } else L.push([d, a, i]);
    });
    if (e !== 'dept135' && e !== 'dept90') for (const k of [-1, 0, 1]) L.push([CDCL3.d + (k * CDCL3.J) / this.SF, CDCL3.area / 3, -1]);
    this.lineas = L.map(([p, a, i]) => [p, a * this.g * kB, i]);
    this.sigma = 1 / SN_REF;
    // escala: altura máxima absoluta sin ruido de las señales de la muestra (y del disolvente, que se recorta si es mayor)
    let mx = 0; for (const [, a, i] of this.lineas) if (i >= 0) mx = Math.max(mx, Math.abs(a));
    this.escala = mx || 1; this.mx = mx;
    this.sw = (PPM[0] - PPM[1]) * this.SF;
    this.dirty = true;
  }
  ppm(k) { return PPM[0] - (k / (N - 1)) * (PPM[0] - PPM[1]); }
  idx(p) { return Math.round(((PPM[0] - p) / (PPM[0] - PPM[1])) * (N - 1)); }
  /** Espectro promediado de n transitorios: líneas lorentzianas + ruido de desviación σ/√n por punto. */
  acumular() {
    const n = Math.max(1, this.scan), sp = new Float32Array(N), s = this.sigma / Math.sqrt(n);
    for (let k = 0; k < N; k++) sp[k] = s * gauss();
    const hw = FWHM / 2 / this.SF;                     // semianchura en ppm
    for (const [p, a] of this.lineas) {
      const c = this.idx(p), w = Math.ceil((300 / this.SF) / ((PPM[0] - PPM[1]) / (N - 1)));
      for (let k = Math.max(0, c - w); k <= Math.min(N - 1, c + w); k++) { const x = (this.ppm(k) - p) / hw; sp[k] += a / (1 + x * x); }
    }
    this.espectro = sp;
    // S/R: señal de la muestra más alta (en valor absoluto) / ruido rms entre 90 y 110 ppm (sin señales)
    const ia = this.idx(110), ib = this.idx(90); let s2 = 0;
    for (let k = ia; k < ib; k++) s2 += sp[k] * sp[k];
    const rms = Math.sqrt(s2 / (ib - ia));
    this.sn = this.mx / rms;
  }
  /** S/R esperada (sin el error de la estimación) tras n transitorios con la sonda de ganancia gan. */
  snTeor(n, gan = this.g) { return ((this.mx / this.g) * gan * Math.sqrt(n)) / this.sigma; }

  reiniciar() { this.scan = 0; this.tf = 0; this.fase = 0; this.espectro = null; this.tUlt = 0; this.dirty = true; }
  dur() { const d1 = 2.4, resto = this.ns > 1 ? Math.min(7, 0.45 * (this.ns - 1)) / (this.ns - 1) : 0; return { d1, dn: Math.max(0.004, resto) }; }

  update(dt) {
    if (!this.active) return;
    dt = Math.min(dt, 0.05);
    this.tf += dt;
    const { d1, dn } = this.dur(), TP = 0.3;
    if (this.fase === 0) {
      if (this.tf >= d1) { this.scan = 1; this.acumular(); this.tf = 0; this.fase = this.ns > 1 ? 1 : 2; this.dirty = true; }
    } else if (this.fase === 1) {
      const n = 1 + Math.floor(this.tf / dn);
      if (n > this.scan) { this.scan = Math.min(this.ns, n); if (this.tf - this.tUlt > 0.12 || this.scan === this.ns) { this.acumular(); this.tUlt = this.tf; this.dirty = true; } }
      if (this.scan >= this.ns) { this.acumular(); this.fase = 2; this.tf = 0; this.dirty = true; }
    } else if (this.tf > 6) this.reiniciar();
    // bobinas: X (interior) naranja durante el pulso; ¹H (exterior) azul mientras actúa el desacoplador o en los pulsos del DEPT
    const tl = this.fase === 0 ? this.tf : this.fase === 1 ? (this.tf % dn) * (d1 / Math.max(dn, 1e-3)) : d1 + this.tf;
    const enPulso = tl < TP && this.fase < 2, adq = !enPulso && this.fase < 2;
    const dept = this.exp.startsWith('dept'), dec = this.exp === 'cpd' || this.exp === 'ig' || dept;
    const hOn = (dec && adq) || (dept && enPulso) || (this.exp === 'acoplado' && this.fase < 2 && !adq);
    this.brillo(enPulso ? 1.4 : adq ? 0.35 : 0, hOn ? 0.9 : 0, this.g > 1 ? 0.55 : 0);
    this.faseTxt = this.fase === 2 ? 'Espectro (FT)' : enPulso ? (dept ? 'Pulsos ¹H y ¹³C (DEPT)' : 'Pulso de ¹³C') : this.fase === 0 ? 'Adquisición del FID' : 'Acumulando transitorios';
    this.frame = (this.frame || 0) + 1;
    if (this.dirty || this.frame % 3 === 0) { this.drawUI(); this.dirty = false; }
  }
  brillo(kX, kH, kF) {
    this.gX = kX; this.gH = kH; this.gF = kF;
    const [b1, b2] = this.refs.bobinasRF || [];
    if (b1) { b1.material.emissive.setHex(kX > 0.5 ? 0xff8a1f : 0x4a8cff); b1.material.emissiveIntensity = kX; }
    if (b2) { b2.material.emissive.setHex(0x5da0f5); b2.material.emissiveIntensity = kH; }
    for (const m of this.frios) { m.material.emissive.setHex(0x3bc9db); m.material.emissiveIntensity = kF; }
  }

  /* ---------- paneles ---------- */
  drawUI() {
    this.drawEspectro(); this.drawTiempo();
    const e = this.els, t = this.scan * TR;
    e.nu.textContent = `${fmt(this.SF, 1)} MHz`;
    e.B.textContent = `${fmt(this.B0, 2)} T`;
    e.ns.textContent = `${this.scan} / ${this.ns}`;
    e.sn.textContent = this.espectro ? (this.sn < 2 ? '< 2' : fmt(this.sn, this.sn < 10 ? 1 : 0)) : '–';
    e.t.textContent = this.scan ? duracion(t) : '–';
    e.eq.textContent = !this.scan ? '–' : this.g > 1 ? `TA: ${duracion(t * this.g * this.g)} (× ${this.g * this.g})` : `× 2: ${duracion(t / 4)} · × 3: ${duracion(t / 9)}`;
    e.fase.textContent = this.faseTxt || '–';
  }
  /** S/R frente al tiempo de medida para las tres sondas (∝ √t) y tiempo que necesita cada una para la S/R actual. */
  drawTiempo() {
    const cv = this.els.c2; if (!cv.clientWidth) return;
    const [g, w, h] = setupCanvas(cv), C = chartColors();
    const L = 38, R = 10, Tp = 18, B = 24, pw = w - L - R, ph = h - Tp - B;
    const n = Math.max(1, this.scan || this.ns), t = n * TR;
    const snDe = (gan, tt) => this.snTeor(tt / TR, gan);
    const snObj = snDe(this.g, t);
    const tMax = Math.max(t * 1.15, t * this.g * this.g * 1.08), snMax = snDe(3, tMax) * 1.05 || 1;
    const X = (tt) => L + (tt / tMax) * pw, Y = (s) => Tp + ph - (s / snMax) * ph;
    g.strokeStyle = C.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(L, Tp); g.lineTo(L, Tp + ph); g.lineTo(L + pw, Tp + ph); g.stroke();
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'right';
    g.fillText('S/R', L - 4, Tp + 8); g.fillText(`t (${tMax > 7200 ? 'h' : 'min'})`, L + pw, Tp + ph + 20);
    g.textAlign = 'center';
    const uni = tMax > 7200 ? 3600 : 60;
    const paso = [1, 2, 5, 10, 20, 30, 60, 120, 240].find((p) => tMax / uni / p <= 6) || 480;
    for (let v = 0; v * uni <= tMax; v += paso) { g.fillText(String(v), X(v * uni), Tp + ph + 12); }
    const cols = { ta: C.text, crio2: C.line, crio3: C.peak };
    const nom = { ta: 'TA', crio2: 'Crio ×2', crio3: 'Crio ×3' };
    for (const [k, gan] of Object.entries(GANANCIA)) {
      g.strokeStyle = cols[k]; g.lineWidth = k === this.sonda ? 2.2 : 1.2; g.setLineDash(k === this.sonda ? [] : [4, 3]);
      g.beginPath(); for (let i = 0; i <= 120; i++) { const tt = (i / 120) * tMax; const y = Y(snDe(gan, tt)); i ? g.lineTo(X(tt), y) : g.moveTo(X(tt), y); } g.stroke();
      g.setLineDash([]);
      // tiempo que necesita esta sonda para la S/R actual: (g_actual / g)² × t
      const tk = t * (this.g / gan) ** 2;
      if (tk <= tMax) {
        g.fillStyle = cols[k]; g.beginPath(); g.arc(X(tk), Y(snObj), 3.5, 0, 7); g.fill();
        g.strokeStyle = C.grid; g.beginPath(); g.moveTo(X(tk), Y(snObj)); g.lineTo(X(tk), Tp + ph); g.stroke();
        g.font = '600 9.5px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText(`${nom[k]}: ${duracion(tk)}`, X(tk), Y(snObj) - 8 - (gan - 1) * 11);
      }
    }
    g.strokeStyle = C.grid; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(L, Y(snObj)); g.lineTo(L + pw, Y(snObj)); g.stroke(); g.setLineDash([]);
    g.textAlign = 'left'; g.fillStyle = C.text; g.font = '11px Segoe UI, sans-serif';
    g.fillText(w > 330 ? 'S/R ∝ g·√t: a igual S/R, tiempo ∝ 1/g²' : 'tiempo ∝ 1/g²', L + 4, Tp - 5);
  }
  drawEspectro() {
    const [g, w, h] = setupCanvas(this.els.c1), C = chartColors();
    const acop = this.exp === 'acoplado';
    const L = 10, R = 10, Tp = acop ? 100 : 46, B = 30, pw = w - L - R, ph = h - Tp - B;
    const dept135 = this.exp === 'dept135';
    const yb = Tp + ph * (dept135 ? 0.62 : 1);
    const X = (p) => L + ((PPM[0] - p) / (PPM[0] - PPM[1])) * pw;
    const S = MUESTRAS[this.muestra];
    g.strokeStyle = C.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(L, Tp + ph); g.lineTo(L + pw, Tp + ph); g.stroke();
    g.fillStyle = C.text; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center';
    for (let p = 0; p <= 220; p += 20) { g.fillText(String(p), X(p), Tp + ph + 12); g.beginPath(); g.moveTo(X(p), Tp + ph); g.lineTo(X(p), Tp + ph + 3); g.stroke(); }
    g.textAlign = 'right'; g.fillText('δ (ppm)', L + pw, Tp + ph + 24);
    const EXP = { cpd: '¹³C{¹H} con NOE', ig: '¹³C{¹H} sin NOE', acoplado: '¹³C acoplado a ¹H', dept135: 'DEPT-135', dept90: 'DEPT-90' };
    g.textAlign = 'left'; g.font = '11px Segoe UI, sans-serif';
    const son = this.sonda === 'ta' ? 'sonda a temperatura ambiente' : `CryoProbe (× ${this.g})`;
    g.fillText(w > 560 ? `${EXP[this.exp]} · ${S.nombre} (${S.formula}) en CDCl₃ · ${fmt(this.SF, 1)} MHz · ${son}` : `${EXP[this.exp]} · ${S.nombre} · ${fmt(this.SF, 0)} MHz`, L, 12);
    if (!this.espectro) { g.fillStyle = C.text; g.fillText('El espectro aparece al terminar el primer transitorio y su transformada de Fourier…', L + 6, Tp + ph / 2); return; }
    const sp = this.espectro, Y = (v) => yb - (v / this.escala) * ph * (dept135 ? 0.55 : 0.8);
    if (dept135) { g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L, yb); g.lineTo(L + pw, yb); g.stroke(); }
    g.save(); g.beginPath(); g.rect(L, acop ? Tp - 2 : Tp - 30, pw, ph + (acop ? 8 : 36)); g.clip();
    g.strokeStyle = C.line; g.lineWidth = 1; g.beginPath();
    for (let x = 0; x <= pw; x++) {
      const a = Math.floor((x / pw) * (N - 1)), b = Math.max(a, Math.floor(((x + 1) / pw) * (N - 1)) - 1);
      let lo = Infinity, hi = -Infinity; for (let i = a; i <= Math.min(N - 1, b); i++) { if (sp[i] < lo) lo = sp[i]; if (sp[i] > hi) hi = sp[i]; }
      const yh = Math.max(Tp - 28, Y(hi)), yl = Math.min(Tp + ph + 4, Y(lo));
      x ? g.lineTo(L + x, yh) : g.moveTo(L + x, yh);
      if (yl - yh > 1) g.lineTo(L + x, yl);
    }
    g.stroke(); g.restore();
    if (acop) { this.drawAmpliaciones(g, C, S, X, L, pw, Tp); return; }
    // rótulos de las señales (δ y tipo), apilados si se solapan
    g.font = '600 9.5px Segoe UI, sans-serif'; g.textAlign = 'center';
    const puestos = [];
    const sen = S.senales.map(([d, tp, n, lab], i) => ({ d, tp, n, lab, i, a: Math.max(...this.lineas.filter((l) => l[2] === i).map((l) => Math.abs(l[1])), 0),
      sg: Math.sign(this.lineas.filter((l) => l[2] === i).reduce((s, l) => s + l[1], 0)) }));
    const libre = (x, y0, dir) => { let k = 0; while (puestos.some((r) => Math.abs(r.x - x) < 58 && Math.abs(r.y - (y0 + dir * k * 11)) < 10) && k < 4) k++; return y0 + dir * k * 11; };
    for (const s of sen.sort((p, q) => q.d - p.d)) {
      const x = X(s.d);
      if (!s.a) {
        if (this.exp.startsWith('dept')) { const y = libre(x, yb - 8, -1); g.fillStyle = C.text; g.globalAlpha = 0.45; g.fillText(`${T[s.tp]} (no aparece)`, x, y); g.globalAlpha = 1; puestos.push({ x, y }); }
        continue;
      }
      // las señales negativas (CH₂ en DEPT-135) se rotulan sobre la línea base, encima de su pico invertido
      const y = s.sg < 0 ? libre(x, yb - 7, -1) : libre(x, Math.max(Tp - 18, Y(s.a) - 8), -1);
      g.fillStyle = C.peak; g.fillText(`${fmt(s.d, 1)} ${T[s.tp]}`, x, y);
      puestos.push({ x, y });
    }
    if (this.exp !== 'dept135' && this.exp !== 'dept90') { g.fillStyle = C.text; g.globalAlpha = 0.7; g.fillText('CDCl₃', X(CDCL3.d), Tp - 20); g.globalAlpha = 1; }
    if (this.exp === 'dept90') { g.fillStyle = C.text; g.textAlign = 'left'; g.font = '10px Segoe UI, sans-serif'; g.fillText('DEPT-90: solo CH (los CH₂ y CH₃ se anulan; en la práctica quedan pequeños residuos)', L + 4, Tp - 22); }
    if (dept135) { g.fillStyle = C.text; g.textAlign = 'left'; g.font = '10px Segoe UI, sans-serif'; g.fillText('DEPT-135: CH y CH₃ hacia arriba, CH₂ hacia abajo, C cuaternarios ausentes', L + 4, Tp - 22); }
  }
  /** Espectro acoplado: ampliación (en Hz) de cada señal, con su multiplicidad n + 1 y ¹J(C,H). */
  drawAmpliaciones(g, C, S, X, L, pw, Tp) {
    const sp = this.espectro, sen = S.senales.map(([d, tp, , , J], i) => ({ d, tp, J, i })).sort((a, b) => b.d - a.d);
    const n = sen.length, gap = 6, wc = Math.min(96, (pw - gap * (n - 1)) / n), ya = 34, hc = 40;
    let x0 = L;
    const mult = ['s', 'd', 't', 'q'];
    for (const s of sen) {
      const nh = nH(s.tp), mHz = (nh ? (nh * s.J) / 2 : 0) + 45, fa = s.d * this.SF - mHz, fb = s.d * this.SF + mHz;
      const ia = this.idx(fb / this.SF), ib = this.idx(fa / this.SF);
      let mx = 1e-9; for (let k = ia; k <= ib; k++) mx = Math.max(mx, sp[k]);
      const ref = Math.max(mx, (this.sigma / Math.sqrt(Math.max(1, this.scan))) * 6);
      g.strokeStyle = C.grid; g.lineWidth = 1; g.strokeRect(x0, ya, wc, hc);
      g.beginPath(); g.moveTo(x0 + wc / 2, ya + hc); g.lineTo(X(s.d), Tp - 4); g.stroke();
      g.save(); g.beginPath(); g.rect(x0, ya, wc, hc); g.clip();
      g.strokeStyle = C.line; g.lineWidth = 1; g.beginPath();
      const cols = Math.ceil(wc);
      for (let c = 0; c <= cols; c++) {
        const a = ia + Math.floor(((ib - ia) * c) / cols), b = Math.max(a, ia + Math.floor(((ib - ia) * (c + 1)) / cols) - 1);
        let hi = -Infinity; for (let k = a; k <= b; k++) hi = Math.max(hi, sp[k]);
        const y = ya + hc - 3 - (hi / ref) * (hc - 8);
        c ? g.lineTo(x0 + c, y) : g.moveTo(x0 + c, y);
      }
      g.stroke(); g.restore();
      g.fillStyle = C.text; g.font = '600 9.5px Segoe UI, sans-serif'; g.textAlign = 'left';
      g.fillText(`${fmt(s.d, 1)} ${T[s.tp]}`, x0 + 1, ya - 13);
      g.fillStyle = C.peak; g.font = '9px Segoe UI, sans-serif';
      g.fillText(nh ? `${mult[nh]} · ¹J ${s.J} Hz` : 's (sin H)', x0 + 1, ya - 3);
      x0 += wc + gap;
    }
  }
}

export const PANEL = {
  titulo: 'Simulación RMN ¹³C · CryoProbe',
  controles: [
    { id: 'muestra', label: 'Muestra', value: 'fenilbutanona', opciones: Object.entries(MUESTRAS).map(([k, m]) => [k, m.nombre]) },
    { id: 'exp', label: 'Experimento', value: 'cpd', opciones: [['cpd', '¹³C{¹H} desacoplado (con NOE)'], ['ig', '¹³C{¹H} sin NOE (inverse gated)'], ['acoplado', '¹³C acoplado a ¹H (con NOE)'], ['dept135', 'DEPT-135'], ['dept90', 'DEPT-90']] },
    { id: 'sonda', label: 'Sonda', value: 'crio3', opciones: [['ta', 'BBO a temperatura ambiente'], ['crio2', 'CryoProbe Prodigy · ganancia × 2'], ['crio3', 'CryoProbe Prodigy · ganancia × 3']] },
    { id: 'campo', label: 'Campo', value: '600', opciones: [['600', '600 MHz · 14,1 T'], ['400', '400 MHz · 9,4 T']] },
    { id: 'ns', label: 'Transitorios (NS)', value: '256', opciones: [['1', '1'], ['16', '16'], ['64', '64'], ['256', '256'], ['1024', '1024'], ['4096', '4096']] },
  ],
  lecturas: [['nu', 'Frecuencia ¹³C'], ['B', 'Campo B₀'], ['ns', 'Transitorios'], ['sn', 'S/R (señal mayor)'], ['t', 'Tiempo de medida'], ['eq', 'Misma S/R con la otra sonda'], ['fase', 'Fase']],
  nota: 'δ de ¹³C de bibliografía (CDCl₃). S/R ∝ √NS · B₀^{3/2} · g, con g = 2–3 para la CryoProbe Prodigy BBO según Bruker; a igual S/R el tiempo baja con 1/g². NOE, saturación de los cuaternarios, ¹J(C,H) y S/R absoluta son orientativos. 3,1 s por transitorio.',
  leyenda: [['#ff8a1f', 'pulso en la bobina X (¹³C)'], ['#5da0f5', 'bobina de ¹H: desacoplamiento / DEPT'], ['#3bc9db', 'partes frías de la criosonda']],
  graficas: ['Espectro de ¹³C tras la transformada de Fourier', 'S/R frente al tiempo: sonda a temperatura ambiente y CryoProbe'],
};
