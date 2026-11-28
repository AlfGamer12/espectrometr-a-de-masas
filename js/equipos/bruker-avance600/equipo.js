// Instalación completa de un Bruker AVANCE NEO 600 con CryoProbe Prodigy: imán Ascend 600 (14,1 T, bore estándar de 54 mm) sobre
// un soporte alto con amortiguadores, torretas de helio y de nitrógeno, cambiador SampleCase sobre el imán, criosonda bajo el imán
// con su línea de transferencia al recipiente de nitrógeno líquido y su unidad de control, consola AVANCE NEO de dos bahías y puesto
// de control con TopSpin. Coordenadas de mundo en cm; eje del imán en x = z = 0. Dimensiones exteriores aproximadas.
import * as THREE from 'three';
import { M } from '../../materials.js';
import { mesh, rbox, box, cylX, cylY, cylZ, grilleTexture, plateTexture } from '../../geom.js';
import { makePart, cableFlex } from '../../parts.js';
import { buildAnalizador } from './analizador.js';
import { MAG, CUELLOS_HE, CUELLOS_N2, SOPORTE, pataXZ, CONS, MESA, PC, PC_RED, lienzo, logoBruker } from './geometria.js';

const L1 = (offset, extra = {}) => ({ level: 1, offset, mode: 'equipo', ...extra });
const rotulo = (tex, opts = {}) => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.05, roughness: 0.5, ...opts });
function franjaCurva(r, y0, y1, a0, a1, mat) {
  const g = new THREE.LatheGeometry([new THREE.Vector2(r, y0), new THREE.Vector2(r, y1)], 48, (a0 * Math.PI) / 180, ((a1 - a0) * Math.PI) / 180);
  const m = new THREE.Mesh(g, mat); m.userData.decal = true; m.receiveShadow = true; return m;
}
const arco = (cr, cy, r, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cr + r * Math.cos(a), cy + r * Math.sin(a)]; });

