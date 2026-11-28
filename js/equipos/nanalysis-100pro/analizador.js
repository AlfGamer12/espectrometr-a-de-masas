// Modo «Imán y sonda» del Nanalysis 100PRO: imán permanente de tipo Halbach formado por imanes de sección hexagonal (dos coronas de una
// red hexagonal alrededor de una cavidad central), con dos piezas polares en la cavidad y varillas de shim en sus canales traseros
// (disposición de la patente EP2812901 de Nanalysis), bobinas de shim planas en las caras de los polos, recinto termostatizado
// (bote, calefactor, espuma y envolvente), sonda con la bobina de RF alrededor del tubo, gradientes opcionales, y la electrónica:
// canal de lock de ²H, transmisor, receptor, control y digitalizador, termostato, fuentes de shim, fuente de alimentación y ventiladores.
// Nanalysis no publica la construcción interna del 100PRO: número de imanes, radios, alturas y disposición son aproximados.
// Coordenadas de mundo (cm). Las piezas en corte tienen retirado el cuarto que mira a +x, +z.
import * as THREE from 'three';
import { M } from '../../materials.js';
import { mesh, rbox, box, cylX, cylY, cylZ, helix } from '../../geom.js';
import { makePart, cableFlex } from '../../parts.js';
import { SECC, BASE, PATA, ZS, YC, HEX, centrosHex, POLO, SHIM, TERM, SONDA, GRAD, BOB, TUBO, GUIA, TARJ, DER, FUENTE, VENT, CONEX,
  torno, tapas, anillo, rect, lienzo } from './geometria.js';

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
/** Rótulo de una tarjeta electrónica. */
function texPlaca(tit, sub, color = '#1f5e3a') {
  return lienzo(512, 160, (c) => {
    c.fillStyle = color; c.fillRect(0, 0, 512, 160); c.fillStyle = '#eef2ee'; c.textBaseline = 'middle';
    c.font = '700 44px "Segoe UI", Arial'; c.fillText(tit, 20, 58); c.font = '30px "Segoe UI", Arial'; c.globalAlpha = 0.8; c.fillText(sub, 20, 116);
  });
}
/** Prisma vertical de planta poligonal [[x, z]…] entre y0 e y1 (forma en su sitio: la inspección reconoce su contorno). */
function prisma(P, y0, y1, mat, huecos = []) {
  const s = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const h of huecos) s.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
  const geo = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 8 });
  geo.rotateX(-Math.PI / 2);
  return mesh(geo, mat, [0, y0, 0]);
}

