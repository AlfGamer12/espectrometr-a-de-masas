// Equipo completo Magritek Spinsolve 80 Carbon según las fotografías del fabricante: cuerpo de planta ovalada con los paneles
// laterales gris oscuro satinado, una banda vertical plateada en la esquina delantera izquierda con el indicador luminoso verde,
// zócalo plateado, tapa gris clara con un disco central y el puerto de la muestra, rejilla de ventilación en la parte alta trasera
// derecha y el rótulo «Spinsolve 80 · Carbon» con el logotipo de Magritek en el frontal. Medidas exteriores del fabricante
// (58 × 43 × 40 cm); el panel de conexiones trasero y el portátil con el programa Spinsolve son aproximados.
import * as THREE from 'three';
import { M } from '../../materials.js';
import { mesh, rbox, box, cylX, cylY, cylZ, plateTexture, screws } from '../../geom.js';
import { makePart, cableFlex } from '../../parts.js';
import { buildAnalizador } from './analizador.js';
import { CAJA, PORTATIL, contorno, se, lienzo, dibujaLogo, dibujaSpinsolve } from './geometria.js';

const L1 = (offset, extra = {}) => ({ level: 1, offset, mode: 'equipo', ...extra });
const { a: A, b: B, T, yZ, yT, H } = CAJA;

/** Tramo de pared (chapa de espesor T) entre los parámetros t0 y t1 (grados), de y0 a y1. Extruido a lo largo de y. */
export function bandaPared(t0, t1, y0, y1, mat, { a = A, b = B, t = T } = {}) {
  const ext = contorno(t0, t1, a, b, 80), int = contorno(t0, t1, a - t, b - t, 80).reverse();
  return extruidoPlanta([...ext, ...int], y0, y1 - y0, mat);
}
/** Extrusión vertical de un contorno de planta [[x, z]…]. El contorno se gira −θ y la malla +θ alrededor de y: la pieza queda
 *  en su sitio, pero sus cajas envolventes no se toman por caras coplanares de las piezas vecinas en la herramienta de inspección. */
const TH = 0.08;
export function extruidoPlanta(P, y0, h, mat, huecos = [], opts = {}) {
  const c = Math.cos(TH), s = Math.sin(TH), rot = ([x, z]) => [x * c - z * s, x * s + z * c];   // giro −θ (convención de Three)
  const sh = new THREE.Shape(P.map((p) => { const [x, z] = rot(p); return new THREE.Vector2(x, -z); }));
  for (const hh of huecos) sh.holes.push(new THREE.Path(hh.map((p) => { const [x, z] = rot(p); return new THREE.Vector2(x, -z); })));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 4, ...opts });
  const g = new THREE.Group(); g.rotation.y = TH;
  g.add(mesh(geo, mat, [0, y0, 0], [-Math.PI / 2, 0, 0]));
  return g;
}
/** Rótulo curvo pegado a la pared exterior: tramo t0–t1 (grados), alturas y0–y1. La u crece al leer desde fuera. */
export function franjaPared(t0, t1, y0, y1, mat, off = 0.03) {
  const N = 60, P = contorno(t1, t0, A + off, B + off, N);          // de t1 a t0: de izquierda a derecha visto desde fuera
  const L = [0]; for (let i = 1; i <= N; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const pos = [], uv = [], idx = [];
  P.forEach(([x, z], i) => { pos.push(x, y0, z, x, y1, z); const u = L[i] / L[N]; uv.push(u, 0, u, 1); });
  for (let i = 0; i < N; i++) { const k = 2 * i; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.userData.decal = true; m.receiveShadow = true;
  return { m, largo: L[N] };
}
/** Normal exterior de la superelipse en el parámetro t (grados). */
function normal(tg) {
  const [x, z] = se((tg * Math.PI) / 180), n = CAJA.n;
  const nx = (n * Math.abs(x) ** (n - 1) * Math.sign(x)) / A ** n, nz = (n * Math.abs(z) ** (n - 1) * Math.sign(z)) / B ** n;
  const l = Math.hypot(nx, nz); return [nx / l, nz / l];
}
const decal = (tex, extra = {}) => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.04, roughness: 0.5, side: THREE.DoubleSide, ...extra });

