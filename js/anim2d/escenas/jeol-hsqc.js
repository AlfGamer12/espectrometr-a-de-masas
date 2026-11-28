// RMN 2D: HSQC y HMBC ¹H–¹³C con el trifluoroacetato de etilo (CF₃COOCH₂CH₃, CDCl₃). Secuencia esquemática (¹H, ¹³C y gradiente),
// serie de FID con el incremento t₁, mapa HSQC editado (CH₂ con signo opuesto) y mapa HMBC (correlaciones a 2 y 3 enlaces, también
// con el C=O cuaternario). δ de bibliografía redondeados: ¹H 4,43 y 1,40; ¹³C 157,6 (C=O), 114,6 (CF₃), 64,0 (OCH₂) y 13,8 (CH₃).
// Parámetros: p.mhz (frecuencia de ¹H, 400).
import { tramo, suave, clamp } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear(p = {}) {
  const mhz = p.mhz || 400;
  const T1 = 5, T2 = 10, T3 = 15.5, dur = 22;
  const H = { och2: 4.43, ch3: 1.40 }, Cd = { co: 157.6, cf3: 114.6, och2: 64.0, ch3: 13.8 };
  const HSQC = [[H.och2, Cd.och2, -1, 'OCH₂'], [H.ch3, Cd.ch3, 1, 'CH₃']];
  const HMBC = [[H.och2, Cd.co, 1, 'OCH₂ → C=O (³J)'], [H.och2, Cd.ch3, 1, 'OCH₂ → CH₃ (²J)'], [H.ch3, Cd.och2, 1, 'CH₃ → OCH₂ (²J)']];

  return {
    titulo: 'HSQC y HMBC: mapas que unen ¹H y ¹³C',
    dur,
    fases: [
      { t: 0, texto: 'La secuencia HSQC lleva la magnetización del ¹H al ¹³C unido a él, a través del acoplamiento ¹J(C,H) ≈ 145 Hz, la deja evolucionar un tiempo t₁ a la frecuencia del ¹³C y la devuelve al ¹H, que es el núcleo que se detecta, mucho más sensible.' },
      { t: T1, texto: 'Se repite el experimento aumentando t₁ paso a paso. Cada FID de ¹H sale modulado por la frecuencia del ¹³C. Los pulsos de gradiente seleccionan solo los ¹H unidos a un ¹³C (1 %) y eliminan los unidos a ¹²C.' },
      { t: T2, texto: 'Dos transformadas de Fourier dan el mapa: cada pico de cruce une un ¹H (eje horizontal) con su ¹³C (eje vertical). En el HSQC editado, CH y CH₃ salen con un signo y los CH₂ con el contrario: el OCH₂ del trifluoroacetato de etilo aparece en rojo.' },
      { t: T3, texto: 'El HMBC ajusta la transferencia a acoplamientos pequeños, a dos y tres enlaces. Aparece el C=O, sin hidrógenos, unido a los H del OCH₂. El CF₃ queda a cuatro enlaces y no se ve: su posición se confirma por el cuadruplete C–F del ¹³C.' },
    ],
    dibujar(g, t) {
      const C = g.C, AZ = C.e, RO = C.mal;
      const hmbc = t >= T3;
      /* --- secuencia esquemática --- */
      g.rect(10, 10, 282, 128, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto(hmbc ? 'Secuencia HMBC (esquema)' : 'Secuencia HSQC (esquema)', 22, 26, { size: 11, color: C.texto2, weight: 700 });
      const fil = [['¹H', 54], ['¹³C', 84], ['Gz', 114]];
      for (const [et, y] of fil) { g.texto(et, 22, y, { size: 11, color: C.texto, weight: 700 }); g.linea([[50, y + 6], [282, y + 6]], { color: C.tenue, lw: 1 }); }
      const pul = (x, y, w, col) => g.rect(x, y - 10, w, 16, { fill: col });
      pul(60, 54, 5, '#ff8a1f'); pul(92, 54, 9, '#ff8a1f'); pul(92, 84, 5, C.anion);
      if (!hmbc) pul(122, 54, 9, '#ff8a1f');
      // t₁ (evolución del ¹³C) y vuelta al ¹H
      const kt = 0.5 + 0.5 * Math.sin(t * 1.5);
      g.linea([[108, 78], [108 + 30 * kt, 78]], { color: C.anion, lw: 2 }); g.texto('t₁', 112, 70, { size: 10, color: C.anion, weight: 700 });
      pul(148, 84, 5, C.anion); pul(166, 54, 9, '#ff8a1f'); pul(178, 84, 5, C.anion);
      g.rect(132, 104, 10, 16, { fill: C.ok }); g.rect(196, 104, 10, 16, { fill: C.ok });
      const fid = []; for (let i = 0; i <= 120; i++) { const u = i / 120; fid.push([212 + u * 68, 54 - 9 * Math.exp(-u * 3) * Math.sin(u * 60)]); }
      g.linea(fid, { color: C.e, lw: 1 });
      if (!hmbc) for (let x = 212; x < 280; x += 6) g.rect(x, 80, 4, 8, { fill: C.foton, alpha: 0.6 });
      g.texto(hmbc ? 'sin desacoplar' : 'desac. ¹³C', 246, 98, { size: 9, color: C.tenue, align: 'center' });

      /* --- serie de FID (t₁) --- */
      g.rect(10, 146, 282, 204, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto('FID de ¹H para t₁ crecientes', 22, 162, { size: 11, color: C.texto2, weight: 700 });
      const nF = 9, kS = t < T1 ? 0.15 : clamp((t - T1) / 4);
      for (let k = 0; k < nF; k++) {
        if (k / nF > kS) break;
        const y = 186 + k * 18, mod = Math.cos(2 * Math.PI * 0.11 * k * 3);
        const q = []; for (let i = 0; i <= 140; i++) { const u = i / 140; q.push([40 + u * 236, y - 7 * mod * Math.exp(-u * 2.5) * Math.cos(u * 70)]); }
        g.linea(q, { color: C.e, lw: 1, alpha: 0.85 });
        g.texto(`t₁ ${k}`, 22, y, { size: 8.5, color: C.tenue });
      }

      /* --- mapa --- */
      const X0 = 300, W = 330;
      g.rect(X0, 10, W, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      g.texto(hmbc ? `Mapa HMBC · ${num(mhz)} MHz` : `Mapa HSQC editado · ${num(mhz)} MHz`, X0 + 12, 26, { size: 11, color: C.texto2, weight: 700 });
      const mx = X0 + 56, mw = W - 96, my = 70, mh = 240;
      const h0 = 5, h1 = 0.8, c0 = 0, c1 = 170;
      const X = (d) => mx + ((h0 - d) / (h0 - h1)) * mw, Y = (d) => my + ((d - c0) / (c1 - c0)) * mh;
      g.rect(mx, my, mw, mh, { stroke: C.linea });
      for (let d = 1; d <= 5; d++) g.texto(String(d), X(d), my + mh + 13, { size: 9.5, color: C.tenue, align: 'center' });
      g.texto('δ ¹H (ppm)', mx + mw, my + mh + 27, { size: 9.5, color: C.tenue, align: 'right' });
      for (let d = 0; d <= 160; d += 40) g.texto(String(d), mx + mw + 6, Y(d), { size: 9.5, color: C.tenue });
      g.texto('δ ¹³C', mx + mw + 4, my - 8, { size: 9.5, color: C.tenue });
      // proyecciones: ¹H arriba (q y t), ¹³C a la izquierda (cuatro carbonos)
      const proyH = []; for (let i = 0; i <= 200; i++) { const d = h0 - ((h0 - h1) * i) / 200; let v = 0; for (const [c, a] of [[H.och2, 0.6], [H.ch3, 1]]) v += a / (1 + ((d - c) / 0.03) ** 2); proyH.push([X(d), my - 6 - v * 24]); }
      g.linea(proyH, { color: C.ion, lw: 1.2 });
      const proyC = []; for (let i = 0; i <= 240; i++) { const d = c0 + ((c1 - c0) * i) / 240; let v = 0; for (const [c, a] of [[Cd.co, 0.35], [Cd.cf3, 0.3], [Cd.och2, 1], [Cd.ch3, 1]]) v += a / (1 + ((d - c) / 0.8) ** 2); proyC.push([mx - 6 - v * 36, Y(d)]); }
      g.linea(proyC, { color: C.ion, lw: 1.2 });
      if (t < T2) { g.texto('el mapa aparece tras la segunda transformada…', mx + mw / 2, my + mh / 2, { size: 10, color: C.tenue, align: 'center' }); return; }
      const lista = hmbc ? HMBC : HSQC, k = suave(tramo(t, hmbc ? T3 : T2, (hmbc ? T3 : T2) + 1.5));
      for (const [dh, dc, s, lab] of lista) {
        const x = X(dh), y = Y(dc), col = s < 0 ? RO : AZ;
        for (const [r, a] of [[9, 0.18], [6, 0.35], [3, 0.75]]) g.circulo(x, y, r, { fill: col, alpha: a * k });
        g.linea([[x, my], [x, y - 10]], { color: C.rejilla, lw: 1, dash: [2, 3], alpha: k });
        g.linea([[mx, y], [x - 10, y]], { color: C.rejilla, lw: 1, dash: [2, 3], alpha: k });
        g.texto(lab, x + (x > mx + mw * 0.6 ? -12 : 12), y - 10, { size: 9.5, color: C.texto2, weight: 600, align: x > mx + mw * 0.6 ? 'right' : 'left', alpha: k });
      }
      if (!hmbc) { g.leyenda([[AZ, 'CH, CH₃'], [RO, 'CH₂ (signo opuesto)']], mx, 336, { size: 9.5 }); }
      else g.rotulo('CF₃: a 4 enlaces, sin pico', X(2.6), Y(Cd.cf3), { size: 9.5, color: C.tenue, alpha: k });
    },
  };
}
