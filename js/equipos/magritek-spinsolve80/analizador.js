// Modo «Imán y sonda» del Spinsolve 80: imán permanente de tipo Halbach (cilindro de 16 segmentos cuya imanación gira dos veces
// por vuelta y crea un campo B₀ horizontal y uniforme en el bore vertical), envolvente de acero, calefactor y sensor del termostato,
// aislamiento térmico, bobinas de shim y de gradiente, sonda con la bobina de RF alrededor del tubo y la referencia del lock
// externo, y la electrónica: transmisor, receptor, control y digitalizador, controladores de shim, termostato, fuente y ventilador.
// Magritek no publica la construcción interna: número de segmentos, radios, alturas y disposición son aproximados.
// Coordenadas de mundo (cm). Las piezas en corte tienen retirado el cuarto que mira a +x, +z.
import * as THREE from 'three';
import { M } from '../../materials.js';
import { mesh, rbox, box, cylX, cylY, cylZ, helix } from '../../geom.js';
import { makePart, cableFlex } from '../../parts.js';
import { bandaPared, extruidoPlanta } from './equipo.js';
import { CAJA, CHASIS, YC, HAL, BLIND, CALEF, TERM, SHIM, GRAD, SONDA, BOB, TUBO, GUIA, LOCK, PLACAS, DER, FUENTE, VENT, CONEX,
  contorno, torno, tapas, anillo, rect, lienzo } from './geometria.js';

const L2 = (offset, label = true, extra = {}) => ({ level: 2, offset, mode: 'analizador', label: label ? 'analizador' : null, ...extra });
const dbl = (m, extra = {}) => { const c = m.clone(); c.side = THREE.DoubleSide; Object.assign(c, extra); return c; };
const corte = (hex, extra = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide, ...extra });
/** Copia como geometría genérica (una hélice no es un cable para la herramienta de inspección). */
const generica = (geo) => { const g = new THREE.BufferGeometry(); g.copy(geo); return g; };
const placaMat = (tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });

/** Flecha (textura) que apunta hacia +u. */
function texFlecha(color) {
  return lienzo(256, 128, (c) => {
    c.fillStyle = color; c.beginPath(); c.moveTo(20, 52); c.lineTo(160, 52); c.lineTo(160, 22); c.lineTo(236, 64); c.lineTo(160, 106); c.lineTo(160, 76); c.lineTo(20, 76); c.closePath(); c.fill();
  });
}
/** Rótulo de una placa electrónica (se pega en su cara +x). */
function texPlaca(tit, sub, color = '#1f5e3a') {
  return lienzo(512, 160, (c) => {
    c.fillStyle = color; c.fillRect(0, 0, 512, 160); c.fillStyle = '#eef2ee'; c.textBaseline = 'middle';
    c.font = '700 44px "Segoe UI", Arial'; c.fillText(tit, 20, 58); c.font = '30px "Segoe UI", Arial'; c.globalAlpha = 0.8; c.fillText(sub, 20, 116);
  });
}