/** Pantalla del programa Spinsolve: barra roja, parámetros del protocolo y espectro de ¹H del acetato de etilo a 80 MHz. */
function texPrograma() {
  return lienzo(1024, 660, (k, W, Hh) => {
    k.fillStyle = '#fbfbfc'; k.fillRect(0, 0, W, Hh);
    k.fillStyle = '#b5161d'; k.fillRect(0, 0, W, 58);
    k.fillStyle = '#fff'; k.font = '600 22px "Segoe UI", Arial'; k.textBaseline = 'middle';
    k.fillText('MENU', 18, 30); k.fillText('PROTON', 120, 30);
    k.textAlign = 'right'; k.font = '500 17px "Segoe UI", Arial'; k.fillText('Spinsolve · 80 MHz · conectado', W - 20, 30); k.textAlign = 'left';
    k.fillStyle = '#eef0f3'; k.fillRect(0, 58, 280, Hh - 58);
    k.fillStyle = '#2b3340'; k.font = '600 19px "Segoe UI", Arial'; k.fillText('1D PROTON', 18, 92);
    k.font = '16px "Segoe UI", Arial';
    [['Muestra', 'acetato de etilo'], ['Disolvente', 'CDCl3'], ['Scans', '16'], ['Acq. time', '6,4 s'], ['Rep. time', '10 s'], ['Pulse angle', '90°'], ['Lock', 'externo · OK'], ['Shim', 'automático']]
      .forEach(([a, b], i) => { k.fillStyle = '#5a6472'; k.fillText(a, 18, 130 + i * 32); k.fillStyle = '#1f2630'; k.fillText(b, 140, 130 + i * 32); });
    k.fillStyle = '#b5161d'; k.beginPath(); k.roundRect(18, 410, 240, 42, 6); k.fill();
    k.fillStyle = '#fff'; k.font = '600 18px "Segoe UI", Arial'; k.textAlign = 'center'; k.fillText('START', 138, 432); k.textAlign = 'left';
    // espectro a 80 MHz: los multipletes ocupan más ppm que a 400 MHz
    const x0 = 310, x1 = W - 24, yb = Hh - 70, X = (p) => x0 + ((8 - p) / 8.5) * (x1 - x0);
    k.strokeStyle = '#c9ced6'; k.lineWidth = 1; k.beginPath(); k.moveTo(x0, yb); k.lineTo(x1, yb); k.stroke();
    k.fillStyle = '#5a6472'; k.font = '15px "Segoe UI", Arial'; k.textAlign = 'center';
    for (let p = 0; p <= 8; p++) k.fillText(String(p), X(p), yb + 22);
    k.fillText('ppm', x1 - 14, yb + 44);
    const picos = [[4.12, 2, [1, 3, 3, 1]], [2.05, 3, [1]], [1.26, 3, [1, 2, 1]], [7.26, 0.06, [1]], [0, 0.15, [1]]];
    k.strokeStyle = '#c2185b'; k.lineWidth = 1.5; k.beginPath();
    for (let i = 0; i <= x1 - x0; i++) {
      const p = 8 - (i / (x1 - x0)) * 8.5; let v = 0;
      for (const [d, n, co] of picos) { const s = co.reduce((a, b) => a + b, 0); co.forEach((w, j) => { const dd = d + ((j - (co.length - 1) / 2) * 7.1) / 80; v += ((n * w) / s) / (1 + ((p - dd) / 0.012) ** 2); }); }
      const y = yb - Math.min(1, v / 3.2) * (yb - 90);
      i ? k.lineTo(x0 + i, y) : k.moveTo(x0, y);
    }
    k.stroke();
    k.fillStyle = '#2b3340'; k.font = '600 17px "Segoe UI", Arial'; k.textAlign = 'left'; k.fillText('Espectro · 80 MHz', x0, 84);
  });
}

