// Nanalysis: temperatura del imán permanente y lock interno de ²H.
// · La remanencia de los imanes de tierras raras disminuye al calentarse (orden de magnitud para el NdFeB: ≈ −0,12 %/K). A 100 MHz,
//   unos −120 kHz por kelvin. Nanalysis mantiene el imán algo por encima de la temperatura ambiente con lazos de realimentación.
// · Queda una deriva lenta del campo: según el blog de Nanalysis, típicamente de 1 a 10 Hz por hora.
// · Lock interno: un canal de la sonda sigue la resonancia del ²H del disolvente deuterado (15,35 MHz a 2,35 T). La señal de lock en
//   modo de dispersión cambia de signo a un lado y a otro de la resonancia: indica hacia dónde ha derivado el campo y el sistema lo
//   corrige. Nanalysis indica que el equipo vuelve a hacer lock en cada transitorio. Con disolventes sin deuterar, lock de ¹H.
// Parámetros: p.mhz (100).
import { tramo, suave, clamp, azar } from '../dibujo.js';
import { num, lor } from './rmn-util.js';

export default function crear(p = {}) {
  const mhz = p.mhz || 100, alfa = -0.12, kHzK = mhz * 1e3 * (alfa / 100), md = mhz * 0.153506;
  const T1 = 6, T2 = 12, T3 = 18.5, T4 = 24, dur = 30;
  const R = azar(11), fases = [R(), R(), R()].map((x) => x * 6.283);
  // deriva del campo a lo largo de unas horas (Hz): lenta, unos pocos hercios por hora
  const deriva = (u) => 6 * u + 2.5 * Math.sin(u * 2.3 + fases[0]) + 1.2 * Math.sin(u * 7 + fases[1]);
  // suma sin lock: la línea (semianchura 0,25 Hz) se desplaza con la deriva durante 4 h; se precalcula en 601 puntos
  const SIN = Array.from({ length: 601 }, (_, j) => { const hz = -20 + j / 10; let v = 0; for (let i = 0; i < 1500; i++) v += lor(hz, deriva((i / 1500) * 4), 0.25) / 1500; return v; });
  const AMP = Math.max(1, Math.round(0.8 / Math.max(...SIN)));
  const disp = (x, w) => (x / w) / (1 + (x / w) ** 2);          // forma de dispersión (signo según el lado)

  return {
    titulo: 'Temperatura del imán y lock interno de ²H',
    dur,
    fases: [
      { t: 0, texto: `La imanación de un imán permanente disminuye al calentarse: con un material como el NdFeB, del orden de un 0,12 % por kelvin. A ${num(mhz)} MHz, la frecuencia del ¹H cambiaría unos ${num(Math.abs(kHzK), 0)} kHz por cada grado, mucho más que toda la escala de ppm.` },
      { t: T1, texto: 'Por eso el imán está en un recinto aislado, con un calefactor y un sensor que lo mantienen a temperatura constante, algo por encima de la del laboratorio. Aun así queda una deriva lenta: según Nanalysis, típicamente de 1 a 10 Hz por hora.' },
      { t: T2, texto: `El lock la corrige con una señal de la propia muestra: el ²H del disolvente deuterado, que a ${num(mhz / 42.577, 2)} T resuena a ${num(md, 2)} MHz. En modo de dispersión, la señal de lock es nula en el centro y cambia de signo a cada lado: dice hacia dónde ha derivado el campo, y el sistema lo devuelve a su sitio.` },
      { t: T3, texto: 'Nanalysis vuelve a hacer lock en cada transitorio. Así se pueden sumar transitorios durante horas sin que las líneas se ensanchen ni se desplacen; sin lock, la suma saldría ancha y deformada.' },
      { t: T4, texto: 'Si el disolvente no está deuterado, se puede elegir un lock de ¹H sobre una señal de protón del disolvente. Hay que indicar en el programa qué disolvente es: si no coincide con el de la muestra, el equipo hace lock y shim sobre una muestra de referencia.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < T1) {
        const gx = 70, gy = 300, gw = 260, gh = 230, Tm = 4;
        const X = (dT) => gx + ((dT + Tm / 2) / Tm) * gw, Y = (dk) => gy - gh / 2 - (dk / (Math.abs(kHzK) * 2.2)) * (gh / 2);
        g.texto('Frecuencia del ¹H frente a la temperatura del imán', 26, 34, { size: 12, weight: 700 });
        g.linea([[gx, gy - gh], [gx, gy], [gx + gw, gy]], { color: C.tenue, lw: 1 });
        g.linea([[gx, Y(0)], [gx + gw, Y(0)]], { color: C.rejilla, lw: 1 });
        g.linea([X(-2), X(2)].map((x, i) => [x, Y((i ? 2 : -2) * kHzK)]), { color: C.mal, lw: 2.2 });
        for (const d of [-2, -1, 0, 1, 2]) g.texto(`${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)} K`, X(d), gy + 13, { size: 10, color: C.tenue, align: 'center' });
        for (const d of [-200, 0, 200]) g.texto(`${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)} kHz`, gx - 6, Y(d), { size: 10, color: C.tenue, align: 'right' });
        const dT = 2 * Math.sin((t / T1) * Math.PI * 2) * suave(tramo(t, 0.5, 2));
        g.circulo(X(dT), Y(dT * kHzK), 6, { fill: C.ion });
        g.texto(`ΔT = ${dT >= 0 ? '+' : '−'}${num(Math.abs(dT), 2)} K`, 380, 100, { size: 13, weight: 700 });
        g.texto(`Δν = ${dT * kHzK >= 0 ? '+' : '−'}${num(Math.abs(dT * kHzK), 0)} kHz`, 380, 124, { size: 13, weight: 700, color: C.ion });
        g.texto('Toda la escala de ¹H (10 ppm):', 380, 176, { size: 11, color: C.texto2 });
        g.texto(`${num(mhz * 10)} Hz = ${num(mhz / 100, 0)} kHz`, 380, 196, { size: 12, color: C.acento, weight: 700 });
        g.texto('(orden de magnitud para NdFeB)', 380, 232, { size: 10, color: C.tenue });
        return;
      }
      if (t < T2) {
        const k = suave(tramo(t, T1, T1 + 1.2)), cx = 160, cy = 190;
        g.texto('Imán termostatizado', 26, 34, { size: 12, weight: 700 });
        g.rect(cx - 120, cy - 120, 240, 240, { fill: '#d8c47e', stroke: C.linea, r: 14, alpha: 0.55 });
        g.texto('aislamiento', cx, cy - 104, { size: 10, color: C.texto2, align: 'center' });
        g.rect(cx - 92, cy - 92, 184, 184, { fill: C.metalOsc, r: 8 });
        g.rect(cx - 86, cy - 86, 172, 172, { fill: C.metal, r: 6 });
        const calor = 0.5 + 0.5 * Math.sin(t * 2.2);
        g.rect(cx - 92, cy - 92, 184, 184, { stroke: C.calor, lw: 4, r: 8, alpha: 0.35 + 0.5 * calor * k });
        g.texto('imán', cx, cy, { size: 13, weight: 700, color: '#fff', align: 'center' });
        g.texto('calefactor', cx + 98, cy + 20, { size: 10, color: C.calor, weight: 700 });
        g.rect(cx + 60, cy + 70, 18, 12, { fill: '#f2eee4', stroke: C.linea });
        g.texto('sensor', cx + 82, cy + 78, { size: 10, color: C.texto2 });
        g.rect(300, 120, 120, 60, { fill: C.vacio, stroke: C.linea, r: 6 });
        g.texto('termostato', 360, 142, { size: 11, weight: 700, align: 'center' });
        g.texto('≈ 30 °C (60e)*', 360, 162, { size: 10, color: C.texto2, align: 'center' });
        g.flecha(cx + 78, cy + 76, 300, 170, { color: C.e, lw: 1.4 });
        g.flecha(300, 130, cx + 92, cy - 60, { color: C.calor, lw: 1.4 });
        // deriva residual del campo en unas horas
        const gx = 440, gy = 300, gw = 170, gh = 150, u0 = clamp((t - T1) / (T2 - T1 - 0.5));
        g.texto('Deriva residual del campo', gx, 120, { size: 11, color: C.texto2, weight: 600, alpha: k });
        g.linea([[gx, gy - gh], [gx, gy], [gx + gw, gy]], { color: C.tenue, lw: 1 });
        g.linea(Array.from({ length: 81 }, (_, i) => { const u = (i / 80) * u0; return [gx + u * gw, gy - 10 - deriva(u * 4) * 4]; }), { color: C.mal, lw: 2 });
        g.texto('0', gx - 5, gy - 10, { size: 9.5, color: C.tenue, align: 'right' });
        g.texto('+25 Hz', gx - 5, gy - 110, { size: 9.5, color: C.tenue, align: 'right' });
        g.texto('4 horas', gx + gw, gy + 13, { size: 9.5, color: C.tenue, align: 'right' });
        g.texto('* dato publicado para el NMReady-60e', 26, 334, { size: 9.5, color: C.tenue });
        return;
      }
      if (t < T3) {
        // señal de lock en dispersión: el campo deriva y el lazo lo devuelve
        g.texto(`Señal de lock (²H, ${num(md, 2)} MHz) en modo de dispersión`, 26, 34, { size: 12, weight: 700 });
        const u = (t - T2) / (T3 - T2), ciclo = (u * 3) % 1;
        const desv = ciclo < 0.45 ? 18 * suave(clamp(ciclo / 0.45)) : 18 * (1 - suave(clamp((ciclo - 0.45) / 0.3)));
        const sx = 50, sw = 300, sy = 190, sh = 110, X = (hz) => sx + sw / 2 + (hz / 60) * (sw / 2);
        g.linea([[sx, sy], [sx + sw, sy]], { color: C.tenue, lw: 1 });
        g.linea([[X(0), sy - sh], [X(0), sy + sh]], { color: C.rejilla, lw: 1, dash: [4, 3] });
        g.linea(Array.from({ length: 241 }, (_, i) => { const hz = -60 + i / 2; return [X(hz), sy - disp(hz - desv, 6) * 2 * sh * 0.9]; }), { color: C.acento, lw: 2 });
        g.texto('frecuencia del lock', X(0), sy + sh + 14, { size: 9.5, color: C.tenue, align: 'center' });
        g.circulo(X(0), sy - disp(-desv, 6) * 2 * sh * 0.9, 5, { fill: C.ion });
        const err = disp(-desv, 6);
        g.texto(Math.abs(desv) < 1 ? 'Centrada: error nulo, el campo está bien' : `Desplazada ${num(desv, 0)} Hz: error ${err < 0 ? 'negativo' : 'positivo'}`, 380, 120, { size: 12, weight: 700, color: Math.abs(desv) < 1 ? C.ok : C.mal });
        g.texto('El lazo corrige el campo hasta', 380, 150, { size: 11, color: C.texto2 });
        g.texto('que la señal vuelve a cero.', 380, 168, { size: 11, color: C.texto2 });
        g.medidor(380, 210, 220, clamp(Math.abs(desv) / 18), { etiqueta: 'desviación del campo', color: C.mal });
        return;
      }
      // suma de transitorios con y sin lock
      g.texto(t < T4 ? 'Transitorios sumados durante 4 horas' : 'Lock de ²H o de ¹H', 26, 34, { size: 12, weight: 700 });
      const k = suave(tramo(t, T3, T3 + 1.5)), sx = 50, sw = 300, sy = 290, sh = 200;
      const X = (hz) => sx + ((hz + 20) / 60) * sw;
      g.linea([[sx, sy], [sx + sw, sy]], { color: C.tenue, lw: 1 });
      g.linea(Array.from({ length: 601 }, (_, i) => { const hz = -20 + i / 10; return [X(hz), sy - lor(hz, 0, 0.25) * sh * 0.9]; }), { color: C.ok, lw: 1.6, alpha: k });
      g.linea(SIN.map((v, i) => [X(-20 + i / 10), sy - v * sh * 0.9 * AMP]), { color: C.mal, lw: 1.6, alpha: k });
      g.texto('−20 … +40 Hz alrededor de la línea', sx + sw / 2, sy + 14, { size: 9.5, color: C.tenue, align: 'center' });
      g.leyenda([[C.ok, 'con lock (reajuste en cada transitorio)'], [C.mal, `sin lock (altura ×${AMP})`]], sx, 62, { size: 9.5 });
      if (t >= T4) {
        const k2 = suave(tramo(t, T4, T4 + 1));
        [['CDCl₃, DMSO-d₆, D₂O…', 'lock de ²H', C.acento], ['disolvente sin deuterar', 'lock de ¹H', C.ion], ['disolvente distinto', 'lock y shim en una referencia', C.texto2]]
          .forEach(([a, b, col], i) => { g.texto(a, 390, 120 + i * 50, { size: 11, color: C.texto2, alpha: k2 }); g.texto(`→ ${b}`, 400, 140 + i * 50, { size: 11.5, weight: 700, color: col, alpha: k2 }); });
      }
    },
  };
}
