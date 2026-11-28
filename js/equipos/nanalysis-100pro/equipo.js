// Equipo completo Nanalysis 100PRO según las fotografías del fabricante: cuerpo alargado y facetado con los costados gris oscuro,
// una banda superior blanca que baja por el chaflán delantero, la torreta del puerto de muestra en lo alto, tiras luminosas verdes en
// las aristas superiores, rejillas blancas en la parte baja delantera de los costados, el rótulo vertical «nanalysis 100» y la pantalla
// táctil de 15,6″ en un brazo articulado delante del cuerpo. Medidas del fabricante con la pantalla: 43,2 × 38,74 × 81,28 cm.
// El panel de conexiones trasero y la placa de características son aproximados.
import * as THREE from 'three';
import { M } from '../../materials.js';
import { mesh, rbox, box, cylX, cylY, plateTexture } from '../../geom.js';
import { makePart, cableFlex } from '../../parts.js';
import { buildAnalizador } from './analizador.js';
import { SECC, ALTO, ZS, TORRETA, CONEX, PANT, lienzo, dibujaLogo } from './geometria.js';

const L1 = (offset, extra = {}) => ({ level: 1, offset, mode: 'equipo', ...extra });

/* ---------------- piel facetada del cuerpo ---------------- */
/** Malla de cuadriláteros entre las secciones i0…i1; pA(s) y pB(s) dan los dos bordes [x, y, z] de la tira en cada sección.
 *  La normal sale según el orden (A_i, A_i+1, B_i): con inv = true se invierte. */
function tira(pA, pB, i0, i1, mat, inv = false) {
  const pos = [], uv = [];
  const zs = SECC.map((s) => s.z), L = zs[i0] - zs[i1];
  for (let i = i0; i < i1; i++) {
    const s0 = SECC[i], s1 = SECC[i + 1], A0 = pA(s0), A1 = pA(s1), B0 = pB(s0), B1 = pB(s1);
    const u0 = (zs[i0] - s0.z) / L, u1 = (zs[i0] - s1.z) / L;
    const t1 = inv ? [A0, B0, A1] : [A0, A1, B0], t2 = inv ? [B0, B1, A1] : [B0, A1, B1];
    const uv1 = inv ? [[u0, 0], [u0, 1], [u1, 0]] : [[u0, 0], [u1, 0], [u0, 1]], uv2 = inv ? [[u0, 1], [u1, 1], [u1, 0]] : [[u0, 1], [u1, 0], [u1, 1]];
    for (const p of [...t1, ...t2]) pos.push(...p);
    for (const q of [...uv1, ...uv2]) uv.push(...q);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true;
  return m;
}
const vert = (k, s, lado = 1) => [lado * s.p[k][0], s.p[k][1], s.z];

/** Cuadrilátero pegado a la faceta k–k+1 de un costado (zona plana entre las secciones 1 y 2), de zA (delante) a zB, y de la
 *  fracción v0 a v1 de la arista. La u crece hacia la derecha del que mira el costado desde fuera. */
function calco(k, lado, zA, zB, v0, v1, mat, off = 0.035) {
  const s = SECC[1], [xa, ya] = s.p[k], [xb, yb] = s.p[k + 1];
  const ex = xb - xa, ey = yb - ya, l = Math.hypot(ex, ey), nx = ey / l, ny = -ex / l;   // normal exterior (costado derecho)
  const P = (z, v) => [lado * (xa + ex * v + nx * off), ya + ey * v + ny * off, z];
  const A = P(zA, v0), B = P(zB, v0), Cq = P(zB, v1), D = P(zA, v1);
  // costado derecho: la derecha del observador es −z (de zA a zB); costado izquierdo: +z
  const [p0, p1, p2, p3] = lado > 0 ? [A, B, Cq, D] : [B, A, D, Cq];
  const g = new THREE.BufferGeometry();
  const pos = [...p0, ...p1, ...p2, ...p0, ...p2, ...p3];
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.userData.decal = true; m.receiveShadow = true;
  return m;
}
const decal = (tex, extra = {}) => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.04, roughness: 0.5, side: THREE.DoubleSide, ...extra });

