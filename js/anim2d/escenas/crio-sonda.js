// Criosonda: corte de la cabeza de una CryoProbe Prodigy (esquema, proporciones aproximadas). En el centro, el tubo de RMN dentro de un
// tubo caliente por el que sube el gas de temperatura variable (VT); alrededor, un espacio de vacío; después, las bobinas de RF sobre un
// soporte frío unido a un intercambiador de calor de cobre que enfría el nitrógeno llegado por la línea de transferencia; por fuera, la
// pared de la sonda a temperatura ambiente. A la derecha, perfil de temperatura a lo largo del radio.
// Temperatura de las partes frías: la del nitrógeno líquido (83 K en las Prodigy de Cornell); muestra a 25 °C (ajustable de −40 a 150 °C).
import { tramo, suave, lerp, clamp } from '../dibujo.js';

export default function crear() {
  const T1 = 4, T2 = 9, T3 = 13.5, T4 = 17.5, dur = 22;
  const cx = 168;                                        // eje de la sonda en el dibujo
  // radios en el dibujo (px): muestra, tubo caliente, bobina interior, exterior, soporte, pared
  const R = { liq: 12, tubo: 15, ins0: 18, ins1: 21, b1: 31, b2: 44, sop: 50, pared0: 112, pared1: 120 };
  const yTop = 34, yBot = 312, yInt = 250;               // arriba de la cabeza, abajo y parte superior del intercambiador

  return {
    titulo: 'Dentro de la cabeza de la criosonda',
    dur,
    fases: [
      { t: 0, texto: 'Corte de la cabeza de la sonda (esquema). En el centro, el tubo de RMN; alrededor, un tubo caliente, un espacio de vacío, las dos bobinas de radiofrecuencia y la pared exterior de la sonda.' },
      { t: T1, texto: 'El nitrógeno líquido llega por la línea de transferencia y recorre los canales de un intercambiador de cobre. El bloque enfría el soporte de las bobinas, que bajan a la temperatura del nitrógeno (en Cornell, 83 K, unos −190 °C). El gas sale caliente por la línea de retorno.' },
      { t: T2, texto: 'Mientras, por el tubo caliente sube el gas de temperatura variable y rodea la muestra: se mantiene a 25 °C, o a la temperatura elegida entre −40 y 150 °C.' },
      { t: T3, texto: 'Lo que lo hace posible es el vacío entre ambos mundos: sin aire no hay conducción ni convección, y apenas llega calor por radiación y por los soportes. Por eso hay un salto de más de 200 °C en pocos milímetros.' },
      { t: T4, texto: 'La bobina interior, la más cercana a la muestra, es la del canal de banda ancha, la que observa el ¹³C; la exterior es la de ¹H, para el desacoplamiento y el DEPT. Debajo, en la base de la sonda, los preamplificadores también están fríos.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      const kF = suave(tramo(t, T1 + 0.6, T1 + 3.2));       // enfriamiento
      const kV = suave(tramo(t, T2, T2 + 1));
      const kVac = suave(tramo(t, T3, T3 + 1)), kB = suave(tramo(t, T4, T4 + 1));
      const frio = (k) => (k > 0.5 ? C.frio : C.metal);
      g.rect(10, 10, 316, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('Cabeza de la sonda (corte)', 22, 24, { size: 11, color: C.texto2, weight: 700 });
      const banda = (r0, r1, y0, y1, o) => { g.rect(cx - r1, y0, r1 - r0, y1 - y0, o); g.rect(cx + r0, y0, r1 - r0, y1 - y0, o); };
      // pared exterior (caliente) y tapa
      banda(R.pared0, R.pared1, yTop, yBot, { fill: C.metal, stroke: C.metalOsc, lw: 0.8 });
      g.rect(cx - R.pared1, yTop - 6, 2 * R.pared1, 6, { fill: C.metal, stroke: C.metalOsc, lw: 0.8 });
      // vacío
      banda(R.ins1, R.pared0, yTop, yBot, { fill: C.vacio, alpha: 0.9 });
      if (kVac > 0) { for (let i = 0; i < 26; i++) { const yy = yTop + 10 + ((i * 37) % (yBot - yTop - 20)), xx = R.ins1 + 6 + ((i * 53) % (R.pared0 - R.ins1 - 12)); g.texto('·', cx - xx, yy, { size: 14, color: C.tenue, alpha: kVac }); g.texto('·', cx + xx, yy, { size: 14, color: C.tenue, alpha: kVac }); }
        g.rotulo('vacío', cx + 82, 200, { size: 11, color: C.acento, alpha: kVac }); g.rotulo('vacío', cx - 82, 200, { size: 11, color: C.acento, alpha: kVac }); }
      // intercambiador y soporte frío
      const colInt = kF > 0.05 ? C.frio : '#b87342';
      banda(R.ins1 + 4, R.pared0 - 18, yInt, yInt + 30, { fill: '#b87342', stroke: '#8f522a', lw: 0.8 });
      banda(R.ins1 + 4, R.pared0 - 18, yInt, yInt + 30, { fill: C.frio, alpha: 0.6 * kF });
      for (let i = 0; i < 4; i++) banda(R.ins1 + 12 + i * 18, R.ins1 + 20 + i * 18, yInt + 8, yInt + 22, { fill: C.liquido, alpha: 0.3 + 0.6 * kF });
      banda(R.b2 + 3, R.sop, 70, yInt, { fill: C.frio, alpha: 0.15 + 0.35 * kF, stroke: C.linea, lw: 0.6 });
      void colInt;
      // bobinas (corte de los conductores)
      for (let i = 0; i < 6; i++) {
        const y = 120 + i * 18;
        for (const s of [-1, 1]) {
          g.circulo(cx + s * R.b1, y + 6, 4, { fill: '#c57a3e', stroke: kF > 0.5 ? C.frio : '#8f522a', lw: 1.6 });
          if (i < 5) g.circulo(cx + s * R.b2, y + 15, 4, { fill: '#d9a066', stroke: kF > 0.5 ? C.frio : '#8f522a', lw: 1.6 });
        }
      }
      if (kB > 0) {
        g.rotulo('bobina interior: ¹³C (BB)', cx - 70, 98, { size: 10, color: C.ion, alpha: kB });
        g.rotulo('exterior: ¹H', cx + 70, 98, { size: 10, color: C.e, alpha: kB });
      }
      // tubo caliente, gas VT y muestra
      banda(R.ins0, R.ins1, yTop - 6, yBot, { fill: C.panel, stroke: C.tenue, lw: 0.8 });
      g.rect(cx - R.tubo, yTop - 6, 2 * R.tubo, 230, { stroke: C.tenue, lw: 1, r: 3 });
      g.rect(cx - R.liq, 112, 2 * R.liq, 116, { fill: C.liquido, alpha: 0.55, r: 2 });
      if (kV > 0) for (let i = 0; i < 8; i++) {
        const y = yBot - ((t * 50 + i * 40) % (yBot - yTop));
        for (const s of [-1, 1]) g.flecha(cx + s * (R.tubo + 1.5), y + 8, cx + s * (R.tubo + 1.5), y - 6, { color: C.calor, lw: 1.3, punta: 4, alpha: 0.8 * kV });
      }
      // nitrógeno: entrada y salida por la parte inferior
      if (t >= T1) {
        const k = suave(tramo(t, T1, T1 + 0.8));
        g.linea([[cx - 70, yBot + 30], [cx - 70, yInt + 15]], { color: C.frio, lw: 4, alpha: k });
        g.linea([[cx + 70, yInt + 15], [cx + 70, yBot + 30]], { color: C.gas, lw: 4, alpha: k });
        for (let i = 0; i < 3; i++) { const u = ((t * 0.7 + i / 3) % 1); g.circulo(cx - 70, lerp(yBot + 28, yInt + 18, u), 3, { fill: C.frio, alpha: k }); g.circulo(cx + 70, lerp(yInt + 18, yBot + 28, u), 3, { fill: C.gas, alpha: k }); }
        g.texto('N₂ líquido', cx - 70, 340, { size: 10, color: C.frio, weight: 700, align: 'center', alpha: k });
        g.texto('N₂ gas', cx + 70, 340, { size: 10, color: C.tenue, weight: 700, align: 'center', alpha: k });
      }
      g.texto('muestra', cx, 238, { size: 9.5, color: C.texto2, align: 'center', weight: 600 });
      /* --- perfil de temperatura --- */
      const X0 = 336, W = 294;
      g.rect(X0, 10, W, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('Temperatura de cada pieza, del eje hacia fuera', X0 + 12, 24, { size: 11, color: C.texto2, weight: 700 });
      const gx = X0 + 44, gw = W - 64, gy = 300, gh = 230, Tmin = 50, Tmax = 330;
      const X = (r) => gx + (r / R.pared1) * gw, Y = (T) => gy - ((T - Tmin) / (Tmax - Tmin)) * gh;
      g.linea([[gx, gy - gh - 6], [gx, gy], [gx + gw + 6, gy]], { color: C.tenue, lw: 1.2 });
      for (const T of [77, 200, 298]) { g.linea([[gx - 4, Y(T)], [gx, Y(T)]], { color: C.tenue }); g.texto(`${T} K`, gx - 6, Y(T), { size: 9.5, color: C.tenue, align: 'right' }); }
      g.texto('r', gx + gw + 4, gy + 12, { size: 10, color: C.tenue });
      const Tc = lerp(298, 83, kF), Ts = 298;
      const perfil = [[0, Ts], [R.ins1, Ts], [R.ins1 + 0.01, Tc], [R.sop, Tc], [R.pared0 - 18, Tc], [R.pared0 - 17.99, 293], [R.pared1, 293]];
      g.linea(perfil.map(([r, T]) => [X(r), Y(T)]), { color: C.acento, lw: 2.4 });
      // zonas
      const zona = (r0, r1, txt, col, yy) => { g.rect(X(r0), gy + 4, X(r1) - X(r0), 8, { fill: col, alpha: 0.7, r: 2 }); g.texto(txt, (X(r0) + X(r1)) / 2, gy + 24 + yy, { size: 9, color: C.texto2, align: 'center' }); };
      zona(0, R.ins1, 'muestra', C.calor, 0); zona(R.ins1, R.pared0, 'vacío · bobinas frías', C.frio, 0); zona(R.pared0, R.pared1, 'pared', C.metal, 12);
      g.texto(`bobinas: ${Math.round(Tc)} K (${Math.round(Tc - 273)} °C)`, X0 + 14, 56, { size: 11.5, weight: 700, color: kF > 0.5 ? C.frio : C.texto });
      g.texto(`muestra: ${Math.round(Ts)} K (${Math.round(Ts - 273)} °C)`, X0 + 14, 74, { size: 11.5, weight: 700, color: C.calor });
      if (kVac > 0) g.rotulo('salto de > 200 °C a través del vacío', X(R.ins1) + 60, Y(190), { size: 10, color: C.acento, alpha: kVac });
      void clamp;
    },
  };
}
