// Modo «Criosonda e imán»: criostato del Ascend 600 en corte (cámara de vacío, pantallas, depósitos de nitrógeno y de helio,
// bobina principal en dos secciones y bobina de apantallamiento), bore a temperatura ambiente con los shims y el elevador, y la
// CryoProbe Prodigy BBO en corte: cabeza con las bobinas de RF frías sobre el intercambiador de calor, aisladas por vacío del tubo
// caliente por el que sube el gas de temperatura variable alrededor de la muestra; vástago con las conducciones de nitrógeno, del
// gas VT y de RF; base con los preamplificadores fríos. Fuera del imán: recipiente de nitrógeno líquido sobre su báscula, unidad
// de control de la Prodigy, línea de transferencia y módulos de la consola. Coordenadas de mundo (cm). Las capas interiores tienen
// retirado el cuarto que mira a +x, +z. Disposición interior de la criosonda aproximada (Bruker no publica planos).
import * as THREE from 'three';
import { M } from '../../materials.js';
import { mesh, rbox, box, cylX, cylY, cylZ, placaPasos } from '../../geom.js';
import { makePart, cableFlex } from '../../parts.js';
import { MAG, CAPAS, NIVEL, NB3SN, NBTI, BOBINA, APANT, CUELLOS_HE, CUELLOS_N2, SHIM, SONDA, BOB_RF, INSERTO, INTERC, SOPORTE_FRIO,
  PLACA_FRIA, TUBO, SPINNER, ELEV, DEWAR, UNIDAD, CONS, MODULOS, torno, tapas, vaso, anillo, lienzo } from './geometria.js';

