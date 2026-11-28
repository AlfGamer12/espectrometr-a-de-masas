// RMN: el imán JEOL 400YH («Year Hold»). Corte esquemático del criostato (vacío, nitrógeno a 77 K, pantalla, helio a 4,2 K,
// solenoide superconductor, crioshims y bore de 54 mm); consumo de criógenos a lo largo de un año (helio ≥ 365 días, nitrógeno
// ≥ 14 días); deriva del campo en modo persistente (≤ 4 Hz/h) y su corrección con el lock; línea de 5 G a 0,5 m del eje.
// Datos: JEOL (365 días, 795 mm) y ficha del 400YH de West Virginia University (9,39 T, 54 mm, 4 Hz/h, 0,5 m, 14 días).
// Parámetros: p.B (T, 9,39).
import { tramo, suave, lerp, clamp } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear(p = {}) {
  const B = p.B || 9.39;
  const T1 = 5.5, T2 = 11.5, T3 = 17, dur = 23;

  return {
    titulo: 'El imán 400YH: un año de helio',
    dur,
    fases: [
      { t: 0, texto: `El campo de ${num(B, 2)} T lo crea un solenoide superconductor sumergido en helio líquido a 4,2 K. Lo rodean una pantalla enfriada por el vapor de helio, un depósito de nitrógeno líquido a 77 K y una cámara de vacío. Por el centro pasa el bore de 54 mm, a temperatura ambiente.` },
      { t: T1, texto: 'Todo el calor que llega al helio lo evapora. El criostato del 400YH deja entrar tan poco que JEOL anuncia al menos 365 días entre llenados de helio: un llenado al año. El nitrógeno, que intercepta la mayor parte del calor, dura al menos 14 días entre llenados.' },
      { t: T2, texto: 'Una vez cargado, el imán funciona en modo persistente, sin fuente. El campo deriva como mucho 4 Hz por hora (en la frecuencia del ¹H): en un experimento de 12 horas, una línea se movería casi 50 Hz. El lock de deuterio lo corrige sin pausa y la línea queda fija.' },
      { t: T3, texto: 'Una bobina de apantallamiento, con la corriente en sentido contrario, cancela el campo fuera del imán: la línea de 5 G queda a 0,5 m del eje en horizontal. Dentro de ella no deben entrar marcapasos ni objetos de hierro sueltos.' },
    ],
    dibujar(g, t) {
      const C = g.C, N2 = '#b9c6ff', HE = '#9fe3ff', CU = '#b87342';
      /* --- corte del criostato --- */
      const ax = 160, y0 = 40, y1 = 316;
      g.rect(10, 10, 300, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('Corte del criostato 400YH', 22, 26, { size: 11, color: C.texto2, weight: 700 });
      const capa = (r0, r1, a, b, fill, stroke, alpha = 1) => { g.rect(ax - r1, a, r1 - r0, b - a, { fill, stroke, r: 4, alpha }); g.rect(ax + r0, a, r1 - r0, b - a, { fill, stroke, r: 4, alpha }); };
      // niveles (durante el año, el helio baja despacio; el nitrógeno sube y baja cada dos semanas)
      const kAno = t >= T1 && t < T2 ? clamp((t - T1) / (T2 - T1 - 0.8)) : t >= T2 ? 0 : 0;
      const nivN2 = t >= T1 && t < T2 ? 1 - ((kAno * 26) % 1) * 0.8 : 1, nivHe = 1 - 0.75 * kAno;
      capa(8, 140, y0, y1, C.vacio, C.metalOsc);
      capa(13, 126, y0 + 10, y1 - 9, C.panel, C.linea);
      capa(116, 125, y0 + 12, y0 + 120, C.panel, C.metalOsc);
      capa(116, 125, y0 + 120 - 108 * nivN2, y0 + 120, N2, C.metalOsc, 0.9);
      capa(16, 106, y0 + 19, y1 - 16, C.panel, C.linea);
      capa(19, 98, y0 + 26, y1 - 23, C.panel, C.metalOsc);
      const yHe = lerp(y1 - 23, y0 + 26, 0.25 + 0.75 * nivHe);
      capa(19, 98, yHe, y1 - 23, HE, C.metalOsc, 0.75);
      capa(26, 44, 140, 250, CU, '#8f522a');
      capa(45.5, 48, 146, 244, '#7d8a6a', '#5c6650');
      capa(76, 82, 156, 234, '#a8683c', '#8f522a', 0.95);
      g.rect(ax - 8, y0 - 6, 16, y1 - y0 + 12, { fill: C.fondo, stroke: C.metalOsc, r: 2 });
      g.flecha(ax, y1 - 4, ax, y0 + 4, { color: C.acento, lw: 2, punta: 7, alpha: 0.6 });
      g.texto('B₀', ax + 12, y0 + 8, { size: 11, color: C.acento, weight: 700 });
      g.texto('bore 54 mm', ax + 12, y0 + 24, { size: 9.5, color: C.tenue });
      g.texto('crioshims', ax + 56, 140, { size: 9, color: '#5c6650', weight: 700 });
      g.leyenda([[C.metalOsc, 'vacío'], [N2, 'N₂ 77 K'], [HE, 'He 4,2 K'], [CU, 'bobina']], 22, 338, { size: 9.5 });
      // calor que entra (flechas rojas que mueren en las pantallas)
      if (t >= T1 && t < T2) for (let i = 0; i < 5; i++) { const u = (t * 0.6 + i / 5) % 1, y = 70 + i * 48; g.flecha(ax + 150 - 6, y, ax + 150 - 6 - u * 24, y, { color: C.calor, lw: 1.6, alpha: 1 - u }); }

      /* --- panel derecho --- */
      const X0 = 322, W = 308;
      g.rect(X0, 10, W, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < T1) {
        g.texto('Datos del imán', X0 + 12, 26, { size: 11, color: C.texto2, weight: 700 });
        const filas = [['Campo', `${num(B, 2)} T`], ['¹H', `${num(B * 42.577, 1)} MHz`], ['Bore', '54 mm'], ['Diámetro', '795 mm'], ['Helio', '≥ 365 días'], ['Nitrógeno', '≥ 14 días'], ['Deriva', '≤ 4 Hz/h'], ['Línea de 5 G', '0,5 m (radial)']];
        filas.forEach(([a, b], i) => { const k = suave(tramo(t, 0.3 + i * 0.35, 0.8 + i * 0.35)); g.texto(a, X0 + 24, 62 + i * 34, { size: 12, color: C.texto2, alpha: k }); g.texto(b, X0 + W - 24, 62 + i * 34, { size: 12.5, color: C.texto, weight: 700, align: 'right', alpha: k }); });
        return;
      }
      if (t < T2) {
        g.texto('Un año de criógenos', X0 + 12, 26, { size: 11, color: C.texto2, weight: 700 });
        const mes = Math.min(12, Math.floor(kAno * 12.999));
        const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic', 'ene'];
        for (let i = 0; i < 12; i++) g.rect(X0 + 20 + i * 22.5, 50, 20, 18, { fill: i < mes ? C.acento : C.rejilla, r: 3, alpha: i < mes ? 0.7 : 1 });
        for (let i = 0; i < 12; i += 2) g.texto(meses[i], X0 + 30 + i * 22.5, 80, { size: 8.5, color: C.tenue, align: 'center' });
        g.medidor(X0 + 20, 130, W - 40, nivHe, { etiqueta: `nivel de helio · ${mes} ${mes === 1 ? 'mes' : 'meses'}`, color: C.frio });
        g.medidor(X0 + 20, 190, W - 40, nivN2, { etiqueta: 'nivel de nitrógeno (se repone ≈ cada 2 semanas)', color: C.anion });
        g.texto('Llenado de helio: una vez al año', X0 + W / 2, 250, { size: 12, color: C.ok, weight: 700, align: 'center', alpha: suave(tramo(t, T2 - 1.5, T2 - 0.8)) });
        g.texto('La línea de trasvase entra por arriba: techo de 2840 mm', X0 + W / 2, 280, { size: 10, color: C.tenue, align: 'center' });
        return;
      }
      if (t < T3) {
        g.texto('Deriva del campo y lock', X0 + 12, 26, { size: 11, color: C.texto2, weight: 700 });
        const horas = clamp((t - T2 - 0.5) / 4.5) * 12;
        const gx = X0 + 30, gw = W - 60, gy = 270, X = (hz) => gx + gw / 2 + hz * 2.4;
        g.linea([[gx, gy], [gx + gw, gy]], { color: C.tenue, lw: 1 });
        for (const hz of [-50, -25, 0, 25, 50]) g.texto(String(hz), X(hz), gy + 13, { size: 9.5, color: C.tenue, align: 'center' });
        g.texto('Hz', gx + gw, gy + 26, { size: 9.5, color: C.tenue, align: 'right' });
        const linea = (hz, y, col, et) => { const pts = []; for (let i = 0; i <= 200; i++) { const x = -60 + i * 0.6; pts.push([X(x), y - 70 / (1 + ((x - hz) / 1.2) ** 2)]); } g.linea(pts, { color: col, lw: 1.8 }); g.texto(et, gx, y - 80, { size: 10, color: col, weight: 700 }); };
        linea(-4 * horas, 150, C.mal, `sin lock: ${num(4 * horas, 0)} Hz en ${num(horas, 0)} h`);
        linea(0, gy - 4, C.ok, 'con lock de ²H: la línea no se mueve');
        return;
      }
      g.texto('Campo de dispersión (planta)', X0 + 12, 26, { size: 11, color: C.texto2, weight: 700 });
      const cx = X0 + W / 2, cy = 190, esc = 150;                 // 1 m = 150 px
      const k = suave(tramo(t, T3 + 0.5, T3 + 2.5));
      g.circulo(cx, cy, (0.795 / 2) * esc, { fill: C.metal, stroke: C.metalOsc, alpha: 0.6 });
      g.circulo(cx, cy, 0.5 * esc, { stroke: C.ok, lw: 2, alpha: k });
      g.linea([[cx, cy], [cx + 0.5 * esc, cy]], { color: C.ok, lw: 1.4, alpha: k });
      g.texto('0,5 m', cx + 0.25 * esc, cy - 8, { size: 10.5, color: C.ok, weight: 700, align: 'center', alpha: k });
      g.texto('línea de 5 G (0,5 mT)', cx, cy + 0.5 * esc + 16, { size: 10.5, color: C.ok, weight: 700, align: 'center', alpha: k });
      g.texto('Ø 795 mm', cx, cy + 4, { size: 10, color: C.texto, weight: 700, align: 'center' });
      g.rotulo('sin marcapasos ni hierro dentro', cx, 330, { size: 10, color: C.mal, alpha: k });
    },
  };
}
