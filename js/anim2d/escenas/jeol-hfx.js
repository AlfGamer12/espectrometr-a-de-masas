// RMN: conmutación de la bobina HF de la sonda JEOL ROYALPROBE HFX (400 MHz). A la izquierda, esquema del circuito resonante de la
// bobina HF con sus condensadores de sintonía (T) y adaptación (M), movidos por motores, y el conmutador que añade una segunda
// resonancia. A la derecha, la curva de reflexión S₁₁ (lo que mide la sintonía automática): un mínimo en ¹H, el mínimo desplazado a
// ¹⁹F, dos mínimos a la vez en sintonía doble y lo que ocurre con un núcleo fuera de sintonía (la potencia se refleja).
// Parámetros: p.fH (MHz, 399,78) · p.fF (MHz, 376,17). La construcción interna del conmutador no está publicada: el esquema es didáctico.
import { tramo, suave, lerp } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear(p = {}) {
  const fH = p.fH || 399.78, fF = p.fF || 376.17;
  const T1 = 5, T2 = 10.5, T3 = 16, dur = 22;
  const f0 = 360, f1 = 412;

  /** Estado de la sintonía en el instante t: lista de mínimos [frecuencia, profundidad 0…1]. */
  function minimos(t) {
    if (t < T1) return [[fH, 1]];
    if (t < T2) { const k = suave(tramo(t, T1 + 0.6, T1 + 3)); return [[lerp(fH, fF, k), 1]]; }
    if (t < T3) { const k = suave(tramo(t, T2 + 0.5, T2 + 2.5)); return [[lerp(fF, fF, k), 1], [lerp(fF, fH, k), k]]; }
    return [[fH, 1]];
  }
  return {
    titulo: 'Conmutación de la bobina HF: sintonía simple y doble',
    dur,
    fases: [
      { t: 0, texto: `La bobina HF forma con sus condensadores un circuito resonante. La sintonía automática mide qué fracción de la potencia vuelve reflejada a cada frecuencia (S₁₁): en sintonía simple a ¹H hay un único mínimo, a ${num(fH, 1)} MHz. Ahí la potencia entra en la bobina.` },
      { t: T1, texto: `Para observar el ¹⁹F en sintonía simple, los motores de la base giran los condensadores de sintonía (T) y de adaptación (M) y llevan el mínimo hasta ${num(fF, 1)} MHz. Según JEOL, en este modo la sensibilidad y los pulsos son los de la ROYALPROBE estándar.` },
      { t: T2, texto: 'En sintonía doble, el conmutador añade al circuito una segunda resonancia: la misma bobina presenta dos mínimos, a ¹H y a ¹⁹F a la vez. Así se puede observar un núcleo e irradiar el otro: ¹H{¹⁹F}, ¹⁹F{¹H} o ¹³C{¹H,¹⁹F}, con la bobina LF en el ¹³C.' },
      { t: T3, texto: 'Si la bobina solo resuena a ¹H, un pulso a la frecuencia del ¹⁹F se refleja casi entero: ni llega a la muestra ni vuelve la señal. Por eso una sonda convencional fija en ¹H no puede desacoplar el flúor; la HFX cambia de modo sola, sin cambiar de sonda ni de cables.' },
    ],
    dibujar(g, t) {
      const C = g.C, NAR = '#ff8a1f', VER = C.ok;
      const doble = t >= T2 + 0.5 && t < T3;
      /* --- circuito --- */
      g.rect(10, 10, 268, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('Circuito de la bobina HF (esquema)', 22, 26, { size: 11, color: C.texto2, weight: 700 });
      const yA = 80, yB = 250, xL = 60, xT = 140, xM = 214;
      // bobina (inductancia) a la izquierda
      for (let i = 0; i < 6; i++) g.circulo(xL, yA + 30 + i * 22, 10, { stroke: '#b87342', lw: 2.6 });
      g.texto('bobina HF', xL + 16, yA + 22, { size: 10, color: '#8f522a', weight: 700 });
      g.linea([[xL, yA + 20], [xL, yA], [xM, yA], [xM, yA + 50]], { color: C.metalOsc, lw: 2 });
      g.linea([[xL, yA + 150], [xL, yB], [xM, yB], [xM, yA + 110]], { color: C.metalOsc, lw: 2 });
      // condensadores: sintonía T (paralelo) y adaptación M (serie hacia el cable de 50 Ω)
      const cond = (x, y, et, giro) => {
        g.linea([[x - 14, y - 4], [x + 14, y - 4]], { color: C.texto, lw: 3 }); g.linea([[x - 14, y + 4], [x + 14, y + 4]], { color: C.texto, lw: 3 });
        g.flecha(x - 16, y + 14, x + 16, y - 14, { color: NAR, lw: 1.4, punta: 6 });
        g.texto(et, x + 20, y + 2, { size: 11, color: C.texto, weight: 700 });
        // motor que gira el condensador
        g.circulo(x - 30, y, 9, { fill: C.metal, stroke: C.metalOsc });
        const a = giro * 6; g.linea([[x - 30, y], [x - 30 + 7 * Math.cos(a), y + 7 * Math.sin(a)]], { color: '#fff', lw: 2 });
      };
      g.linea([[xT, yA], [xT, 150]], { color: C.metalOsc, lw: 2 }); g.linea([[xT, 172], [xT, yB]], { color: C.metalOsc, lw: 2 });
      const mueve = (t > T1 + 0.6 && t < T1 + 3) || (t > T2 + 0.5 && t < T2 + 2.5) ? t : 0;
      cond(xT, 161, 'T', mueve);
      g.linea([[xM, yA + 50], [xM, yA + 69]], { color: C.metalOsc, lw: 2 }); g.linea([[xM, yA + 91], [xM, yA + 110]], { color: C.metalOsc, lw: 2 });
      cond(xM, yA + 80, 'M', mueve * 1.3);
      g.linea([[xM, yA], [xM + 40, yA]], { color: C.metalOsc, lw: 2 });
      g.texto('al preamplificador →', 268, yA - 10, { size: 9.5, color: C.tenue, align: 'right' });
      // rama del conmutador: segunda resonancia (se conecta en sintonía doble)
      const kD = t >= T2 && t < T3 ? suave(tramo(t, T2, T2 + 0.6)) : 0;
      const yS = 300;
      g.linea([[xL, yB], [xL, yS], [96, yS]], { color: C.metalOsc, lw: 2 });
      const ang = lerp(-0.55, 0, kD);
      g.linea([[96, yS], [96 + 30 * Math.cos(ang), yS + 30 * Math.sin(ang)]], { color: kD > 0.5 ? VER : C.texto, lw: 3 });
      g.circulo(96, yS, 3, { fill: C.texto });
      g.linea([[128, yS], [150, yS]], { color: C.metalOsc, lw: 2 });
      for (let i = 0; i < 3; i++) g.circulo(160 + i * 12, yS, 6, { stroke: '#b87342', lw: 2, alpha: 0.5 + 0.5 * kD });
      g.linea([[202, yS - 8], [202, yS + 8]], { color: C.texto, lw: 3, alpha: 0.5 + 0.5 * kD }); g.linea([[208, yS - 8], [208, yS + 8]], { color: C.texto, lw: 3, alpha: 0.5 + 0.5 * kD });
      g.linea([[208, yS], [240, yS], [240, yB], [xM, yB]], { color: C.metalOsc, lw: 2 });
      g.rotulo(kD > 0.5 ? 'conmutador: modo doble' : 'conmutador: modo simple', 150, 328, { size: 10, color: kD > 0.5 ? VER : C.texto2 });

      /* --- curva S₁₁ --- */
      const X0 = 290, W = 340;
      g.rect(X0, 10, W, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('Reflexión de la bobina HF (S₁₁)', X0 + 12, 26, { size: 11, color: C.texto2, weight: 700 });
      const gx = X0 + 44, gw = W - 64, gy = 60, gh = 200;
      const X = (f) => gx + ((f - f0) / (f1 - f0)) * gw, Y = (db) => gy + (-db / 30) * gh;
      for (const db of [0, -10, -20, -30]) { g.linea([[gx, Y(db)], [gx + gw, Y(db)]], { color: C.rejilla, lw: 1 }); g.texto(String(db), gx - 6, Y(db), { size: 9.5, color: C.tenue, align: 'right' }); }
      for (let f = 360; f <= 410; f += 10) g.texto(String(f), X(f), gy + gh + 14, { size: 9.5, color: C.tenue, align: 'center' });
      g.texto('MHz', gx + gw, gy + gh + 28, { size: 9.5, color: C.tenue, align: 'right' });
      g.texto('dB', gx - 30, gy - 10, { size: 9.5, color: C.tenue });
      const M = minimos(t);
      const s11 = (f) => { let r = 1; for (const [fc, k] of M) r *= 1 - 0.997 * k / (1 + ((f - fc) / 0.9) ** 2); return 10 * Math.log10(Math.max(r, 1e-3)); };
      const pts = []; for (let i = 0; i <= 900; i++) { const f = f0 + (i / 900) * (f1 - f0); pts.push([X(f), Y(s11(f))]); }
      g.linea(pts, { color: NAR, lw: 2 });
      for (const [n, f, col] of [['¹⁹F', fF, C.anion], ['¹H', fH, C.e]]) {
        g.linea([[X(f), gy - 4], [X(f), gy + gh]], { color: col, lw: 1, dash: [3, 3] });
        g.texto(`${n} ${num(f, 1)}`, X(f), gy - 12, { size: 10, color: col, weight: 700, align: 'center' });
      }
      g.rotulo(t < T1 ? 'sintonía simple · ¹H' : t < T2 ? 'sintonía simple · ¹⁹F' : t < T3 ? 'sintonía doble · ¹H + ¹⁹F' : 'fija en ¹H', X0 + W / 2, 300, { size: 11, color: doble ? VER : C.texto2 });
      // potencia incidente y reflejada a la frecuencia del ¹⁹F con la bobina fija en ¹H
      if (t >= T3) {
        const k = suave(tramo(t, T3 + 0.3, T3 + 1.5)), y = 330, x = X(fF);
        for (let i = 0; i < 4; i++) { const u = ((t * 0.8 + i / 4) % 1); g.flecha(x - 60 + u * 50, y - 8, x - 54 + u * 50, y - 8, { color: C.foton, lw: 2, alpha: k }); g.flecha(x + 4 - u * 50, y + 6, x - 2 - u * 50, y + 6, { color: C.mal, lw: 2, alpha: k }); }
        g.texto('¹⁹F: la potencia se refleja', x + 16, y, { size: 10, color: C.mal, weight: 700, alpha: k });
      }
    },
  };
}
