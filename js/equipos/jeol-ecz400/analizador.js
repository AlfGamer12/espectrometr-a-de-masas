// Modo «Imán y sonda»: criostato del imán 400YH en corte (cámara de vacío, pantallas, depósitos de nitrógeno y de helio, solenoide
// de NbTi, crioshims y bobina de apantallamiento), bore a temperatura ambiente con el sistema de shim y el elevador, y la sonda
// ROYALPROBE HFX en corte: bobina HF (¹H/¹⁹F) y bobina LF (X) en silla de montar, bobina de gradiente en z, circuito de sintonía con
// el conmutador de modo simple/doble y, en la base, los motores de sintonía automática. Preamplificador junto al imán y módulos de
// la consola de la serie S con todo el cableado. Coordenadas de mundo (cm). Las capas interiores tienen retirado el cuarto que mira
// a +x, +z. JEOL no publica la construcción interna de la sonda ni del criostato: disposición y radios aproximados.
import * as THREE from 'three';
import { M } from '../../materials.js';
import { mesh, rbox, box, cylX, cylY, cylZ } from '../../geom.js';
import { makePart, cableFlex } from '../../parts.js';
import { MAG, CAPAS, NIVEL, BOBINA, CRIOSHIM, APANT, CUELLOS_HE, CUELLOS_N2, SHIM, SONDA, BOB_RF, GRAD, TUBO, SPINNER, ELEV, PREAMP,
  CONS, MODULOS, AUX, torno, tapas, vaso, anillo, rect, lienzo } from './geometria.js';

const L2 = (offset, label = true, extra = {}) => ({ level: 2, offset, mode: 'analizador', label: label ? 'analizador' : null, ...extra });
const dbl = (m, extra = {}) => { const c = m.clone(); c.side = THREE.DoubleSide; Object.assign(c, extra); return c; };
const corte = (hex, extra = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide, ...extra });
const PS = [0, -45, 0];                 // desplazamiento de la sonda al explosionar (sale por debajo)

/** Bobina en silla de montar: dos espiras rectangulares curvadas sobre un cilindro de radio r, de 120° cada una. */
function silla(r, h, rw, rot = 0) {
  const pts = [], a = (60 * Math.PI) / 180, y0 = -h / 2, y1 = h / 2;
  for (const c of [0, Math.PI]) {
    const lado = [];
    for (let i = 0; i <= 16; i++) { const t = c - a + (2 * a * i) / 16; lado.push([t, y1]); }
    for (let i = 1; i < 8; i++) lado.push([c + a, y1 - (h * i) / 8]);
    for (let i = 0; i <= 16; i++) { const t = c + a - (2 * a * i) / 16; lado.push([t, y0]); }
    for (let i = 1; i < 8; i++) lado.push([c - a, y0 + (h * i) / 8]);
    pts.push(...lado.map(([t, y]) => new THREE.Vector3(r * Math.sin(t + rot), y, r * Math.cos(t + rot))));
  }
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.1), 360, rw, 6, true);
  const g = new THREE.BufferGeometry(); g.copy(tube); return g;   // tipo genérico: no es un cable para el inspector
}

