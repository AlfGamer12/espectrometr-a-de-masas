// Instalación completa de un JEOL JNM-ECZ400S/L1: imán superconductor 400YH (criostato de acero inoxidable pulido, 795 mm de
// diámetro, bore de 54 mm) sobre tres patas negras y una placa base triangular, cambiador de muestras de acceso fácil (64 posiciones)
// con su columna y su arco de transferencia, preamplificador junto al imán, consola compacta de la serie S (ECZ Luminous) con la
// unidad auxiliar a su lado y puesto de control con Delta. Coordenadas de mundo en cm; eje del imán en x = z = 0.
// Aspecto tomado de las fotografías de JEOL; alturas, posiciones relativas y la forma del cambiador son aproximadas.
import * as THREE from 'three';
import { M } from '../../materials.js';
import { mesh, rbox, box, cylX, cylY, cylZ, grilleTexture, plateTexture } from '../../geom.js';
import { makePart, cableFlex } from '../../parts.js';
import { buildAnalizador } from './analizador.js';
import { MAG, CUELLOS_HE, CUELLOS_N2, SOPORTE, angXZ, ASC, CONS, MESA, PC, PC_RED, lienzo, dibujaLogoJEOL } from './geometria.js';

const L1 = (offset, extra = {}) => ({ level: 1, offset, mode: 'equipo', ...extra });
const rotulo = (tex, opts = {}) => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.05, roughness: 0.5, ...opts });
/** Franja curva pegada al cilindro del criostato (rótulos): radio r, alturas y0–y1, ángulos a0–a1 en grados (desde +z hacia +x). */
function franjaCurva(r, y0, y1, a0, a1, mat) {
  const g = new THREE.LatheGeometry([new THREE.Vector2(r, y0), new THREE.Vector2(r, y1)], 48, (a0 * Math.PI) / 180, ((a1 - a0) * Math.PI) / 180);
  const m = new THREE.Mesh(g, mat); m.userData.decal = true; m.receiveShadow = true; return m;
}
const arco = (cr, cy, r, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cr + r * Math.cos(a), cy + r * Math.sin(a)]; });