export function buildAnalizador(root) {
  const refs = { root };

  /* ================= CHASIS ================= */
  {
    const g = makePart(root, 'chasis', L2([0, 0, 0], false));
    const P = contorno(0, 360, CAJA.a - CAJA.T - 0.08, CAJA.b - CAJA.T - 0.08, 120).slice(0, -1);
    g.add(extruidoPlanta(P, CHASIS - 0.4, 0.4, M.aluminio));
    // guías del bastidor de placas (abajo y arriba)
    const { receptor: xr, digitalizador: xd, y1 } = PLACAS, xm = (xr + xd) / 2, w = xr - xd + 1.6;
    for (const z of [-8.4, 8.4]) { g.add(mesh(box(w, 0.4, 0.8), M.aceroOscuro, [xm, 3.0, z])); g.add(mesh(box(w, 0.4, 0.8), M.aceroOscuro, [xm, y1 + 0.2, z])); }
    for (const x of [xd - 0.8, xr + 0.8]) for (const z of [-8.4, 8.4]) g.add(mesh(box(0.4, y1 - 3.2, 0.4), M.aceroOscuro, [x, (3.2 + y1) / 2, z]));
  }

  /* ================= IMÁN HALBACH ================= */
  {
    const g = makePart(root, 'iman', L2([0, 26, 0]));
    const d = (2 * Math.PI) / HAL.n, gap = 0.012, ri = HAL.ri / Math.cos(d / 2);
    const tonos = [0xc4c9cf, 0xaeb4bb];             // bloques niquelados
    const flecha = new THREE.MeshBasicMaterial({ map: texFlecha('#ff8a1f'), transparent: true, alphaTest: 0.1 });
    for (let k = 0; k < HAL.n; k++) {
      if (k >= 1 && k <= 3) continue;                      // corte: se retiran los segmentos del cuarto que mira a +x, +z
      // bloque trapezoidal dibujado en ψ = 0 y girado hasta su sitio (girado, no se confunde con caras coplanares de sus vecinos)
      const psi = k * d, a0 = -d / 2 + gap, a1 = d / 2 - gap;
      const pts = [[ri, a0], [HAL.ro, a0], [HAL.ro, a1], [ri, a1]].map(([r, a]) => new THREE.Vector2(r * Math.cos(a), -r * Math.sin(a)));
      const s = new THREE.Shape(pts);
      const mat = M.plata.clone(); mat.color.setHex(tonos[k % 2]); mat.metalness = 0.5; mat.roughness = 0.3;
      for (const [y0, y1] of [[HAL.y0, YC - 0.05], [YC + 0.05, HAL.y1]]) {
        const geo = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
        g.add(mesh(geo, mat, [0, y0, 0], [0, -psi, 0]));
      }
      // dirección de la imanación (2ψ) en la cara superior
      const rc = (HAL.ri + HAL.ro) / 2 + 0.6, hold = new THREE.Group();
      hold.position.set(rc * Math.cos(psi), HAL.y1 + 0.02, rc * Math.sin(psi)); hold.rotation.y = -2 * psi;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), flecha); f.rotation.x = -Math.PI / 2; f.userData.decal = true;
      hold.add(f); g.add(hold);
    }
  }

  /* ================= ENVOLVENTE DE ACERO, CALEFACTOR Y AISLAMIENTO ================= */
  {
    const g = makePart(root, 'blindaje', L2([0, 0, -36], true, { shell: true }));
    const { ri, ro, y0, y1, t, hueco } = BLIND;
    const loop = [[hueco, y0], [ro, y0], [ro, y1], [hueco, y1], [hueco, y1 - t], [ri, y1 - t], [ri, y0 + t], [hueco, y0 + t], [hueco, y0]];
    g.add(new THREE.Mesh(torno(loop, { seg: 96 }), dbl(M.aceroOscuro)));
    for (const m of tapas(loop, [], corte(0x5c636c))) g.add(m);
  }
  {
    const g = makePart(root, 'calefactor', L2([0, 0, -36]));
    const pat = lienzo(512, 256, (c, w, h) => {
      c.fillStyle = '#c9772a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a4a1a'; c.lineWidth = 5;
      c.beginPath(); for (let i = 0; i < 24; i++) { const x = 10 + i * 20.8; c.moveTo(x, 18); c.lineTo(x, h - 18); if (i < 23) { const y = i % 2 ? 18 : h - 18; c.moveTo(x, y); c.lineTo(x + 20.8, y); } } c.stroke();
    });
    pat.wrapS = THREE.RepeatWrapping; pat.repeat.set(4, 1);
    anillo(g, CALEF.ri + 0.01, CALEF.ro, CALEF.y0, CALEF.y1, dbl(M.cobre, { map: pat, metalness: 0.3, roughness: 0.55 }), corte(0x8a4a1a), { seg: 96 });
    // borne de conexión de los hilos, en el borde inferior
    g.add(mesh(box(0.7, 0.5, 0.7), M.ceramica, [8.45, CALEF.y0 + 0.25, -8.45], [0, Math.PI / 4, 0]));
  }
  {
    // sensor de temperatura bajo la placa inferior de la envolvente
    const g = makePart(root, 'sensor', L2([0, 0, -36]));
    g.add(mesh(box(1.0, 0.5, 0.6), M.ceramica, [6, BLIND.y0 - 0.25, -4]));
    g.add(mesh(cylY(0.12, 0.5, 10), M.aceroPulido, [6, BLIND.y0 - 0.55, -4]));
    refs.conSensor = [6, BLIND.y0 - 0.8, -4];
  }
  {
    const g = makePart(root, 'carcasa_termica', L2([0, 0, 36], true, { shell: true }));
    const { ri, ro, y0, y1, t, hueco, espuma } = TERM;
    const loop = [[hueco, y0], [ro, y0], [ro, y1], [BLIND.hueco, y1], [BLIND.hueco, y1 - t], [ri, y1 - t], [ri, y0 + t], [hueco, y0 + t], [hueco, y0]];
    g.add(new THREE.Mesh(torno(loop, { seg: 96 }), dbl(M.aluminio)));
    for (const m of tapas(loop, [], corte(0x9aa1aa))) g.add(m);
    const esp = new THREE.MeshStandardMaterial({ color: 0xd8c47e, roughness: 0.95, side: THREE.DoubleSide });
    anillo(g, espuma[0], espuma[1], espuma[2], espuma[3], esp, corte(0xc9b26a, { roughness: 0.95 }), { seg: 96 });
  }

  /* ================= SHIM Y GRADIENTES ================= */
  {
    const g = makePart(root, 'shims', L2([0, 14, 0]));
    const pat = lienzo(512, 512, (c, w, h) => {
      c.fillStyle = '#3d6d4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d29b55'; c.lineWidth = 4;
      for (let k = 0; k < 4; k++) { const x0 = k * 128 + 10; c.strokeRect(x0, 60, 108, 150); c.strokeRect(x0 + 12, 74, 84, 122); c.strokeRect(x0, 300, 108, 150); c.strokeRect(x0 + 12, 314, 84, 122); }
      for (const y of [30, 255, 480]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    });
    const tubo = dbl(M.pcb, { map: pat, roughness: 0.5 });
    const loop = rect(SHIM.ri, SHIM.ro, SHIM.y0, SHIM.y1);
    g.add(new THREE.Mesh(torno(loop), tubo));
    for (const m of tapas(loop, [], corte(0x2f5a3c))) g.add(m);
    const [rb, b0, b1] = SHIM.brida;
    anillo(g, SHIM.ri, rb, b0, b1, dbl(M.aluminio), corte(0x9aa1aa));
    g.add(mesh(cylY(0.45, 0.6, 20), M.plasticoNegro, [2.4, b0 - 0.3, -1.9]));
    refs.conShim = [2.4, b0 - 0.6, -1.9];
  }
  {
    const g = makePart(root, 'gradientes', L2([0, 7, 0]));
    const pat = lienzo(512, 512, (c, w, h) => {
      c.fillStyle = '#d9d4c2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b5652e'; c.lineWidth = 3.5;
      for (const cx of [128, 384]) for (let k = 1; k <= 6; k++) { c.beginPath(); c.ellipse(cx, 256, 16 * k, 30 * k, 0, 0, Math.PI * 2); c.stroke(); }
    });
    const loop = rect(GRAD.ri, GRAD.ro, GRAD.y0, GRAD.y1);
    g.add(new THREE.Mesh(torno(loop), dbl(M.ptfe, { map: pat })));
    for (const m of tapas(loop, [], corte(0xb7ad84))) g.add(m);
  }

  /* ================= SONDA ================= */
  {
    const g = makePart(root, 'sonda', L2([0, 0, 0]));
    const { r, rb, y0, y1, tallo, ys, base } = SONDA;
    const loop = [[0.001, y0], [r, y0], [r, y1], [rb, y1], [rb, y0 + 1.6], [0.001, y0 + 1.6]];
    g.add(new THREE.Mesh(torno(loop), dbl(M.aceroPulido)));
    for (const m of tapas([...loop, loop[0]], [], corte(0x9aa1aa))) g.add(m);
    g.add(mesh(cylY(tallo, y0 - ys, 40), M.aceroPulido, [0, (y0 + ys) / 2, 0]));
    const yb = base.y0 + base.h / 2;
    g.add(mesh(rbox(base.w, base.h, base.w, 0.6), M.anodizado, [0, yb, 0]));
    for (const [x, z] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) g.add(mesh(cylY(0.3, base.y0 - CHASIS, 12), M.aceroOscuro, [x, (base.y0 + CHASIS) / 2, z]));
    g.add(mesh(cylX(0.5, 1.2, 20), M.aceroPulido, [-base.w / 2 - 0.6, 9, 0]));
    refs.conSonda = [-base.w / 2 - 1.2, 9, 0];
    const et = placaMat(lienzo(512, 256, (c) => { c.fillStyle = '#d8dce1'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#1d2a3c'; c.font = '700 60px "Segoe UI"'; c.fillText('¹H / ¹⁹F', 26, 96); c.font = '700 60px "Segoe UI"'; c.fillText('¹³C', 26, 190); c.font = '40px "Segoe UI"'; c.fillText('5 mm', 300, 190); }));
    g.add(mesh(new THREE.PlaneGeometry(4.4, 2.2), et, [0, yb + 1.2, base.w / 2 + 0.02]));
  }
  {
    // bobina de RF: solenoide alrededor del tubo, sobre un soporte de vidrio; con B₀ horizontal, su campo B₁ es vertical (⊥ B₀)
    const g = makePart(root, 'bobina_rf', L2([0, 0, 0]));
    const cu = M.cobre.clone(); cu.emissive = new THREE.Color(0x000000); cu.emissiveIntensity = 0;
    const sol = mesh(generica(helix(BOB.r, BOB.h, BOB.vueltas, BOB.hilo, 260)), cu, [0, YC, 0], [Math.PI / 2, 0, 0]);
    g.add(sol);
    refs.bobinasRF = [sol];
    const q = dbl(M.cuarzo); q.opacity = 0.28;
    g.add(new THREE.Mesh(torno([[0.3, YC - 1.4], [0.3, YC + 1.4]], { phi0: 0, phiL: Math.PI * 2, seg: 40 }), q));
    // terminales hacia los condensadores de sintonía
    for (const z of [-0.12, 0.12]) g.add(mesh(cylY(0.03, 2.0, 8), M.cobre, [-0.38, YC - BOB.h / 2 - 1.0, z]));
  }
  {
    const g = makePart(root, 'sintonia', L2([0, 0, 0]));
    for (const a of [Math.PI * 0.75, Math.PI, Math.PI * 1.25]) {
      const x = 0.62 * Math.cos(a), z = -0.62 * Math.sin(a);
      g.add(mesh(cylY(0.13, 0.65, 16), M.ceramica, [x, SONDA.y0 + 1.6 + 0.33, z]));
      g.add(mesh(cylY(0.14, 0.12, 16), M.aceroPulido, [x, SONDA.y0 + 1.6 + 0.72, z]));
    }
  }
  {
    // referencia del lock externo: pequeño volumen sellado con su propia microbobina, junto a la muestra (esquema aproximado)
    const g = makePart(root, 'lock', L2([0, 0, 0]));
    const cap = new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.05, transparent: true, opacity: 0.75 });
    g.add(mesh(cylY(LOCK.r, LOCK.h, 20), cap, [LOCK.x, YC, 0]));
    const cu = M.cobre.clone(); cu.color.setHex(0xd9a066);
    g.add(mesh(generica(helix(LOCK.rb, LOCK.h * 0.9, 4, 0.025, 120)), cu, [LOCK.x, YC, 0], [Math.PI / 2, 0, 0]));
    g.add(mesh(cylY(0.03, 1.6, 8), M.cobre, [LOCK.x, YC - 1.1, 0]));
  }

  /* ================= MUESTRA ================= */
  {
    const g = makePart(root, 'guia', L2([0, 32, 0], false));
    const loop = rect(GUIA.ri, GUIA.ro, GUIA.y0, GUIA.y1);
    g.add(new THREE.Mesh(torno(loop, { phi0: 0, phiL: Math.PI * 2, seg: 32 }), dbl(M.ptfe)));
    anillo(g, 0.12, 0.3, SONDA.y0 + 1.6, TUBO.y0, dbl(M.ptfe), null, { phi0: 0, phiL: Math.PI * 2, seg: 24 });
  }
  {
    const g = makePart(root, 'muestra', L2([0, 44, 0]));
    const vid = dbl(M.vidrio); vid.opacity = 0.45;
    const prof = [[0.01, TUBO.y0], [0.15, TUBO.y0 + 0.03], [TUBO.r, TUBO.y0 + 0.22], [TUBO.r, TUBO.y1]];
    g.add(mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 32), vid));
    const liq = new THREE.MeshPhysicalMaterial({ color: 0xfff4d6, roughness: 0.05, transparent: true, opacity: 0.6, depthWrite: false });
    const [l0, l1] = TUBO.liq;
    g.add(mesh(new THREE.LatheGeometry([[0.01, l0], [0.12, l0 + 0.03], [TUBO.ri, l0 + 0.2], [TUBO.ri, l1], [0.01, l1 - 0.06]].map(([r, y]) => new THREE.Vector2(r, y)), 32), liq));
    const tapon = M.peekRojo.clone(); tapon.color.setHex(0x2f62b0);
    g.add(mesh(cylY(TUBO.r + 0.05, 1.1, 24), tapon, [0, TUBO.y1 + 0.35, 0]));
  }

  /* ================= ELECTRÓNICA ================= */
  const { z0: pz0, z1: pz1, y0: py0, y1: py1 } = PLACAS, pzc = (pz0 + pz1) / 2, pyc = (py0 + py1) / 2;
  /** Placa vertical (plano yz) en x, con su rótulo y sus componentes en la cara +x. */
  const placa = (id, x, tit, sub, comps, dx, color, zr = -3.5) => {
    const g = makePart(root, id, L2([dx, 0, 0]));
    g.add(mesh(box(0.16, py1 - py0, pz1 - pz0), M.pcb, [x, pyc, pzc]));
    g.add(mesh(new THREE.PlaneGeometry(8.5, 2.6), placaMat(texPlaca(tit, sub, color)), [x + 0.09, py1 - 2.0, pzc + zr], [0, Math.PI / 2, 0]));
    for (const [y, z, w, h, d, mat] of comps) g.add(mesh(box(d, h, w), mat, [x + 0.08 + d / 2, y, z]));
    return g;
  };
  /** Conector (caja de 0,8 cm) sobre la cara de una placa en xCara, hacia +x (lado 1) o −x (lado −1). Devuelve su extremo. */
  const con = (g, xCara, y, z, lado = 1) => { g.add(mesh(box(0.8, 0.8, 0.8), M.plasticoNegro, [xCara + lado * 0.4, y, z])); return [xCara + lado * 0.8, y, z]; };
  refs.con = {};
  {
    const x = PLACAS.receptor;
    const g = placa('receptor', x, 'RX · receptor', 'preamplificador, conmutador T/R', [
      [11, -2.5, 6, 5, 0.6, M.aceroPulido], [11, 4.5, 4, 4, 0.5, M.aceroPulido], [15.5, 0, 3, 1.5, 0.3, M.chip], [7.5, -6, 2, 2, 0.3, M.chip]], -4, '#1d4a6e');
    refs.con.rf = con(g, x + 0.08, 5.2, 2);
    refs.con.pwr = con(g, x + 0.08, 4.6, 7);
    refs.con.trx = con(g, x - 0.08, 17.5, 6, -1);
    refs.con.dat = con(g, x - 0.08, 19.0, -6, -1);
  }
  {
    const x = PLACAS.transmisor;
    const g = placa('transmisor', x, 'TX · transmisor', 'síntesis 80 / 20 MHz · amplificador', [
      [10, -3, 7, 6, 0.4, M.aluminio], [14.5, 3.5, 3, 3, 0.3, M.chip], [7, 3.5, 2.5, 2.5, 0.3, M.chip]], -9, '#6e2a1d');
    // disipador del amplificador de potencia (aletas)
    for (let i = 0; i < 6; i++) g.add(mesh(box(0.9, 5.4, 0.18), M.aluminio, [x + 0.48 + 0.45, 10, -6 + i * 1.2]));
    refs.con.tx = con(g, x + 0.08, 17.5, 6);
  }
  {
    const x = PLACAS.digitalizador;
    const g = placa('digitalizador', x, 'Control y ADC', 'digitalizador · FPGA · USB/LAN', [
      [12, 0, 4, 4, 0.3, M.chip], [12, -5.5, 2.4, 2.4, 0.25, M.chip], [8, 4.5, 3, 1.4, 0.25, M.chip], [15.5, 4.5, 3, 1.4, 0.25, M.chip]], -14, '#1f5e3a', 3.5);
    refs.con.adc = con(g, x + 0.08, 19.0, -6);
    refs.con.usb = con(g, x + 0.08, 6.0, -7.5);
  }
  {
    // placas de la derecha: controladores de shim y gradientes, y control de temperatura del imán
    const g = makePart(root, 'drivers', L2([8, 0, 7]));
    const [z0, z1] = DER.drivers, x = DER.x;
    g.add(mesh(box(0.16, DER.y1 - DER.y0, z1 - z0), M.pcb, [x, (DER.y0 + DER.y1) / 2, (z0 + z1) / 2]));
    g.add(mesh(new THREE.PlaneGeometry(6.6, 2.2), placaMat(texPlaca('Shim y PFG', 'fuentes de corriente', '#3a3f6e')), [x - 0.09, DER.y1 - 1.8, (z0 + z1) / 2], [0, -Math.PI / 2, 0]));
    for (const [y, z] of [[18, 2], [18, 6], [14.5, 6.2]]) g.add(mesh(box(0.4, 2, 2), M.chip, [x - 0.28, y, z]));
    refs.con.shim = con(g, x - 0.08, 15, 3.2, -1);
  }
  {
    const g = makePart(root, 'control_temp', L2([8, 0, -7]));
    const [z0, z1] = DER.control, x = DER.x;
    g.add(mesh(box(0.16, DER.y1 - DER.y0, z1 - z0), M.pcb, [x, (DER.y0 + DER.y1) / 2, (z0 + z1) / 2]));
    g.add(mesh(new THREE.PlaneGeometry(6.6, 2.2), placaMat(texPlaca('Termostato', 'control PID del imán', '#6e5a1d')), [x - 0.09, DER.y1 - 1.8, (z0 + z1) / 2], [0, -Math.PI / 2, 0]));
    g.add(mesh(box(0.5, 2.4, 2.4), M.chip, [x - 0.33, 14.5, -5.2]));
    refs.con.calef = con(g, x - 0.08, 16.5, -8.2, -1);
    refs.con.sensor = con(g, x - 0.08, 18.5, -7.0, -1);
  }
  {
    const g = makePart(root, 'fuente', L2([10, 0, 0]));
    const { x0, x1, z0, z1, y0, y1 } = FUENTE;
    g.add(mesh(rbox(x1 - x0, y1 - y0, z1 - z0, 0.3), M.anodizado, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]));
    g.add(mesh(new THREE.PlaneGeometry(6, 2.2), placaMat(texPlaca('Fuente', '100–240 V~ → CC', '#3a4350')), [(x0 + x1) / 2, y1 + 0.01, (z0 + z1) / 2], [-Math.PI / 2, 0, 0]));
    g.add(mesh(box(0.8, 1.0, 1.0), M.plasticoNegro, [x0 - 0.4, 8, 4])); refs.con.fsal = [x0 - 0.8, 8, 4];
    g.add(mesh(box(1.4, 1.2, 0.6), M.plasticoNegro, [21, 6, z0 - 0.3])); refs.con.fent = [21, 6, z0 - 0.6];
  }
  {
    const g = makePart(root, 'ventilador', L2([6, 0, -10]));
    const { x0, x1, z0, z1, y0, y1 } = VENT, xc = (x0 + x1) / 2, yc = (y0 + y1) / 2, zc = (z0 + z1) / 2;
    const s = new THREE.Shape(); s.moveTo(-3, -3); s.lineTo(3, -3); s.lineTo(3, 3); s.lineTo(-3, 3); s.lineTo(-3, -3);
    const h = new THREE.Path(); h.absarc(0, 0, 2.7, 0, Math.PI * 2, true); s.holes.push(h);
    const marco = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 32 }); marco.translate(0, 0, -(z1 - z0) / 2);
    g.add(mesh(marco, M.plasticoNegro, [xc, yc, zc]));
    g.add(mesh(cylZ(0.9, 1.4, 24), M.plasticoNegro, [xc, yc, zc]));
    for (let i = 0; i < 7; i++) g.add(mesh(box(0.5, 1.7, 0.12), M.plasticoNegro, [xc + 1.7 * Math.cos((i * 2 * Math.PI) / 7), yc + 1.7 * Math.sin((i * 2 * Math.PI) / 7), zc], [0.4, 0, (i * 2 * Math.PI) / 7]));
  }
  {
    // panel de conexiones: tramo bajo de la pared trasera, fijo al chasis
    const g = makePart(root, 'conexiones', L2([0, 0, -8]));
    const pan = M.carcasaOsc.clone(); pan.color.setHex(0x2e3135);
    g.add(bandaPared(CONEX.t0, CONEX.t1, CONEX.y0, CONEX.y1, pan));
    const zo = -CAJA.b, zi = -(CAJA.b - CAJA.T);
    // entrada de red IEC con interruptor, USB-B, LAN y conector de accesorios (disposición aproximada)
    g.add(mesh(box(2.6, 2.0, 0.6), M.plasticoNegro, [-4, 7, zo - 0.3])); refs.conRedExt = [-4, 7, zo - 0.6];
    g.add(mesh(box(1.4, 0.9, 0.4), M.ledAmbar.clone(), [-4, 9.2, zo - 0.2]));
    g.add(mesh(box(1.2, 1.1, 0.6), M.aceroPulido, [1.5, 7, zo - 0.3])); refs.conDatosExt = [1.5, 7, zo - 0.6];
    g.add(mesh(box(1.6, 1.3, 0.5), M.aceroPulido, [4.2, 7, zo - 0.25]));
    g.add(mesh(box(3.2, 1.1, 0.5), M.aceroPulido, [4.2, 4.4, zo - 0.25]));
    for (const x of [-4, 1.5]) g.add(mesh(box(1.4, 1.4, 0.5), M.plasticoNegro, [x, 7, zi + 0.25]));
    refs.conRedInt = [-4, 7, zi + 0.5]; refs.conDatosInt = [1.5, 7, zi + 0.5];
    // rótulos (plano visto desde atrás: la u crece hacia −x)
    const W = 14, yA = 3.5, yB = 10.5, u = (x) => (0.5 - x / W) * 1024, v = (y) => ((yB - y) / (yB - yA)) * 512;
    const et = lienzo(1024, 512, (c) => {
      c.fillStyle = '#e9edf2'; c.font = '600 30px "Segoe UI", Arial'; c.textBaseline = 'middle'; c.textAlign = 'center';
      c.fillText('100–240 V~', u(-4), v(5.3)); c.fillText('USB', u(1.5), v(9.4)); c.fillText('LAN', u(4.2), v(9.4)); c.fillText('ACCESORIOS', u(4.2), v(5.5));
    });
    g.add(mesh(new THREE.PlaneGeometry(W, yB - yA), new THREE.MeshStandardMaterial({ map: et, transparent: true, alphaTest: 0.05 }), [0, (yA + yB) / 2, zo - 0.04], [0, Math.PI, 0]));
  }

  /* ================= CABLEADO INTERIOR ================= */
  {
    const g = makePart(root, 'cableado', L2([0, 0, 0], false));
    const coax = M.cable.clone(); coax.color.setHex(0x30343a);
    const rojo = M.cable.clone(); rojo.color.setHex(0xb0352b);
    const C = refs.con;
    // sonda → receptor (coaxial de RF)
    cableFlex(g, [[...refs.conSonda, 'sonda'], [-6, 9, 0.3], [-11, 6.4, 1.5], [-15.6, 5.2, 2], [...C.rf, 'receptor']], 0.22, coax, { seg: 120 });
    // transmisor → conmutador T/R del receptor
    cableFlex(g, [[...C.tx, 'transmisor'], [C.tx[0] + 0.5, 19.6, 6.2], [C.trx[0] - 0.5, 19.6, 6.2], [...C.trx, 'receptor']], 0.16, coax, { seg: 40 });
    // receptor → digitalizador, por encima del transmisor
    cableFlex(g, [[...C.dat, 'receptor'], [C.dat[0] - 0.7, 22.6, -6], [C.adc[0] + 0.7, 22.6, -6], [...C.adc, 'digitalizador']], 0.16, coax, { seg: 60 });
    // shim y gradientes → sus fuentes de corriente
    cableFlex(g, [[...refs.conShim, 'shims'], [2.4, 13.6, -1.9], [6.5, 12.8, 1.2], [14, 13.6, 3.2], [C.shim[0] - 0.6, 15, 3.2], [...C.shim, 'drivers']], 0.26, M.cableGris, { seg: 140 });
    // calefactor y sensor → termostato (bajan bajo la envolvente y salen por el hueco inferior del aislamiento)
    cableFlex(g, [[8.45, CALEF.y0 + 0.2, -8.45, 'calefactor'], [8.5, 18.0, -8.5, 'calefactor'], [5.6, 17.3, -5.6], [3.25, 16.6, -3.25], [3.2, 14.4, -3.3], [9, 12.6, -7.5], [16, 14, -8.2],
      [C.calef[0] - 0.5, 16.5, -8.2], [...C.calef, 'control_temp']], 0.09, rojo, { seg: 180 });
    cableFlex(g, [[...refs.conSensor, 'sensor'], [5.2, 17.0, -3.7], [3.55, 16.0, -2.9], [3.5, 14.4, -2.9], [9, 12.3, -6.3], [16, 13.6, -7.0], [C.sensor[0] - 0.5, 18.5, -7.0], [...C.sensor, 'control_temp']], 0.08, M.cableGris, { seg: 180 });
    // fuente → electrónica de RF
    cableFlex(g, [[...C.fsal, 'fuente'], [14, 5.5, 6], [4, 4.0, 7.5], [-12, 4.0, 7.5], [C.pwr[0] + 0.6, 4.6, 7], [...C.pwr, 'receptor']], 0.2, rojo, { seg: 160 });
    // red: entrada IEC → fuente
    cableFlex(g, [[...refs.conRedInt, 'conexiones'], [-4, 6, -18.5], [4, 3.6, -13], [17, 4, -5], [21, 6, -2.4], [...C.fent, 'fuente']], 0.24, M.cable, { seg: 160 });
    // control → USB/LAN del panel trasero
    cableFlex(g, [[...C.usb, 'digitalizador'], [-22.0, 5.2, -10.5], [-14, 4.2, -16.5], [-2, 6, -19.6], [...refs.conDatosInt, 'conexiones']], 0.18, M.cableGris, { seg: 160 });
  }

  return refs;
}