/** Pantalla del programa del equipo: barra superior, botón verde de medida y barra de estado (rótulos en español). */
function texPrograma() {
  return lienzo(1280, 800, (k, W, H) => {
    k.fillStyle = '#f4f5f6'; k.fillRect(0, 0, W, H);
    k.fillStyle = '#e4e7ea'; k.fillRect(0, 0, W, 74);
    dibujaLogo(k, 22, 14, 0.62, '#4a4f56');
    k.textBaseline = 'middle'; k.font = '600 24px "Segoe UI", Arial';
    [['Estado', '#5bb446'], ['Resultados', '#f0a020'], ['Ajustes', '#7a8490'], ['Ayuda', '#2f74c0']].forEach(([t, c], i) => {
      const x = 430 + i * 170; k.fillStyle = c; k.beginPath(); k.arc(x, 37, 13, 0, Math.PI * 2); k.fill(); k.fillStyle = '#2b3138'; k.fillText(t, x + 22, 38);
    });
    k.fillStyle = '#c0392b'; k.beginPath(); k.arc(W - 120, 37, 14, 0, Math.PI * 2); k.fill(); k.fillStyle = '#2b3138'; k.fillText('Parar', W - 98, 38);
    // botón principal
    k.fillStyle = '#6dbb3c'; k.beginPath(); k.roundRect(W / 2 - 150, 230, 300, 200, 22); k.fill();
    k.fillStyle = '#ffffff'; k.font = '600 92px "Segoe UI", Arial'; k.textAlign = 'center'; k.fillText('Medir', W / 2, 332);
    k.fillStyle = '#f08a24'; k.beginPath(); k.roundRect(W / 2 - 170, 460, 340, 54, 10); k.fill();
    k.fillStyle = '#ffffff'; k.font = '600 26px "Segoe UI", Arial'; k.fillText('Ajustes del experimento', W / 2, 488);
    // barra de estado
    k.fillStyle = '#e9ecef'; k.fillRect(0, H - 150, W, 150);
    [['Núcleo observado', '¹H'], ['Núcleo de lock', '²H'], ['Disolvente', 'CDCl₃'], ['Experimento', '1D'], ['Cola', '0 en espera'], ['Lock', 'enganchado']].forEach(([a, b], i) => {
      const x = 20 + i * 208; k.fillStyle = '#ffffff'; k.fillRect(x, H - 136, 196, 120);
      k.fillStyle = '#5a6472'; k.font = '600 21px "Segoe UI", Arial'; k.fillText(a, x + 98, H - 106);
      k.fillStyle = '#1f2630'; k.font = '24px "Segoe UI", Arial'; k.fillText(b, x + 98, H - 62);
    });
    k.textAlign = 'left';
  });
}
/** Rótulo vertical «nanalysis 100» del costado (se lee de abajo arriba). */
function texRotulo() {
  return lienzo(512, 1536, (c, w, h) => {
    c.save(); c.translate(w * 0.45, h - 40); c.rotate(-Math.PI / 2);
    c.fillStyle = '#e9ecef'; c.font = '600 230px "Segoe UI", Arial'; c.textBaseline = 'alphabetic'; c.fillText('nanalysis', 0, 0);
    c.restore();
    c.save(); c.translate(w * 0.92, h - 120); c.rotate(-Math.PI / 2);
    c.fillStyle = '#e9ecef'; c.font = '300 170px "Segoe UI", Arial'; c.fillText('100', 0, 0);
    c.restore();
  });
}
/** Rejilla blanca con lamas inclinadas (hueco hexagonal de la parte baja delantera de los costados). */
function texRejilla() {
  return lienzo(1024, 512, (c, w, h) => {
    const P = [[60, 40], [w - 140, 40], [w - 30, h / 2], [w - 140, h - 40], [60, h - 40], [20, h / 2]];
    c.fillStyle = '#eceff1'; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
    c.strokeStyle = '#b9c0c6'; c.lineWidth = 6; c.stroke();
    c.save(); c.clip(); c.strokeStyle = '#c9cfd4'; c.lineWidth = 9;
    for (let x = w - 300; x < w; x += 34) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x - 60, h - 40); c.stroke(); }
    c.restore();
  });
}

