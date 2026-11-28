// Nanalysis: imán de Halbach formado por barras de sección hexagonal con piezas polares en la cavidad central (disposición de la
// patente EP2812901 de Nanalysis; no está confirmado que el 100PRO la use tal cual). Vista desde arriba: el tubo entra perpendicular
// al dibujo. El campo de los imanes se calcula sumando campos de dipolos 2D (B ∝ [2(m·û)û − m]/d²) de muchos elementos de cada barra.
// · regla de Halbach: la barra situada a un ángulo ψ está imanada a 2ψ → campo horizontal en la cavidad, casi nulo fuera;
// · piezas polares de alta permeabilidad: concentran el flujo sobre la muestra y lo uniformizan (perfil ilustrativo);
// · varillas de shim en el canal trasero de los polos (ajuste pasivo) y bobinas de shim electrónicas (ajuste fino); 0,5 Hz a 100 MHz
//   son 5 partes por mil millones (especificación de Nanalysis: < 0,5 Hz al 50 % de la altura).
// Parámetros: p.mhz (100).
import { tramo, suave, lerp, clamp } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear(p = {}) {
  const mhz = p.mhz || 100, B0 = mhz / 42.577;
  const T1 = 5.5, T2 = 11.5, T3 = 17.5, T4 = 23, dur = 29;
  const CX = 172, CY = 192, D = 54, A = D / Math.sqrt(3);        // distancia entre centros y lado (= circunradio) del hexágono
  // centros de las 18 barras: dos coronas de la red hexagonal
  const centros = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const x = D * (i + j / 2), y = D * j * (Math.sqrt(3) / 2), r = Math.hypot(x, y);
    if (r > 1 && r < 2 * D + 1) centros.push([x, y]);
  }
  const hexPts = (cx, cy, a) => Array.from({ length: 6 }, (_, k) => { const t = ((30 + 60 * k) * Math.PI) / 180; return [cx + a * Math.cos(t), cy + a * Math.sin(t)]; });
  // elementos de imanación (puntos dentro de cada hexágono) para una regla de orientación
  function elementos(regla) {
    const el = [];
    for (const [x, y] of centros) {
      const psi = Math.atan2(-y, x), ang = regla(psi);                 // y de pantalla hacia abajo
      for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) {
        const ex = x + (u + v / 2) * A * 0.36, ey = y + v * A * 0.36 * 0.866;
        if (Math.hypot(ex - x, ey - y) > A * 0.8) continue;
        el.push([CX + ex, CY + ey, Math.cos(ang), -Math.sin(ang)]);
      }
    }
    return el;
  }
  function campo(el, x, y) {
    let bx = 0, by = 0;
    for (const [ex, ey, mx, my] of el) {
      const dx = x - ex, dy = y - ey, d2 = dx * dx + dy * dy; if (d2 < 9) continue;
      const d = Math.sqrt(d2), ux = dx / d, uy = dy / d, md = mx * ux + my * uy;
      bx += (2 * md * ux - mx) / d2; by += (2 * md * uy - my) / d2;
    }
    return [bx, by];
  }
  const HAL = elementos((psi) => 2 * psi), Bc = Math.hypot(...campo(HAL, CX, CY));
  const rej = [];
  for (let x = -160; x <= 160; x += 20) for (let y = -160; y <= 160; y += 20) {
    const r = Math.hypot(x, y);
    if (r < A * 0.75 || (r > 2 * D + A + 8 && r < 172)) rej.push([CX + x, CY + y]);
  }
  const vH = rej.map(([x, y]) => campo(HAL, x, y));
  // perfiles ilustrativos de ΔB/B (ppm) a lo largo de x en la zona de la muestra
  const xs = Array.from({ length: 41 }, (_, i) => -1 + i / 20);
  const sinPolos = xs.map((u) => 900 * u * u - 250 * u ** 4 + 60 * u);
  const conPolos = xs.map((u) => 160 * u * u - 90 * u ** 4 + 25 * u ** 3);
  const varillas = xs.map((u) => 18 * u * u - 14 * u ** 4 + 6 * u ** 3);

  function barras(g, regla, kFl, alpha = 1) {
    const C = g.C;
    centros.forEach(([x, y], k) => {
      g.linea(hexPts(CX + x, CY + y, A - 1.2), { fill: k % 2 ? '#aeb4bb' : '#c4c9cf', color: C.metalOsc, lw: 0.8, cerrar: true, alpha });
      const psi = Math.atan2(-y, x), ang = regla(psi), L = 22;
      g.flecha(CX + x - (Math.cos(ang) * L) / 2, CY + y + (Math.sin(ang) * L) / 2, CX + x + (Math.cos(ang) * L) / 2, CY + y - (Math.sin(ang) * L) / 2, { color: C.ion, lw: 2.2, punta: 7, alpha: kFl * alpha });
    });
  }
  function flechas(g, alpha) {
    const C = g.C;
    rej.forEach(([x, y], i) => {
      const [bx, by] = vH[i], m = Math.hypot(bx, by) / Bc;
      if (m < 0.03) return;
      const L = clamp(m, 0, 1.4) * 15, ux = bx / Math.hypot(bx, by), uy = by / Math.hypot(bx, by);
      g.flecha(x - (ux * L) / 2, y - (uy * L) / 2, x + (ux * L) / 2, y + (uy * L) / 2, { color: C.acento, lw: 1.3, punta: 4.5, alpha: alpha * clamp(0.35 + m, 0, 1) });
    });
  }
  function polos(g, k, varK = 0) {
    const C = g.C, s = A / 2.8;                                     // px por cm de la patente escalada
    for (const sg of [1, -1]) {
      const xr = CX + sg * D / 2 - sg, xf = CX + sg * 1.725 * s, wr = 1.4 * s, wf = 1.0 * s;
      g.linea([[xf, CY - wf], [xr, CY - wr], [xr, CY + wr], [xf, CY + wf]], { fill: '#6c737c', color: C.metalOsc, lw: 1, cerrar: true, alpha: k });
      g.rect(xr - sg * 0.45 * s - 2.5, CY - 3, 5, 6, { fill: varK ? C.foton : '#9aa1aa', r: 1, alpha: k });
    }
  }
  function perfil(g, x0, y0, w, h, curvas, lim) {
    const C = g.C, X = (i) => x0 + (i / 40) * w, Y = (v) => y0 + h / 2 - (v / lim) * (h / 2) * 0.9;
    g.linea([[x0, Y(0)], [x0 + w, Y(0)]], { color: C.tenue, lw: 1 });
    g.linea([[x0, y0], [x0, y0 + h]], { color: C.tenue, lw: 1 });
    g.texto(`+${num(lim, 0)}`, x0 - 4, Y(lim), { size: 9.5, color: C.tenue, align: 'right' });
    g.texto(`−${num(lim, 0)}`, x0 - 4, Y(-lim), { size: 9.5, color: C.tenue, align: 'right' });
    for (const [v, col, a] of curvas) if (a > 0.01) g.linea(v.map((q, i) => [X(i), Y(clamp(q, -lim * 1.05, lim * 1.05))]), { color: col, lw: 2, alpha: a });
    g.texto('posición en la muestra (ilustrativo)', x0 + w, y0 + h + 12, { size: 9.5, color: C.tenue, align: 'right' });
  }

  return {
    titulo: 'Imán de Halbach con piezas polares',
    dur,
    fases: [
      { t: 0, texto: 'Visto desde arriba: barras de imán permanente de sección hexagonal rodean una cavidad central, por la que entra el tubo, perpendicular al dibujo. Es la disposición que describe una patente de Nanalysis; el número de barras es aproximado.' },
      { t: T1, texto: 'Regla de Halbach: la barra situada a un ángulo ψ está imanada con un ángulo 2ψ. Los campos de todas las barras se suman en la cavidad, donde el campo es horizontal, y casi se cancelan fuera: según Nanalysis, menos de 2 G fuera de la carcasa.' },
      { t: T2, texto: 'En la cavidad hay dos piezas polares de un material de alta permeabilidad, como el hierro. Concentran el flujo sobre la muestra y lo hacen más uniforme: la variación del campo de un lado a otro de la muestra se reduce mucho (perfil ilustrativo).' },
      { t: T3, texto: 'Cada pieza polar tiene un canal en su cara trasera con varillas roscadas de material permeable: al enroscarlas más o menos se corrigen los defectos de fabricación. El ajuste fino lo hacen después bobinas de shim electrónicas, con rutinas automáticas.' },
      { t: T4, texto: `Resultado: ${num(B0, 2)} T en la muestra, en los que el ¹H resuena a ${num(mhz)} MHz. La especificación de Nanalysis es una línea de menos de 0,5 Hz a media altura: ${num((0.5 / mhz) * 1000, 0)} partes por mil millones de ${num(mhz)} MHz.` },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      const X0 = 352;
      if (t < T2) {
        const k = t < T1 ? 0 : suave(tramo(t, T1, T1 + 3));
        barras(g, (psi) => lerp(0, 2 * psi, k), 1);
        if (k > 0.98) flechas(g, suave(tramo(t, T1 + 3, T1 + 4.5)));
        g.circulo(CX, CY, 5, { fill: C.liquido, stroke: C.metalOsc, lw: 1 });
        g.texto(t < T1 ? '18 barras hexagonales' : 'Imanación: ángulo 2ψ', X0, 40, { size: 13, weight: 700 });
        if (t < T1) {
          g.texto('Visto desde arriba: el tubo es el punto central', X0, 70, { size: 11, color: C.texto2 });
          g.texto('Flecha naranja: dirección de imanación', X0, 92, { size: 11, color: C.texto2 });
          g.texto('(disposición de la patente EP2812901)', X0, 114, { size: 10.5, color: C.tenue });
        } else {
          [[0, '→'], [60, '↖'], [90, '←'], [120, '↙'], [180, '→']].forEach(([ps, fl], i) => {
            const y = 76 + i * 30;
            g.texto(`ψ = ${ps}°`, X0, y, { size: 11.5, color: C.texto2 });
            g.texto(`2ψ = ${2 * ps}°`, X0 + 90, y, { size: 11.5, color: C.texto2 });
            g.texto(fl, X0 + 190, y, { size: 18, color: C.ion, weight: 700 });
          });
          g.texto('B₀ en la cavidad: horizontal', X0, 248, { size: 11.5, color: C.acento, weight: 700, alpha: suave(tramo(t, T1 + 3, T1 + 4)) });
          g.texto('Fuera: casi nulo (< 2 G)', X0, 270, { size: 11.5, color: C.texto2, alpha: suave(tramo(t, T1 + 3.5, T1 + 4.5)) });
        }
        return;
      }
      // con piezas polares: vista ampliada de la cavidad a la izquierda, perfil a la derecha
      barras(g, (psi) => 2 * psi, 0.35, 0.55);
      const kp = suave(tramo(t, T2, T2 + 1.5));
      polos(g, kp, t >= T3 ? 1 : 0);
      // líneas de campo entre los polos
      for (let i = -3; i <= 3; i++) {
        const y = CY + i * 4.2, curva = (1 - kp) * Math.abs(i) * 1.6;
        g.linea([[CX - 18, y + Math.sign(i) * curva], [CX, y], [CX + 18, y + Math.sign(i) * curva]], { color: C.acento, lw: 1.2, alpha: 0.8 });
      }
      g.circulo(CX, CY, 4, { fill: C.liquido, stroke: C.metalOsc, lw: 1 });
      g.rotulo('pieza polar', CX + 42, CY - 46, { size: 9.5 });
      g.linea([[CX + 38, CY - 38], [CX + 22, CY - 12]], { color: C.tenue, lw: 1 });
      if (t >= T3) { g.rotulo('varilla de shim', CX + 70, CY + 50, { size: 9.5, color: C.foton }); g.linea([[CX + 62, CY + 42], [CX + 26, CY + 3]], { color: C.foton, lw: 1 }); }
      g.texto(t < T4 ? 'ΔB/B a través de la muestra (ppm)' : 'El campo en cifras', X0, 40, { size: 12, weight: 700 });
      if (t < T4) {
        const kv = suave(tramo(t, T3 + 1, T3 + 2.5));
        const lim = t < T3 ? 900 : lerp(900, 200, suave(tramo(t, T3, T3 + 1)));
        perfil(g, X0 + 20, 60, 240, 190, [[sinPolos, C.mal, t < T3 ? 1 - kp * 0.6 : 0], [conPolos, C.ok, kp], [varillas, C.acento, kv]], lim);
        g.leyenda([...(t < T3 ? [[C.mal, 'sin polos']] : []), [C.ok, 'con polos'], ...(t >= T3 ? [[C.acento, '+ varillas de shim']] : [])], X0, 290, { size: 9.5 });
        if (t >= T3) g.texto('Después, shims electrónicos: < 0,5 Hz', X0, 316, { size: 10.5, color: C.texto2, alpha: kv });
      } else {
        const k = suave(tramo(t, T4, T4 + 1));
        [[`B₀ = ${num(B0, 3)} T`, C.texto], [`ν(¹H) = γB₀/2π = ${num(mhz)} MHz`, C.acento], [`ν(¹³C) = ${num(mhz * 0.25145, 1)} MHz · ν(²H) = ${num(mhz * 0.153506, 1)} MHz`, C.texto2],
          ['Línea < 0,5 Hz al 50 % de la altura', C.texto], [`= ${num(0.005, 3)} ppm = ${num((0.5 / mhz) * 1000, 0)} ppb`, C.ok], ['Campo disperso < 2 G fuera de la carcasa', C.texto2]]
          .forEach(([s, col], i) => g.texto(s, X0, 80 + i * 32, { size: 12, color: col, weight: i % 3 === 0 ? 700 : 500, alpha: k }));
      }
    },
  };
}
