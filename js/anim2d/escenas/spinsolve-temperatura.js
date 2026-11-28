// Spinsolve: por qué el imán permanente está termostatizado y qué hace el lock externo.
// · La remanencia de los imanes de tierras raras cambia con la temperatura (orden de magnitud: NdFeB ≈ −0,12 %/K, SmCo ≈ −0,035 %/K;
//   Magritek no publica el material). A 80 MHz, −0,12 %/K son ≈ −96 kHz por kelvin.
// · Sin termostato, una oscilación de ±1 K del laboratorio movería las líneas ±100 kHz. Con el imán en un recinto aislado y regulado
//   por encima de la temperatura ambiente, la deriva residual se reduce a unas decenas de hercios (valores ilustrativos).
// · El lock mide una resonancia de referencia propia del equipo y corrige la frecuencia: la línea de la muestra queda fija y los
//   transitorios se pueden sumar sin ensancharla. Sin deuterio, la escala de ppm se fija con una señal conocida.
// Parámetros: p.mhz (80) · p.alfa (%/K, −0,12).
import { tramo, suave, lerp, clamp, azar } from '../dibujo.js';
import { num, lor } from './rmn-util.js';

export default function crear(p = {}) {
  const mhz = p.mhz || 80, alfa = p.alfa || -0.12;
  const kHzK = mhz * 1e3 * (alfa / 100);                          // kHz por kelvin (negativo)
  const T1 = 5.5, T2 = 11, T3 = 17, T4 = 23, dur = 29;
  // deriva lenta residual con termostato (Hz): suma de senos con fases fijas
  const R = azar(5), fases = [R(), R(), R()].map((x) => x * 6.283);
  const deriva = (u) => 40 * Math.sin(u * 2.1 + fases[0]) + 18 * Math.sin(u * 5.3 + fases[1]) + 7 * Math.sin(u * 13 + fases[2]);

  // altura relativa de la línea acumulada sin lock (misma área, repartida por la deriva)
  let AMP = 1;
  { let mx = 0; for (let hz = -80; hz <= 80; hz += 0.25) { let v = 0; for (let i = 0; i < 240; i++) v += lor(hz, deriva((i / 240) * 6), 0.6) / 240; mx = Math.max(mx, v); } AMP = Math.max(1, Math.round(0.6 / mx)); }
  function termometro(g, x, y, h, k, col) {
    const C = g.C;
    g.rect(x - 6, y, 12, h, { fill: C.vacio, stroke: C.linea, r: 6 });
    g.rect(x - 3.5, y + h - h * k, 7, h * k, { fill: col, r: 3 });
    g.circulo(x, y + h + 6, 9, { fill: col, stroke: C.linea });
  }

  return {
    titulo: 'Temperatura del imán y lock externo',
    dur,
    fases: [
      { t: 0, texto: `La imanación de un imán permanente disminuye al calentarse. Con materiales de tierras raras como el NdFeB, del orden de un ${num(Math.abs(alfa), 2)} % por kelvin: a ${mhz} MHz, la frecuencia del ¹H cambiaría unos ${num(Math.abs(kHzK), 0)} kHz por cada grado.` },
      { t: T1, texto: 'Un laboratorio cambia uno o dos grados a lo largo del día: sin control, las líneas se desplazarían cientos de kilohercios, muchísimo más que la anchura de toda la escala de ppm del ¹H (unos 800 Hz).' },
      { t: T2, texto: 'Por eso el imán está dentro de un recinto aislado, con un calefactor y un sensor que lo mantienen a temperatura constante, algo por encima de la del laboratorio. Queda una deriva pequeña y lenta, de decenas de hercios (valores ilustrativos).' },
      { t: T3, texto: 'El lock externo vigila una resonancia de referencia que lleva el propio equipo, no el disolvente. Cuando se mueve, corrige la frecuencia del espectrómetro: la línea de la muestra queda fija y se pueden sumar transitorios durante horas.' },
      { t: T4, texto: 'Sin lock, sumar transitorios mientras el campo deriva ensancharía y deformaría las líneas. Como no hace falta deuterio, se mide en cualquier disolvente; el cero de la escala de ppm se fija con una señal conocida, como el TMS o la del disolvente.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < T2) {
        // ν frente a T
        const gx = 70, gy = 300, gw = 260, gh = 230, Tm = 4;
        const X = (dT) => gx + ((dT + Tm / 2) / Tm) * gw, Y = (dk) => gy - gh / 2 - (dk / (Math.abs(kHzK) * 2.2)) * (gh / 2);
        g.texto('Frecuencia del ¹H frente a la temperatura del imán', 26, 34, { size: 12, weight: 700 });
        g.linea([[gx, gy - gh], [gx, gy], [gx + gw, gy]], { color: C.tenue, lw: 1 });
        g.linea([[gx, Y(0)], [gx + gw, Y(0)]], { color: C.rejilla, lw: 1 });
        g.linea([X(-2), X(2)].map((x, i) => [x, Y((i ? 2 : -2) * kHzK)]), { color: C.mal, lw: 2.2 });
        g.linea([X(-2), X(2)].map((x, i) => [x, Y(((i ? 2 : -2) * kHzK * 0.035) / Math.abs(alfa))]), { color: C.ok, lw: 1.6, dash: [5, 4] });
        for (const d of [-2, -1, 0, 1, 2]) g.texto(`${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)} K`, X(d), gy + 13, { size: 10, color: C.tenue, align: 'center' });
        for (const d of [-200, 0, 200]) g.texto(`${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)} kHz`, gx - 6, Y(d), { size: 10, color: C.tenue, align: 'right' });
        g.leyenda([[C.mal, 'NdFeB (≈ −0,12 %/K)'], [C.ok, 'SmCo (≈ −0,035 %/K)']], gx, gy + 32, { size: 9.5 });
        // termómetro y desplazamiento animado
        const dT = t < T1 ? 2 * Math.sin((t / T1) * Math.PI * 2) * suave(tramo(t, 0.5, 2)) : 1.5 * Math.sin(((t - T1) / 2.75) * Math.PI);
        g.circulo(X(dT), Y(dT * kHzK), 6, { fill: C.ion });
        termometro(g, 380, 70, 170, clamp(0.5 + dT / 5), C.calor);
        g.texto(`ΔT = ${dT >= 0 ? '+' : '−'}${num(Math.abs(dT), 2)} K`, 404, 100, { size: 13, weight: 700 });
        g.texto(`Δν = ${dT * kHzK >= 0 ? '+' : '−'}${num(Math.abs(dT * kHzK), 0)} kHz`, 404, 124, { size: 13, weight: 700, color: C.ion });
        if (t >= T1) {
          // escala de ppm del ¹H (≈ 10 ppm = 800 Hz) comparada con el desplazamiento
          const k = suave(tramo(t, T1, T1 + 1));
          g.texto('Toda la escala de ¹H (10 ppm):', 404, 170, { size: 11, color: C.texto2, alpha: k });
          g.rect(404, 182, 3, 12, { fill: C.acento, alpha: k });
          g.texto(`${num(mhz * 10)} Hz`, 414, 189, { size: 11, color: C.acento, weight: 700, alpha: k });
          g.texto('Desplazamiento en un día sin control:', 404, 222, { size: 11, color: C.texto2, alpha: k });
          g.rect(404, 234, 200, 12, { fill: C.mal, r: 3, alpha: k * 0.85 });
          g.texto(`≈ ${num(Math.abs(kHzK) * 1.5, 0)} kHz`, 404, 262, { size: 11, color: C.mal, weight: 700, alpha: k });
        }
        return;
      }
      if (t < T3) {
        // imán en su recinto: calefactor, sensor, termostato
        const k = suave(tramo(t, T2, T2 + 1.2));
        g.texto('Imán termostatizado', 26, 34, { size: 12, weight: 700 });
        const cx = 160, cy = 190;
        g.rect(cx - 120, cy - 120, 240, 240, { fill: '#d8c47e', stroke: C.linea, r: 14, alpha: 0.55 });
        g.texto('aislamiento', cx, cy - 104, { size: 10, color: C.texto2, align: 'center' });
        g.rect(cx - 92, cy - 92, 184, 184, { fill: C.metalOsc, r: 8 });
        g.rect(cx - 86, cy - 86, 172, 172, { fill: C.metal, r: 6 });
        const calor = 0.5 + 0.5 * Math.sin(t * 2.2);
        g.rect(cx - 92, cy - 92, 184, 184, { stroke: C.calor, lw: 4, r: 8, alpha: 0.35 + 0.5 * calor * k });
        g.texto('imán', cx, cy, { size: 13, weight: 700, color: '#fff', align: 'center' });
        g.texto('calefactor', cx + 100, cy - 70, { size: 10, color: C.calor, weight: 700 });
        g.rect(cx + 60, cy + 70, 18, 12, { fill: C.ceramica || '#f2eee4', stroke: C.linea });
        g.texto('sensor', cx + 82, cy + 78, { size: 10, color: C.texto2 });
        // termostato y lazo
        g.rect(300, 120, 120, 60, { fill: C.vacio, stroke: C.linea, r: 6 });
        g.texto('termostato', 360, 142, { size: 11, weight: 700, align: 'center' });
        g.texto('consigna fija', 360, 162, { size: 10, color: C.texto2, align: 'center' });
        g.flecha(cx + 78, cy + 76, 300, 170, { color: C.e, lw: 1.4 });
        g.flecha(300, 130, cx + 92, cy - 60, { color: C.calor, lw: 1.4 });
        // gráfica: temperatura ambiente y del imán; deriva residual en Hz
        const gx = 440, gy = 300, gw = 170, gh = 200;
        g.linea([[gx, gy - gh], [gx, gy], [gx + gw, gy]], { color: C.tenue, lw: 1 });
        const u0 = (t - T2) / (T3 - T2);
        g.linea(Array.from({ length: 61 }, (_, i) => { const u = i / 60; return [gx + u * gw, gy - gh * 0.3 - 40 * Math.sin(u * 6.283)]; }), { color: C.mal, lw: 1.6, dash: [4, 3] });
        g.linea(Array.from({ length: 61 }, (_, i) => { const u = i / 60; return [gx + u * gw, gy - gh * 0.8 + 0.6 * Math.sin(u * 40)]; }), { color: C.ok, lw: 2 });
        g.linea([[gx + u0 * gw, gy - gh], [gx + u0 * gw, gy]], { color: C.tenue, lw: 1 });
        g.texto('laboratorio (±1 K)', gx + 4, gy - gh * 0.3 + 56, { size: 9.5, color: C.mal });
        g.texto('imán (constante)', gx + 4, gy - gh * 0.8 - 12, { size: 9.5, color: C.ok });
        g.texto('tiempo (horas)', gx + gw, gy + 14, { size: 9.5, color: C.tenue, align: 'right' });
        g.texto('Deriva residual: decenas de Hz', gx, 52, { size: 11, color: C.texto2, weight: 600, alpha: k });
        return;
      }
      // lock: deriva del campo (Hz) y posición de la línea con y sin corrección; promedio de transitorios
      g.texto(t < T4 ? 'Lock externo: la referencia sigue al campo' : 'Suma de transitorios con y sin lock', 26, 34, { size: 12, weight: 700 });
      const gx = 60, gy = 170, gw = 260, gh = 110, u0 = (t - T3) / (dur - T3);
      const X = (u) => gx + u * gw, Y = (hz) => gy - (hz / 70) * (gh / 2);
      g.linea([[gx, gy - gh / 2 - 6], [gx, gy + gh / 2 + 6]], { color: C.tenue, lw: 1 });
      g.linea([[gx, gy], [gx + gw, gy]], { color: C.rejilla, lw: 1 });
      g.linea(Array.from({ length: 121 }, (_, i) => { const u = (i / 120) * u0; return [X(u), Y(deriva(u * 6))]; }), { color: C.mal, lw: 1.8 });
      g.linea(Array.from({ length: 121 }, (_, i) => { const u = (i / 120) * u0; return [X(u), Y(0.6 * Math.sin(u * 50))]; }), { color: C.ok, lw: 2 });
      g.texto('+70 Hz', gx - 6, Y(70), { size: 9.5, color: C.tenue, align: 'right' });
      g.texto('−70 Hz', gx - 6, Y(-70), { size: 9.5, color: C.tenue, align: 'right' });
      g.texto('tiempo', gx + gw, gy + gh / 2 + 18, { size: 9.5, color: C.tenue, align: 'right' });
      g.leyenda([[C.mal, 'sin lock: deriva del campo'], [C.ok, 'con lock: línea fija']], gx, gy + gh / 2 + 36, { size: 9.5 });
      // diagrama del lazo
      g.rect(360, 60, 110, 46, { fill: C.vacio, stroke: C.linea, r: 6 });
      g.texto('referencia', 415, 77, { size: 10.5, weight: 700, align: 'center' });
      g.texto('del equipo', 415, 93, { size: 10, color: C.texto2, align: 'center' });
      g.rect(500, 60, 110, 46, { fill: C.vacio, stroke: C.linea, r: 6 });
      g.texto('corrección', 555, 77, { size: 10.5, weight: 700, align: 'center' });
      g.texto('de frecuencia', 555, 93, { size: 10, color: C.texto2, align: 'center' });
      g.flecha(470, 83, 500, 83, { color: C.acento, lw: 1.6 });
      g.flecha(555, 106, 555, 130, { color: C.acento, lw: 1.6 });
      g.texto('muestra: cualquier disolvente', 555, 146, { size: 10, color: C.texto2, align: 'center' });
      // espectro acumulado: con lock (fina) y sin lock (ensanchada por la deriva)
      const k = suave(tramo(t, T4, T4 + 1.5));
      const sx = 360, sw = 250, sy = 320, sh = 140;
      const sin = (hz) => { let v = 0; for (let i = 0; i < 240; i++) v += lor(hz, deriva((i / 240) * 6), 0.6) / 240; return v; };
      const con = (hz) => lor(hz, 0, 0.6);
      g.linea([[sx, sy], [sx + sw, sy]], { color: C.tenue, lw: 1, alpha: k });
      g.linea(Array.from({ length: 301 }, (_, i) => { const hz = -80 + (160 * i) / 300; return [sx + sw - (i / 300) * sw, sy - con(hz) * sh * 0.9]; }), { color: C.ok, lw: 1.6, alpha: k });
      g.linea(Array.from({ length: 301 }, (_, i) => { const hz = -80 + (160 * i) / 300; return [sx + sw - (i / 300) * sw, sy - sin(hz) * sh * 0.9 * AMP]; }), { color: C.mal, lw: 1.6, alpha: k });
      g.texto('±80 Hz alrededor de la línea', sx + sw / 2, sy + 14, { size: 9.5, color: C.tenue, align: 'center', alpha: k });
      g.texto(`sin lock (altura ×${AMP}): ancha y deforme`, sx + 4, sy - sh * 0.9 - 4, { size: 9.5, color: C.mal, alpha: k });
      g.texto('con lock: fina', sx + sw - 4, sy - sh * 0.9 - 4, { size: 9.5, color: C.ok, align: 'right', alpha: k });
    },
  };
}
