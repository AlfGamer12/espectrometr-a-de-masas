// RMN: prueba de sustitución para clasificar dos H de un CH₂. Se reemplaza Ha y, aparte, Hb por un grupo de prueba Z y se comparan
// los productos: idénticos → homotópicos (CH₂Cl₂); enantiómeros → enantiotópicos (CH₂ del etanol); diastereómeros → diastereotópicos
// (CH₂ del 2-butanol, contiguo a un estereocentro). Proyección con cuñas: Ha hacia el observador, Hb hacia atrás.
import { tramo, suave } from '../dibujo.js';

const CASOS = [
  { mol: 'CH₂Cl₂', a: 'Cl', b: 'Cl', rel: 'idénticas', tipo: 'homotópicos', res: 'equivalentes siempre', col: 'ok' },
  { mol: 'CH₃–CH₂–OH (etanol)', a: 'CH₃', b: 'OH', rel: 'enantiómeros (imágenes especulares)', tipo: 'enantiotópicos', res: 'equivalentes en disolventes aquirales', col: 'acento' },
  { mol: 'CH₃–CH(OH)–CH₂–CH₃ (2-butanol)', a: 'CH₃', b: 'C*H(OH)CH₃', rel: 'diastereómeros', tipo: 'diastereotópicos', res: 'en general, δ distintos', col: 'mal' },
];

