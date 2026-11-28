// HSQC: cómo se construye un mapa de correlación ¹H–¹³C a un enlace.
// · Transferencia INEPT de la polarización de los ¹H a los ¹³C unidos; evolución del ¹³C durante t₁ a su propia frecuencia;
//   transferencia de vuelta y adquisición del ¹H (t₂) con desacoplamiento de ¹³C.
// · Se repite con t₁ creciente (p. ej. 128 incrementos): la amplitud del FID de ¹H queda modulada por cos(2π·ν_C·t₁).
// · Primera FT (t₂ → δH): una señal de ¹H cuya altura oscila con t₁ (interferograma). Segunda FT (t₁ → δC): pico de cruce (δH, δC).
// · Versión editada: CH y CH₃ con un signo, CH₂ con el opuesto. Ventaja de sensibilidad frente a observar el ¹³C con DEPT: del
//   orden de (γH/γC)^{3/2} ≈ 8 (orientativo). Picos del ibuprofeno con δ de bibliografía redondeados.
import { tramo, suave, clamp } from '../dibujo.js';
import { num, lor } from './rmn-util.js';

export default function crear() {
  const T1 = 6, T2 = 12, T3 = 18, T4 = 24, dur = 30;
  const NU = 3.2;                                                 // frecuencia de modulación dibujada (ciclos a lo largo de t₁)
  const PICOS = [[7.10, 129.4, 1], [7.21, 127.3, 1], [3.71, 44.9, 1], [2.45, 45.0, -1], [1.85, 30.2, 1], [1.50, 18.1, 1], [0.90, 22.4, 1]];
  const LAB = ['C-3,5', 'C-2,6', 'CH α', 'CH₂', 'CH iBu', 'CH₃ α', '(CH₃)₂'];

  function secuencia(g, x0, y0, w, k) {
    const C = g.C, yH = y0, yC = y0 + 44;
    g.texto('¹H', x0 - 8, yH - 4, { size: 11, weight: 700, align: 'right' }); g.texto('¹³C', x0 - 8, yC - 4, { size: 11, weight: 700, align: 'right' });
    g.linea([[x0, yH], [x0 + w, yH]], { color: C.tenue, lw: 1 }); g.linea([[x0, yC], [x0 + w, yC]], { color: C.tenue, lw: 1 });
    const P = (u, y, a, col) => g.rect(x0 + u * w, y - a, a > 20 ? 7 : 4, a, { fill: col });
    P(0.02, yH, 18, C.ion); P(0.1, yH, 24, C.ion); P(0.1, yC, 24, C.e); P(0.18, yH, 18, C.ion); P(0.18, yC, 18, C.e);
    const t1 = 0.05 + 0.18 * k;
    g.rect(x0 + 0.21 * w, yC - 26, t1 * w, 26, { fill: C.campo });
    g.texto('t₁', x0 + (0.21 + t1 / 2) * w, yC - 32, { size: 11, weight: 700, align: 'center' });
    const u2 = 0.21 + t1;
    P(u2, yH, 18, C.ion); P(u2, yC, 18, C.e); P(u2 + 0.08, yH, 24, C.ion); P(u2 + 0.08, yC, 24, C.e);
    const ua = u2 + 0.16;
    g.linea(Array.from({ length: 100 }, (_, i) => { const u = i / 99; return [x0 + (ua + u * (0.98 - ua)) * w, yH - 14 * Math.exp(-u * 3) * Math.cos(u * 45)]; }), { color: C.ion, lw: 1.2 });
    g.rect(x0 + ua * w, yC - 6, (0.98 - ua) * w, 6, { fill: C.e, alpha: 0.35 });
    g.texto('INEPT', x0 + 0.1 * w, yH - 32, { size: 9.5, color: C.tenue, align: 'center' });
    g.texto('t₂: FID de ¹H', x0 + (ua + 0.1) * w, yH - 22, { size: 9.5, color: C.tenue });
  }

  return {
    titulo: 'Cómo se construye un mapa HSQC',
    dur,
    fases: [
      { t: 0, texto: 'En el HSQC, unos pulsos (INEPT) pasan la polarización de cada ¹H al ¹³C al que está unido. Durante un tiempo t₁ la magnetización evoluciona a la frecuencia del ¹³C; después vuelve al ¹H, que es lo que se registra, mientras se desacopla el ¹³C.' },
      { t: T1, texto: 'El experimento se repite alargando t₁ en pasos iguales, por ejemplo 128 veces. La amplitud del FID de ¹H cambia de un incremento a otro: oscila a la frecuencia del ¹³C unido a ese protón.' },
      { t: T2, texto: 'La transformada de Fourier de cada FID (en t₂) da un espectro de ¹H. La altura de la señal sube y baja con t₁: es un interferograma que contiene la frecuencia del ¹³C.' },
      { t: T3, texto: 'Una segunda transformada de Fourier, ahora a lo largo de t₁, convierte esa oscilación en una posición: el pico de cruce aparece en (δH, δC). Con todas las señales a la vez, el ibuprofeno da un pico por cada C–H. En la versión editada, el CH₂ sale con signo opuesto (azul).' },
      { t: T4, texto: 'Como se detecta el ¹H, el HSQC es unas ocho veces más sensible que observar el ¹³C con un DEPT (orden de magnitud). Pero dura NS × incrementos × TR: con 4 transitorios, 128 incrementos y 1,5 s, unos 13 minutos. Los gradientes opcionales permiten usar menos transitorios por incremento.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < T1) {
        secuencia(g, 70, 90, 520, suave(tramo(t, 1, T1 - 1)));
        // dibujo molecular: H → C → H
        const k = suave(tramo(t, 0.5, 2.5));
        g.circulo(200, 240, 16, { fill: C.ion, alpha: k }); g.texto('¹H', 200, 240.5, { size: 11, color: '#fff', weight: 700, align: 'center', alpha: k });
        g.circulo(330, 240, 20, { fill: C.e, alpha: k }); g.texto('¹³C', 330, 240.5, { size: 11, color: '#fff', weight: 700, align: 'center', alpha: k });
        g.linea([[216, 240], [310, 240]], { color: C.texto2, lw: 3, alpha: k });
        const u = (t % 3) / 3;
        g.flecha(220, 214, 312, 214, { color: C.ion, lw: 1.8, alpha: k * (u < 0.5 ? 1 : 0.3) });
        g.flecha(312, 268, 220, 268, { color: C.e, lw: 1.8, alpha: k * (u >= 0.5 ? 1 : 0.3) });
        g.texto('ida: INEPT', 266, 204, { size: 9.5, align: 'center', color: C.ion, alpha: k });
        g.texto('vuelta: se detecta el ¹H', 266, 286, { size: 9.5, align: 'center', color: C.e, alpha: k });
        g.texto('¹J(C,H) ≈ 145 Hz', 420, 244, { size: 11, color: C.texto2, alpha: k });
        return;
      }
      if (t < T3) {
        // FID (o espectros) apilados a lo largo de t₁
        const espectro = t >= T2, n = 16, kk = clamp((t - T1) / 3);
        g.texto(espectro ? 'Tras la FT en t₂: espectro de ¹H de cada incremento' : 'FID de ¹H para t₁ creciente', 30, 34, { size: 12, weight: 700 });
        for (let i = 0; i < Math.round(n * (espectro ? 1 : kk)); i++) {
          const y = 300 - i * 15.5, x0 = 70 + i * 6, amp = Math.cos((2 * Math.PI * NU * i) / n);
          if (espectro) {
            g.linea(Array.from({ length: 121 }, (_, j) => { const u = j / 120; return [x0 + u * 300, y - amp * 26 * lor(u, 0.45, 0.012)]; }), { color: C.ion, lw: 1.1, alpha: 0.9 });
          } else {
            g.linea(Array.from({ length: 121 }, (_, j) => { const u = j / 120; return [x0 + u * 300, y - amp * 12 * Math.exp(-u * 3) * Math.cos(u * 40)]; }), { color: C.ion, lw: 1, alpha: 0.9 });
          }
        }
        g.flecha(52, 305, 52 + 16 * 6, 305 - 16 * 15.5, { color: C.tenue, lw: 1.2 });
        g.texto('t₁', 52 + 16 * 6 - 14, 305 - 16 * 15.5 + 4, { size: 11, weight: 700, color: C.texto2 });
        g.texto(espectro ? 'δH' : 't₂', 70 + 300, 324, { size: 11, weight: 700, color: C.texto2 });
        if (espectro) {
          // interferograma: altura del pico frente a t₁
          const gx = 470, gy = 200, gw = 140, gh = 70, k = suave(tramo(t, T2 + 1, T2 + 2));
          g.texto('altura frente a t₁', gx, gy - gh - 14, { size: 10.5, color: C.texto2, weight: 600, alpha: k });
          g.linea([[gx, gy], [gx + gw, gy]], { color: C.tenue, lw: 1, alpha: k });
          g.linea(Array.from({ length: 121 }, (_, j) => { const u = j / 120; return [gx + u * gw, gy - Math.cos(2 * Math.PI * NU * u) * gh * Math.exp(-u * 0.8)]; }), { color: C.e, lw: 1.8, alpha: k });
          g.texto('oscila a la frecuencia del ¹³C', gx, gy + gh + 16, { size: 10, color: C.e, alpha: k });
        }
        return;
      }
      // mapa 2D
      const L = 80, T = 50, W = 420, H = 270, X = (h) => L + ((8 - h) / 8) * W, Y = (c) => T + (c / 150) * H;
      g.texto('Mapa HSQC editado del ibuprofeno', 30, 30, { size: 12, weight: 700 });
      g.rect(L, T, W, H, { stroke: C.linea, lw: 1 });
      for (let h = 0; h <= 8; h += 2) g.texto(String(h), X(h), T + H + 12, { size: 9.5, color: C.tenue, align: 'center' });
      for (let c = 0; c <= 150; c += 50) g.texto(String(c), L - 6, Y(c), { size: 9.5, color: C.tenue, align: 'right' });
      g.texto('δ ¹H (ppm)', L + W, T + H + 26, { size: 10, color: C.texto2, align: 'right' });
      g.texto('δ ¹³C', L - 40, T + 6, { size: 10, color: C.texto2 });
      const k = suave(tramo(t, T3, T3 + 2));
      PICOS.forEach(([h, c, s], i) => {
        const col = s > 0 ? C.ion : '#3b7dd8';
        for (let r = 1; r <= 3; r++) g.circulo(X(h), Y(c), (2 + r * 2.2) * k, { stroke: col, lw: 1.2 });
        g.texto(LAB[i], X(h) + 12, Y(c) - 8 + [22, 0, 0, 14, 12, -2, 0][i], { size: 9.5, color: col, weight: 600, alpha: k });
      });
      g.leyenda([[C.ion, 'CH, CH₃'], ['#3b7dd8', 'CH₂']], L, T + H + 44, { size: 10 });
      if (t >= T4) {
        const k2 = suave(tramo(t, T4, T4 + 1));
        g.rect(515, 60, 105, 150, { fill: C.vacio, stroke: C.linea, r: 6, alpha: k2 });
        [['Duración', C.texto], ['NS × NI × TR', C.texto2], ['4 × 128 × 1,5 s', C.texto2], ['≈ 13 min', C.acento], ['', C.texto], ['Sensibilidad', C.texto], ['≈ 8 × DEPT', C.ok]]
          .forEach(([s, col], i) => g.texto(s, 567, 78 + i * 19, { size: 10.5, color: col, weight: i === 0 || i === 5 ? 700 : 500, align: 'center', alpha: k2 }));
      }
    },
  };
}