export function buildEquipo(root) {
  const refs = buildAnalizador(root);
  const grisOsc = M.carcasa.clone(); grisOsc.color.setHex(0x3a3e44); grisOsc.metalness = 0.25; grisOsc.roughness = 0.42; grisOsc.clearcoat = 0.35; grisOsc.clearcoatRoughness = 0.3; grisOsc.side = THREE.DoubleSide;
  const blanco = M.carcasa.clone(); blanco.color.setHex(0xeef0f2); blanco.metalness = 0.15; blanco.roughness = 0.3; blanco.clearcoat = 0.8; blanco.clearcoatRoughness = 0.15; blanco.side = THREE.DoubleSide;
  const plata = M.plata.clone(); plata.side = THREE.DoubleSide;
  const N = SECC.length - 1;

  /* ---------------- COSTADOS ---------------- */
  for (const lado of [1, -1]) {
    const id = lado > 0 ? 'lateral_der' : 'lateral_izq';
    const g = makePart(root, id, L1([26 * lado, 0, 0], { info: 'carcasa', shell: true, label: lado > 0 ? 'equipo' : null }));
    for (let k = 0; k < 3; k++) g.add(tira((s) => vert(k, s, lado), (s) => vert(k + 1, s, lado), 0, N, grisOsc, lado < 0));
    // rótulo vertical cerca del frente y rejilla en la faceta baja
    g.add(calco(1, lado, 23.6, 17.6, 0.08, 0.98, decal(texRotulo())));
    g.add(calco(0, lado, 21.5, 5.5, 0.12, 0.95, decal(texRejilla(), { roughness: 0.6 })));
    // tira luminosa verde en la faceta alta, junto a la torreta
    const led = makePart(g, lado > 0 ? 'led_der' : 'led_izq', L1([0, 0, 0], { info: 'indicador', label: lado > 0 ? 'equipo' : null }));
    const luz = new THREE.MeshStandardMaterial({ color: 0x8dffb0, emissive: 0x39ff7a, emissiveIntensity: 1.4, roughness: 0.3, side: THREE.DoubleSide });
    const tiraLuz = calco(2, lado, 22, 9, 0.86, 0.91, luz, 0.05); tiraLuz.userData.decal = true;
    led.add(tiraLuz);
    if (lado > 0) refs.led = tiraLuz;
  }

  /* ---------------- BANDA SUPERIOR Y TORRETA ---------------- */
  let gCub;
  {
    gCub = makePart(root, 'cubierta', L1([0, 22, 0], { info: 'carcasa', shell: true }));
    gCub.add(tira((s) => vert(3, s, 1), (s) => vert(3, s, -1), 0, 2, blanco));
    gCub.add(tira((s) => vert(3, s, 1), (s) => vert(3, s, -1), 2, N, grisOsc));
  }
  {
    const g = makePart(gCub, 'torreta', L1([0, 7, 0], { info: 'tapa', shell: true, label: 'equipo' }));
    const { r, y0, y1 } = TORRETA;
    const perfil = [[r, y0], [r, y1 - 0.5], [r - 0.15, y1 - 0.15], [r - 0.5, y1], [3.3, y1], [3.1, y1 - 0.05]];
    const tapa = M.grisClaro.clone(); tapa.color.setHex(0xd2d6da); tapa.metalness = 0.4; tapa.roughness = 0.35; tapa.side = THREE.DoubleSide;
    g.add(mesh(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 72), tapa, [0, 0, ZS]));
    // embudo metálico que lleva el tubo al orificio
    const emb = [[3.1, y1 - 0.05], [0.6, y1 - 1.3], [0.55, y0 + 0.2]];
    const met = M.aceroPulido.clone(); met.side = THREE.DoubleSide;
    g.add(mesh(new THREE.LatheGeometry(emb.map(([a, b]) => new THREE.Vector2(a, b)), 64), met, [0, 0, ZS]));
    g.add(mesh(new THREE.TorusGeometry(3.2, 0.1, 10, 64), M.aceroPulido, [0, y1 - 0.02, ZS], [Math.PI / 2, 0, 0]));
  }

  /* ---------------- CARA DELANTERA ---------------- */
  {
    const g = makePart(root, 'frente', L1([0, 0, 14], { info: 'carcasa', shell: true }));
    const s = SECC[0], der = s.p, izq = [...der].reverse().map(([x, y]) => [-x, y]);
    const sh = new THREE.Shape([...der, ...izq].map(([x, y]) => new THREE.Vector2(x, y)));
    g.add(mesh(new THREE.ShapeGeometry(sh), plata, [0, 0, s.z]));
    // huecos blancos con lamas en las esquinas inferiores
    const rej = decal(texRejilla(), { roughness: 0.6 });
    for (const lado of [1, -1]) {
      const p = mesh(new THREE.PlaneGeometry(8, 7), rej, [lado * 12.6, 7.2, s.z + 0.03]);
      if (lado < 0) p.scale.x = -1;
      g.add(p);
    }
  }

  /* ---------------- CARA TRASERA ---------------- */
  {
    const g = makePart(root, 'trasera', L1([0, 0, -20], { info: 'carcasa', shell: true }));
    const s = SECC[N], der = s.p, izq = [...der].reverse().map(([x, y]) => [-x, y]);
    const sh = new THREE.Shape([...der, ...izq].map(([x, y]) => new THREE.Vector2(x, y)));
    // hueco del panel de conexiones (la cara se gira 180°: x → −x)
    const h = new THREE.Path(); const { x0, x1, y0, y1 } = CONEX;
    h.moveTo(-x1, y0); h.lineTo(-x0, y0); h.lineTo(-x0, y1); h.lineTo(-x1, y1); h.lineTo(-x1, y0); sh.holes.push(h);
    g.add(mesh(new THREE.ShapeGeometry(sh), grisOsc, [0, 0, s.z], [0, Math.PI, 0]));
    const placa = decal(plateTexture(['Nanalysis-100 · 100PRO', '100–240 V~ · 50–60 Hz', 'Modelo didáctico', 'Explorador 3D']), { metalness: 0.4, roughness: 0.4, transparent: false });
    g.add(mesh(new THREE.PlaneGeometry(7, 3.6), placa, [-13, 16.5, s.z - 0.03], [0, Math.PI, 0]));
  }

  /* ---------------- PANTALLA TÁCTIL EN SU BRAZO ---------------- */
  {
    const g = makePart(root, 'pantalla', L1([0, 4, 30], { info: 'pantalla', label: 'equipo' }));
    const [cx, cy, cz] = PANT.c, th = PANT.incl;
    const p = new THREE.Group(); p.position.set(cx, cy, cz); p.rotation.x = -th; g.add(p);
    const marco = M.negroBrillante.clone();
    p.add(mesh(rbox(PANT.w, PANT.h, PANT.t, 0.45), marco, [0, 0, 0]));
    p.add(mesh(rbox(PANT.w - 0.6, PANT.h - 0.6, 0.3, 0.12), M.aceroPulido, [0, 0, -PANT.t / 2 - 0.1]));
    const tx = texPrograma();
    p.add(mesh(new THREE.PlaneGeometry(34.4, 19.4), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveIntensity: 0.85, emissiveMap: tx, roughness: 0.2 }), [0, 0.6, PANT.t / 2 + 0.01]));
    p.add(mesh(box(10, 10, 1.6), M.aceroOscuro, [0, -1, -PANT.t / 2 - 0.25 - 0.8]));   // soporte VESA
    // brazo: soporte en la cara delantera, dos tramos y articulaciones
    const zf = SECC[0].z, base = [0, 7.5, zf + 0.9], codo = [0, 12.5, 39.5];
    const bisagra = [cx, cy - (PANT.t / 2 + 1.85) * Math.sin(th), cz - (PANT.t / 2 + 1.85) * Math.cos(th)];
    g.add(mesh(box(6, 6, 1.0), M.aceroPulido, [0, 7.5, zf + 0.6]));
    const tramo = (a, b, w) => {
      const dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dy, dz);
      g.add(mesh(box(w, L, 1.2), M.aceroPulido, [0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [Math.atan2(dz, dy), 0, 0]));
    };
    tramo([0, base[1], base[2] + 0.6], codo, 2.4);
    tramo(codo, bisagra, 2.0);
    for (const q of [codo, bisagra]) g.add(mesh(cylX(0.9, 3.0, 24), M.aceroOscuro, q));
  }

  /* ---------------- CABLE DE RED ---------------- */
  {
    const g = makePart(root, 'cable_red', L1([0, 0, 0], { info: 'cables' }));
    const [x, y, z] = refs.conRedExt, C = 'conexiones';
    cableFlex(g, [[x, y, z, C], [x, y, z - 1.4, C], [x + 0.6, 3.4, z - 4.5], [x + 1.5, 0.45, z - 10], [x + 3, 0.45, z - 20], [x + 5, 0.45, z - 32]], 0.34, M.cable, { seg: 160 });
  }

  refs.update = () => {};
  return refs;
}