const L2 = (offset, label = true, extra = {}) => ({ level: 2, offset, mode: 'analizador', label: label ? 'analizador' : null, ...extra });
const dbl = (m, extra = {}) => { const c = m.clone(); c.side = THREE.DoubleSide; Object.assign(c, extra); return c; };
const corte = (hex, extra = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide, ...extra });
const PS = [0, -40, 0];                 // desplazamiento de la criosonda al explosionar (sale por debajo)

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
const tubo = (r0, r1, y0, y1) => [[r0, y0], [r1, y0], [r1, y1], [r0, y1], [r0, y0]];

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
    const ya = BOBINA.y0 - 1.2, yb = BOBINA.y1 + 1.2;
    anillo(g, ri + t + 0.05, ro - t - 0.05, y0 + t + 0.05, ya, he, he);
    anillo(g, ri + t + 0.05, ro - t - 0.05, yb, NIVEL.He, he, he);
    anillo(g, BOBINA.ro + 1.4, APANT.ri - 0.5, ya, yb, he, he);
    anillo(g, APANT.ro + 0.6, ro - t - 0.05, ya, yb, he, he);
    const [x, z] = CUELLOS_HE[1];
    g.add(mesh(cylY(0.18, 92, 12), M.aceroOscuro, [x, y0 + t + 0.3 + 46, z]));     // sensor de nivel de helio
  }
  {
    // bobina principal: sección interior de Nb₃Sn (donde el campo es mayor) y sección exterior de NbTi, en serie
    const g = makePart(root, 'bobina', L2([0, 0, 0]));
    const vueltas = (c1, c2, c3) => { const t = lienzo(64, 512, (c, w, h) => { c.fillStyle = c1; c.fillRect(0, 0, w, h);
      for (let i = 0; i < h; i += 4) { c.fillStyle = i % 8 ? c2 : c3; c.fillRect(0, i, w, 1.6); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 7); return t; };
    const sn = dbl(M.cobre, { map: vueltas('#9c7a52', '#7d6040', '#b8936a'), roughness: 0.5 }); sn.color.setHex(0xcaa57a);
    const ti = dbl(M.cobre, { map: vueltas('#b26b3a', '#8f522a', '#d08a55'), roughness: 0.45 });
    const capas = (fondo, raya) => lienzo(256, 256, (c, w, h) => { c.fillStyle = fondo; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 6) { c.fillStyle = raya; c.fillRect(i, 0, 3, h); } });
    anillo(g, NB3SN.ri, NB3SN.ro, NB3SN.y0, NB3SN.y1, sn, corte(0xa8885e, { map: capas('#8f6f4a', '#bf9c70') }));
    anillo(g, NBTI.ri, NBTI.ro, NBTI.y0, NBTI.y1, ti, corte(0xb87342, { map: capas('#9a5a2e', '#c27c48') }));
    const fm = dbl(M.aceroOscuro);
    g.add(new THREE.Mesh(torno([[BOBINA.ri - 0.35, BOBINA.y0 - 1], [BOBINA.ri - 0.35, BOBINA.y1 + 1]]), fm));
    for (const y of [BOBINA.y0 - 1, BOBINA.y1]) anillo(g, BOBINA.ri - 0.35, BOBINA.ro + 0.6, y, y + 1, fm, corte(0x5c636c));
    // separador entre secciones
    g.add(new THREE.Mesh(torno([[NB3SN.ro + 0.15, NB3SN.y0], [NB3SN.ro + 0.15, NB3SN.y1]]), fm));
  }
  {
    const g = makePart(root, 'bobina_apant', L2([0, 0, 0]));
    const cu = dbl(M.cobre); cu.color.setHex(0xa8683c);
    anillo(g, APANT.ri, APANT.ro, APANT.y0, APANT.y1, cu, corte(0x9a5a2e));
    for (const y of [APANT.y0 - 0.8, APANT.y1]) anillo(g, APANT.ri - 0.3, APANT.ro + 0.4, y, y + 0.8, dbl(M.aceroOscuro), corte(0x5c636c));
  }
  {
    const g = makePart(root, 'interruptor', L2([0, 0, 0], false));
    const x = -7.6, z = -7.6, y = BOBINA.y1 + 1 + 1.3;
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
    const g = makePart(root, 'shims', L2([0, -15, 0]));
    const pat = lienzo(512, 512, (c, w, h) => {
      c.fillStyle = '#c9c19a'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#b06a32'; c.lineWidth = 5;
      for (let k = 0; k < 6; k++) { const y = 70 + k * 64; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.lineWidth = 4;
      for (let k = 0; k < 4; k++) { const x0 = k * 128 + 14; c.strokeRect(x0, 120, 100, 110); c.strokeRect(x0 + 10, 300, 80, 120); }
    });
    pat.wrapT = THREE.RepeatWrapping; pat.repeat.set(1, 1.3);
    const loop = tubo(SHIM.ri, SHIM.ro, SHIM.y0, SHIM.y1);
    g.add(new THREE.Mesh(torno(loop), dbl(M.ptfe, { map: pat, roughness: 0.55 })));
    for (const m of tapas(loop, [], corte(0xb7ad84))) g.add(m);
    const [rb, b0, b1] = SHIM.brida;
    const s = new THREE.Shape(); s.absarc(0, 0, rb, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absarc(0, 0, SHIM.ri, 0, Math.PI * 2, true); s.holes.push(h);
    g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: b1 - b0, bevelEnabled: false, curveSegments: 48 }), M.aluminio, [0, b0, 0], [-Math.PI / 2, 0, 0]));
    g.add(mesh(cylY(1.2, 2.4, 24), M.plasticoNegro, [-7.2, b0 - 1.2, 0]));
    refs.shimConector = [-7.2, b0 - 2.4, 0];
  }
  {
    const g = makePart(root, 'elevador', L2([0, 25, 0]));
    const loop = tubo(ELEV.ri, ELEV.ro, ELEV.y0, ELEV.collar[1]);
    g.add(new THREE.Mesh(torno(loop), dbl(M.aluminio)));
    for (const m of tapas(loop, [], corte(0x9aa1aa))) g.add(m);
    const [rt0, t0, t1] = ELEV.turbina;
    anillo(g, rt0, ELEV.ro, t0, t1, dbl(M.peekBeige), corte(0xb49a72));
    const [rc, c0, c1] = ELEV.collar;
    anillo(g, ELEV.ri, rc, c0, c1, dbl(M.anodizado), null, { phi0: 0, phiL: Math.PI * 2 });
    anillo(g, MAG.BORE + 0.05, 5, MAG.Y1 + 0.05, MAG.Y1 + 1, dbl(M.aceroPulido), null, { phi0: 0, phiL: Math.PI * 2 });
    g.add(new THREE.Mesh(torno([[ELEV.ro, MAG.Y1 + 1], [ELEV.ro, c0]], { phi0: 0, phiL: Math.PI * 2 }), dbl(M.aluminio)));
    g.add(mesh(cylX(0.55, 2.2, 16), M.aceroPulido, [rc + 1.0, (c0 + c1) / 2, 0]));
    refs.boquilla = [rc + 2.1, (c0 + c1) / 2, 0];
  }

  /* ================= CRYOPROBE PRODIGY BBO ================= */
  const B = SONDA.base, hw = B.w / 2, t = B.t;
  {
    // base: carcasa con las paredes trasera e izquierda, fondo y tapa (las caras +x y +z, en el modo «Instalación completa»)
    const g = makePart(root, 'sonda', L2(PS, true, { shell: false }));
    const hB = B.y1 - B.y0 - 2 * t, yc = (B.y0 + B.y1) / 2;
    const carc = M.anodizado.clone(); carc.color.setHex(0x8b929c);
    g.add(mesh(box(B.w - t, hB, t), carc, [t / 2, yc, -hw + t / 2]));                 // pared trasera (−z)
    g.add(mesh(box(t, hB, B.w), carc, [-hw + t / 2, yc, 0]));                         // pared izquierda (−x)
    g.add(mesh(box(B.w, t, B.w), carc, [0, B.y0 + t / 2, 0]));                        // fondo
    g.add(placaPasos(B.w, B.w, t, [[0, 0, 2.0]], carc, [0, B.y1 - t / 2, 0], 'xz', 0.2)); // tapa con el paso del vástago
    // vástago hueco en corte: por dentro bajan el nitrógeno, el gas VT y los cables de RF
    const lt = tubo(SONDA.rIn, SONDA.r, SONDA.yTallo, SONDA.yCab);
    g.add(new THREE.Mesh(torno(lt, { seg: 48 }), dbl(M.aceroPulido)));
    for (const m of tapas(lt, [], corte(0x9aa1aa))) g.add(m);
    // conectores de RF (¹H, X, ²H) en la pared trasera
    refs.conSonda = [];
    [0, 3.5, 7].forEach((x) => { g.add(mesh(cylZ(0.7, 1.8, 20), M.aceroPulido, [x, 64, -hw - 0.9])); refs.conSonda.push([x, 64, -hw - 1.8]); });
    const et = new THREE.MeshStandardMaterial({ map: lienzo(512, 128, (c, w, h) => { c.fillStyle = '#2a2f36'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8edf2';
      c.font = '700 64px Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle'; [['¹H', 92], ['X', 256], ['²H', 420]].forEach(([s, x]) => c.fillText(s, x, 66)); }), roughness: 0.5 });
    g.add(mesh(new THREE.PlaneGeometry(10.5, 2.6), et, [3.5, 68.5, -hw - 0.02], [0, Math.PI, 0]));
    // conexión de la línea de transferencia (pared izquierda) y conector de control de la unidad Prodigy
    g.add(mesh(cylX(2.2, 0.8, 32), M.aceroPulido, [-hw - 0.4, 78, 0]));
    g.add(mesh(cylX(1.5, 2.4, 32), M.aceroPulido, [-hw - 2.0, 78, 0]));
    refs.puertoN2 = [-hw - 3.2, 78, 0];
    g.add(mesh(cylX(0.7, 1.8, 16), M.plasticoNegro, [-hw - 0.9, 60, 4]));
    refs.conControl = [-hw - 1.8, 60, 4];
    // entrada del gas de temperatura variable, por debajo
    g.add(mesh(cylY(0.8, 2.4, 20), M.aceroPulido, [2.5, B.y0 - 1.2, 2.5]));
    refs.entradaVT = [2.5, B.y0 - 2.4, 2.5];
  }
  {
    // cubiertas frontal y derecha de la base y cuarto retirado del vástago y la cabeza: solo en la vista exterior
    const g = makePart(root, 'sonda_tapa', { level: 2, offset: PS, mode: 'equipo', info: 'sonda', label: null });
    const hB = B.y1 - B.y0 - 2 * t, yc = (B.y0 + B.y1) / 2;
    const carc = M.anodizado.clone(); carc.color.setHex(0x8b929c);
    g.add(mesh(box(B.w - t, hB, t), carc, [t / 2, yc, hw - t / 2]));
    g.add(mesh(box(t, hB, B.w - 2 * t), carc, [hw - t / 2, yc, 0]));
    const q = { phi0: 0, phiL: Math.PI / 2, seg: 16 };
    g.add(new THREE.Mesh(torno([[SONDA.r, SONDA.yTallo], [SONDA.r, SONDA.y1], [INSERTO.ro, SONDA.y1]], q), dbl(M.aceroPulido)));
    const pl = new THREE.MeshStandardMaterial({ map: lienzo(512, 256, (c) => { c.fillStyle = '#1f3e6e'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#fff';
      c.font = '700 50px Segoe UI'; c.fillText('CryoProbe Prodigy', 24, 80); c.font = '38px Segoe UI'; c.fillText('BBO 600 MHz · 5 mm', 24, 150);
      c.fillText('BB / ¹H-¹⁹F / ²H · Z-GRD', 24, 210); }), roughness: 0.5 });
    g.add(mesh(new THREE.PlaneGeometry(13, 6.5), pl, [0, 76, hw + 0.02]));
    const aviso = lienzo(512, 128, (c) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#111'; c.font = '700 44px Arial'; c.textBaseline = 'middle'; c.fillText('N₂ LÍQUIDO · −196 °C', 22, 66); });
    g.add(mesh(new THREE.PlaneGeometry(10, 2.5), new THREE.MeshStandardMaterial({ map: aviso }), [0, 60, hw + 0.02]));
  }
  {
    // cámara de vacío de la cabeza: pared exterior a temperatura ambiente con la tapa por la que entra la muestra
    const g = makePart(root, 'crio_vacio', L2(PS, true));
    const loop = [[SONDA.rIn, SONDA.yCab], [SONDA.r, SONDA.yCab], [SONDA.r, SONDA.y1], [INSERTO.ro, SONDA.y1], [INSERTO.ro, SONDA.y1 - 0.25],
      [SONDA.rIn, SONDA.y1 - 0.25], [SONDA.rIn, SONDA.yCab]];
    g.add(new THREE.Mesh(torno(loop, { seg: 48 }), dbl(M.aceroPulido)));
    for (const m of tapas(loop, [], corte(0x9aa1aa))) g.add(m);
  }
  {
    // tubo caliente de la muestra: por él sube el gas VT; separa la muestra (a temperatura ambiente) del vacío
    const g = makePart(root, 'inserto_vt', L2(PS, false));
    const loop = tubo(INSERTO.ri, INSERTO.ro, INSERTO.y0, INSERTO.y1 - 0.02);
    const q = dbl(M.cuarzo); q.opacity = 0.35;
    g.add(new THREE.Mesh(torno(loop, { seg: 40 }), q));
    g.add(mesh(cylY(0.3, 0.9, 20), M.aceroPulido, [0, INSERTO.y0 - 0.55, 0]));       // boquilla del gas VT
    refs.boquillaVT = [0, INSERTO.y0 - 1.0, 0];
  }
  {
    // bobinas de RF frías en silla de montar: interior para el canal X (¹³C) y exterior para el ¹H; soporte frío
    const g = makePart(root, 'bobina_rf', L2(PS));
    const cu = M.cobre.clone(); cu.emissive = new THREE.Color(0x000000); cu.emissiveIntensity = 0;
    const cu2 = cu.clone(); cu2.color.setHex(0xd9a066);
    const b1 = mesh(silla(BOB_RF.r1, BOB_RF.h1, 0.045), cu, [0, Y, 0]);
    const b2 = mesh(silla(BOB_RF.r2, BOB_RF.h2, 0.05, Math.PI / 2), cu2, [0, Y, 0]);
    g.add(b1, b2);
    refs.bobinasRF = [b1, b2];                 // [0] interior (X, ¹³C) · [1] exterior (¹H)
    const zaf = dbl(M.cuarzo); zaf.color.setHex(0xcfe3ff); zaf.opacity = 0.3;
    g.add(new THREE.Mesh(torno(tubo(SOPORTE_FRIO.ri, SOPORTE_FRIO.ro, SOPORTE_FRIO.y0, SOPORTE_FRIO.y1), { seg: 40 }), zaf));
  }
  {
    // intercambiador de calor: bloque de cobre enfriado por el nitrógeno; sostiene el soporte de las bobinas
    const g = makePart(root, 'intercambiador', L2(PS));
    const canal = lienzo(256, 128, (c, w, h) => { c.fillStyle = '#c57a3e'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a4520'; for (let x = 8; x < w; x += 24) c.fillRect(x, 20, 10, h - 40); });
    anillo(g, INTERC.ri, INTERC.ro, INTERC.y0, INTERC.y1, dbl(M.cobre), corte(0xb06a35, { map: canal }));
    refs.tomasFrio = [];
    for (const [x, z] of [[-1.1, 0], [0, -1.1]]) { g.add(mesh(cylY(0.2, 0.8, 16), M.cobre, [x, INTERC.y0 - 0.4, z])); refs.tomasFrio.push([x, INTERC.y0 - 0.8, z]); }
  }
  {
    // circuito de sintonía y adaptación: placa anular con condensadores, en el lado frío bajo las bobinas
    const g = makePart(root, 'sintonia', L2(PS));
    anillo(g, 0.8, 1.45, 155.6, 155.85, dbl(M.pcb), corte(0x1f5e3a));
    refs.condensadores = [];
    for (const a of [Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.5]) {
      const x = 1.12 * Math.sin(a), z = 1.12 * Math.cos(a);
      g.add(mesh(cylY(0.2, 1.6, 16), M.ceramica, [x, 156.65, z]));
      g.add(mesh(cylY(0.22, 0.3, 16), M.aceroPulido, [x, 157.6, z]));
      refs.condensadores.push([x, z]);
    }
  }
  {
    // preamplificadores fríos sobre la placa fría (cobre), dentro de la base de vacío; conducciones internas
    const g = makePart(root, 'preamp_frio', L2(PS));
    const P = PLACA_FRIA;
    g.add(mesh(box(P.x1 - P.x0, P.y1 - P.y0, P.z1 - P.z0), M.cobre, [(P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2, (P.z0 + P.z1) / 2]));
    for (const [x, z] of [[-7.4, -1.6], [-1.6, -7.4], [-7.4, -7.4]]) g.add(mesh(box(0.8, P.y0 - B.y0 - t, 0.8), M.ptfe, [x, (B.y0 + t + P.y0) / 2, z]));   // patas aislantes
    const oro = M.oro.clone();
    const pre = [[-6, -6, 'X'], [-2.4, -6, '¹H'], [-6, -2.4, '²H']];
    refs.preamps = pre.map(([x, z]) => [x, P.y1 + 6, z]);
    pre.forEach(([x, z, n]) => {
      g.add(mesh(box(3, 6, 3), oro, [x, P.y1 + 3, z]));
      const tx = lienzo(128, 128, (c) => { c.fillStyle = '#3a2c12'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#ffe9b0'; c.font = '700 54px Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 64, 66); });
      g.add(mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ map: tx }), [x + 1.52, P.y1 + 3.6, z], [0, Math.PI / 2, 0]));
    });
  }
  {
    // conducciones internas de la criosonda (pieza aparte para que los preamplificadores se encuadren solos)
    const g = makePart(root, 'conducciones', L2(PS, false, { info: 'sonda' }));
    const P = PLACA_FRIA;
    // nitrógeno frío: del intercambiador a la placa fría y de la placa al puerto de la línea de transferencia
    const n2 = M.aceroPulido;
    const [a, b] = refs.tomasFrio;
    cableFlex(g, [a, [a[0], a[1] - 0.4, a[2]], [a[0], 120, a[2]], [a[0], 88, a[2]], [-1.2, 84.5, -0.4], [-2.5, 76, -2.5], [-2.5, 67, -2.5], [-2.5, P.y1 + 0.05, -2.5]], 0.2, n2, { seg: 180 });
    cableFlex(g, [b, [b[0], b[1] - 0.4, b[2]], [b[0], 120, b[2]], [b[0], 88, b[2]], [-0.6, 84.5, -1.4], [-1.8, 76, -3.8], [-1.8, 67, -3.9], [-1.8, P.y1 + 0.05, -3.9]], 0.2, n2, { seg: 180 });
    cableFlex(g, [[-hw + t + 0.02, 78, 0], [-6.5, 78, 0], [-4, 74, -0.4], [-1.6, 66, -1.3], [-1.5, P.y1 + 0.05, -1.5]], 0.3, n2, { seg: 80 });
    // RF: preamplificadores X y ¹H → placa de sintonía (suben por el vástago, fuera del intercambiador)
    const coax = M.cable.clone(); coax.color.setHex(0x8a5a2a);
    const [c1, c2] = refs.condensadores;
    const [px, ph] = refs.preamps;
    cableFlex(g, [px, [px[0], px[1] + 1, px[2]], [-1.2, 84.2, -1.0], [-0.95, 88, -0.95], [-0.95, 146, -0.95], [-1.15, 149.5, -1.15], [-1.15, 155.5, -1.15]], 0.08, coax, { seg: 240 });
    cableFlex(g, [ph, [ph[0], ph[1] + 1, ph[2]], [0.6, 84.2, -1.1], [0.9, 88, -1.0], [0.9, 146, -1.0], [1.0, 149.5, -1.25], [1.0, 155.5, -1.25]], 0.08, coax, { seg: 240 });
    void c1; void c2;
    // salidas de los preamplificadores → conectores de la pared trasera
    refs.preamps.forEach(([x, y, z], i) => {
      const [cx, cy] = refs.conSonda[[1, 2, 0][i]];
      cableFlex(g, [[x + 0.6, y, z + 0.6], [x + 0.6, y + 1.2, z + 0.6], [cx, y + 1.6 + i * 0.5, -7.3], [cx, cy + 2, -7.9], [cx, cy, -hw + t + 0.02]], 0.1, coax, { seg: 120 });
    });
    // gas VT: entrada inferior → vástago → boquilla bajo el tubo caliente
    cableFlex(g, [[2.5, B.y0 + t + 0.02, 2.5], [2.5, B.y0 + 1.6, 2.5], [2.5, 80, 2.5], [1.0, 86.5, 1.0], [1.0, 140, 1.0], [0.4, INSERTO.y0 - 2.5, 0.3], refs.boquillaVT], 0.18, M.ptfe, { seg: 240 });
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
    const g = makePart(root, 'spinner', L2([0, 45, 0]));
    const { r, y0, y1 } = SPINNER;
    const prof = [[TUBO.r + 0.02, y0], [r - 0.15, y0], [r, y0 + 0.4], [r, y1 - 0.3], [r - 0.1, y1], [TUBO.r + 0.02, y1]];
    const az = new THREE.MeshPhysicalMaterial({ color: 0x2f5fa8, roughness: 0.35, clearcoat: 0.4 });
    const bl = new THREE.MeshPhysicalMaterial({ color: 0xeeeeea, roughness: 0.4 });
    g.add(mesh(new THREE.LatheGeometry(prof.slice(0, 4).map(([a, b]) => new THREE.Vector2(a, b)), 40), bl));
    g.add(mesh(new THREE.LatheGeometry(prof.slice(3).map(([a, b]) => new THREE.Vector2(a, b)), 40), az));
    g.add(mesh(new THREE.TorusGeometry(r - 0.05, 0.07, 8, 40), M.goma, [0, y0 + 1.4, 0], [Math.PI / 2, 0, 0]));
  }

  /* ================= REFRIGERACIÓN DE LA CRIOSONDA (visible en los dos modos) ================= */
  {
    // recipiente de nitrógeno líquido presurizado sobre su báscula (el peso indica cuánto queda)
    const g = makePart(root, 'dewar', { level: 1, offset: [-25, 0, 0], mode: 'analizador', info: 'dewar_n2', label: 'equipo' });
    const { x, z, r, y0, y1, cuello, cabeza } = DEWAR;
    const azul = M.azulBruker.clone(); azul.color.setHex(0x2f6fb5);
    g.add(mesh(rbox(56, 5, 56, 1.2), azul, [x, 3.5, z]));
    for (const [dx, dz] of [[-24, -24], [24, -24], [-24, 24], [24, 24]]) g.add(mesh(cylY(1.6, 1, 16), M.goma, [x + dx, 0.5, z + dz]));
    g.add(mesh(rbox(14, 2, 6, 0.5), M.plasticoNegro, [x, 3.5, z + 28.5]));                 // indicador de la báscula
    const disp = lienzo(256, 96, (c) => { c.fillStyle = '#0b1a12'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#7dffa8'; c.font = '700 56px Consolas, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('62,4 kg', 128, 50); });
    g.add(mesh(new THREE.PlaneGeometry(10, 1.5), new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveIntensity: 0.8, emissiveMap: disp }), [x, 3.5, z + 31.52]));
    const RC = 4, perfil = [[0.01, y0 - 1], [r - RC, y0 - 1], [r - RC * 0.3, y0 - 0.6], [r, y0 + RC], [r, y1 - 6], [r - 3, y1 - 1.2], [cuello + 3, y1], [cuello, y1 + 0.4], [cuello, cabeza[1]]];
    const bl = M.grisClaro.clone(); bl.color.setHex(0xf1f2f0); bl.clearcoat = 0.5;
    g.add(mesh(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 64), bl, [x, 0, z]));
    g.add(mesh(new THREE.TorusGeometry(r + 0.6, 0.5, 10, 64), M.aceroPulido, [x, y1 - 10, z], [Math.PI / 2, 0, 0]));
    // cabeza: válvulas, manómetro y salida de la línea de transferencia
    const [rc, c0, c1] = cabeza;
    g.add(mesh(cylY(rc, c1 - c0, 32), M.aceroPulido, [x, (c0 + c1) / 2, z]));
    g.add(mesh(cylY(1.8, 3, 24), M.aceroPulido, [x, c1 + 1.5, z]));
    refs.salidaN2 = [x, c1 + 3, z];
    g.add(mesh(cylZ(2.2, 1.2, 32), M.aceroPulido, [x, c0 + 4, z + rc + 0.6]));
    const man = lienzo(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = '#c92a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(100, 40); c.stroke(); });
    g.add(mesh(new THREE.CircleGeometry(1.9, 32), new THREE.MeshStandardMaterial({ map: man }), [x, c0 + 4, z + rc + 1.22]));
    g.add(mesh(cylX(0.5, 3, 16), M.aceroPulido, [x - rc - 1.5, c0 + 5, z]));
    g.add(mesh(cylY(0.9, 1.6, 16), M.peekRojo, [x - rc - 3, c0 + 5.8, z]));
    g.add(mesh(cylX(0.5, 3, 16), M.aceroPulido, [x + rc + 1.5, c0 + 2.5, z]));
    g.add(mesh(cylY(1.1, 1.4, 16), M.ledAmbar.clone(), [x + rc + 3, c0 + 3.2, z]));
    const et = lienzo(512, 256, (c) => { c.fillStyle = '#f1f2f0'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#1f3e6e'; c.font = '700 64px Segoe UI'; c.textAlign = 'center'; c.fillText('LN₂', 256, 100);
      c.font = '36px Segoe UI'; c.fillText('nitrógeno líquido · −196 °C', 256, 170); c.fillStyle = '#f2c230'; c.fillRect(60, 200, 392, 30); });
    const ang = (Math.PI * 18) / 180;
    const lab = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(r + 0.05, 60), new THREE.Vector2(r + 0.05, 78)], 32, -ang, 2 * ang), new THREE.MeshStandardMaterial({ map: et, transparent: true }));
    lab.position.set(x, 0, z); lab.userData.decal = true; g.add(lab);
  }
  {
    // unidad de control de la CryoProbe Prodigy
    const g = makePart(root, 'unidad_prodigy', { level: 1, offset: [-10, 0, 25], mode: 'analizador', info: 'unidad_prodigy', label: 'equipo' });
    const { x0, x1, z0, z1, y0, y1 } = UNIDAD, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
    const gris = M.carcasa.clone(); gris.color.setHex(0xc7ccd2);
    g.add(mesh(rbox(x1 - x0, y1 - y0, z1 - z0, 1), gris, [xc, (y0 + y1) / 2, zc]));
    for (const dx of [x0 + 2.5, x1 - 2.5]) for (const dz of [z0 + 2.5, z1 - 2.5]) g.add(mesh(cylY(1.2, y0, 16), M.goma, [dx, y0 / 2, dz]));
    const fr = lienzo(512, 768, (c) => {
      c.fillStyle = '#1f3e6e'; c.fillRect(0, 0, 512, 768);
      c.fillStyle = '#ffffff'; c.font = '700 54px Segoe UI'; c.fillText('CryoProbe', 34, 90); c.font = '300 54px Segoe UI'; c.fillText('Prodigy', 34, 150);
      c.fillStyle = '#0b1418'; c.fillRect(34, 200, 444, 220);
      c.fillStyle = '#7fd7ff'; c.font = '30px Consolas, monospace';
      [['Bobinas', 'FRÍO'], ['Preamp.', 'FRÍO'], ['Vacío', 'OK'], ['N₂', '62 kg']].forEach(([a, b], i) => { c.fillText(a, 54, 250 + i * 44); c.textAlign = 'right'; c.fillText(b, 458, 250 + i * 44); c.textAlign = 'left'; });
      for (let k = 0; k < 4; k++) { c.fillStyle = k === 3 ? '#ffb21a' : '#5be07f'; c.beginPath(); c.arc(70 + k * 60, 480, 14, 0, 7); c.fill(); }
      c.fillStyle = '#c8ced6'; c.font = '26px Segoe UI'; c.fillText('Bruker · unidad de control', 34, 720);
    });
    g.add(mesh(new THREE.PlaneGeometry(x1 - x0 - 4, y1 - y0 - 4), new THREE.MeshStandardMaterial({ map: fr, roughness: 0.45 }), [xc, (y0 + y1) / 2, z1 + 0.02]));
    // conectores traseros (cara −z): control de la criosonda y comunicación con la consola
    g.add(mesh(cylZ(0.7, 1.8, 16), M.plasticoNegro, [x1 - 5, 32, z0 - 0.9])); refs.uniSonda = [x1 - 5, 32, z0 - 1.8];
    g.add(mesh(cylZ(0.6, 1.6, 16), M.aceroPulido, [x0 + 6, 12, z0 - 0.8])); refs.uniConsola = [x0 + 6, 12, z0 - 1.6];
  }
  {
    // línea de transferencia aislada por vacío: del recipiente de nitrógeno a la base de la criosonda, bajo el imán
    const g = makePart(root, 'linea_transferencia', { level: 1, offset: [0, 0, 0], mode: 'analizador', info: 'linea_transferencia', label: 'equipo' });
    const [sx, sy, sz] = refs.salidaN2, [px, py, pz] = refs.puertoN2, D = 'dewar', S = 'sonda';
    const lin = M.aceroPulido.clone(); lin.roughness = 0.25;
    refs.linea = cableFlex(g, [[sx, sy, sz, D], [sx, sy + 8, sz, D], [sx + 5, sy + 14, sz - 3, D], [-60, 131, 13], [-42, 92, 6], [-28, 80, 1.5, S], [px - 4, py, pz, S], [px, py, pz, S]], 1.5, lin, { seg: 220, radial: 16 });
  }

  /* ================= CONSOLA: MÓDULOS ================= */
  const { mz0, mz1 } = CONS, mzc = (mz0 + mz1) / 2;
  {
    const g = makePart(root, 'bastidor', L2([0, 0, 0], false, { info: 'consola' }));
    for (const [a, b] of [CONS.b1, CONS.b2]) for (const x of [a - 1.2, b + 1.2]) for (const z of [mz0 - 1.2, mz1 + 1.2]) g.add(mesh(box(2, 130, 2), M.aluminio, [x, CONS.y0 + 65, z]));
    const ys = new Set(Object.values(MODULOS).map((m) => m[0]));
    for (const y of ys) for (const x of [CONS.b1[0] - 0.4, CONS.b1[1] + 0.4]) g.add(mesh(box(0.6, 0.8, mz1 - mz0 - 1), M.aceroOscuro, [x, y - 0.6, mzc]));
    for (const x of [CONS.b2[0] - 0.4, CONS.b2[1] + 0.4]) g.add(mesh(box(0.6, 0.8, mz1 - mz0 - 1), M.aceroOscuro, [x, MODULOS.amplificadores[0] - 0.6, mzc]));
  }
  const frente = (nom, sub, color, leds = 0) => lienzo(1024, 256, (c) => {
    c.fillStyle = color; c.fillRect(0, 0, 1024, 256); c.fillStyle = '#ffffff'; c.globalAlpha = 0.9;
    c.font = '700 60px Segoe UI'; c.textBaseline = 'middle'; c.fillText(nom, 40, 90); c.font = '40px Segoe UI'; c.globalAlpha = 0.7; c.fillText(sub, 40, 170); c.globalAlpha = 1;
    for (let k = 0; k < leds; k++) { c.fillStyle = k % 3 === 2 ? '#ffb21a' : '#5be07f'; c.beginPath(); c.arc(1024 - 60 - k * 38, 90, 10, 0, 7); c.fill(); }
  });
  const modulo = (id, x0, x1, [a, b], nom, sub, color, dz, leds = 3, extra = {}) => {
    const g = makePart(root, id, L2([0, 0, dz], true, extra));
    const xc = (x0 + x1) / 2, yc = (a + b) / 2;
    g.add(mesh(rbox(x1 - x0, b - a, mz1 - mz0, 0.5), M.anodizado, [xc, yc, mzc]));
    g.add(mesh(new THREE.PlaneGeometry(x1 - x0 - 1.4, b - a - 1.4), new THREE.MeshStandardMaterial({ map: frente(nom, sub, color, leds), roughness: 0.45 }), [xc, yc, mz1 + 0.02]));
    return g;
  };
  const conTras = (g, x, y) => { g.add(mesh(cylZ(0.7, 1.6, 16), M.aceroPulido, [x, y, mz0 - 0.8])); return [x, y, mz0 - 1.6]; };
  const [a1, b1] = CONS.b1, [a2, b2] = CONS.b2;
  refs.con = {};
  modulo('fuente', a1, b1, MODULOS.fuente, 'Alimentación', 'distribución y fuentes de los módulos', '#3a4350', 20, 2);
  {
    const g = makePart(root, 'transceptores', L2([0, 0, 50]));
    const [a, b] = MODULOS.transceptores, xc = (a1 + b1) / 2, yc = (a + b) / 2;
    g.add(mesh(rbox(b1 - a1, b - a, mz1 - mz0, 0.5), M.anodizado, [xc, yc, mzc]));
    const ancho = (b1 - a1 - 4) / 3;
    ['¹H', 'X (¹³C)', '²H · lock'].forEach((nom, i) => {
      const tx = lienzo(256, 512, (c) => { c.fillStyle = '#1d3f73'; c.fillRect(0, 0, 256, 512); c.fillStyle = '#fff'; c.font = '700 34px Segoe UI'; c.fillText('TRX1200', 22, 60);
        c.font = '28px Segoe UI'; c.fillText('Canal ' + nom, 22, 104); c.fillStyle = '#5be07f'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(40 + k * 34, 160, 9, 0, 7); c.fill(); }
        c.fillStyle = '#c8ced6'; for (const y of [250, 330, 410]) { c.beginPath(); c.arc(128, y, 22, 0, 7); c.fill(); } });
      g.add(mesh(new THREE.PlaneGeometry(ancho - 0.6, b - a - 2), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.45 }), [a1 + 2 + ancho * (i + 0.5), yc, mz1 + 0.02]));
    });
    refs.con.trxOut = conTras(g, 196, 48);
  }
  {
    const g = modulo('amplificadores', a2, b2, MODULOS.amplificadores, 'Amplificadores de RF', 'lineales · ¹H (desacoplamiento) y X de banda ancha', '#22385a', 35, 4);
    refs.con.ampH = conTras(g, 228, 40); refs.con.ampX = conTras(g, 236, 34); refs.con.ampIn = conTras(g, 250, 46);
  }
  {
    const g = modulo('bsms', a1, 190, MODULOS.bsms, 'BSMS/2', 'shim · neumática', '#2b3440', 35, 3);
    refs.con.shim = conTras(g, 160, 66); refs.con.aire = conTras(g, 178, 70);
  }
  {
    const g = modulo('lock', 191, b1, MODULOS.lock, 'Lock', '²H', '#1d3f73', 35, 2);
    refs.con.lock = conTras(g, 201, 68);
  }
  {
    const g = modulo('vtu', a1, b1, MODULOS.vtu, 'Unidad de temperatura', 'gas VT de la muestra', '#3a4350', 25, 2);
    refs.con.vt = conTras(g, 172, 84);
  }
  {
    const g = modulo('servidor', a1, b1, MODULOS.servidor, 'Servidor de adquisición', 'red con la estación de trabajo', '#22385a', 15, 3);
    refs.con.red = conTras(g, 166, 98); refs.con.sc = conTras(g, 184, 99); refs.con.prodigy = conTras(g, 190, 96);
  }

  /* ================= CABLEADO ================= */
  /** Tramo final dentro de la consola: entra por debajo, sube por detrás de los módulos y llega al conector trasero. */
  refs.enConsola = ([x, y, z], mod) => [[x, 0.9, -48], [x, 2.6, -78], [x, 5, -89], [x, y - 5, -89], [x, y, -88.4, mod], [x, y, z, mod]];
  {
    const g = makePart(root, 'cableado', L2([0, 0, 0], false));
    const coax = M.cable.clone(); coax.color.setHex(0x30343a);
    const azul = M.cable.clone(); azul.color.setHex(0x2f5d9a);
    const S = 'sonda', SH = 'shims', E = 'elevador', U = 'unidad_prodigy';
    const enC = refs.enConsola;
    // sonda → consola: ¹H y X a los amplificadores (transmisión), ²H al lock
    const dest = [[refs.con.lock, 'lock'], [refs.con.ampX, 'amplificadores'], [refs.con.ampH, 'amplificadores']];
    refs.cableRF = [];
    refs.conSonda.forEach(([x, y, z], i) => {
      const [p, mod] = dest[i];
      refs.cableRF.push(cableFlex(g, [[x, y, z, S], [x, y, z - 2.2, S], [x * 1.2, 44, -14], [x + 2, 4, -19], [x + 9, 0.8, -26], [100, 0.8, -52 - i * 2.5], ...enC(p, mod)], 0.4, coax, { seg: 220 }));
    });
    // interna: transceptor → amplificadores
    cableFlex(g, [[...refs.con.trxOut, 'transceptores'], [196, 48, -89], [223, 47, -90.5], [250, 46, -89], [...refs.con.ampIn, 'amplificadores']], 0.35, coax);
    // shim: conector de la brida → suelo → BSMS
    {
      const [x, y, z] = refs.shimConector;
      cableFlex(g, [[x, y, z, SH], [x, y - 1.2, z - 2, SH], [x, 87.8, z - 10, SH], [-9.5, 70, -14.5], [-9, 30, -16.5], [-6, 0.8, -22], [100, 0.8, -60], ...enC(refs.con.shim, 'bsms')], 0.5, M.cableGris, { seg: 240 });
    }
    // gas VT de la muestra: entrada inferior de la sonda → unidad de temperatura
    {
      const [x, y, z] = refs.entradaVT;
      cableFlex(g, [[x, y, z, S], [x, y - 2.5, z, S], [8, 0.9, -6], [10, 0.9, -14], [100, 0.9, -57], ...enC(refs.con.vt, 'vtu')], 0.6, M.ptfe, { seg: 220 });
    }
    // unidad Prodigy → sonda (control: preamplificadores, calefactores, sensores) y → consola
    {
      const [a, b, c] = refs.uniSonda, [d, e, f] = refs.conControl;
      cableFlex(g, [[a, b, c, U], [a, b + 1, c - 3, U], [-21, 45, 30], [-15, 58, 12], [d - 1.7, e, f + 0.5, S], [d, e, f, S]], 0.35, M.cable, { seg: 160 });
      const [u, v, w] = refs.uniConsola;
      cableFlex(g, [[u, v, w, U], [u, v - 2, w - 3, U], [-30, 0.6, 28], [-30, 0.6, 20], [-5, 0.6, 8], [15, 0.6, -22], [100, 0.6, -62], ...enC(refs.con.prodigy, 'servidor')], 0.25, M.cableGris, { seg: 260 });
    }
    // aire de elevación y giro: BSMS → suelo → sube por el costado del imán → collar del elevador
    {
      const [bx, by, bz] = refs.boquilla;
      const p = [[bx, by, bz, E], [bx + 2.5, by - 0.3, bz - 0.4, E], [9, 228.6, -2], [16, 227.6, -6.5], [30, 227.6, -14], [38, 227.2, -18.5], [41.5, 224, -20.5],
        [40.5, 200, -21.5], [40.5, 110, -21.5], [40.5, 96, -21.5], [41, 40, -22], [43, 4, -24], [48, 0.7, -27], [100, 0.7, -50], ...enC(refs.con.aire, 'bsms')];
      refs.manguera = cableFlex(g, p, 0.4, azul, { seg: 360 });
    }
  }
  return refs;
}