export function buildAnalizador(root) {
  const refs = { root };

  /* ================= CHASIS Y PATAS ================= */
  {
    const g = makePart(root, 'chasis', L2([0, 0, 0], false));
    const der = SECC.map((s) => [s.p[0][0] - 0.3, s.z]), izq = [...der].reverse().map(([x, z]) => [-x, z]);
    g.add(prisma([...der, ...izq], PATA.h - 0.05, BASE, M.aluminio));
    // guías de las tarjetas de la izquierda
    const xs = Object.values(TARJ).slice(0, 4), x0 = Math.min(...xs) - 0.8, x1 = Math.max(...xs) + 0.8;
    for (const z of [TARJ.z0 + 0.6, TARJ.z1 - 0.6]) g.add(mesh(box(x1 - x0, 0.5, 0.8), M.aceroOscuro, [(x0 + x1) / 2, BASE + 0.25, z]));
    // conector del cable de la pantalla, detrás del soporte del brazo
    g.add(mesh(box(1.2, 1.2, 0.8), M.plasticoNegro, [-0.6, 4.2, 31.2]));
    refs.conPant = [-0.6, 4.2, 30.8];
  }
  {
    // patas antivibración (Nanalysis las cita entre las mejoras de estabilidad del modelo de 100 MHz)
    const g = makePart(root, 'patas', L2([0, 0, 0], true, { info: 'patas', label: 'equipo' }));
    for (const x of PATA.xs) for (const z of PATA.zs) {
      g.add(mesh(cylY(PATA.r + 0.25, 0.8, 32), M.goma, [x, 0.4, z]));
      g.add(mesh(cylY(PATA.r, PATA.h - 0.05 - 0.8, 32), M.plasticoNegro, [x, 0.8 + (PATA.h - 0.85) / 2, z]));
    }
  }

  /* ================= IMÁN: HALBACH DE IMANES HEXAGONALES ================= */
  {
    const g = makePart(root, 'iman', L2([0, 30, 0]));
    const flecha = new THREE.MeshBasicMaterial({ map: texFlecha('#ff8a1f'), transparent: true, alphaTest: 0.1 });
    const tonos = [0xc4c9cf, 0xaeb4bb];
    const ra = HEX.a - 0.03;                                         // pequeña holgura entre imanes vecinos
    centrosHex().forEach(([cx, cz], k) => {
      if (cx > 0.1 && cz > 0.1) return;                              // corte: fuera los imanes del cuarto que mira a +x, +z
      // hexágono centrado y girado 60° (queda igual): la malla no está alineada con los ejes y sus caras de las bases no se toman por
      // coplanares con las de las barras vecinas en la herramienta de inspección
      const P = Array.from({ length: 6 }, (_, i) => { const a = ((30 + 60 * i) * Math.PI) / 180; return [ra * Math.cos(a), ra * Math.sin(a)]; });
      const mat = M.plata.clone(); mat.color.setHex(tonos[k % 2]); mat.metalness = 0.5; mat.roughness = 0.3;
      const barra = prisma(P, HEX.y0, HEX.y1, mat);
      barra.position.set(cx, HEX.y0, ZS + cz); barra.rotation.y = Math.PI / 3;
      g.add(barra);
      // dirección de la imanación (2ψ, regla de Halbach) en la cara superior
      const psi = Math.atan2(cz, cx), hold = new THREE.Group();
      hold.position.set(cx, HEX.y1 + 0.02, ZS + cz); hold.rotation.y = -2 * psi;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), flecha); f.rotation.x = -Math.PI / 2; f.userData.decal = true;
      hold.add(f); g.add(hold);
    });
  }

  /* ================= PIEZAS POLARES CON VARILLAS DE SHIM ================= */
  const polo = (id, s, off) => {
    const g = makePart(root, id, L2(off, s > 0, { info: 'polos' }));
    const { xf, xr, wf, wr, canal: [cw, cp], y0, y1 } = POLO;
    // trapecio con un canal en la cara trasera (planta x–z)
    const P = [[xf, -wf], [xr, -wr], [xr, -cw], [xr - cp, -cw], [xr - cp, cw], [xr, cw], [xr, wr], [xf, wf]].map(([x, z]) => [s * x, ZS + z]);
    const hierro = M.aceroOscuro.clone(); hierro.color.setHex(0x6c737c);
    g.add(prisma(s > 0 ? P : P.reverse(), y0, y1, hierro));
    // varillas de shim roscadas en el canal y sus cabezas asomando por arriba
    const xv = s * (xr - cp / 2);
    for (const yv of [YC - 5.5, YC, YC + 5.5]) g.add(mesh(cylY(0.14, 2.2, 14), M.tornillo, [xv, yv, ZS]));
    g.add(mesh(cylY(0.14, 1.0, 14), M.tornillo, [xv, y1 + 0.5, ZS]));
    g.add(mesh(cylY(0.26, 0.3, 6), M.tornillo, [xv, y1 + 1.15, ZS]));
  };
  polo('polo_px', 1, [9, 10, 0]);
  polo('polo_nx', -1, [-9, 10, 0]);

  /* ================= BOBINAS DE SHIM PLANAS ================= */
  const shimTex = lienzo(256, 512, (c, w, h) => {
    c.fillStyle = '#2f5e3f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d29b55'; c.lineWidth = 3;
    for (const cy of [128, 384]) for (let k = 1; k <= 7; k++) { c.beginPath(); c.roundRect(w / 2 - k * 14, cy - k * 15, k * 28, k * 30, 8); c.stroke(); }
  });
  const shim = (id, s, off) => {
    const g = makePart(root, id, L2(off, s > 0, { info: 'shims' }));
    const { t, w, y0, y1 } = SHIM, x = s * (POLO.xf - t / 2 - 0.005);
    g.add(mesh(box(t, y1 - y0, w), M.pcb, [x, (y0 + y1) / 2, ZS]));
    g.add(mesh(new THREE.PlaneGeometry(w, y1 - y0), placaMat(shimTex), [x - s * (t / 2 + 0.008), (y0 + y1) / 2, ZS], [0, -s * Math.PI / 2, 0]));
    g.add(mesh(box(0.3, 0.6, 0.8), M.plasticoNegro, [s * (POLO.xf - t - 0.15), y0 - 0.3, ZS]));
    return [s * (POLO.xf - t - 0.15), y0 - 0.65, ZS];
  };
  refs.conShim = shim('shim_px', 1, [5, 10, 0]);
  shim('shim_nx', -1, [-5, 10, 0]);

  /* ================= RECINTO TERMOSTATIZADO ================= */
  {
    const g = makePart(root, 'carcasa_termica', L2([-40, 0, 0], true, { shell: true }));
    const { env: [ri, ro], lata: [li, lo], espuma, y0, y1, t, hueco } = TERM;
    const lazo = (a, b, p, q) => [[hueco, p], [b, p], [b, q], [hueco, q], [hueco, q - t], [a, q - t], [a, p + t], [hueco, p + t], [hueco, p]];
    const env = lazo(ri, ro, y0, y1), lat = lazo(li, lo, y0 + 0.7, y1 - 0.7);
    const h = new THREE.Group(); h.position.set(0, 0, ZS); g.add(h);
    const gris = M.carcasaOsc.clone(); gris.color.setHex(0x4a5058); gris.side = THREE.DoubleSide;
    h.add(new THREE.Mesh(torno(env, { seg: 96 }), gris));
    for (const m of tapas(env, corte(0x3e444c))) h.add(m);
    h.add(new THREE.Mesh(torno(lat, { seg: 96 }), dbl(M.aluminio)));
    for (const m of tapas(lat, corte(0x9aa1aa))) h.add(m);
    const esp = new THREE.MeshStandardMaterial({ color: 0xd8c47e, roughness: 0.95, side: THREE.DoubleSide });
    anillo(g, espuma[0] + 0.005, espuma[1], y0 + 0.75, y1 - 0.75, esp, corte(0xc9b26a, { roughness: 0.95 }), { seg: 96 });
  }
  {
    const g = makePart(root, 'calefactor', L2([-40, 0, 0]));
    const pat = lienzo(512, 256, (c, w, h) => {
      c.fillStyle = '#c9772a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a4a1a'; c.lineWidth = 5;
      c.beginPath(); for (let i = 0; i < 24; i++) { const x = 10 + i * 20.8; c.moveTo(x, 18); c.lineTo(x, h - 18); if (i < 23) { const y = i % 2 ? 18 : h - 18; c.moveTo(x, y); c.lineTo(x + 20.8, y); } } c.stroke();
    });
    pat.wrapS = THREE.RepeatWrapping; pat.repeat.set(4, 1);
    anillo(g, TERM.calef[0], TERM.calef[1], TERM.y0 + 1.6, TERM.y1 - 1.6, dbl(M.cobre, { map: pat, metalness: 0.3, roughness: 0.55 }), corte(0x8a4a1a), { seg: 96 });
    // borne de los hilos, bajo el recinto
    g.add(mesh(box(0.8, 0.5, 0.8), M.ceramica, [8.5, TERM.y0 - 0.25, 2]));
    refs.conCalef = [8.5, TERM.y0 - 0.55, 2];
  }
  {
    const g = makePart(root, 'sensor', L2([-40, 0, 0]));
    g.add(mesh(box(1.0, 0.5, 0.6), M.ceramica, [5.5, TERM.y0 - 0.25, 3]));
    g.add(mesh(cylY(0.12, 0.5, 10), M.aceroPulido, [5.5, TERM.y0 - 0.75, 3]));
    refs.conSensor = [5.5, TERM.y0 - 1.0, 3];
  }

  /* ================= SONDA ================= */
  {
    const g = makePart(root, 'sonda', L2([0, 0, 0]));
    const { r, rb, y0, y1, tallo, base } = SONDA;
    const loop = [[0.001, y0], [r, y0], [r, y1], [rb, y1], [rb, y0 + 1.6], [0.001, y0 + 1.6]];
    const cab = new THREE.Group(); cab.position.set(0, 0, ZS); g.add(cab);
    cab.add(new THREE.Mesh(torno(loop), dbl(M.aceroPulido)));
    for (const m of tapas([...loop, loop[0]], corte(0x9aa1aa))) cab.add(m);
    g.add(mesh(cylY(tallo, y0 - base.y1, 40), M.aceroPulido, [0, (y0 + base.y1) / 2, ZS]));
    const yb = (base.y0 + base.y1) / 2, hb = base.y1 - base.y0;
    g.add(mesh(rbox(base.w, hb, base.d, 0.5), M.anodizado, [0, yb, ZS]));
    // conectores coaxiales en la cara −x: canal de observación (¹H/¹⁹F y ¹³C) y canal de lock (²H)
    for (const dz of [-1.3, 1.3]) g.add(mesh(cylX(0.38, 1.0, 20), M.aceroPulido, [-base.w / 2 - 0.5, 5.4, ZS + dz]));
    refs.conSondaRx = [-base.w / 2 - 1.0, 5.4, ZS - 1.3];
    refs.conSondaLk = [-base.w / 2 - 1.0, 5.4, ZS + 1.3];
    const et = placaMat(lienzo(512, 256, (c) => {
      c.fillStyle = '#d8dce1'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#1d2a3c'; c.font = '700 54px "Segoe UI"';
      c.fillText('¹H / ¹⁹F · ¹³C', 22, 86); c.font = '600 44px "Segoe UI"'; c.fillText('lock ²H', 22, 160); c.font = '40px "Segoe UI"'; c.fillText('tubo de 5 mm', 22, 222);
    }));
    g.add(mesh(new THREE.PlaneGeometry(3.8, 1.9), et, [0, yb + 0.6, ZS + base.d / 2 + 0.02]));
  }
  {
    // bobina de RF: solenoide alrededor del tubo; con B₀ horizontal su campo B₁ es vertical (⊥ B₀). Geometría supuesta.
    const g = makePart(root, 'bobina_rf', L2([0, 0, 0]));
    const cu = M.cobre.clone(); cu.emissive = new THREE.Color(0x000000); cu.emissiveIntensity = 0;
    const sol = mesh(generica(helix(BOB.r, BOB.h, BOB.vueltas, BOB.hilo, 260)), cu, [0, YC, ZS], [Math.PI / 2, 0, 0]);
    g.add(sol);
    refs.bobinasRF = [sol];
    const q = dbl(M.cuarzo); q.opacity = 0.28;
    const soporte = new THREE.Mesh(torno([[0.3, YC - 1.4], [0.3, YC + 1.4]], { phi0: 0, phiL: Math.PI * 2, seg: 40 }), q);
    soporte.position.z = ZS; g.add(soporte);
    for (const dz of [-0.12, 0.12]) g.add(mesh(cylY(0.03, 2.0, 8), M.cobre, [-0.36, YC - BOB.h / 2 - 1.0, ZS + dz]));
  }
  {
    const g = makePart(root, 'sintonia', L2([0, 0, 0]));
    for (const a of [Math.PI * 0.72, Math.PI, Math.PI * 1.28]) {
      const x = 0.6 * Math.cos(a), z = ZS - 0.6 * Math.sin(a);
      g.add(mesh(cylY(0.11, 0.65, 16), M.ceramica, [x, SONDA.y0 + 1.6 + 0.33, z]));
      g.add(mesh(cylY(0.12, 0.1, 16), M.aceroPulido, [x, SONDA.y0 + 1.6 + 0.71, z]));
    }
  }
  {
    // gradientes de campo pulsado (opcionales): manguito alrededor de la cabeza de la sonda
    const g = makePart(root, 'gradientes', L2([0, 8, 0]));
    const pat = lienzo(512, 512, (c, w, h) => {
      c.fillStyle = '#d9d4c2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b5652e'; c.lineWidth = 3.5;
      for (const cx of [128, 384]) for (let k = 1; k <= 6; k++) { c.beginPath(); c.ellipse(cx, 256, 16 * k, 30 * k, 0, 0, Math.PI * 2); c.stroke(); }
    });
    anillo(g, GRAD.ri, GRAD.ro, GRAD.y0, GRAD.y1, dbl(M.ptfe, { map: pat }), corte(0xb7ad84));
  }

  /* ================= MUESTRA ================= */
  {
    const g = makePart(root, 'guia', L2([0, 38, 0], false));
    const m = new THREE.Mesh(torno(rect(GUIA.ri, GUIA.ro, GUIA.y0, GUIA.y1), { phi0: 0, phiL: Math.PI * 2, seg: 32 }), dbl(M.ptfe));
    m.position.z = ZS; g.add(m);
  }
  {
    const g = makePart(root, 'muestra', L2([0, 46, 0]));
    const vid = dbl(M.vidrio); vid.opacity = 0.45;
    const prof = [[0.01, TUBO.y0], [0.15, TUBO.y0 + 0.03], [TUBO.r, TUBO.y0 + 0.22], [TUBO.r, TUBO.y1]];
    g.add(mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 32), vid, [0, 0, ZS]));
    const liq = new THREE.MeshPhysicalMaterial({ color: 0xfff4d6, roughness: 0.05, transparent: true, opacity: 0.6, depthWrite: false });
    const [l0, l1] = TUBO.liq;
    g.add(mesh(new THREE.LatheGeometry([[0.01, l0], [0.12, l0 + 0.03], [TUBO.ri, l0 + 0.2], [TUBO.ri, l1], [0.01, l1 - 0.06]].map(([r, y]) => new THREE.Vector2(r, y)), 32), liq, [0, 0, ZS]));
    const tapon = M.peekRojo.clone(); tapon.color.setHex(0x5bb446);
    g.add(mesh(cylY(TUBO.r + 0.05, 1.1, 24), tapon, [0, TUBO.y1 + 0.5, ZS]));
  }

  /* ================= ELECTRÓNICA ================= */
  const { z0: tz0, z1: tz1, y0: ty0, y1: ty1 } = TARJ, tzc = (tz0 + tz1) / 2, tyc = (ty0 + ty1) / 2;
  /** Tarjeta vertical (plano yz) en x, con rótulo y componentes en su cara +x. */
  const tarjeta = (id, x, tit, sub, comps, off, color) => {
    const g = makePart(root, id, L2(off));
    g.add(mesh(box(0.16, ty1 - ty0, tz1 - tz0), M.pcb, [x, tyc, tzc]));
    g.add(mesh(new THREE.PlaneGeometry(8.5, 2.6), placaMat(texPlaca(tit, sub, color)), [x + 0.09, ty1 - 2.0, tzc - 4], [0, Math.PI / 2, 0]));
    for (const [y, z, w, h, d, mat] of comps) g.add(mesh(box(d, h, w), mat, [x + 0.08 + d / 2, y, z]));
    return g;
  };
  /** Conector en el canto delantero (z1) de una tarjeta en x; devuelve su extremo. */
  const conDel = (g, x, y, z1 = tz1) => { g.add(mesh(box(0.6, 0.8, 0.8), M.plasticoNegro, [x, y, z1 + 0.4])); return [x, y, z1 + 0.8]; };
  const conTras = (g, x, y, z0 = tz0) => { g.add(mesh(box(0.6, 0.8, 0.8), M.plasticoNegro, [x, y, z0 - 0.4])); return [x, y, z0 - 0.8]; };
  refs.con = {};
  {
    const x = TARJ.lock;
    const g = tarjeta('lock', x, 'Lock ²H', 'transceptor a 15,35 MHz', [[9, -20, 4, 3, 0.4, M.aceroPulido], [14, -14, 2.5, 2.5, 0.3, M.chip], [7, -13, 2, 1.4, 0.25, M.chip]], [-16, 0, -8], '#5a2a6e');
    refs.con.lock = conDel(g, x, 8);
  }
  {
    const x = TARJ.transmisor;
    const g = tarjeta('transmisor', x, 'TX · transmisor', 'síntesis 100 / 94 / 25 MHz', [[9, -22, 7, 6, 0.4, M.aluminio], [15, -14, 3, 3, 0.3, M.chip], [7, -13, 2.5, 2.5, 0.3, M.chip]], [-12, 0, -8], '#6e2a1d');
    for (let i = 0; i < 5; i++) g.add(mesh(box(0.9, 5.4, 0.18), M.aluminio, [x + 0.93, 9, -24.4 + i * 1.2]));
    refs.con.tx = conDel(g, x, 10);
  }
  {
    const x = TARJ.receptor;
    const g = tarjeta('receptor', x, 'RX · receptor', 'preamplificador, conmutador T/R', [[10, -21, 6, 5, 0.6, M.aceroPulido], [10, -14, 4, 4, 0.5, M.aceroPulido], [16, -18, 3, 1.5, 0.3, M.chip]], [-8, 0, -8], '#1d4a6e');
    refs.con.rf = conDel(g, x, 6);
    refs.con.trx = conDel(g, x, 10.2);
    refs.con.dat = conDel(g, x, 14);
  }
  {
    const x = TARJ.digitalizador;
    const g = tarjeta('digitalizador', x, 'Control y ADC', 'secuenciador · FPGA · digitalizador', [[12, -19, 4, 4, 0.3, M.chip], [12, -13.5, 2.4, 2.4, 0.25, M.chip], [7.5, -23, 3, 1.4, 0.25, M.chip], [16, -23, 3, 1.4, 0.25, M.chip]], [-4, 0, -8], '#1f5e3a');
    refs.con.adc = conDel(g, x, 14);
    refs.con.pant = conDel(g, x, 17.5);
    refs.con.pwr = conDel(g, x, 4.4);
    refs.con.red = conTras(g, x, 9);
  }
  /** Tarjetas de la derecha (plano yz, componentes en la cara −x). */
  const tarjetaDer = (id, x, tit, sub, comps, off, color) => {
    const g = makePart(root, id, L2(off));
    const { z0, z1, y0, y1 } = DER, zc = (z0 + z1) / 2;
    g.add(mesh(box(0.16, y1 - y0, z1 - z0), M.pcb, [x, (y0 + y1) / 2, zc]));
    g.add(mesh(new THREE.PlaneGeometry(6.6, 2.2), placaMat(texPlaca(tit, sub, color)), [x - 0.09, y1 - 1.8, zc], [0, -Math.PI / 2, 0]));
    for (const [y, z, s] of comps) g.add(mesh(box(0.4, s, s), M.chip, [x - 0.28, y, z]));
    return g;
  };
  {
    const g = tarjetaDer('control_temp', DER.control_temp, 'Termostato', 'control PID del imán', [[16, -14.5, 2.4], [19, -11, 1.6]], [6, 0, -8], '#6e5a1d');
    refs.con.calef = conDel(g, DER.control_temp, 14, DER.z1);
    refs.con.sensor = conDel(g, DER.control_temp, 16.2, DER.z1);
  }
  {
    const g = tarjetaDer('drivers', DER.drivers, 'Shim y PFG', 'fuentes de corriente', [[16, -15, 2], [16, -11.5, 2], [19.5, -13, 1.6]], [10, 0, -8], '#3a3f6e');
    refs.con.shim = conDel(g, DER.drivers, 15, DER.z1);
  }
  {
    const g = makePart(root, 'fuente', L2([8, 0, -10]));
    const { x0, x1, z0, z1, y0, y1 } = FUENTE;
    g.add(mesh(rbox(x1 - x0, y1 - y0, z1 - z0, 0.3), M.anodizado, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]));
    g.add(mesh(new THREE.PlaneGeometry(6, 2.2), placaMat(texPlaca('Fuente', '100–240 V~ → CC', '#3a4350')), [(x0 + x1) / 2, y1 + 0.01, (z0 + z1) / 2], [-Math.PI / 2, 0, 0]));
    g.add(mesh(box(1.0, 1.0, 0.8), M.plasticoNegro, [7.5, 8, z1 + 0.4])); refs.con.fsal = [7.5, 8, z1 + 0.8];
    g.add(mesh(box(1.4, 1.2, 0.6), M.plasticoNegro, [10.5, 7, z0 - 0.3])); refs.con.fent = [10.5, 7, z0 - 0.6];
  }
  /** Ventilador (marco cuadrado con aspas) detrás de la rejilla de un costado. */
  const ventilador = (id, s, off) => {
    const g = makePart(root, id, L2(off, s > 0, { info: 'ventilador' }));
    const { x, z, y, lado: L, t } = VENT, xc = s * x;
    const sh = new THREE.Shape(); sh.moveTo(-L / 2, -L / 2); sh.lineTo(L / 2, -L / 2); sh.lineTo(L / 2, L / 2); sh.lineTo(-L / 2, L / 2); sh.lineTo(-L / 2, -L / 2);
    const h = new THREE.Path(); h.absarc(0, 0, L / 2 - 0.3, 0, Math.PI * 2, true); sh.holes.push(h);
    const marco = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 32 }); marco.translate(0, 0, -t / 2);
    g.add(mesh(marco, M.plasticoNegro, [xc, y, z], [0, Math.PI / 2, 0]));
    g.add(mesh(cylX(0.9, 1.4, 24), M.plasticoNegro, [xc, y, z]));
    for (let i = 0; i < 7; i++) {
      const a = (i * 2 * Math.PI) / 7;
      g.add(mesh(box(0.12, 1.7, 0.5), M.plasticoNegro, [xc, y + 1.7 * Math.sin(a), z + 1.7 * Math.cos(a)], [-a, 0, 0.4]));
    }
  };
  ventilador('ventilador_d', 1, [8, 0, 4]);
  ventilador('ventilador_i', -1, [-8, 0, 4]);
  {
    // panel de conexiones trasero: red con interruptor, Ethernet, USB, HDMI y serie (Nanalysis cita Ethernet/WiFi, USB, serie y
    // HDMI; tipo, número y posición de los conectores son aproximados)
    const g = makePart(root, 'conexiones', L2([0, 0, -8]));
    const { x0, x1, y0, y1, z } = CONEX, xc = (x0 + x1) / 2, yc = (y0 + y1) / 2;
    const pan = M.carcasaOsc.clone(); pan.color.setHex(0x2e3135);
    g.add(mesh(box(x1 - x0, y1 - y0, 0.3), pan, [xc, yc, z + 0.15]));
    const zo = z - 0.02;
    g.add(mesh(box(2.8, 2.0, 0.6), M.plasticoNegro, [8, 6.6, zo - 0.3])); refs.conRedExt = [8, 6.6, zo - 0.6];
    g.add(mesh(box(1.4, 0.9, 0.3), M.ledAmbar.clone(), [8, 8.8, zo - 0.15]));
    g.add(mesh(box(1.6, 1.4, 0.5), M.aceroPulido, [-6, 7.8, zo - 0.25]));       // Ethernet
    for (const y of [8.6, 6.8]) g.add(mesh(box(1.3, 0.6, 0.4), M.aceroPulido, [-3, y, zo - 0.2]));   // USB
    g.add(mesh(box(1.6, 0.7, 0.4), M.aceroPulido, [0, 7.8, zo - 0.2]));         // HDMI
    g.add(mesh(box(3.0, 1.2, 0.45), M.aceroPulido, [3.6, 7.8, zo - 0.22]));     // serie
    // cara interior
    g.add(mesh(box(1.6, 1.6, 0.5), M.plasticoNegro, [8, 6.6, z + 0.55])); refs.conRedInt = [8, 6.6, z + 0.8];
    g.add(mesh(box(1.6, 1.4, 0.5), M.plasticoNegro, [-4, 8, z + 0.55])); refs.conDatosInt = [-4, 8, z + 0.8];
    // rótulos (plano visto desde atrás: la u crece hacia −x)
    const W = x1 - x0, u = (x) => ((x1 - x) / W) * 1024, v = (y) => ((y1 - y) / (y1 - y0)) * 512;
    const et = lienzo(1024, 512, (c) => {
      c.fillStyle = '#e9edf2'; c.font = '600 34px "Segoe UI", Arial'; c.textBaseline = 'middle'; c.textAlign = 'center';
      c.fillText('100–240 V~', u(8), v(4.8)); c.fillText('LAN', u(-6), v(9.6)); c.fillText('USB', u(-3), v(9.9)); c.fillText('HDMI', u(0), v(9.6)); c.fillText('SERIE', u(3.6), v(9.6));
    });
    g.add(mesh(new THREE.PlaneGeometry(W, y1 - y0), new THREE.MeshStandardMaterial({ map: et, transparent: true, alphaTest: 0.05 }), [xc, yc, z - 0.03], [0, Math.PI, 0]));
  }

  /* ================= CABLEADO INTERIOR ================= */
  {
    const g = makePart(root, 'cableado', L2([0, 0, 0], false));
    const coax = M.cable.clone(); coax.color.setHex(0x30343a);
    const rojo = M.cable.clone(); rojo.color.setHex(0xb0352b);
    const vio = M.cable.clone(); vio.color.setHex(0x6a4a8a);
    const C = refs.con;
    const fin = (p, id, dz = 0.6) => [[p[0], p[1], p[2] + dz, id], [...p, id]];
    // sonda → receptor (coaxial del canal de observación)
    cableFlex(g, [[...refs.conSondaRx, 'sonda'], [refs.conSondaRx[0] - 0.8, 5.4, ZS - 1.3, 'sonda'], [-6.5, 5.6, 3], [-9.4, 6, -5.5], ...fin(C.rf, 'receptor')], 0.2, coax, { seg: 120 });
    // canal de lock → sonda
    cableFlex(g, [...fin(C.lock, 'lock').reverse(), [-14.5, 7.6, -5], [-7.5, 6.4, 8], [refs.conSondaLk[0] - 0.8, 5.4, ZS + 1.3, 'sonda'], [...refs.conSondaLk, 'sonda']], 0.17, vio, { seg: 140 });
    // transmisor → conmutador T/R del receptor
    cableFlex(g, [...fin(C.tx, 'transmisor').reverse(), [-12, 10.6, -6.4], [-10.6, 10.6, -6.6], ...fin(C.trx, 'receptor')], 0.15, coax, { seg: 50 });
    // receptor → digitalizador
    cableFlex(g, [...fin(C.dat, 'receptor').reverse(), [-9.2, 14.4, -6.7], [-7.8, 14.4, -6.7], ...fin(C.adc, 'digitalizador')], 0.15, coax, { seg: 50 });
    // control → pantalla (por el suelo del equipo hasta el soporte del brazo, en la cara delantera)
    cableFlex(g, [...fin(C.pant, 'digitalizador').reverse(), [-6.6, 13, -5.5], [-6.4, 6, -1], [-6.0, 4.0, 4], [-5.2, 4.0, 18], [-2.4, 4.2, 28], [-0.6, 4.2, 30.2, 'chasis'], [...refs.conPant, 'chasis']], 0.18, M.cableGris, { seg: 200 });
    // control → panel trasero (datos)
    cableFlex(g, [...fin(C.red, 'digitalizador', -0.6).reverse(), [-6, 8.6, -30.6], [refs.conDatosInt[0], 8, refs.conDatosInt[2] + 0.6, 'conexiones'], [...refs.conDatosInt, 'conexiones']], 0.16, M.cableGris, { seg: 60 });
    // red: entrada IEC → fuente
    cableFlex(g, [[...refs.conRedInt, 'conexiones'], [8.6, 7.6, -31.2], [10, 7.4, -30.8], [...C.fent, 'fuente']], 0.22, M.cable, { seg: 40 });
    // fuente → control y RF
    cableFlex(g, [...fin(C.fsal, 'fuente', 0.6).reverse(), [4, 6.4, -12], [-3, 4.6, -7.4], ...fin(C.pwr, 'digitalizador')], 0.2, rojo, { seg: 120 });
    // shim → fuentes de corriente (sale por debajo de la cavidad del imán)
    cableFlex(g, [[...refs.conShim, 'shim_px'], [refs.conShim[0], refs.conShim[1] - 1.2, ZS, 'shim_px'], [1.6, 13.4, ZS], [4, 11.4, 5], [9, 11.0, -3], ...fin(C.shim, 'drivers')], 0.16, M.cableGris, { seg: 160 });
    // calefactor y sensor → termostato
    cableFlex(g, [[...refs.conCalef, 'calefactor'], [8.6, 11.0, 0], [9.1, 11.3, -4.5], ...fin(C.calef, 'control_temp')], 0.1, rojo, { seg: 80 });
    cableFlex(g, [[...refs.conSensor, 'sensor'], [6.4, 10.8, 0.5], [8.6, 12.4, -4.5], ...fin(C.sensor, 'control_temp')], 0.08, M.cableGris, { seg: 80 });
  }

  return refs;
}
