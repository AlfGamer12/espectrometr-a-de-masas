// RMN: árbol de acoplamiento de un H vinílico (Hx de un grupo –CH=CH₂, como en el estireno). Hx se acopla con Ha (trans, J ≈ 17 Hz)
// y con Hb (cis, J ≈ 11 Hz): primero se desdobla con la J mayor y luego con la menor → doblete de dobletes, 4 líneas iguales.
// Si las dos J fueran iguales, las líneas centrales coincidirían (triplete 1:2:1). Parámetros: p.J1 (17,6), p.J2 (10,9).
import { tramo, suave, lerp } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear(p = {}) {
  const J1 = p.J1 || 17.6, J2b = p.J2 || 10.9;
  const T1 = 3.4, T2 = 6.6, T3 = 10.4, T4 = 14.6, dur = 19;
  const k = 6.2;                                        // px por Hz

  return {
    titulo: 'Árbol de acoplamiento: doblete de dobletes',
    dur,
    fases: [
      { t: 0, texto: `El H interno de un grupo vinilo (Hx) tiene dos vecinos que no son equivalentes: Ha, en trans (J ≈ ${num(J1, 0)} Hz), y Hb, en cis (J ≈ ${num(J2b, 0)} Hz). La regla n + 1 no sirve: no es un triplete.` },
      { t: T1, texto: `Se construye un árbol. Primero, la constante mayor: Ha puede estar en α o en β, y la señal de Hx se desdobla en dos líneas separadas ${num(J1, 1)} Hz.` },
      { t: T2, texto: `Después, cada una de esas líneas se desdobla por Hb, ${num(J2b, 1)} Hz. Resultado: un doblete de dobletes (dd), cuatro líneas de igual intensidad. Las dos J se leen directamente como separaciones.` },
      { t: T3, texto: 'Si las dos constantes se fueran igualando, las dos líneas centrales se acercarían hasta coincidir: con J₁ = J₂ el dd se convierte en un triplete 1:2:1, el resultado de la regla n + 1.' },
      { t: T4, texto: 'En general, n₁ vecinos con J₁ y n₂ con J₂ dan hasta (n₁ + 1)(n₂ + 1) líneas; el multiplete se nombra de la J mayor a la menor: dd, dt, td, ddd…' },
    ],
    dibujar(g, t) {
      const C = g.C, cA = C.m[0], cB = C.m[2], cX = C.ion;
      const J2 = t < T3 ? J2b : lerp(J2b, J1, suave(tramo(t, T3 + 0.4, T4 - 0.6))) - (t > T4 ? lerp(0, J1 - J2b, suave(tramo(t, T4, T4 + 1))) : 0);
      /* --- fragmento vinilo --- */
      g.rect(10, 10, 230, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      const c1 = [90, 160], c2 = [160, 160];
      g.linea([c1, c2], { color: C.metalOsc, lw: 2.4 }); g.linea([[c1[0], c1[1] + 6], [c2[0], c2[1] + 6]], { color: C.metalOsc, lw: 2.4 });
      const sust = [[c1, [52, 104], 'R', C.neutro], [c1, [52, 216], 'Hx', cX], [c2, [198, 104], 'Ha', cA], [c2, [198, 216], 'Hb', cB]];
      for (const [a, b, l, col] of sust) {
        g.linea([a, b], { color: C.metalOsc, lw: 2 });
        g.circulo(b[0], b[1], 13, { fill: col }); g.texto(l, b[0], b[1] + 0.5, { size: 10, color: '#fff', weight: 700, align: 'center' });
      }
      g.circulo(c1[0], c1[1] + 3, 10, { fill: C.metalOsc }); g.circulo(c2[0], c2[1] + 3, 10, { fill: C.metalOsc });
      // acoplamientos
      const kA = suave(tramo(t, T1 - 0.5, T1 + 0.5)), kB = suave(tramo(t, T2 - 0.5, T2 + 0.5));
      g.curva([[64, 216], [125, 70], [190, 104]], { color: cA, lw: 1.6, dash: [4, 3], alpha: kA });
      g.rotulo(`J(trans) = ${num(J1, 1)} Hz`, 125, 58, { size: 10, color: cA, alpha: kA });
      g.curva([[66, 222], [125, 262], [186, 222]], { color: cB, lw: 1.6, dash: [4, 3], alpha: kB });
      g.rotulo(`J(cis) = ${num(J2, 1)} Hz`, 125, 282, { size: 10, color: cB, alpha: kB });
      g.texto('señal observada: Hx', 125, 30, { size: 11, color: cX, weight: 700, align: 'center' });

      /* --- árbol --- */
      const X0 = 250, W = 380, cx = X0 + W / 2;
      g.rect(X0, 10, W, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      const y0 = 40, y1 = 108, y2 = 186, yb = 300;
      g.linea([[cx, y0], [cx, y0 + 30]], { color: cX, lw: 2.5 });
      g.texto('Hx sin acoplar', cx + 8, y0 + 4, { size: 10, color: C.texto2 });
      const k1 = tramo(t, T1, T1 + 1.4), k2 = tramo(t, T2, T2 + 1.4);
      const n1 = [-J1 / 2, J1 / 2];
      if (k1 > 0) for (const s of n1) {
        g.linea([[cx, y0 + 30], [cx + s * k * k1, lerp(y0 + 30, y1, k1)]], { color: cA, lw: 2 });
        if (k1 >= 1) g.linea([[cx + s * k, y1], [cx + s * k, y1 + 22]], { color: cA, lw: 2 });
      }
      if (k1 > 0) g.texto(`Ha: J₁ = ${num(J1, 1)} Hz`, X0 + W - 12, (y0 + 30 + y1) / 2, { size: 10.5, color: cA, weight: 700, align: 'right', alpha: Math.min(1, k1 * 2) });
      const fin = [];
      if (k2 > 0) for (const s of n1) for (const s2 of [-1, 1]) {
        const x0 = cx + s * k, x1 = x0 + (s2 * J2 * k) / 2;
        g.linea([[x0, y1 + 22], [lerp(x0, x1, k2), lerp(y1 + 22, y2, k2)]], { color: cB, lw: 2 });
        if (k2 >= 1) { g.linea([[x1, y2], [x1, y2 + 24]], { color: cB, lw: 2 }); fin.push(x1); }
      }
      if (k2 > 0) g.texto(`Hb: J₂ = ${num(J2, 1)} Hz`, X0 + W - 12, (y1 + 22 + y2) / 2, { size: 10.5, color: cB, weight: 700, align: 'right', alpha: Math.min(1, k2 * 2) });
      if (k2 >= 1) {
        // medidas de J sobre el multiplete
        const l1 = cx - (J1 / 2) * k - (J2 / 2) * k, l2 = l1 + J2 * k, l3 = l1 + J1 * k;
        g.linea([[l1, yb - 50], [l2, yb - 50]], { color: cB, lw: 1.2 }); g.texto('J₂', (l1 + l2) / 2, yb - 58, { size: 10, color: cB, weight: 700, align: 'center' });
        g.linea([[l1, yb - 70], [l3, yb - 70]], { color: cA, lw: 1.2 }); g.texto('J₁', (l1 + l3) / 2, yb - 78, { size: 10, color: cA, weight: 700, align: 'center' });
        // multiplete final (las líneas que coinciden se suman)
        const m = new Map();
        for (const x of fin) { const kx = Math.round(x * 2) / 2; m.set(kx, (m.get(kx) || 0) + 1); }
        const coinc = Math.abs(J1 - J2) * k < 3;
        const lines = coinc ? [[cx - (J1 / 2) * k - (J2 / 2) * k, 1], [cx, 2], [cx + (J1 / 2) * k + (J2 / 2) * k, 1]] : fin.map((x) => [x, 1]);
        for (const [x, a] of lines) g.linea([[x, yb], [x, yb - 40 * a]], { color: cX, lw: 3 });
        g.linea([[X0 + 16, yb], [X0 + W - 16, yb]], { color: C.tenue, lw: 1 });
        const nom = coinc ? 'triplete 1:2:1 (J₁ = J₂)' : Math.abs(J1 - J2) < 2.5 ? 'dd: las líneas centrales casi coinciden' : 'doblete de dobletes (dd), 1:1:1:1';
        g.texto(nom, cx, yb + 22, { size: 11.5, color: C.texto, weight: 700, align: 'center' });
        g.texto('escala: Hz', X0 + W - 16, yb + 40, { size: 9.5, color: C.tenue, align: 'right' });
      }
    },
  };
}