export function buildEquipo(root) {
  const refs = buildAnalizador(root);
  const gris = M.carcasa.clone(); gris.color.setHex(0x868a8f); gris.roughness = 0.42; gris.metalness = 0.25; gris.clearcoat = 0.5; gris.clearcoatRoughness = 0.3;
  const plata = M.carcasa.clone(); plata.color.setHex(0xd4d7db); plata.metalness = 0.35; plata.roughness = 0.35; plata.clearcoat = 0.6;
  const tapaMat = M.carcasa.clone(); tapaMat.color.setHex(0xaeb2b8); tapaMat.metalness = 0.3; tapaMat.roughness = 0.45; tapaMat.clearcoat = 0.4;
  const oscuro = M.carcasaOsc.clone(); oscuro.color.setHex(0x3a3d42);

  /* ---------------- ZÓCALO Y PATAS ---------------- */
  {
    const g = makePart(root, 'zocalo', L1([0, 0, 0], { info: 'carcasa' }));
    const k = CAJA.zocalo, P = contorno(0, 360, A - k, B - k, 120).slice(0, -1);
    g.add(extruidoPlanta(P, 0.6, yZ - 0.6, plata));
    for (const [x, z] of [[-21, -12], [21, -12], [-21, 12], [21, 12]]) g.add(mesh(cylY(1.5, 0.6, 24), M.goma, [x, 0.3, z]));
  }

  /* ---------------- PANELES LATERALES ---------------- */
  {
    // frente: panel gris con el rótulo y el logotipo
    const g = makePart(root, 'panel_frontal', L1([0, 0, 30], { info: 'carcasa', shell: true, label: 'equipo' }));
    g.add(bandaPared(20, 128, yZ, yT, gris));
    const t0 = 48, t1 = 125, y0 = 4.5, y1 = 17;
    const prov = franjaPared(t0, t1, y0, y1, null);
    const asp = prov.largo / (y1 - y0), Wc = 2048, Hc = Math.round(Wc / asp);
    const tex = lienzo(Wc, Hc, (c, w, h) => {
      const ux = (cm) => (cm / prov.largo) * w, vy = (yy) => h - ((yy - y0) / (y1 - y0)) * h;   // cm → píxeles
      const xs = ux(2.2), ytxt = vy(8.0);
      const ancho = dibujaSpinsolve(c, xs, ytxt, ux(3.0), '#f4f6f8');
      c.fillStyle = '#f4f6f8'; c.font = `500 ${ux(3.0)}px "Segoe UI", Arial`; c.textBaseline = 'alphabetic'; c.fillText(' 80', xs + ancho, ytxt);
      c.fillRect(xs - ux(1), vy(7.2), ux(27), Math.max(3, ux(0.14)));
      c.font = `500 ${ux(1.25)}px "Segoe UI", Arial`; c.fillText('Carbon', xs + ux(11.5), vy(5.4));
      dibujaLogo(c, ux(29.5), vy(15.6), ux(11.5) / 370, '#eef1f4');
    });
    g.add(franjaPared(t0, t1, y0, y1, decal(tex)).m);
  }
  let gBanda;
  {
    // banda plateada de la esquina delantera izquierda, con el indicador de estado
    gBanda = makePart(root, 'banda', L1([-16, 0, 14], { info: 'carcasa', shell: true }));
    gBanda.add(bandaPared(128, 150, yZ, yT, plata));
    const mini = lienzo(512, 128, (c) => { dibujaLogo(c, 20, 10, 0.34, '#7c838c'); });
    gBanda.add(franjaPared(129, 143, 3.0, 4.6, decal(mini)).m);
  }
  {
    const g = makePart(gBanda, 'led', L1([0, 0, 0], { info: 'indicador', label: 'equipo' }));
    const tc = 133, [x, z] = se((tc * Math.PI) / 180), [nx, nz] = normal(tc);
    const anillo = mesh(new THREE.TorusGeometry(0.55, 0.09, 10, 32), M.aceroPulido, [x + nx * 0.06, 6.4, z + nz * 0.06]);
    const luz = new THREE.MeshStandardMaterial({ color: 0x8dffb0, emissive: 0x39ff7a, emissiveIntensity: 1.3, roughness: 0.3 });
    const disco = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 24), luz, [x + nx * 0.05, 6.4, z + nz * 0.05]);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0, nz));
    disco.quaternion.copy(q);
    anillo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(nx, 0, nz));
    g.add(anillo, disco);
    refs.led = disco;
  }
  {
    // trasera: la mayor parte del contorno (los dos extremos y la cara posterior), con la rejilla y la placa de características;
    // abajo deja libre el hueco del panel de conexiones
    const g = makePart(root, 'panel_trasero', L1([0, 0, -32], { info: 'carcasa', shell: true }));
    g.add(bandaPared(150, 380, 11, yT, gris));
    g.add(bandaPared(150, 258, yZ, 11, gris));
    g.add(bandaPared(282, 380, yZ, 11, gris));
    const rej = lienzo(1024, 512, (c, w, h) => {
      c.fillStyle = '#26292d';
      for (let j = 0; j < 14; j++) for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(18 + i * 33.5 + (j % 2) * 16, 18 + j * 34, 11, 0, Math.PI * 2); c.fill(); }
    });
    g.add(franjaPared(295, 322, 28, 36.6, decal(rej, { roughness: 0.7 })).m);
    const placa = decal(plateTexture(['Spinsolve 80 Carbon', '100–240 V~ 50/60 Hz · < 40 W', 'Modelo didáctico', 'Explorador 3D']), { metalness: 0.4, roughness: 0.4, transparent: false });
    g.add(franjaPared(232, 250, 14, 18.5, placa).m);
  }

  /* ---------------- TAPA Y PUERTO DE LA MUESTRA ---------------- */
  {
    const g = makePart(root, 'tapa', L1([0, 26, 0], { info: 'tapa', shell: true, label: 'equipo' }));
    const bv = 0.3, P = contorno(0, 360, A - 0.15, B - 0.15, 120).slice(0, -1);
    const s = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
    const h = new THREE.Path(); h.absarc(0, 0, 0.95, 0, Math.PI * 2, true); s.holes.push(h);
    const geo = new THREE.ExtrudeGeometry(s, { depth: H - yT - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 3, curveSegments: 24 });
    g.add(mesh(geo, tapaMat, [0, yT + bv, 0], [-Math.PI / 2, 0, 0]));
    // disco central ligeramente realzado, con cuatro tornillos y el orificio de la muestra
    const d = new THREE.Shape(); d.absarc(0, 0, 8.5, 0, Math.PI * 2, false);
    const dh = new THREE.Path(); dh.absarc(0, 0, 1.0, 0, Math.PI * 2, true); d.holes.push(dh);
    const disco = M.aceroPulido.clone(); disco.roughness = 0.3;
    g.add(mesh(new THREE.ExtrudeGeometry(d, { depth: 0.22, bevelEnabled: false, curveSegments: 64 }), disco, [0, H, 0], [-Math.PI / 2, 0, 0]));
    g.add(mesh(new THREE.TorusGeometry(1.15, 0.12, 10, 40), M.aceroPulido, [0, H + 0.24, 0], [Math.PI / 2, 0, 0]));
    screws(g, M.tornillo, M.tornilloNegro, 0.28, 'y', [45, 135, 225, 315].map((a) => [6.6 * Math.cos((a * Math.PI) / 180), H + 0.22, 6.6 * Math.sin((a * Math.PI) / 180)]));
  }

  /* ---------------- PORTÁTIL CON EL PROGRAMA SPINSOLVE ---------------- */
  {
    const g = makePart(root, 'portatil', L1([14, 0, 10], { info: 'ordenador', label: 'equipo' }));
    const { x0, x1, z0, z1, h } = PORTATIL, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
    const casco = M.carcasaOsc.clone(); casco.color.setHex(0x2c3036);
    g.add(mesh(rbox(x1 - x0, h, z1 - z0, 0.5), casco, [xc, h / 2, zc]));
    const tecl = lienzo(1024, 512, (c, w, hh) => {
      c.fillStyle = '#1b1e22'; c.fillRect(0, 0, w, hh);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { c.fillStyle = '#3a3f46'; c.beginPath(); c.roundRect(40 + i * 67, 30 + j * 62, 58, 52, 6); c.fill(); }
      c.fillStyle = '#30353c'; c.beginPath(); c.roundRect(380, 350, 260, 140, 10); c.fill();
    });
    g.add(mesh(new THREE.PlaneGeometry(x1 - x0 - 3, z1 - z0 - 4), new THREE.MeshStandardMaterial({ map: tecl, roughness: 0.6 }), [xc, h + 0.01, zc + 1.4], [-Math.PI / 2, 0, 0]));
    // pantalla abierta unos 105°, con la bisagra en el borde trasero
    const p = new THREE.Group(); p.position.set(xc, h, z0 + 0.4); p.rotation.x = -0.26; g.add(p);
    p.add(mesh(rbox(x1 - x0, 22, 0.8, 0.4), casco, [0, 11, 0]));
    const tx = texPrograma();
    p.add(mesh(new THREE.PlaneGeometry(x1 - x0 - 2.2, 20), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveIntensity: 0.8, emissiveMap: tx, roughness: 0.25 }), [0, 11.2, 0.41]));
    // puerto del cable de datos en el costado izquierdo
    g.add(mesh(box(0.4, 0.6, 1.2), M.plasticoNegro, [x0 + 0.05, 0.95, 2]));
    refs.puertoPC = [x0 - 0.15, 0.95, 2];
  }

  /* ---------------- CABLES EXTERIORES ---------------- */
  {
    const g = makePart(root, 'cable_datos', L1([0, 0, 0], { info: 'cables' }));
    const [ux, uy, uz] = refs.conDatosExt, [px, py, pz] = refs.puertoPC, C = 'conexiones', P = 'portatil';
    cableFlex(g, [[ux, uy, uz, C], [ux, uy, uz - 1.8, C], [ux + 1.2, 2.6, -27.5], [12, 0.45, -30.5], [30, 0.45, -24], [33.2, 0.45, -8], [33.6, 0.6, 0.5, P], [px - 0.6, py, pz, P], [px, py, pz, P]],
      0.24, M.cableGris, { seg: 240 });
  }
  {
    const g = makePart(root, 'cable_red', L1([0, 0, 0], { info: 'cables' }));
    const [x, y, z] = refs.conRedExt, C = 'conexiones';
    cableFlex(g, [[x, y, z, C], [x, y, z - 2.2, C], [x - 1.5, 2.2, -29], [-9, 0.45, -36], [-16, 0.45, -48], [-21, 0.45, -60]], 0.34, M.cable, { seg: 160 });
  }

  refs.update = () => {};
  return refs;
}
