// Spinsolve: la sonda en un imán de campo transversal. B₀ es horizontal (cilindro de Halbach con el eje vertical) y el tubo entra
// vertical: una bobina solenoidal coaxial con el tubo crea un B₁ vertical, perpendicular a B₀ (en un imán superconductor vertical,
// B₀ va a lo largo del tubo y hace falta una bobina en silla de montar). Pulso de 90°, precesión alrededor de B₀ y FID inducido en
// la bobina; doble resonancia: pulsos de ¹³C a 20,1 MHz mientras se desacoplan los ¹H a 80 MHz; referencia del lock externo.
// La geometría real de la bobina y del lock no la publica Magritek: el dibujo es un esquema.
// Parámetros: p.mhz (80).
import { tramo, suave, lerp, clamp } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear(p = {}) {
  const mhz = p.mhz || 80, mc = mhz * 0.2514502;
  const T1 = 6, T2 = 13, T3 = 19, dur = 25;

  function corte(g, t, { b1 = 0, lock = 0 } = {}) {
    const C = g.C, cx = 170, cy = 190;
    // dos mitades del anillo (corte vertical) y el hueco
    g.rect(cx - 140, cy - 95, 110, 190, { fill: '#c4c9cf', stroke: C.metalOsc, r: 6 });
    g.rect(cx + 30, cy - 95, 110, 190, { fill: '#c4c9cf', stroke: C.metalOsc, r: 6 });
    g.texto('imán', cx - 85, cy + 108, { size: 10, color: C.texto2, align: 'center' });
    g.texto('imán', cx + 85, cy + 108, { size: 10, color: C.texto2, align: 'center' });
    for (let i = -2; i <= 2; i++) g.flecha(cx - 26, cy + i * 30, cx + 26, cy + i * 30, { color: C.acento, lw: 1.2, punta: 5, alpha: 0.45 });
    g.flecha(cx - 128, cy - 120, cx + 128, cy - 120, { color: C.acento, lw: 2.4, punta: 9 });
    g.texto('B₀ (horizontal)', cx - 128, cy - 134, { size: 11.5, color: C.acento, weight: 700 });
    // tubo vertical
    g.rect(cx - 6, cy - 150, 12, 200, { fill: C.vacio, stroke: C.linea, r: 5, alpha: 0.9 });
    g.texto('tubo', cx + 10, cy - 146, { size: 9.5, color: C.tenue });
    g.rect(cx - 4.5, cy - 30, 9, 75, { fill: C.liquido, alpha: 0.55, r: 3 });
    // solenoide
    for (let i = 0; i < 7; i++) {
      const y = cy - 24 + i * 8;
      g.linea(Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return [cx + 14 * Math.cos(a), y + 3 * Math.sin(a)]; }), { color: '#b87342', lw: 2 });
    }
    if (b1 > 0) {
      g.flecha(cx + 22, cy + 36, cx + 22, cy - 40, { color: C.ion, lw: 2.4, punta: 8, alpha: b1 });
      g.texto('B₁ (vertical)', cx + 30, cy - 46, { size: 11, color: C.ion, weight: 700, alpha: b1 });
    }
    if (lock > 0) {
      g.rect(cx - 25, cy - 6, 7, 16, { fill: '#bfe6ff', stroke: C.acento, r: 2, alpha: lock });
      for (let i = 0; i < 3; i++) g.linea([[cx - 27, cy - 3 + i * 5], [cx - 16, cy - 1 + i * 5]], { color: '#d9a066', lw: 1.4, alpha: lock });
      g.rotulo('referencia del lock', cx - 72, cy - 40, { size: 9.5, color: C.acento, alpha: lock });
      g.linea([[cx - 72, cy - 32], [cx - 24, cy - 6]], { color: C.acento, lw: 1, alpha: lock });
    }
  }

  return {
    titulo: 'La sonda en un campo horizontal',
    dur,
    fases: [
      { t: 0, texto: `En el Spinsolve el campo B₀ es horizontal y el tubo entra vertical por el hueco del imán. La bobina de radiofrecuencia puede ser entonces un solenoide alrededor del tubo: su campo B₁ es vertical y queda perpendicular a B₀, como exige la excitación. (Geometría esquemática: Magritek no la publica.)` },
      { t: T1, texto: `Un pulso a ${num(mhz)} MHz gira la magnetización 90°: deja de apuntar a lo largo de B₀ y precesa alrededor de él. Su componente a lo largo del eje de la bobina oscila ${num(mhz)} millones de veces por segundo e induce en ella la señal, el FID, que se apaga a medida que los espines se desfasan.` },
      { t: T2, texto: `Para el ¹³C, la sonda tiene un segundo canal a ${num(mc, 1)} MHz. Mientras se registra la señal del carbono, el primer canal irradia los ¹H a ${num(mhz)} MHz (desacoplamiento): cada carbono da una sola línea.` },
      { t: T3, texto: 'Junto a la muestra hay una referencia propia del equipo con su propia bobina: el lock externo sigue su resonancia y corrige la deriva del campo. La muestra puede estar en cualquier disolvente, incluso sin deuterar. (Disposición esquemática.)' },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      const kB1 = t < T1 ? suave(tramo(t, 2.5, 3.5)) : 1;
      corte(g, t, { b1: kB1, lock: suave(tramo(t, T3, T3 + 1)) });
      const X0 = 340, W = 280;
      if (t < T1) {
        // comparación con el imán superconductor vertical
        const k = suave(tramo(t, 3.5, 4.5));
        g.texto('Imán superconductor (comparación)', X0, 40, { size: 12, weight: 700, alpha: k });
        const cx = X0 + 90, cy = 190;
        g.rect(cx - 60, cy - 110, 120, 220, { fill: C.vacio, stroke: C.linea, r: 10, alpha: k });
        g.flecha(cx - 45, cy + 100, cx - 45, cy - 100, { color: C.acento, lw: 2.2, punta: 8, alpha: k });
        g.texto('B₀', cx - 38, cy - 92, { size: 11, color: C.acento, weight: 700, alpha: k });
        g.rect(cx - 5, cy - 120, 10, 200, { fill: C.vacio, stroke: C.linea, r: 4, alpha: k });
        g.linea([[cx - 14, cy - 25], [cx - 14, cy + 25], [cx + 14, cy + 25], [cx + 14, cy - 25], [cx - 14, cy - 25]], { color: '#b87342', lw: 2, alpha: k });
        g.flecha(cx + 22, cy, cx + 62, cy, { color: C.ion, lw: 2, punta: 7, alpha: k });
        g.texto('B₁', cx + 46, cy - 10, { size: 11, color: C.ion, weight: 700, alpha: k });
        [['B₀ vertical:', 130], ['silla de montar,', 146], ['B₁ horizontal', 162], ['Spinsolve,', 206], ['B₀ horizontal:', 222], ['solenoide, más', 238], ['sensible', 254]]
          .forEach(([s, y], i) => g.texto(s, X0 + 168, y, { size: 10.5, color: i > 2 ? C.ok : C.texto2, weight: i === 0 || i === 3 ? 700 : 500, alpha: k }));
        return;
      }
      if (t < T2) {
        // vector M: pulso de 90° y precesión alrededor de B₀ (eje horizontal); FID
        const tl = t - T1, TP = 1.2, k = clamp(tl / TP);
        const cx = X0 + 70, cy = 120, L = 58;
        g.flecha(cx - 60, cy, cx + 70, cy, { color: C.acento, lw: 1.6, punta: 7 });
        g.texto('B₀', cx + 74, cy, { size: 11, color: C.acento, weight: 700 });
        g.linea([[cx, cy + 60], [cx, cy - 62]], { color: C.rejilla, lw: 1, dash: [3, 3] });
        g.texto('eje de la bobina', cx + 4, cy - 66, { size: 9.5, color: C.tenue });
        const fi = tl > TP ? (tl - TP) * 2.6 : 0, dec = tl > TP ? Math.exp(-(tl - TP) / 3) : 1;
        const ang = (Math.PI / 2) * k;
        const mx = Math.cos(ang) + (tl > TP ? (1 - dec) * 0.9 : 0), mt = Math.sin(ang) * dec;
        const vy = mt * Math.cos(fi), vz = mt * Math.sin(fi);
        g.linea(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * 6.283; return [cx + mx * L + L * mt * 0.3 * Math.sin(a), cy - L * mt * Math.cos(a)]; }), { color: C.foton, lw: 1, dash: [3, 3], alpha: tl > TP ? 0.6 : 0 });
        g.flecha(cx, cy, cx + mx * L + vz * L * 0.3, cy - vy * L, { color: C.foton, lw: 3, punta: 9 });
        g.texto('M', cx + mx * L + vz * L * 0.3 + 8, cy - vy * L, { size: 11, color: C.foton, weight: 700 });
        g.texto(tl < TP ? 'Pulso de 90°' : 'Precesión alrededor de B₀', X0, 36, { size: 12, weight: 700 });
        // FID
        const fx = X0, fy = 210, fw = W, fh = 110;
        g.rect(fx, fy, fw, fh, { fill: C.vacio, stroke: C.linea, r: 5 });
        g.texto('FID inducido en la bobina', fx + 8, fy + 12, { size: 10, color: C.texto2, weight: 600 });
        const uMax = tl > TP ? clamp((tl - TP) / 5) : 0;
        g.linea(Array.from({ length: Math.max(2, Math.round(300 * uMax)) }, (_, i) => { const u = i / 300; return [fx + 6 + u * (fw - 12), fy + fh / 2 + 8 - Math.exp(-u * 3.5) * Math.cos(u * 60) * (fh / 2 - 18)]; }), { color: C.ion, lw: 1.3 });
        g.texto(`${num(mhz)} MHz (dibujado mucho más lento)`, fx + fw - 6, fy + fh - 8, { size: 9.5, color: C.tenue, align: 'right' });
        return;
      }
      if (t < T3) {
        // doble resonancia: esquema temporal de los dos canales
        const k = suave(tramo(t, T2, T2 + 1));
        g.texto('Dos canales en la misma sonda', X0, 40, { size: 12, weight: 700 });
        const x0 = X0, x1 = X0 + W, y1 = 110, y2 = 210;
        g.texto(`¹H · ${num(mhz)} MHz`, x0, y1 - 30, { size: 11, color: C.ion, weight: 700 });
        g.texto(`¹³C · ${num(mc, 1)} MHz`, x0, y2 - 52, { size: 11, color: C.e, weight: 700 });
        g.linea([[x0, y1], [x1, y1]], { color: C.tenue, lw: 1 });
        g.linea([[x0, y2], [x1, y2]], { color: C.tenue, lw: 1 });
        g.rect(x0 + 40, y1 - 16, x1 - x0 - 40, 16, { fill: C.ion, alpha: 0.35 * k, r: 2 });
        g.texto('desacoplamiento de ¹H', x0 + 50, y1 - 8, { size: 9.5, color: C.ion, weight: 700, alpha: k });
        g.rect(x0 + 40, y2 - 26, 10, 26, { fill: C.e, r: 1 });
        g.texto('pulso de 90°', x0 + 54, y2 - 34, { size: 9.5, color: C.e });
        g.linea(Array.from({ length: 200 }, (_, i) => { const u = i / 199; return [x0 + 56 + u * (x1 - x0 - 60), y2 - Math.exp(-u * 3) * Math.cos(u * 70) * 18]; }), { color: C.e, lw: 1.2, alpha: k });
        g.texto('FID de ¹³C', x1 - 4, y2 + 16, { size: 9.5, color: C.e, align: 'right' });
        g.texto('Resultado: un singlete por carbono', x0, 280, { size: 11, color: C.texto2, weight: 600, alpha: k });
        g.texto('(sin desacoplar, multipletes por ¹J(C,H))', x0, 298, { size: 10, color: C.tenue, alpha: k });
        return;
      }
      // lock externo
      const k = suave(tramo(t, T3, T3 + 1));
      g.texto('Lock externo', X0, 40, { size: 12, weight: 700 });
      g.rect(X0, 70, 120, 46, { fill: C.vacio, stroke: C.linea, r: 6, alpha: k });
      g.texto('resonancia de', X0 + 60, 87, { size: 10.5, align: 'center', alpha: k });
      g.texto('referencia', X0 + 60, 103, { size: 10.5, align: 'center', alpha: k });
      g.rect(X0 + 160, 70, 120, 46, { fill: C.vacio, stroke: C.linea, r: 6, alpha: k });
      g.texto('corrige la', X0 + 220, 87, { size: 10.5, align: 'center', alpha: k });
      g.texto('frecuencia', X0 + 220, 103, { size: 10.5, align: 'center', alpha: k });
      g.flecha(X0 + 120, 93, X0 + 160, 93, { color: C.acento, lw: 1.6, alpha: k });
      g.texto('· independiente de la muestra', X0, 160, { size: 11, color: C.texto2, alpha: k });
      g.texto('· sin disolvente deuterado', X0, 182, { size: 11, color: C.texto2, alpha: k });
      g.texto('· líquidos puros y mezclas de reacción', X0, 204, { size: 11, color: C.texto2, alpha: k });
      g.texto('· ppm referidos a una señal conocida', X0, 226, { size: 11, color: C.texto2, alpha: k });
    },
  };
}