export function buildAnalizador(root) {
  const refs = { root };
  const Y = MAG.YC;

  /* ================= CRIOSTATO EN CORTE ================= */
  {
    const g = makePart(root, 'camara_vacio', L2([0, 0, 0], true, { shell: true, onlyAnalyzer: true }));
    vaso(g, CAPAS.ovc, dbl(M.acero), corte(0x8d949c), { seg: 96 });
  }
  {
    const g = makePart(root, 'escudo_n2', L2([0, 0, 0], false, { info: 'escudos', shell: true }));
    const mt = dbl(M.aluminio); mt.color.setHex(0xc9b48a);
    vaso(g, CAPAS.escudoN2, mt, corte(0xb59a6a));
  }
  {
    const g = makePart(root, 'deposito_n2', L2([0, 0, 0], true, { shell: true }));
    vaso(g, CAPAS.depositoN2, dbl(M.acero), corte(0x7f8790));
    const [ri, ro, y0, , t] = CAPAS.depositoN2;
    const n2 = new THREE.MeshStandardMaterial({ color: 0xb9c6ff, roughness: 0.1, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
    anillo(g, ri + t + 0.05, ro - t - 0.05, y0 + t + 0.05, NIVEL.N2, n2, n2);
  }
  {
    const g = makePart(root, 'escudo_he', L2([0, 0, 0], false, { info: 'escudos', shell: true }));
    const mt = dbl(M.aluminio); mt.color.setHex(0xd6d9de);
    vaso(g, CAPAS.escudoHe, mt, corte(0xaab0b8));
  }
  {
    const g = makePart(root, 'deposito_he', L2([0, 0, 0], true, { shell: true }));
    vaso(g, CAPAS.depositoHe, dbl(M.acero), corte(0x6f7882));
    const [ri, ro, y0, , t] = CAPAS.depositoHe;
    const he = new THREE.MeshStandardMaterial({ color: 0x9fe3ff, roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
    // el líquido rodea las bobinas: anillos que dejan libre su volumen (y el de sus bridas)
    const ya = BOBINA.y0 - 1.2, yb = BOBINA.y1 + 1.2;
    anillo(g, ri + t + 0.05, ro - t - 0.05, y0 + t + 0.05, ya, he, he);
    anillo(g, ri + t + 0.05, ro - t - 0.05, yb, NIVEL.He, he, he);
    anillo(g, CRIOSHIM.ro + 0.6, APANT.ri - 0.5, ya, yb, he, he);
    anillo(g, APANT.ro + 0.6, ro - t - 0.05, ya, yb, he, he);
    // sensor de nivel de helio bajo un cuello
    const [x, z] = CUELLOS_HE[1];
    g.add(mesh(cylY(0.18, 86, 12), M.aceroOscuro, [x, y0 + t + 0.3 + 43, z]));
  }
  {
    const g = makePart(root, 'bobina', L2([0, 0, 0]));
    const vueltas = lienzo(64, 512, (c, w, h) => { c.fillStyle = '#b26b3a'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < h; i += 4) { c.fillStyle = i % 8 ? '#8f522a' : '#d08a55'; c.fillRect(0, i, w, 1.6); } });
    vueltas.wrapS = vueltas.wrapT = THREE.RepeatWrapping; vueltas.repeat.set(1, 6);
    const cu = dbl(M.cobre, { map: vueltas, roughness: 0.45 });
    const capas = lienzo(256, 256, (c, w, h) => { c.fillStyle = '#9a5a2e'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 6) { c.fillStyle = '#c27c48'; c.fillRect(i, 0, 3, h); } c.fillStyle = '#3d3226'; for (const x of [84, 170]) c.fillRect(x, 0, 5, h); });
    anillo(g, BOBINA.ri, BOBINA.ro, BOBINA.y0, BOBINA.y1, cu, corte(0xb87342, { map: capas }));
    const fm = dbl(M.aceroOscuro);
    g.add(new THREE.Mesh(torno([[BOBINA.ri - 0.35, BOBINA.y0 - 1], [BOBINA.ri - 0.35, BOBINA.y1 + 1]]), fm));
    for (const y of [BOBINA.y0 - 1, BOBINA.y1]) anillo(g, BOBINA.ri - 0.35, BOBINA.ro + 0.6, y, y + 1, fm, corte(0x5c636c));
  }
  {
    // crioshims: bobinas de corrección superconductoras devanadas sobre la principal (se ajustan al instalar el imán)
    const g = makePart(root, 'crioshims', L2([0, 0, 0], true));
    const pat = lienzo(256, 256, (c, w, h) => { c.fillStyle = '#7d8a6a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9a25a'; c.lineWidth = 6;
      for (let k = 0; k < 4; k++) c.strokeRect(10 + k * 62, 40, 46, 176); c.beginPath(); c.moveTo(0, 20); c.lineTo(w, 20); c.moveTo(0, 236); c.lineTo(w, 236); c.stroke(); });
    pat.wrapS = THREE.RepeatWrapping; pat.repeat.set(3, 1);
    anillo(g, CRIOSHIM.ri, CRIOSHIM.ro, CRIOSHIM.y0, CRIOSHIM.y1, dbl(M.pcb, { map: pat, roughness: 0.5 }), corte(0x6c7a5c));
  }
  {
    const g = makePart(root, 'bobina_apant', L2([0, 0, 0]));
    const cu = dbl(M.cobre); cu.color.setHex(0xa8683c);
    anillo(g, APANT.ri, APANT.ro, APANT.y0, APANT.y1, cu, corte(0x9a5a2e));
    for (const y of [APANT.y0 - 0.8, APANT.y1]) anillo(g, APANT.ri - 0.3, APANT.ro + 0.4, y, y + 0.8, dbl(M.aceroOscuro), corte(0x5c636c));
  }
  {
    // interruptor superconductor de modo persistente, sobre la brida superior de la bobina
    const g = makePart(root, 'interruptor', L2([0, 0, 0], false));
    const x = -7.2, z = -7.2, y = BOBINA.y1 + 1 + 1.3;
    g.add(mesh(rbox(3.2, 2.6, 2.2, 0.3), M.aceroOscuro, [x, y, z], [0, Math.PI / 4, 0]));
    g.add(mesh(rbox(2.2, 0.6, 1.4, 0.2), M.cobre, [x, y + 1.6, z], [0, Math.PI / 4, 0]));
  }
  {
    const g = makePart(root, 'cuellos', L2([0, 0, 0], true));
    const yHe = CAPAS.depositoHe[3], yN2 = CAPAS.depositoN2[3];
    for (const [x, z] of CUELLOS_HE) g.add(new THREE.Mesh(torno([[1.3, yHe], [1.3, MAG.Y1]], { phi0: 0, phiL: Math.PI * 2, seg: 32 }).translate(x, 0, z), dbl(M.aceroPulido)));
    for (const [x, z] of CUELLOS_N2) g.add(new THREE.Mesh(torno([[0.9, yN2], [0.9, MAG.Y1]], { phi0: 0, phiL: Math.PI * 2, seg: 32 }).translate(x, 0, z), dbl(M.aceroPulido)));
  }

  /* ================= INSERCIONES DEL BORE ================= */
  {
    // sistema de shim a temperatura ambiente: tubo de bobinas de corrección introducido desde abajo, con brida y conector
    const g = makePart(root, 'shims', L2([0, -15, 0]));
    const pat = lienzo(512, 512, (c, w, h) => {
      c.fillStyle = '#c9c19a'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#b06a32'; c.lineWidth = 5;
      for (let k = 0; k < 6; k++) { const y = 70 + k * 64; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.lineWidth = 4;
      for (let k = 0; k < 4; k++) { const x0 = k * 128 + 14; c.strokeRect(x0, 120, 100, 110); c.strokeRect(x0 + 10, 300, 80, 120); }
    });
    pat.wrapT = THREE.RepeatWrapping; pat.repeat.set(1, 1.2);
    const loop = rect(SHIM.ri, SHIM.ro, SHIM.y0, SHIM.y1);
    g.add(new THREE.Mesh(torno(loop), dbl(M.ptfe, { map: pat, roughness: 0.55 })));
    for (const m of tapas(loop, [], corte(0xb7ad84))) g.add(m);
    const [rb, b0, b1] = SHIM.brida;
    const s = new THREE.Shape(); s.absarc(0, 0, rb, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absarc(0, 0, SHIM.ri, 0, Math.PI * 2, true); s.holes.push(h);
    g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: b1 - b0, bevelEnabled: false, curveSegments: 48 }), M.aluminio, [0, b0, 0], [-Math.PI / 2, 0, 0]));
    g.add(mesh(cylY(1.2, 2.4, 24), M.plasticoNegro, [-7.6, b0 - 1.2, -2.5]));
    refs.shimConector = [-7.6, b0 - 2.4, -2.5];
  }
  {
    // elevador neumático: tubo superior con la turbina del spinner abajo y el collar de entrada de la muestra arriba
    const g = makePart(root, 'elevador', L2([0, 25, 0]));
    const loop = rect(ELEV.ri, ELEV.ro, ELEV.y0, ELEV.collar[1]);
    g.add(new THREE.Mesh(torno(loop), dbl(M.aluminio)));
    for (const m of tapas(loop, [], corte(0x9aa1aa))) g.add(m);
    const [rt0, t0, t1] = ELEV.turbina;
    anillo(g, rt0, ELEV.ro, t0, t1, dbl(M.peekBeige), corte(0xb49a72));
    const [rc, c0, c1] = ELEV.collar;
    anillo(g, ELEV.ri, rc, c0, c1, dbl(M.anodizado), null, { phi0: 0, phiL: Math.PI * 2 });
    anillo(g, MAG.BORE + 0.05, 5, MAG.Y1 + 0.05, MAG.Y1 + 1, dbl(M.aceroPulido), null, { phi0: 0, phiL: Math.PI * 2 });
    g.add(new THREE.Mesh(torno([[ELEV.ro, MAG.Y1 + 1], [ELEV.ro, c0]], { phi0: 0, phiL: Math.PI * 2 }), dbl(M.aluminio)));
    // boquilla del aire de expulsión y giro, hacia la parte trasera (−z)
    g.add(mesh(cylZ(0.55, 2.2, 16), M.aceroPulido, [0, (c0 + c1) / 2, -rc - 1.0]));
    refs.boquilla = [0, (c0 + c1) / 2, -rc - 2.1];
  }

  /* ================= SONDA ROYALPROBE HFX ================= */
  const B = SONDA.base, hw = B.w / 2;
  {
    // vástago y cabeza en corte (las bobinas, el gradiente y los circuitos se ven dentro)
    const g = makePart(root, 'sonda', L2(PS, true, { shell: false }));
    const r = SONDA.r, ri = r - 0.2;
    const lt = rect(ri, r, B.y0 + B.h, SONDA.yCab);
    g.add(new THREE.Mesh(torno(lt, { seg: 48 }), dbl(M.aceroPulido)));
    for (const m of tapas(lt, [], corte(0x9aa1aa))) g.add(m);
    const loop = [[ri, SONDA.yCab], [r, SONDA.yCab], [r, SONDA.y1], [0.3, SONDA.y1], [0.3, SONDA.y1 - 0.25], [ri, SONDA.y1 - 0.25], [ri, SONDA.yCab]];
    const cab = new THREE.Mesh(torno(loop, { seg: 48 }), dbl(M.aceroPulido)); g.add(cab);
    for (const m of tapas(loop, [], corte(0x9aa1aa))) g.add(m);
    refs.cabezaSonda = cab;
    // varillas de sintonía y adaptación: de los motores de la base a los condensadores variables de la cabeza
    for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) g.add(mesh(cylY(0.12, 103.2 - (B.y0 + B.h), 10), M.ptfe, [x, (103.2 + B.y0 + B.h) / 2, z]));
  }
  {
    // base de la sonda: caja gris oscura con la placa circular de conectores hacia abajo (como en las fotografías de JEOL)
    const g = makePart(root, 'sonda_base', L2(PS, false, { info: 'sonda', shell: true }));
    const gris = M.anodizado.clone(); gris.color.setHex(0x4b5058);
    g.add(mesh(rbox(B.w, B.h, B.w, 1.0), gris, [0, B.y0 + B.h / 2, 0]));
    const beige = M.peekBeige;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(rbox(2.2, 2.2, 2.2, 0.4), beige, [sx * (hw - 1.4), B.y0 + 1.0, sz * (hw - 1.4)]));
    g.add(mesh(cylY(5.0, 0.6, 48), M.aceroOscuro, [0, B.y0 - 0.3, 0]));
    // conectores de la placa (hacia abajo): HF (¹H/¹⁹F), LF (X), ²H (lock), gradiente, control de la sintonía automática
    refs.conSonda = [];
    for (const [x, z, mat] of [[-2.6, -1.2, M.aceroPulido], [-0.6, -2.8, M.aceroPulido], [1.6, -2.4, M.aceroPulido]]) {
      g.add(mesh(cylY(0.6, 1.6, 20), mat, [x, B.y0 - 1.4, z])); refs.conSonda.push([x, B.y0 - 2.2, z]);
    }
    g.add(mesh(cylY(0.75, 1.4, 20), M.plasticoNegro, [2.9, B.y0 - 1.3, 0.4])); refs.conGrad = [2.9, B.y0 - 2.0, 0.4];
    g.add(mesh(cylY(0.6, 1.4, 20), M.peekRojo, [0.6, B.y0 - 1.3, 2.9])); refs.conATU = [0.6, B.y0 - 2.0, 2.9];
    g.add(mesh(cylY(0.55, 1.4, 16), M.plasticoNegro, [-2.6, B.y0 - 1.3, 2.0])); refs.conTermopar = [-2.6, B.y0 - 2.0, 2.0];
    g.add(mesh(cylY(0.8, 2.0, 20), M.aceroPulido, [0, B.y0 - 1.6, 0])); refs.entradaVT = [0, B.y0 - 2.6, 0];
    // placa de características en la cara frontal
    const pl = new THREE.MeshStandardMaterial({ map: lienzo(512, 256, (c) => { c.fillStyle = '#d8dce1'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#16233a';
      c.font = '700 50px Segoe UI'; c.fillText('ROYALPROBE HFX', 24, 84); c.font = '38px Segoe UI'; c.fillText('400 MHz · 5 mm', 24, 150); c.fillText('HF ¹H/¹⁹F · LF ¹⁵N–³¹P', 24, 212); }), roughness: 0.5 });
    g.add(mesh(new THREE.PlaneGeometry(9, 4.5), pl, [0, B.y0 + B.h - 4, hw + 0.02]));
  }
  {
    // motores de la sintonía automática: un motor por condensador variable (sintonía y adaptación de cada bobina)
    const g = makePart(root, 'motores', L2(PS, true));
    g.add(mesh(box(8.6, 0.4, 8.6), M.aluminio, [0, B.y0 + 4.2, 0]));
    for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
      const ux = Math.sign(x) * 2.4, uz = Math.sign(z) * 2.4;
      g.add(mesh(cylY(1.1, 2.6, 24), M.aceroOscuro, [ux, B.y0 + 5.7, uz]));
      g.add(mesh(cylY(0.7, 0.5, 20), M.peekBeige, [ux, B.y0 + 7.25, uz]));
      // engranaje que lleva el giro a la varilla
      g.add(mesh(cylY(1.0, 0.4, 20), M.oro, [(ux + x) / 2, B.y0 + 8.4, (uz + z) / 2]));
      g.add(mesh(cylY(0.25, 1.4, 12), M.aceroPulido, [x, B.y0 + 9.4, z]));
    }
    g.add(mesh(box(4, 0.25, 3), M.pcb, [0, B.y0 + 11.5, -3.6]));
  }
  {
    // bobinas de RF en silla de montar: interior para el canal LF (X: ¹³C, ³¹P…) y exterior para el canal HF (¹H y ¹⁹F)
    const g = makePart(root, 'bobina_rf', L2(PS));
    const cu = M.cobre.clone(); cu.emissive = new THREE.Color(0x000000); cu.emissiveIntensity = 0;
    const cu2 = cu.clone(); cu2.color.setHex(0xd9a066);
    const b1 = mesh(silla(BOB_RF.r1, BOB_RF.h1, 0.045), cu, [0, Y, 0]);
    const b2 = mesh(silla(BOB_RF.r2, BOB_RF.h2, 0.05, Math.PI / 2), cu2, [0, Y, 0]);
    g.add(b1, b2);
    refs.bobinasRF = [b1, b2];                 // [0] interior (LF, X) · [1] exterior (HF, ¹H/¹⁹F)
    const q = dbl(M.cuarzo); q.opacity = 0.25;
    g.add(new THREE.Mesh(torno([[0.295, 116], [0.295, SONDA.y1 - 0.3]], { phi0: 0, phiL: Math.PI * 2, seg: 40 }), q));
    g.add(new THREE.Mesh(torno([[0.65, 117.5], [0.65, 126.4 - 1.5]], { phi0: 0, phiL: Math.PI * 2, seg: 40 }), q));
    // terminales de las bobinas hasta el circuito de sintonía
    for (const [x, z] of [[-0.45, 0], [0.45, 0], [0, -0.62], [0, 0.62]]) g.add(mesh(cylY(0.04, 9, 8), M.cobre, [x, 115.4, z]));
  }
  {
    // bobina de gradiente de campo en z, apantallada activamente (para shimado por gradientes y experimentos con gradientes)
    const g = makePart(root, 'gradiente', L2(PS, true));
    const pat = lienzo(128, 512, (c, w, h) => { c.fillStyle = '#5a6470'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < h; i += 10) { const k = Math.abs(i - h / 2) / (h / 2); c.fillStyle = '#c27c48'; c.fillRect(0, i, w, 2 + 3 * k); } });
    anillo(g, GRAD.ri, GRAD.ro, GRAD.y0, GRAD.y1, dbl(M.anodizado, { map: pat, roughness: 0.5 }), corte(0x6b737d));
  }
  {
    // circuito de sintonía y adaptación: placa con los condensadores variables de las bobinas HF y LF
    const g = makePart(root, 'sintonia', L2(PS));
    anillo(g, 0.3, 1.7, 105.2, 105.45, dbl(M.pcb), corte(0x1f5e3a), { phi0: 0, phiL: Math.PI * 2 });
    for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
      g.add(mesh(cylY(0.28, 2.0, 20), M.ceramica, [x, 106.45, z]));
      g.add(mesh(cylY(0.3, 0.3, 20), M.aceroPulido, [x, 107.6, z]));
    }
  }
  {
    // conmutador HFX: red de relés que añade a la bobina HF una segunda resonancia (¹⁹F) o la deja en sintonía simple
    const g = makePart(root, 'conmutador', L2(PS));
    const oro = M.oro.clone(); oro.emissive = new THREE.Color(0x000000); oro.emissiveIntensity = 0;
    anillo(g, 0.3, 1.7, 109.6, 109.85, dbl(M.pcb), corte(0x1f5e3a), { phi0: 0, phiL: Math.PI * 2 });
    const reles = [];
    for (const [x, z] of [[-1.0, -0.4], [-0.4, -1.0]]) { const m = mesh(box(0.7, 0.7, 0.5), oro, [x, 110.25, z], [0, Math.PI / 4, 0]); g.add(m); reles.push(m); }
    g.add(mesh(cylY(0.22, 0.8, 16), M.ceramica, [0.9, 110.25, -0.9]));
    refs.reles = reles;
  }
  {
    // tubo de 5 mm con 4 cm de disolución centrada en las bobinas
    const g = makePart(root, 'muestra', L2([0, 62, 0]));
    const vid = dbl(M.vidrio); vid.opacity = 0.42;
    const prof = [[0.01, TUBO.y0], [0.15, TUBO.y0 + 0.03], [TUBO.r, TUBO.y0 + 0.22], [TUBO.r, TUBO.y1]];
    g.add(mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 32), vid));
    const liq = new THREE.MeshPhysicalMaterial({ color: 0xfff4d6, roughness: 0.05, transparent: true, opacity: 0.6, depthWrite: false });
    const [l0, l1] = TUBO.liq;
    g.add(mesh(new THREE.LatheGeometry([[0.01, l0], [0.12, l0 + 0.03], [TUBO.ri, l0 + 0.2], [TUBO.ri, l1], [0.01, l1 - 0.06]].map(([r, y]) => new THREE.Vector2(r, y)), 32), liq));
    g.add(mesh(cylY(TUBO.r + 0.03, 1.1, 24), M.peekBeige, [0, TUBO.y1 - 0.4, 0]));
    refs.muestraY = (l0 + l1) / 2;
  }
  {
    // portamuestras (spinner) que sostiene el tubo en la turbina
    const g = makePart(root, 'spinner', L2([0, 45, 0]));
    const { r, y0, y1 } = SPINNER;
    const prof = [[TUBO.r + 0.02, y0], [r - 0.15, y0], [r, y0 + 0.4], [r, y1 - 0.3], [r - 0.1, y1], [TUBO.r + 0.02, y1]];
    const neg = new THREE.MeshPhysicalMaterial({ color: 0x2b2e33, roughness: 0.35, clearcoat: 0.4 });
    const bl = new THREE.MeshPhysicalMaterial({ color: 0xeeeeea, roughness: 0.4 });
    g.add(mesh(new THREE.LatheGeometry(prof.slice(0, 4).map(([a, b]) => new THREE.Vector2(a, b)), 40), bl));
    g.add(mesh(new THREE.LatheGeometry(prof.slice(3).map(([a, b]) => new THREE.Vector2(a, b)), 40), neg));
    g.add(mesh(new THREE.TorusGeometry(r - 0.05, 0.07, 8, 40), M.goma, [0, y0 + 1.4, 0], [Math.PI / 2, 0, 0]));
  }

  /* ================= PREAMPLIFICADOR ================= */
  {
    const g = makePart(root, 'preamp', L2([0, 30, 0], true, { info: 'preamplificador' }));
    const { x0, x1, z0, z1, y0, y1 } = PREAMP, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
    const bl = M.grisClaro.clone(); bl.color.setHex(0xeceeef);
    g.add(mesh(rbox(x1 - x0, y1 - y0 - 1, z1 - z0, 0.8), bl, [xc, (y0 + y1 + 1) / 2, zc]));
    for (const x of [x0 + 2, x1 - 2]) for (const z of [z0 + 2, z1 - 2]) g.add(mesh(cylY(0.9, y0 + 1, 16), M.goma, [x, (y0 + 1) / 2, z]));
    const tx = lienzo(512, 512, (c) => { c.fillStyle = '#eceeef'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#1b2a40'; c.font = '700 46px Segoe UI'; c.fillText('PREAMP', 30, 70);
      c.font = '32px Segoe UI'; c.fillText('SiGe · bajo ruido', 30, 116); c.fillStyle = '#2a7de1'; c.fillRect(30, 140, 452, 6);
      c.fillStyle = '#1b2a40'; c.font = '600 34px Segoe UI'; [['HF ¹H/¹⁹F', 230], ['LF X', 330], ['²H lock', 430]].forEach(([s, y]) => c.fillText(s, 60, y));
      c.fillStyle = '#5be07f'; for (const y of [218, 318, 418]) { c.beginPath(); c.arc(40, y, 9, 0, 7); c.fill(); } });
    g.add(mesh(new THREE.PlaneGeometry(x1 - x0 - 2, y1 - y0 - 4), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5 }), [xc, (y0 + y1 + 1) / 2, z1 + 0.02]));
    refs.conPreF = []; refs.conPreB = [];
    [21, 15, 9].forEach((y) => { g.add(mesh(cylZ(0.8, 1.8, 20), M.aceroPulido, [x1 - 3.2, y, z1 + 0.9])); refs.conPreF.push([x1 - 3.2, y, z1 + 1.8]); });
    [[x0 + 4, 20], [x0 + 8, 14], [x0 + 12, 20], [x0 + 16, 14]].forEach(([x, y]) => { g.add(mesh(cylZ(0.8, 1.8, 20), M.aceroPulido, [x, y, z0 - 0.9])); refs.conPreB.push([x, y, z0 - 1.8]); });
  }

  /* ================= CONSOLA DE LA SERIE S: MÓDULOS ================= */
  const { mx0, mx1, mz0, mz1 } = CONS, mzc = (mz0 + mz1) / 2;
  {
    const g = makePart(root, 'bastidor', L2([0, 0, 0], false, { info: 'consola' }));
    for (const x of [mx0 - 1.2, mx1 + 1.2]) for (const z of [mz0 - 1.2, mz1 + 1.2]) g.add(mesh(box(1.6, 78, 1.6), M.aluminio, [x, CONS.y0 + 1 + 39, z]));
    for (const a of new Set(Object.values(MODULOS).map((m) => m[0]))) for (const x of [mx0 - 0.4, mx1 + 0.4]) g.add(mesh(box(0.6, 0.8, mz1 - mz0 - 1), M.aceroOscuro, [x, a - 0.6, mzc]));
  }
  const frente = (nom, sub, color, leds = 0) => lienzo(1024, 256, (c) => {
    c.fillStyle = color; c.fillRect(0, 0, 1024, 256); c.fillStyle = '#ffffff'; c.globalAlpha = 0.92;
    c.font = '700 64px Segoe UI'; c.textBaseline = 'middle'; c.fillText(nom, 40, 92); c.font = '42px Segoe UI'; c.globalAlpha = 0.72; c.fillText(sub, 40, 178); c.globalAlpha = 1;
    for (let k = 0; k < leds; k++) { c.fillStyle = k % 3 === 2 ? '#ffb21a' : '#5be07f'; c.beginPath(); c.arc(1024 - 60 - k * 38, 92, 10, 0, 7); c.fill(); }
  });
  const modulo = (id, x0, x1, [a, b], nom, sub, color, dz, leds = 3, extra = {}) => {
    const g = makePart(root, id, L2([0, 0, dz], true, extra));
    const xc = (x0 + x1) / 2, yc = (a + b) / 2;
    g.add(mesh(rbox(x1 - x0, b - a, mz1 - mz0, 0.5), M.anodizado, [xc, yc, mzc]));
    g.add(mesh(new THREE.PlaneGeometry(x1 - x0 - 1.4, b - a - 1.4), new THREE.MeshStandardMaterial({ map: frente(nom, sub, color, leds), roughness: 0.45 }), [xc, yc, mz1 + 0.02]));
    return g;
  };
  const conTras = (g, x, y) => { g.add(mesh(cylZ(0.7, 1.6, 16), M.aceroPulido, [x, y, mz0 - 0.8])); return [x, y, mz0 - 1.6]; };
  refs.con = {};
  modulo('fuente', mx0, mx1, MODULOS.fuente, 'Alimentación', 'fuentes y distribución', '#3a4350', 30, 2, { info: 'consola', label: null });
  {
    const g = modulo('amplificadores', mx0, mx1, MODULOS.amplificadores, 'Amplificadores de RF', 'HF 50 W · LF 150 W', '#173a6b', 40, 4);
    refs.con.ampHF = conTras(g, -205, 34); refs.con.ampLF = conTras(g, -197, 28); refs.con.ampIn = conTras(g, -166, 31);
  }
  {
    const g = modulo('amp_gradiente', mx0, mx1, MODULOS.gradiente, 'Amplificador de gradiente', '10 A · eje z', '#2b3440', 30, 2);
    refs.con.grad = conTras(g, -189, 46);
  }
  {
    const g = modulo('shim_unidad', mx0, -185.5, MODULOS.shim, 'Shims', '25 · matriz digital', '#2b3440', 40, 2);
    refs.con.shim = conTras(g, -193, 57);
  }
  {
    const g = modulo('lock', -184.5, mx1, MODULOS.shim, 'Lock ²H', 'digital', '#173a6b', 40, 2);
    refs.con.lock = conTras(g, -174, 57);
  }
  {
    // Smart Transceiver System: secuenciador, síntesis de frecuencia, transmisor, receptor y digitalizador en una placa de RF
    const g = makePart(root, 'sts', L2([0, 0, 50]));
    const [a, b] = MODULOS.sts, xc = (mx0 + mx1) / 2, yc = (a + b) / 2;
    g.add(mesh(rbox(mx1 - mx0, b - a, mz1 - mz0, 0.5), M.anodizado, [xc, yc, mzc]));
    const tx = lienzo(1024, 360, (c) => {
      c.fillStyle = '#123565'; c.fillRect(0, 0, 1024, 360); c.fillStyle = '#fff'; c.font = '700 66px Segoe UI'; c.fillText('STS', 40, 86);
      c.font = '40px Segoe UI'; c.globalAlpha = 0.8; c.fillText('Smart Transceiver System', 170, 84); c.globalAlpha = 1;
      const cajas = ['Secuenciador 5 ns', 'DDS · 8 fuentes', 'TX HF / LF', 'RX · DQD 16 bit', 'Lock digital'];
      cajas.forEach((s, i) => { const x = 40 + i * 192; c.fillStyle = '#1f4f8f'; c.fillRect(x, 140, 176, 160); c.fillStyle = '#e8f0fb'; c.font = '600 26px Segoe UI';
        s.split(' ').reduce((y, w, k, arr) => { if (k % 2 === 0) { c.fillText(arr.slice(k, k + 2).join(' '), x + 10, y); return y + 36; } return y; }, 190);
        c.fillStyle = '#5be07f'; c.beginPath(); c.arc(x + 156, 284, 8, 0, 7); c.fill(); });
    });
    g.add(mesh(new THREE.PlaneGeometry(mx1 - mx0 - 1.4, b - a - 1.4), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.45 }), [xc, yc, mz1 + 0.02]));
    refs.con.stsOut = conTras(g, -166, 69); refs.con.stsRx = conTras(g, -201, 72); refs.con.red = conTras(g, -177, 76);
    refs.con.asc = conTras(g, -181, 76); refs.con.aux = conTras(g, -185, 69);
  }

  /* ================= UNIDAD AUXILIAR (visible en los dos modos) ================= */
  {
    // pequeña unidad blanca con pantalla que JEOL muestra junto a la consola; aquí agrupa la sintonía automática (ATU),
    // el gas de temperatura variable y el aire del elevador (asignación supuesta: JEOL no la detalla en la página del producto)
    const g = makePart(root, 'unidad_aux', { level: 1, offset: [0, 0, 30], mode: 'analizador', info: 'unidad_aux', label: 'equipo' });
    const { x0, x1, z0, z1, y0, y1 } = AUX, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
    const bl = M.grisClaro.clone(); bl.color.setHex(0xf2f3f1); bl.roughness = 0.45; bl.clearcoat = 0.35;
    g.add(mesh(rbox(x1 - x0, y1 - y0, z1 - z0, 1.0), bl, [xc, (y0 + y1) / 2, zc]));
    for (const x of [x0 + 2.5, x1 - 2.5]) for (const z of [z0 + 2.5, z1 - 2.5]) g.add(mesh(cylY(1.1, y0, 16), M.goma, [x, y0 / 2, z]));
    const fr = lienzo(256, 640, (c) => {
      c.fillStyle = '#f2f3f1'; c.fillRect(0, 0, 256, 640);
      c.fillStyle = '#d7dadd'; c.fillRect(20, 30, 216, 150); c.fillStyle = '#0d1b2a'; c.fillRect(34, 44, 188, 122);
      c.fillStyle = '#7fd7ff'; c.font = '22px Consolas, monospace'; ['ATU  OK', 'VT  25,0 °C', 'AIR  ON'].forEach((s, i) => c.fillText(s, 46, 80 + i * 32));
      c.fillStyle = '#c9cdd2'; for (let k = 0; k < 6; k++) c.fillRect(40, 250 + k * 50, 176, 6);
      c.fillStyle = '#9aa1aa'; c.fillRect(16, 200, 4, 400);
    });
    g.add(mesh(new THREE.PlaneGeometry(x1 - x0 - 2, y1 - y0 - 2), new THREE.MeshStandardMaterial({ map: fr, roughness: 0.45 }), [xc, (y0 + y1) / 2, z1 + 0.02]));
    const con = (x, y, mat = M.aceroPulido) => { g.add(mesh(cylZ(0.6, 1.6, 16), mat, [x, y, z0 - 0.8])); return [x, y, z0 - 1.6]; };
    refs.auxVT = con(-146, 12); refs.auxTermopar = con(-141, 16, M.plasticoNegro); refs.auxATU = con(-136, 20, M.peekRojo);
    refs.auxCon = con(-132, 28, M.plasticoNegro); refs.auxAire = con(-146, 24);
  }

  /* ================= CABLEADO ================= */
  /** Tramo final dentro de la consola: entra por debajo de la pared trasera, sube por detrás de los módulos y llega al conector. */
  refs.enConsola = ([x, y, z], mod) => [[x, 0.9, -68], [x, 0.9, -61], [x, 2.0, -56.4], [x, 4.6, -55.0], [x, y - 4, -55.0], [x, y, -53.6, mod], [x, y, z, mod]];
  {
    const g = makePart(root, 'cableado', L2([0, 0, 0], false));
    const coax = M.cable.clone(); coax.color.setHex(0x30343a);
    const azul = M.cable.clone(); azul.color.setHex(0x2f5d9a);
    const S = 'sonda_base', P = 'preamp', SH = 'shims', E = 'elevador', A = 'unidad_aux';
    const enC = refs.enConsola;
    // sonda → preamplificador (HF, LF, ²H): bajan de la placa de conectores y salen entre las patas traseras (hueco de 240°)
    refs.cableRF = [];
    refs.conSonda.forEach(([x, y, z], i) => {
      const [px, py, pz] = refs.conPreF[i];
      refs.cableRF.push(cableFlex(g, [[x, y, z, S], [x, y - 1.6, z, S], [x, y - 6, z, S], [-19 - i * 1.5, 4 + i * 2, -13 - i], [px + 4, py, pz + 6, P], [px, py, pz + 1.4, P], [px, py, pz, P]], 0.3, coax, { seg: 160 }));
    });
    // preamplificador → consola: transmisión HF y LF desde los amplificadores, señal recibida al STS, lock
    const dest = [[refs.con.ampHF, 'amplificadores'], [refs.con.ampLF, 'amplificadores'], [refs.con.stsRx, 'sts'], [refs.con.lock, 'lock']];
    refs.cableConsola = [];
    refs.conPreB.forEach(([x, y, z], i) => {
      const [p, mod] = dest[i];
      refs.cableConsola.push(cableFlex(g, [[x, y, z, P], [x, y, z - 2.6, P], [x - 1, 4, -60 - i], [x - 4, 0.9, -64 - i * 1.5], [-120, 0.9, -70 - i * 1.5], [p[0] + 6, 0.9, -74], ...enC(p, mod)], 0.4, coax, { seg: 240 }));
    });
    // interno: STS → amplificadores
    cableFlex(g, [[...refs.con.stsOut, 'sts'], [-166, 69, -51.4], [-164.8, 50, -52.8], [-166, 31, -51.4], [...refs.con.ampIn, 'amplificadores']], 0.35, coax);
    // shim: conector de la brida → suelo → unidad de shims
    {
      const [x, y, z] = refs.shimConector;
      cableFlex(g, [[x, y, z, SH], [x, y - 2, z, SH], [-11, 50, -5], [-16, 20, -10], [-22, 3.8, -14], [-36, 0.9, -24], [-70, 0.9, -30], [-120, 0.9, -44], ...enC(refs.con.shim, 'shim_unidad')], 0.5, M.cableGris, { seg: 260 });
    }
    // gradiente: conector de la sonda → amplificador de gradiente
    {
      const [x, y, z] = refs.conGrad;
      cableFlex(g, [[x, y, z, S], [x, y - 2, z, S], [x, y - 6, z, S], [-17, 4.2, -11], [-25, 3.6, -16.5], [-38, 0.9, -25.5], [-70, 0.9, -31.5], [-120, 0.9, -46], ...enC(refs.con.grad, 'amp_gradiente')], 0.45, M.cable, { seg: 260 });
    }
    // unidad auxiliar → sonda: gas de temperatura variable, calefactor y termopar, motores de sintonía automática
    {
      const [x, y, z] = refs.entradaVT;
      cableFlex(g, [[...refs.auxVT, A], [refs.auxVT[0], refs.auxVT[1], refs.auxVT[2] - 3, A], [-140, 0.9, -38], [-60, 0.9, -28.5], [-36, 0.9, -23], [-22, 3.8, -13], [x - 3, y - 7, z - 2, S], [x, y - 2, z, S], [x, y, z, S]], 0.6, M.ptfe, { seg: 260 });
      const [a, b, c] = refs.conTermopar;
      cableFlex(g, [[...refs.auxTermopar, A], [refs.auxTermopar[0], refs.auxTermopar[1], refs.auxTermopar[2] - 2.5, A], [-136, 0.9, -37], [-60, 0.9, -27.5], [-36, 0.9, -22], [-21, 3.6, -12], [a - 2, b - 6, c, S], [a, b - 2, c, S], [a, b, c, S]], 0.3, M.cable, { seg: 260 });
      const [u, v, w] = refs.conATU;
      cableFlex(g, [[...refs.auxATU, A], [refs.auxATU[0], refs.auxATU[1], refs.auxATU[2] - 2.5, A], [-132, 0.9, -36], [-60, 0.9, -26.5], [-36, 0.9, -21], [-20, 3.6, -11], [u, v - 6, w, S], [u, v - 2, w, S], [u, v, w, S]], 0.35, M.cableGris, { seg: 260 });
    }
    // unidad auxiliar → consola (control)
    cableFlex(g, [[...refs.auxCon, A], [refs.auxCon[0], refs.auxCon[1], refs.auxCon[2] - 2.5, A], [refs.auxCon[0], 2.5, -36], [-150, 0.9, -40], [-180, 0.9, -66], ...enC(refs.con.aux, 'sts').slice(1)], 0.3, M.cableGris, { seg: 200 });
    // aire de expulsión y giro: unidad auxiliar → suelo → sube por detrás del imán → collar del elevador
    {
      const [bx, by, bz] = refs.boquilla;
      const p = [[...refs.auxAire, A], [refs.auxAire[0], refs.auxAire[1], refs.auxAire[2] - 2.5, A], [-128, 0.9, -40], [-60, 0.9, -28], [-40, 0.9, -28], [-26, 0.9, -38], [-22, 4, -38.5],
        [-22, 90, -37.5], [-22, 178, -37.5], [-20, 183.4, -33], [-6, 184.6, -22], [-1, 184.6, -12], [bx, by, bz - 2.4, E], [bx, by, bz, E]];
      refs.manguera = cableFlex(g, p, 0.4, azul, { seg: 360 });
    }
  }
  return refs;
}