export function buildEquipo(root) {
  const refs = buildAnalizador(root);
  const R = MAG.R, Y0 = MAG.Y0, Y1 = MAG.Y1, RC = 3;
  const pintura = M.carcasa.clone(); pintura.color.setHex(0xe7e9ec); pintura.roughness = 0.42; pintura.clearcoat = 0.45;
  const azul = M.azulBruker.clone(); azul.color.setHex(0x1f4277);
  const blanco = M.grisClaro.clone(); blanco.color.setHex(0xeef0f2); blanco.roughness = 0.42; blanco.clearcoat = 0.35;

  /* ---------------- IMÁN ---------------- */
  {
    const g = makePart(root, 'iman', L1([0, 0, 0], { shell: true, label: 'equipo' }));
    const perfil = [[MAG.BORE + 0.05, Y0], [R - RC, Y0], ...arco(R - RC, Y0 + RC, RC, -Math.PI / 2, 0).slice(1), ...arco(R - RC, Y1 - RC, RC, 0, Math.PI / 2).slice(1)];
    g.add(mesh(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 128), pintura));
    const tapa = M.acero.clone(); tapa.side = THREE.DoubleSide;
    g.add(mesh(new THREE.LatheGeometry([new THREE.Vector2(R - RC, Y1), new THREE.Vector2(MAG.BORE, Y1)], 128), tapa));
    const bore = M.aceroOscuro.clone(); bore.side = THREE.DoubleSide;
    g.add(mesh(new THREE.LatheGeometry([new THREE.Vector2(MAG.BORE, Y1), new THREE.Vector2(MAG.BORE, Y0)], 48), bore));
    g.add(franjaCurva(R + 0.04, 210, 216, 0, 360, new THREE.MeshStandardMaterial({ color: 0x1f4277, roughness: 0.45 })));
    const marca = lienzo(1024, 640, (c) => {
      const lg = logoBruker('#1f4277'); c.drawImage(lg.image, 312, 0, 400, 200);
      c.fillStyle = '#1f4277'; c.font = '300 150px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Ascend', 512, 330);
      c.font = '600 110px Segoe UI, Arial'; c.fillStyle = '#4b5b70'; c.fillText('600', 512, 480);
    });
    g.add(franjaCurva(R + 0.05, 166, 198, 12, 50, rotulo(marca)));
    const aviso = lienzo(512, 256, (c) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(6, 6, 500, 244);
      c.fillStyle = '#111'; c.beginPath(); c.moveTo(80, 40); c.lineTo(150, 170); c.lineTo(10, 170); c.closePath(); c.fill(); c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(80, 64); c.lineTo(132, 160); c.lineTo(28, 160); c.closePath(); c.fill();
      c.fillStyle = '#111'; c.font = 'bold 54px Arial'; c.fillText('U', 62, 146); c.font = 'bold 40px Arial'; c.fillText('CAMPO MAGNÉTICO', 172, 84); c.font = '32px Arial'; c.fillText('INTENSO · no acercar', 172, 136); c.fillText('marcapasos ni hierro', 172, 180); });
    g.add(franjaCurva(R + 0.05, 140, 151, 60, 80, rotulo(aviso)));
    const placa = new THREE.MeshStandardMaterial({ map: plateTexture(['Ascend 600 · 14,1 T', 'bore 54 mm (SB)', 'Modelo didáctico', 'Explorador 3D']), metalness: 0.5, roughness: 0.4 });
    g.add(franjaCurva(R + 0.05, 110, 117, 150, 164, placa));
  }
  {
    const g = makePart(root, 'torretas', L1([0, 0, 0], { shell: true, label: 'equipo' }));
    CUELLOS_HE.forEach(([x, z], i) => {
      g.add(mesh(cylY(3.8, 1, 40), M.aceroPulido, [x, Y1 + 0.5, z]));
      g.add(mesh(cylY(2.3, 22, 40), M.acero, [x, Y1 + 12, z]));
      g.add(mesh(cylY(3.1, 1.2, 40), M.aceroPulido, [x, Y1 + 23.6, z]));
      if (i === 0) {
        g.add(mesh(cylY(1.6, 2.8, 32), M.negroBrillante, [x, Y1 + 25.6, z]));
        g.add(mesh(cylX(0.6, 2.4, 16), M.aceroPulido, [x - 3.5, Y1 + 19, z]));
        g.add(mesh(cylX(0.9, 1.2, 16), M.peekRojo, [x - 5.3, Y1 + 19, z]));
      } else {
        g.add(mesh(rbox(3.4, 2.6, 3.4, 0.4), M.aceroPulido, [x, Y1 + 25.5, z]));
        g.add(mesh(cylY(0.9, 2.2, 20), M.ledAmbar.clone(), [x, Y1 + 27.9, z]));
        g.add(mesh(cylX(0.6, 2.4, 16), M.aceroPulido, [x - 3.5, Y1 + 17, z]));
      }
    });
    for (const [x, z] of CUELLOS_N2) {
      g.add(mesh(cylY(2.8, 0.8, 32), M.aceroPulido, [x, Y1 + 0.4, z]));
      g.add(mesh(cylY(1.5, 14.2, 32), M.acero, [x, Y1 + 7.9, z]));
      g.add(mesh(cylY(1.9, 2.5, 32), M.plasticoNegro, [x, Y1 + 16.25, z]));
      g.add(mesh(cylY(1.2, 0.5, 32), M.ptfe, [x, Y1 + 17.75, z]));
      const ux = -x / Math.hypot(x, z), uz = -z / Math.hypot(x, z);
      const v = mesh(cylY(0.5, 2.2, 16), M.aceroPulido, [x + ux * 2.4, Y1 + 11, z + uz * 2.4]);
      v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ux, 0, uz)); g.add(v);
    }
    const et = lienzo(512, 128, (c) => { c.fillStyle = '#1f4277'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#fff'; c.font = '700 70px Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('He', 256, 66); });
    const en = lienzo(512, 128, (c) => { c.fillStyle = '#eef0f2'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#1f4277'; c.font = '700 70px Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N₂', 256, 66); });
    CUELLOS_HE.forEach(([x, z]) => g.add(mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshStandardMaterial({ map: et }), [x, Y1 + 8, z + 2.32])));
    for (const [x, z] of CUELLOS_N2) g.add(mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshStandardMaterial({ map: en }), [x, Y1 + 6, z + 1.52]));
  }

  /* ---------------- SOPORTE ALTO Y AMORTIGUADORES ---------------- */
  {
    const g = makePart(root, 'soporte', L1([0, 0, 0], { label: 'equipo' }));
    const an = M.anodizado.clone(); an.color.setHex(0x3e4550);
    const s = new THREE.Shape(); s.absarc(0, 0, SOPORTE.ro, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absarc(0, 0, SOPORTE.ri, 0, Math.PI * 2, true); s.holes.push(h);
    g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: Y0 - SOPORTE.y0 - 0.02, bevelEnabled: false, curveSegments: 64 }), an, [0, SOPORTE.y0, 0], [-Math.PI / 2, 0, 0]));
    const gris = M.carcasa.clone(); gris.color.setHex(0xa9afb7);
    const w = SOPORTE.pata;
    for (const a of SOPORTE.ang) {
      const [x, z] = pataXZ(a);
      const col = mesh(rbox(w, SOPORTE.y0 - 14 - 1.5, w, 0.8), gris, [x, (14 + 1.5 + SOPORTE.y0) / 2, z], [0, (a * Math.PI) / 180, 0]);
      g.add(col);
      g.add(mesh(cylY(6, 1.5, 32), M.aceroOscuro, [x, 14 + 0.75, z]));
    }
  }
  {
    const g = makePart(root, 'amortiguadores', L1([0, 0, 0], { label: 'equipo' }));
    for (const a of SOPORTE.ang) {
      const [x, z] = pataXZ(a);
      g.add(mesh(cylY(7.5, 1.5, 40), M.aceroOscuro, [x, 0.75, z]));
      g.add(mesh(cylY(6, 9.5, 40), M.carcasaOsc, [x, 1.5 + 4.75, z]));
      g.add(mesh(cylY(5.2, 2.5, 40), M.goma, [x, 11.25 + 1.25, z]));
    }
  }

  /* ---------------- CAMBIADOR DE MUESTRAS SampleCase ---------------- */
  {
    const g = makePart(root, 'samplecase', L1([0, 45, 0], { label: 'equipo' }));
    const yb = Y1 + 9;
    for (const [x, z] of [[6, 14], [6, -14], [30, 12]]) g.add(mesh(cylY(0.8, yb - Y1, 16), M.aceroPulido, [x, (Y1 + yb) / 2, z]));
    g.add(mesh(rbox(39, 1.5, 36, 0.4), M.aluminio, [14.5, yb + 0.75, 0]));
    const gris = blanco.clone(); gris.color.setHex(0xd7dbe0);
    g.add(mesh(rbox(34, 14, 34, 2.2), gris, [17, yb + 1.8 + 7, 0]));
    const yc = yb + 1.8 + 14;
    g.add(mesh(cylY(15.5, 0.6, 64), M.plasticoNegro, [17, yc + 0.3, 0]));
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, x = 17 + 12.5 * Math.cos(a), z = 12.5 * Math.sin(a);
      if (i % 5 === 3) continue;
      g.add(mesh(cylY(1.2, 1.8, 16), i % 4 ? M.ptfe : M.condensador, [x, yc + 1.5, z]));
      g.add(mesh(cylY(0.25, 4, 10), M.vidrio, [x, yc + 4.4, z]));
    }
    const tapa = M.vidrio.clone(); tapa.opacity = 0.18;
    g.add(mesh(new THREE.SphereGeometry(16, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), tapa, [17, yc + 0.6, 0]));
    g.add(mesh(rbox(7.8, 24, 6, 1.2), azul, [-4.1, yb + 1.8 + 12, 0]));
    g.add(mesh(new THREE.PlaneGeometry(6, 3), rotulo(logoBruker('#ffffff')), [-8.03, yb + 18, 0], [0, -Math.PI / 2, 0]));
    const et = lienzo(512, 96, (c) => { c.fillStyle = '#22385a'; c.font = '600 60px Segoe UI'; c.textBaseline = 'middle'; c.fillText('SampleCase', 18, 50); });
    g.add(mesh(new THREE.PlaneGeometry(14, 2.6), rotulo(et), [21, yb + 8, 17.03]));
    g.add(mesh(cylY(0.7, 1.2, 16), M.plasticoNegro, [30, yb - 0.6, -15.5]));
    const I = 'iman', SC = 'samplecase';
    const gc = makePart(root, 'cable_samplecase', L1([0, 0, 0], { info: 'cableado' }));
    cableFlex(gc, [[30, yb - 1.2, -15.5, SC], [30.4, yb - 3.5, -17.5, SC], [33, Y1 + 1.6, -22, I], [36.5, Y1 - 4, -27, I], [35.5, 120, -27.5, I], [35.5, 96, -27.5, I],
      [36, 30, -28, I], [38, 3, -29, I], [48, 0.6, -32, I], [100, 0.6, -58], ...refs.enConsola(refs.con.sc, 'servidor')], 0.3, M.cable, { seg: 360 });
  }

  /* ---------------- CONSOLA AVANCE NEO (armario de dos bahías) ---------------- */
  const { x0, x1, xm, z0, z1, y0 } = CONS, yTop = 139, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, hP = yTop - y0;
  {
    const g = makePart(root, 'consola_base', L1([0, 0, 0], { info: 'consola' }));
    for (const z of [z0 + 3, z1 - 3]) g.add(mesh(box(x1 - x0 - 1, 1.6, 1.5), M.aceroOscuro, [xc, y0 - 0.8, z]));
    for (const x of [x0 + 4, xm - 4, xm + 4, x1 - 4]) for (const z of [z0 + 6, z1 - 6]) {
      g.add(mesh(cylZ(2.4, 1.8, 24), M.plasticoNegro, [x, 2.4, z]));
      g.add(mesh(box(3, 1.4, 3), M.aceroOscuro, [x, 4.5, z]));
    }
  }
  {
    // dos puertas frontales: la izquierda con la franja azul, el logotipo y el nombre
    const g = makePart(root, 'consola_frente', L1([0, 0, 45], { info: 'consola', shell: true, label: 'equipo' }));
    for (const [a, b] of [[x0, xm], [xm, x1]]) g.add(mesh(rbox(b - a - 0.4, hP, 1.2, 0.4), blanco, [(a + b) / 2, y0 + hP / 2, z1 - 0.6]));
    const fr = lienzo(256, 1024, (c) => {
      c.fillStyle = '#1f4277'; c.fillRect(0, 0, 256, 1024);
      c.drawImage(logoBruker('#ffffff').image, 18, 40, 220, 110);
      c.save(); c.translate(150, 980); c.rotate(-Math.PI / 2); c.fillStyle = '#ffffff'; c.font = '300 84px Segoe UI, Arial'; c.textBaseline = 'middle'; c.fillText('AVANCE', 0, 0);
      c.font = '700 84px Segoe UI, Arial'; c.fillText('NEO', 330, 0); c.restore();
    });
    g.add(mesh(new THREE.PlaneGeometry(15, hP - 2), new THREE.MeshStandardMaterial({ map: fr, roughness: 0.45 }), [x0 + 8.4, y0 + hP / 2, z1 + 0.02]));
    const led = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbfe3ff, emissiveIntensity: 1.4, roughness: 0.3 });
    g.add(mesh(box(0.5, hP - 16, 0.3), led, [x0 + 16.6, y0 + hP / 2, z1 + 0.15]));
    for (const x of [xm - 5, x1 - 5]) g.add(mesh(rbox(1.6, 18, 1.4, 0.5), M.aceroPulido, [x, y0 + hP / 2, z1 + 0.7]));
  }
  {
    const g = makePart(root, 'consola_izq', L1([-35, 0, 0], { info: 'consola', shell: true }));
    g.add(mesh(rbox(1.2, hP, z1 - z0 - 2.6, 0.4), blanco, [x0 + 0.6, y0 + hP / 2, zc]));
    const vg = blanco.clone(); vg.map = grilleTexture(6, 24);
    g.add(mesh(new THREE.PlaneGeometry(30, 70), vg, [x0 - 0.02, y0 + 60, zc], [0, -Math.PI / 2, 0]));
  }
  {
    const g = makePart(root, 'consola_der', L1([35, 0, 0], { info: 'consola', shell: true }));
    g.add(mesh(rbox(1.2, hP, z1 - z0 - 2.6, 0.4), blanco, [x1 - 0.6, y0 + hP / 2, zc]));
    const vg = blanco.clone(); vg.map = grilleTexture(6, 24);
    g.add(mesh(new THREE.PlaneGeometry(30, 70), vg, [x1 + 0.02, y0 + 60, zc], [0, Math.PI / 2, 0]));
    const pl = new THREE.MeshStandardMaterial({ map: plateTexture(['AVANCE NEO · 600 MHz', '230 V~ 50/60 Hz', 'Modelo didáctico', 'Explorador 3D']), metalness: 0.5, roughness: 0.4 });
    g.add(mesh(new THREE.PlaneGeometry(9, 4.5), pl, [x1 + 0.02, y0 + 112, z1 - 14], [0, Math.PI / 2, 0]));
  }
  {
    const g = makePart(root, 'consola_trasera', L1([0, 0, -35], { info: 'consola', shell: true }));
    g.add(mesh(rbox(x1 - x0 - 0.4, hP, 1.2, 0.4), blanco, [xc, y0 + hP / 2, z0 + 0.6]));
  }
  {
    const g = makePart(root, 'consola_techo', L1([0, 35, 0], { info: 'consola', shell: true }));
    g.add(mesh(rbox(x1 - x0, 1.4, z1 - z0, 0.4), blanco, [xc, yTop + 0.7, zc]));
    const vg = blanco.clone(); vg.map = grilleTexture(24, 6);
    for (const x of [(x0 + xm) / 2, (xm + x1) / 2]) g.add(mesh(new THREE.PlaneGeometry(40, 30), vg, [x, yTop + 1.42, zc], [-Math.PI / 2, 0, 0]));
  }

  /* ---------------- PUESTO DE CONTROL ---------------- */
  {
    const g = makePart(root, 'estacion', L1([-25, 0, 30], { label: 'equipo' }));
    const { x0: a, x1: b, z0: c, z1: d, y } = MESA, mx = (a + b) / 2;
    g.add(mesh(rbox(b - a, 3, d - c, 0.6), M.grisClaro, [mx, y - 1.5, (c + d) / 2]));
    for (const x of [a + 3, b - 3]) for (const z of [c + 3, d - 3]) g.add(mesh(box(3, y - 3, 3), M.aluminio, [x, (y - 3) / 2, z]));
    g.add(mesh(rbox(PC.w, PC.h, PC.d, 1), M.plasticoNegro, [PC.x, PC.y, PC.z]));
    g.add(mesh(cylZ(0.6, 1.2, 16), M.aceroPulido, [PC_RED[0], PC_RED[1], PC_RED[2] + 0.6]));
    // monitor con TopSpin: espectro de ¹³C{¹H} de la 4-fenilbutan-2-ona
    const xm2 = mx - 5, zm = c + 12;
    g.add(mesh(rbox(16, 1.2, 12, 0.4), M.carcasaOsc, [xm2, y + 0.6, zm]));
    g.add(mesh(rbox(4, 20, 2.4, 0.6), M.carcasaOsc, [xm2, y + 11, zm - 2]));
    g.add(mesh(rbox(64, 38, 2, 0.6), M.plasticoNegro, [xm2, y + 34, zm - 0.6]));
    const pant = lienzo(1024, 600, (k) => {
      k.fillStyle = '#f3f5f8'; k.fillRect(0, 0, 1024, 600); k.fillStyle = '#26405f'; k.fillRect(0, 0, 1024, 40);
      k.fillStyle = '#fff'; k.font = '600 20px Segoe UI'; k.fillText('TopSpin · C13CPD · 4-fenilbutan-2-ona en CDCl₃ · CryoProbe Prodigy', 16, 27);
      k.fillStyle = '#e3e8ee'; k.fillRect(0, 40, 200, 560); k.fillStyle = '#26405f'; k.font = '16px Segoe UI';
      ['Acquire', 'Process', 'Analyse', 'Lock: CDCl3', 'Probe: CPP BBO', 'NS = 256', 'D1 = 2 s', 'O2P: 4 ppm'].forEach((s, i) => k.fillText(s, 16, 80 + i * 32));
      const X = (ppm) => 220 + ((220 - ppm) / 220) * 780;
      k.strokeStyle = '#1d4fa0'; k.lineWidth = 1.4; k.beginPath(); k.moveTo(220, 540);
      const picos = [[208.0, 0.35], [141.0, 0.4], [128.5, 1], [128.3, 0.95], [126.1, 0.6], [77.16, 0.5], [45.2, 0.8], [30.1, 0.75], [29.7, 0.8]];
      for (let i = 0; i <= 780; i++) {
        const ppm = 220 - (i / 780) * 220; let v = 0.006 * Math.sin(i * 1.7) * Math.cos(i * 0.31);
        for (const [d0, hh] of picos) { if (d0 === 77.16) { for (const dd of [-0.21, 0, 0.21]) v += (hh / (1 + ((ppm - d0 - dd) / 0.05) ** 2)); } else v += hh / (1 + ((ppm - d0) / 0.06) ** 2); }
        k.lineTo(220 + i, 540 - v * 420);
      }
      k.stroke(); k.fillStyle = '#4a5566'; k.font = '15px Segoe UI'; for (let p = 0; p <= 220; p += 20) k.fillText(String(p), X(p) - 10, 568);
    });
    g.add(mesh(new THREE.PlaneGeometry(61, 35), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveIntensity: 0.75, emissiveMap: pant }), [xm2, y + 34, zm + 0.42]));
    g.add(mesh(rbox(44, 1.2, 14, 0.4), M.carcasaOsc, [xm2, y + 0.6, zm + 20]));
    g.add(mesh(rbox(6, 1.2, 9, 0.6), M.carcasaOsc, [xm2 + 30, y + 0.6, zm + 20]));
    // red: ordenador → servidor de adquisición (rodea el recipiente de nitrógeno por delante)
    const [px, py, pz] = PC_RED, K = 'consola_base', E = 'estacion';
    const gr = makePart(root, 'cable_red', L1([0, 0, 0], { info: 'cableado' }));
    cableFlex(gr, [[px, py, pz, E], [px, py, pz - 3, E], [px + 2, 4, pz - 7, E], [-112, 0.5, 58, E], [-60, 0.5, 92], [60, 0.5, 92], [140, 0.5, 30], [166, 0.5, 6, K], [166, 0.9, -8, K],
      ...refs.enConsola(refs.con.red, 'servidor')], 0.25, M.cableGris, { seg: 320 });
  }

  refs.update = () => {};
  return refs;
}