export function buildEquipo(root) {
  const refs = buildAnalizador(root);
  const R = MAG.R, Y0 = MAG.Y0, Y1 = MAG.Y1, RC = 4;
  // acero inoxidable pulido con un ligero cepillado vertical
  const cep = lienzo(512, 64, (c, w, h) => { c.fillStyle = '#bfc4ca'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const x = Math.random() * w; c.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '90,96,104'},${0.05 + Math.random() * 0.08})`; c.fillRect(x, 0, 1 + Math.random() * 2, h); } });
  cep.wrapS = THREE.RepeatWrapping; cep.repeat.set(3, 1);
  const inox = M.aceroPulido.clone(); inox.map = cep; inox.color.setHex(0xffffff); inox.roughness = 0.26; inox.metalness = 0.55;
  const blanco = M.grisClaro.clone(); blanco.color.setHex(0xf1f2f0); blanco.roughness = 0.42; blanco.clearcoat = 0.35;
  const negro = M.anodizado.clone(); negro.color.setHex(0x26282c); negro.roughness = 0.55;

  /* ---------------- IMÁN 400YH (vaso exterior del criostato) ---------------- */
  {
    const g = makePart(root, 'iman', L1([0, 0, 0], { shell: true, label: 'equipo' }));
    const perfil = [[MAG.BORE + 0.05, Y0], [R - RC, Y0], ...arco(R - RC, Y0 + RC, RC, -Math.PI / 2, 0).slice(1), ...arco(R - RC, Y1 - RC, RC, 0, Math.PI / 2).slice(1)];
    g.add(mesh(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 128), inox));
    const tapa = inox.clone(); tapa.side = THREE.DoubleSide;
    g.add(mesh(new THREE.LatheGeometry([new THREE.Vector2(R - RC, Y1), new THREE.Vector2(MAG.BORE, Y1)], 128), tapa));
    const bore = M.aceroOscuro.clone(); bore.side = THREE.DoubleSide;
    g.add(mesh(new THREE.LatheGeometry([new THREE.Vector2(MAG.BORE, Y1), new THREE.Vector2(MAG.BORE, Y0)], 48), bore));
    // placa negra frontal con el emblema y el modelo del imán
    const placa = lienzo(512, 1024, (c) => {
      c.fillStyle = '#121315'; c.fillRect(0, 0, 512, 1024);
      dibujaLogoJEOL(c, 256, 380, 260, '#ffffff');
      c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.strokeRect(120, 700, 272, 120);
      c.fillStyle = '#ffffff'; c.font = '700 84px Arial, Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('400YH', 256, 762);
    });
    g.add(franjaCurva(R + 0.05, 118, 160, -15, 15, new THREE.MeshStandardMaterial({ map: placa, roughness: 0.4 })));
    const aviso = lienzo(512, 256, (c) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(6, 6, 500, 244);
      c.fillStyle = '#111'; c.beginPath(); c.moveTo(80, 40); c.lineTo(150, 170); c.lineTo(10, 170); c.closePath(); c.fill(); c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(80, 64); c.lineTo(132, 160); c.lineTo(28, 160); c.closePath(); c.fill();
      c.fillStyle = '#111'; c.font = 'bold 54px Arial'; c.fillText('U', 62, 146); c.font = 'bold 40px Arial'; c.fillText('CAMPO MAGNÉTICO', 172, 84); c.font = '32px Arial'; c.fillText('INTENSO · no acercar', 172, 136); c.fillText('marcapasos ni hierro', 172, 180); });
    g.add(franjaCurva(R + 0.05, 92, 101, -62, -40, rotulo(aviso)));
    const pl = new THREE.MeshStandardMaterial({ map: plateTexture(['400YH · 9,39 T', 'bore 54 mm', 'Modelo didáctico', 'Explorador 3D']), metalness: 0.5, roughness: 0.4 });
    g.add(franjaCurva(R + 0.05, 84, 90, 150, 165, pl));
  }
  {
    // torretas: dos de helio (llenado, salida de gas y válvulas de sobrepresión) y dos de nitrógeno
    const g = makePart(root, 'torretas', L1([0, 0, 0], { shell: true, label: 'equipo' }));
    CUELLOS_HE.forEach(([x, z], i) => {
      g.add(mesh(cylY(3.4, 1, 40), M.aceroPulido, [x, Y1 + 0.5, z]));
      g.add(mesh(cylY(2.0, 24, 40), M.acero, [x, Y1 + 13, z]));
      g.add(mesh(cylY(2.8, 1.2, 40), M.aceroPulido, [x, Y1 + 25.6, z]));
      g.add(mesh(cylY(1.3, 4, 24), M.aceroPulido, [x, Y1 + 28.2, z]));
      g.add(mesh(cylX(0.6, 6, 16), M.aceroPulido, [x + (i ? 3 : -3), Y1 + 22, z]));
      if (i === 0) {
        g.add(mesh(cylY(1.6, 2.4, 32), M.negroBrillante, [x, Y1 + 31.4, z]));                    // puerto de llenado de helio, tapado
        g.add(mesh(cylY(0.9, 1.6, 16), M.peekRojo, [x - 6.2, Y1 + 22, z]));
      } else {
        g.add(mesh(rbox(3.2, 2.6, 3.2, 0.4), M.aceroPulido, [x, Y1 + 31.5, z]));               // bloque de válvulas
        g.add(mesh(cylY(0.9, 2.2, 20), M.ledAmbar.clone(), [x, Y1 + 33.9, z]));                // válvula de sobrepresión (quench)
        g.add(mesh(cylY(0.35, 16, 12), M.aceroPulido, [x + 6.2, Y1 + 28, z]));                  // varilla del indicador de nivel
        g.add(mesh(cylY(0.8, 1.6, 16), M.negroBrillante, [x + 6.2, Y1 + 36.8, z]));
      }
    });
    for (const [x, z] of CUELLOS_N2) {
      g.add(mesh(cylY(2.6, 0.8, 32), M.aceroPulido, [x, Y1 + 0.4, z]));
      g.add(mesh(cylY(1.5, 13, 32), M.acero, [x, Y1 + 7.3, z]));
      g.add(mesh(cylY(1.9, 2.5, 32), M.plasticoNegro, [x, Y1 + 15.05, z]));
      g.add(mesh(cylY(1.2, 0.5, 32), M.ptfe, [x, Y1 + 16.55, z]));
    }
    const et = lienzo(512, 128, (c) => { c.fillStyle = '#121315'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#fff'; c.font = '700 70px Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('He', 256, 66); });
    const en = lienzo(512, 128, (c) => { c.fillStyle = '#f1f2f0'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#121315'; c.font = '700 70px Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N₂', 256, 66); });
    CUELLOS_HE.forEach(([x, z]) => g.add(mesh(new THREE.PlaneGeometry(3.0, 0.8), new THREE.MeshStandardMaterial({ map: et }), [x, Y1 + 9, z + 2.02])));
    for (const [x, z] of CUELLOS_N2) g.add(mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshStandardMaterial({ map: en }), [x, Y1 + 6, z + 1.52]));
  }

  /* ---------------- SOPORTE Y PLATAFORMA ---------------- */
  {
    // aro bajo el criostato y tres patas de sección cuadrada
    const g = makePart(root, 'soporte', L1([0, 0, 0], { label: 'equipo' }));
    const [ri, ro, a0, a1] = SOPORTE.aro;
    const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(h);
    g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: a1 - a0, bevelEnabled: false, curveSegments: 64 }), negro, [0, a0, 0], [-Math.PI / 2, 0, 0]));
    const t = SOPORTE.placa.t, L = SOPORTE.lado;
    for (const a of SOPORTE.ang) {
      const [x, z] = angXZ(a, SOPORTE.rPata);
      g.add(mesh(box(L, a0 - t - 1.2, L), negro, [x, (a0 + t + 1.2) / 2, z], [0, (a * Math.PI) / 180, 0]));
    }
  }
  {
    // plataforma antivibración: placa base triangular con apoyos elásticos bajo las patas y patas niveladoras en las esquinas
    const g = makePart(root, 'plataforma', L1([0, -2, 0], { label: 'equipo' }));
    const { r, t } = SOPORTE.placa, rc = 7;
    const s = new THREE.Shape();
    const V = SOPORTE.ang.map((a) => angXZ(a, r)).map(([x, z]) => [x, -z]);
    V.forEach(([x, y], i) => {
      const [px, py] = V[(i + 2) % 3], [nx, ny] = V[(i + 1) % 3];
      const d1 = Math.hypot(px - x, py - y), d2 = Math.hypot(nx - x, ny - y);
      const a = [x + ((px - x) / d1) * rc, y + ((py - y) / d1) * rc], b = [x + ((nx - x) / d2) * rc, y + ((ny - y) / d2) * rc];
      if (i === 0) s.moveTo(a[0], a[1]); else s.lineTo(a[0], a[1]);
      s.quadraticCurveTo(x, y, b[0], b[1]);
    });
    s.closePath();
    g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 12 }), negro, [0, 0, 0], [-Math.PI / 2, 0, 0]));
    for (const a of SOPORTE.ang) {
      const [x, z] = angXZ(a, SOPORTE.rPata);
      g.add(mesh(cylY(4.6, 1.2, 32), M.goma, [x, t + 0.6, z]));                         // apoyo elástico bajo cada pata
      const [ex, ez] = angXZ(a, r - 7.5);
      g.add(mesh(cylY(2.4, 1.6, 24), M.aceroPulido, [ex, t + 0.8, ez]));                // pata niveladora
      g.add(mesh(cylY(0.9, 1.4, 16), M.aceroPulido, [ex, t + 2.3, ez]));
    }
  }

  /* ---------------- CAMBIADOR DE MUESTRAS DE ACCESO FÁCIL (64 posiciones) ---------------- */
  {
    const g = makePart(root, 'asc', L1([30, 0, 30], { label: 'equipo' }));
    const [cx, cz] = ASC.c, yb = ASC.y0, yt = ASC.y1;
    const gris = blanco.clone(); gris.color.setHex(0xe4e6e8);
    g.add(mesh(rbox(ASC.w, yt - yb, ASC.d, 2.0), gris, [cx, (yb + yt) / 2, cz]));
    // carrusel a la altura de la cintura bajo una tapa
    const [kx, kz, kr] = ASC.car;
    g.add(mesh(cylY(kr, 6, 64), blanco, [kx, yt + 3, kz]));
    g.add(mesh(cylY(kr - 0.6, 0.6, 64), M.plasticoNegro, [kx, yt + 6.3, kz]));
    for (const [rr, n] of [[kr - 1.6, 24], [kr - 4.2, 16]]) for (let i = 0; i < n; i++) {
      if (i % 7 === 3) continue;                                                     // posiciones vacías
      const a = (i / n) * Math.PI * 2, x = kx + rr * Math.cos(a), z = kz + rr * Math.sin(a);
      g.add(mesh(cylY(0.34, 3.2, 10), M.vidrio, [x, yt + 8.2, z]));
      g.add(mesh(cylY(0.4, 0.8, 10), i % 4 ? M.peekBeige : M.condensador, [x, yt + 10.2, z]));
    }
    // columna de transferencia junto al imán y arco que lleva el tubo hasta la boca del elevador
    const [qx, qz] = ASC.col;
    g.add(mesh(rbox(7, ASC.yTop - yt, 7, 1.2), blanco, [qx, (yt + ASC.yTop) / 2, qz]));
    const curva = new THREE.CatmullRomCurve3([[qx, ASC.yTop - 3, qz], [qx * 0.85, ASC.yArco + 4.5, qz * 0.85], [qx * 0.35, ASC.yArco + 4, qz * 0.35], [0, ASC.yArco, 0], [0, 192.4, 0]].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const arcoG = new THREE.BufferGeometry(); arcoG.copy(new THREE.TubeGeometry(curva, 80, 1.9, 24, false));   // tipo genérico: pieza rígida
    g.add(mesh(arcoG, blanco));
    g.add(mesh(cylY(2.6, 2, 32), M.aluminio, [0, 191, 0]));                            // adaptador sobre el collar del elevador
    // brazo de sujeción a la pata delantera derecha (60°)
    const [lx, lz] = angXZ(60, SOPORTE.rPata), xa = lx + SOPORTE.lado / 2, xb = cx - ASC.w / 2;
    g.add(mesh(box(xb - xa, 4, 4), M.aluminio, [(xa + xb) / 2, 62, lz]));
    const et = lienzo(512, 96, (c) => { c.fillStyle = '#2a3340'; c.font = '600 56px Segoe UI'; c.textBaseline = 'middle'; c.fillText('Auto Sample Changer', 12, 50); });
    g.add(mesh(new THREE.PlaneGeometry(16, 3), rotulo(et), [cx, yb + 20, cz + ASC.d / 2 + 0.02]));
    const pan = lienzo(256, 128, (c) => { c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#7fd7ff'; c.font = '30px Consolas, monospace'; c.fillText('POS 12', 20, 50); c.fillText('READY', 20, 96); });
    g.add(mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveIntensity: 0.7, emissiveMap: pan }), [cx + 6, yb + 9, cz + ASC.d / 2 + 0.02]));
    // cable de control de la base del cambiador
    g.add(mesh(cylY(0.7, 1.2, 16), M.plasticoNegro, [cx - 10, yb - 0.6, cz + 10]));
    const gc = makePart(root, 'cable_asc', L1([0, 0, 0], { info: 'cableado' }));
    const AS = 'asc', K = 'consola_base';
    cableFlex(gc, [[cx - 10, yb - 1.2, cz + 10, AS], [cx - 10, yb - 4, cz + 10.5, AS], [cx - 12, 20, cz + 14], [cx - 14, 0.9, cz + 16], [-60, 0.9, 42], [-120, 0.9, 22], [-170, 0.9, 20],
      [-181, 0.9, 5, K], [-181, 0.9, -48, K], [-181, 2.2, -56.2, K], [-181, 4.6, -55.0, K], [-181, 72, -55.0, K], [-181, 76, -53.6, 'sts'], [...refs.con.asc, 'sts']], 0.3, M.cable, { seg: 360 });
  }

  /* ---------------- CONSOLA ECZ LUMINOUS, SERIE S ---------------- */
  const { x0, x1, z0, z1, y0 } = CONS, yTop = CONS.y1 - 1.4, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, hP = yTop - y0;
  {
    const g = makePart(root, 'consola_base', L1([0, 0, 0], { info: 'consola' }));
    for (const z of [z0 + 2.2, z1 - 2.2]) g.add(mesh(box(x1 - x0 - 1, 1.6, 1.5), M.aceroOscuro, [xc, y0 - 0.8, z]));
    for (const x of [x0 + 4, x1 - 4]) for (const z of [z0 + 6, z1 - 6]) g.add(mesh(cylZ(1.4, 1.4, 20), M.plasticoNegro, [x, 1.4, z]));
  }
  {
    // puerta frontal blanca: hoja estrecha a la izquierda, hoja principal con el emblema arriba a la derecha
    const g = makePart(root, 'consola_frente', L1([0, 0, 40], { info: 'consola', shell: true, label: 'equipo' }));
    g.add(mesh(rbox(x1 - x0 - 0.4, hP, 1.2, 0.4), blanco, [xc, y0 + hP / 2, z1 - 0.6]));
    const fr = lienzo(512, 820, (c) => {
      c.fillStyle = '#f1f2f0'; c.fillRect(0, 0, 512, 820);
      c.fillStyle = '#d3d6da'; c.fillRect(118, 0, 5, 820);                               // junta entre hojas
      c.fillStyle = '#b9bec4'; c.fillRect(470, 300, 10, 150);                             // tirador
      dibujaLogoJEOL(c, 440, 74, 58, '#1d4f91');
      c.fillStyle = '#5a6470'; c.font = '300 30px Segoe UI'; c.textAlign = 'right'; c.fillText('ECZ Luminous', 490, 150);
    });
    g.add(mesh(new THREE.PlaneGeometry(x1 - x0 - 1.4, hP - 1.4), new THREE.MeshStandardMaterial({ map: fr, roughness: 0.45 }), [xc, y0 + hP / 2, z1 + 0.02]));
  }
  {
    const g = makePart(root, 'consola_izq', L1([-35, 0, 0], { info: 'consola', shell: true }));
    g.add(mesh(rbox(1.2, hP, z1 - z0 - 2.6, 0.4), blanco, [x0 + 0.6, y0 + hP / 2, zc]));
    const vg = blanco.clone(); vg.map = grilleTexture(6, 20);
    g.add(mesh(new THREE.PlaneGeometry(26, 40), vg, [x0 - 0.02, y0 + 36, zc - 10], [0, -Math.PI / 2, 0]));
  }
  {
    const g = makePart(root, 'consola_der', L1([0, 40, 0], { info: 'consola', shell: true }));
    g.add(mesh(rbox(1.2, hP, z1 - z0 - 2.6, 0.4), blanco, [x1 - 0.6, y0 + hP / 2, zc]));
    const vg = blanco.clone(); vg.map = grilleTexture(6, 20);
    g.add(mesh(new THREE.PlaneGeometry(26, 40), vg, [x1 + 0.02, y0 + 36, zc - 10], [0, Math.PI / 2, 0]));
    const pl = new THREE.MeshStandardMaterial({ map: plateTexture(['JNM-ECZ400S/L1', '400 MHz · serie S', 'Modelo didáctico', 'Explorador 3D']), metalness: 0.5, roughness: 0.4 });
    g.add(mesh(new THREE.PlaneGeometry(9, 4.5), pl, [x1 + 0.02, y0 + 70, z0 + 12], [0, Math.PI / 2, 0]));
  }
  {
    const g = makePart(root, 'consola_trasera', L1([0, 0, -35], { info: 'consola', shell: true }));
    g.add(mesh(rbox(x1 - x0 - 0.4, hP, 1.2, 0.4), blanco, [xc, y0 + hP / 2, z0 + 0.6]));
  }
  {
    const g = makePart(root, 'consola_techo', L1([0, 30, 0], { info: 'consola', shell: true }));
    g.add(mesh(rbox(x1 - x0, 1.4, z1 - z0, 0.4), blanco, [xc, yTop + 0.7, zc]));
  }

  /* ---------------- PUESTO DE CONTROL CON DELTA ---------------- */
  {
    const g = makePart(root, 'estacion', L1([25, 0, 30], { label: 'equipo' }));
    const { x0: a, x1: b, z0: c, z1: d, y } = MESA, mx = (a + b) / 2;
    g.add(mesh(rbox(b - a, 3, d - c, 0.6), M.grisClaro, [mx, y - 1.5, (c + d) / 2]));
    for (const x of [a + 3, b - 3]) for (const z of [c + 3, d - 3]) g.add(mesh(box(3, y - 3, 3), M.aluminio, [x, (y - 3) / 2, z]));
    g.add(mesh(rbox(PC.w, PC.h, PC.d, 1), M.plasticoNegro, [PC.x, PC.y, PC.z]));
    g.add(mesh(cylZ(0.6, 1.2, 16), M.aceroPulido, [PC_RED[0], PC_RED[1], PC_RED[2] + 0.6]));
    // monitor con Delta: espectro de ¹H del 4-fluorotolueno (dobletes por el acoplamiento H–F)
    const xm = mx - 8, zm = c + 12;
    g.add(mesh(rbox(16, 1.2, 12, 0.4), M.carcasaOsc, [xm, y + 0.6, zm]));
    g.add(mesh(rbox(4, 20, 2.4, 0.6), M.carcasaOsc, [xm, y + 11, zm - 2]));
    g.add(mesh(rbox(64, 38, 2, 0.6), M.plasticoNegro, [xm, y + 34, zm - 0.6]));
    const pant = lienzo(1024, 600, (k) => {
      k.fillStyle = '#eef1f5'; k.fillRect(0, 0, 1024, 600); k.fillStyle = '#2c3e57'; k.fillRect(0, 0, 1024, 40);
      k.fillStyle = '#fff'; k.font = '600 20px Segoe UI'; k.fillText('Delta · 1D Processor · 4-fluorotolueno, ¹H (399,78 MHz), CDCl₃', 16, 27);
      k.fillStyle = '#dde3ea'; k.fillRect(0, 40, 190, 560); k.fillStyle = '#2c3e57'; k.font = '16px Segoe UI';
      ['Spectrometer', 'Experiment', 'Auto Tune: HF', 'Lock: CDCl3', 'Shim: gradient', 'scans = 8', 'relax = 4 s'].forEach((s, i) => k.fillText(s, 14, 80 + i * 32));
      const X = (ppm) => 210 + ((7.6 - ppm) / 7.8) * 790;
      const L = [];
      for (const [d, n, ls] of [[7.10, 2, [[-8.5 / 2 - 5.5 / 2, 1], [-8.5 / 2 + 5.5 / 2, 1], [8.5 / 2 - 5.5 / 2, 1], [8.5 / 2 + 5.5 / 2, 1]]],
        [6.94, 2, [[-8.7, 1], [0, 2], [8.7, 1]]], [2.31, 3, [[0, 1]]], [7.26, 0.12, [[0, 1]]], [0, 0.4, [[0, 1]]]]) {
        const tot = ls.reduce((s, l) => s + l[1], 0); for (const [o, w] of ls) L.push([d + o / 400, (n * w) / tot]);
      }
      k.strokeStyle = '#1d4f91'; k.lineWidth = 1.4; k.beginPath(); k.moveTo(210, 540);
      for (let i = 0; i <= 790; i++) { const p = 7.6 - (i / 790) * 7.8; let v = 0; for (const [d, a] of L) v += a / (1 + ((p - d) / 0.004) ** 2); k.lineTo(210 + i, 540 - Math.min(460, v * 140)); }
      k.stroke(); k.fillStyle = '#4a5566'; k.font = '15px Segoe UI'; for (let p = 0; p <= 7; p++) k.fillText(String(p), X(p) - 4, 568);
    });
    g.add(mesh(new THREE.PlaneGeometry(61, 35), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveIntensity: 0.75, emissiveMap: pant }), [xm, y + 34, zm + 0.42]));
    g.add(mesh(rbox(44, 1.2, 14, 0.4), M.carcasaOsc, [xm, y + 0.6, zm + 20]));
    g.add(mesh(rbox(6, 1.2, 9, 0.6), M.carcasaOsc, [xm + 30, y + 0.6, zm + 20]));
    // red: ordenador → STS de la consola (rodea el imán por detrás)
    const [px, py, pz] = PC_RED, K = 'consola_base', E = 'estacion';
    const gr = makePart(root, 'cable_red', L1([0, 0, 0], { info: 'cableado' }));
    cableFlex(gr, [[px, py, pz, E], [px, py, pz - 3, E], [px - 2, 4, pz - 7, E], [150, 0.5, 10], [80, 0.5, -60], [-60, 0.5, -84], [-171, 0.5, -76, K],
      ...refs.enConsola(refs.con.red, 'sts').map((p) => (p.length === 3 ? [...p, K] : p))], 0.25, M.cableGris, { seg: 320 });
  }

  refs.update = () => {};
  return refs;
}