export default function crear() {
  const D = 6.4, dur = CASOS.length * D + 4.5;

  /** Carbono central con dos sustituyentes en el plano (arriba) y dos H: cuña (izquierda abajo) y discontinuo (derecha abajo). */
  function centro(g, x, y, s1, s2, hA, hB, { alpha = 1, esp = false, marca = '' } = {}) {
    const C = g.C, e = esp ? -1 : 1;
    const p1 = [x - 44 * e, y - 30], p2 = [x + 44 * e, y - 30], pa = [x - 34 * e, y + 38], pb = [x + 34 * e, y + 38];
    g.linea([[x, y], p1], { color: C.metalOsc, lw: 2, alpha }); g.linea([[x, y], p2], { color: C.metalOsc, lw: 2, alpha });
    // cuña
    const n = [-(pa[1] - y), pa[0] - x], L = Math.hypot(...n);
    g.linea([[x, y], [pa[0] + (n[0] / L) * 5, pa[1] + (n[1] / L) * 5], [pa[0] - (n[0] / L) * 5, pa[1] - (n[1] / L) * 5]], { fill: C.metalOsc, alpha, cerrar: true });
    // discontinuo
    for (let i = 1; i <= 6; i++) { const f = i / 6, cx = x + (pb[0] - x) * f, cy = y + (pb[1] - y) * f, h = 1 + f * 4, nx = -(pb[1] - y) / L, ny = (pb[0] - x) / L; g.linea([[cx - nx * h, cy - ny * h], [cx + nx * h, cy + ny * h]], { color: C.metalOsc, lw: 1.3, alpha }); }
    g.circulo(x, y, 7, { fill: C.metalOsc, alpha });
    const etiqueta = (pt, txt, col) => g.texto(txt, pt[0] + (pt[0] < x ? -6 : 6), pt[1] + (pt[1] > y ? 10 : -8), { size: 11, color: col, weight: 700, align: pt[0] < x ? 'right' : 'left', alpha });
    etiqueta(p1, s1, C.texto); etiqueta(p2, s2, C.texto);
    etiqueta(pa, hA, hA === 'Z' ? C.foton : C.ion); etiqueta(pb, hB, hB === 'Z' ? C.foton : C.anion);
    if (marca) g.texto(marca, x, y + 70, { size: 10.5, color: C.texto2, weight: 600, align: 'center', alpha });
  }

  return {
    titulo: 'Prueba de sustitución: homotópicos, enantiotópicos y diastereotópicos',
    dur,
    fases: [
      { t: 0, texto: 'Prueba de sustitución: se reemplaza Ha por un grupo de prueba Z y, por separado, Hb por Z. En el CH₂Cl₂ se obtiene dos veces la misma molécula: Ha y Hb son homotópicos y siempre equivalentes.' },
      { t: D, texto: 'En el CH₂ del etanol, los dos productos son imágenes especulares no superponibles (enantiómeros): Ha y Hb son enantiotópicos. En un entorno aquiral, como los disolventes habituales, tienen el mismo δ.' },
      { t: 2 * D, texto: 'En el 2-butanol, el CH₂ está junto a un estereocentro (C*). Los dos productos son diastereómeros: Ha y Hb son diastereotópicos y, en general, tienen δ distintos y se acoplan entre sí.' },
      { t: 3 * D, texto: 'Resumen: idénticos → homotópicos; enantiómeros → enantiotópicos (equivalentes en medio aquiral); diastereómeros → diastereotópicos (no equivalentes).' },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      const i = Math.floor(t / D);
      if (i < CASOS.length) {
        const cs = CASOS[i], tl = t - i * D;
        const k1 = suave(tramo(tl, 1.0, 2.0)), k2 = suave(tramo(tl, 3.2, 4.2));
        g.texto(cs.mol, 320, 32, { size: 13, color: C.texto, weight: 700, align: 'center' });
        centro(g, 320, 100, cs.a, cs.b, 'Ha', 'Hb');
        // productos
        if (k1 > 0) {
          g.flecha(290, 150, 190, 186, { color: C.tenue, lw: 1.4, alpha: k1 }); g.flecha(350, 150, 450, 186, { color: C.tenue, lw: 1.4, alpha: k1 });
          g.texto('Ha → Z', 222, 160, { size: 10.5, color: C.foton, weight: 700, align: 'center', alpha: k1 });
          g.texto('Hb → Z', 418, 160, { size: 10.5, color: C.foton, weight: 700, align: 'center', alpha: k1 });
          centro(g, 160, 238, cs.a, cs.b, 'Z', 'Hb', { alpha: k1 });
          // en el etanol, el segundo producto se dibuja como imagen especular del primero (es su enantiómero)
          if (i === 1) centro(g, 480, 238, cs.a, cs.b, 'Z', 'Ha', { alpha: k1, esp: true });
          else centro(g, 480, 238, cs.a, cs.b, 'Ha', 'Z', { alpha: k1 });
        }
        if (k2 > 0) {
          if (i === 1) { g.linea([[320, 196], [320, 312]], { color: C.acento, lw: 1.5, dash: [5, 4], alpha: k2 }); g.texto('espejo', 326, 204, { size: 9.5, color: C.acento, alpha: k2 }); }
          const col = C[cs.col];
          g.rotulo(`Productos ${cs.rel}`, 320, 322, { size: 11, color: col, alpha: k2 });
          g.rotulo(`Ha y Hb: ${cs.tipo} · ${cs.res}`, 320, 342, { size: 11, color: col, alpha: k2 });
        }
      } else {
        const k = suave(tramo(t, 3 * D, 3 * D + 1));
        g.texto('Resultado de la sustitución', 320, 36, { size: 13, color: C.texto, weight: 700, align: 'center', alpha: k });
        CASOS.forEach((cs, j) => {
          const y = 86 + j * 86, col = C[cs.col];
          g.rect(40, y - 30, 560, 70, { fill: C.vacio, r: 8, alpha: k });
          g.texto(cs.rel.split(' (')[0], 60, y - 6, { size: 13, color: col, weight: 700, alpha: k });
          g.texto('→', 250, y - 6, { size: 14, color: C.tenue, alpha: k });
          g.texto(cs.tipo, 280, y - 6, { size: 13, color: col, weight: 700, alpha: k });
          g.texto(cs.res, 280, y + 16, { size: 11, color: C.texto2, alpha: k });
          g.texto(`ej.: ${cs.mol.split(' (')[0]}`, 60, y + 16, { size: 10.5, color: C.tenue, alpha: k });
        });
      }
    },
  };
}
