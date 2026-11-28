// RMN de ¹³C: desacoplamiento de protón y NOE, con el acetato de etilo (100 MHz para ¹³C). Sin desacoplar, cada carbono se
// desdobla por sus H directos (¹J(C,H) ≈ 127–148 Hz, valores aproximados); al irradiar los ¹H, los multipletes colapsan en singletes;
// el NOE aumenta luego cada señal según los H que tiene cerca (hasta 1 + γH/2γC ≈ 3): mucho en CH₂/CH₃, poco en el C=O.
import { tramo, suave, lerp, clamp } from '../dibujo.js';
import { pascal } from './rmn-util.js';

export default function crear(p = {}) {
  const mhz = p.mhz || 100.6;                      // frecuencia de ¹³C del equipo (fija la anchura en ppm de los multipletes)
  // δ, nº de H, ¹J (Hz), aumento NOE (factor), etiqueta, intensidad base
  const S = [[171.4, 0, 0, 1.25, 'C=O'], [60.5, 2, 148, 2.6, 'OCH₂'], [21.0, 3, 130, 2.7, 'CH₃CO'], [14.2, 3, 127, 2.7, 'CH₃']];
  const T1 = 5, T2 = 10, T3 = 15.5, dur = 20;
  const dA = 185, dB = 0, X0 = 28, W = 584, yb = 300, Hm = 150;
  const px = (d) => X0 + ((dA - d) / (dA - dB)) * W;

  return {
    titulo: 'Desacoplamiento de ¹H y efecto NOE en ¹³C',
    dur,
    fases: [
      { t: 0, texto: 'Espectro de ¹³C del acetato de etilo sin desacoplar: cada carbono se desdobla por los H unidos a él (¹J(C,H) ≈ 125–150 Hz). El OCH₂ da un triplete; los dos CH₃, cuadrupletes; el C=O, sin H, un singlete. Las líneas son débiles y se reparten la intensidad.' },
      { t: T1, texto: 'Se irradian todas las frecuencias de ¹H con un tren continuo de pulsos (desacoplamiento de banda ancha). Los espines de los ¹H cambian de estado tan deprisa que el carbono solo percibe su promedio: los multipletes colapsan en singletes.' },
      { t: T2, texto: 'Además, la irradiación de los ¹H altera la población de los niveles del ¹³C a través de la relajación dipolar (NOE): las señales de los carbonos con H crecen hasta casi el triple; la del C=O, sin H unidos, apenas cambia.' },
      { t: T3, texto: 'Resultado: un singlete por carbono, con más señal, pero con alturas que no son proporcionales al número de carbonos. Las señales de los carbonos cuaternarios son las más pequeñas.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      /* --- canales de la secuencia --- */
      g.rect(10, 10, 620, 92, { fill: C.panel, stroke: C.linea, r: 8 });
      const dec = t >= T1;
      g.texto('¹H', 26, 40, { size: 12, color: C.texto, weight: 700 });
      g.texto('¹³C', 26, 78, { size: 12, color: C.texto, weight: 700 });
      g.linea([[60, 46], [610, 46]], { color: C.tenue, lw: 1 }); g.linea([[60, 84], [610, 84]], { color: C.tenue, lw: 1 });
      g.rect(150, 58, 8, 26, { fill: C.c13 || C.ion });
      g.texto('pulso', 154, 52, { size: 9, color: C.tenue, align: 'center' });
      // FID del carbono
      const fid = []; for (let i = 0; i <= 200; i++) { const u = i / 200; fid.push([170 + u * 430, 72 - 10 * Math.exp(-u * 3) * Math.sin(u * 80)]); }
      g.linea(fid, { color: C.e, lw: 1 });
      if (dec) {
        const k = suave(tramo(t, T1, T1 + 0.8));
        for (let x = 150; x < 600; x += 9) g.rect(x, 30, 6, 16, { fill: C.foton, alpha: k * (0.55 + 0.45 * Math.sin(x * 0.7 + t * 12) ** 2) });
        g.texto('desacoplamiento de banda ancha (encendido)', 380, 22, { size: 10, color: C.foton, weight: 700, align: 'center', alpha: k });
      } else g.texto('desacoplador apagado', 380, 22, { size: 10, color: C.tenue, align: 'center' });

      /* --- espectro --- */
      g.rect(10, 110, 620, 240, { fill: C.panel, stroke: C.linea, r: 8 });
      g.linea([[X0, yb], [X0 + W, yb]], { color: C.tenue, lw: 1 });
      for (let d = 0; d <= 180; d += 20) g.texto(String(d), px(d), yb + 13, { size: 10, color: C.tenue, align: 'center' });
      g.texto('δ (ppm)', X0 + W, yb + 30, { size: 9.5, color: C.tenue, align: 'right' });
      const kc = suave(tramo(t, T1 + 0.5, T1 + 3));        // colapso
      const kn = suave(tramo(t, T2 + 0.3, T2 + 3));        // NOE
      // líneas (δ, área): al colapsar, las líneas de cada multiplete convergen en su centro y sus áreas se suman
      const w = 0.32, lineas = [];
      for (const [d, nH, J, noe] of S) {
        const c = pascal(nH), tot = 2 ** nH, area = 0.3 * lerp(1, noe, kn);
        c.forEach((v, i) => lineas.push([d + (((i - nH / 2) * J) / mhz) * (1 - kc), (v / tot) * area]));
      }
      const alto = (d) => lineas.reduce((s, [c, a]) => s + a / (1 + ((d - c) / w) ** 2), 0);
      const esc = Hm / 0.81;
      const pts = [];
      for (let i = 0; i <= 900; i++) { const d = dA - ((dA - dB) * i) / 900; pts.push([px(d), yb - Math.min(alto(d) * esc, 1.12 * Hm)]); }
      g.linea(pts, { color: C.ion, lw: 1.6 });
      for (const [d, nH, , , lab] of S) {
        let top = 0; for (let x = -2; x <= 2; x += 0.05) top = Math.max(top, alto(d + x));
        const dx = lab === 'CH₃CO' ? -12 : lab === 'CH₃' ? 10 : 0;
        g.texto(lab, px(d) + dx, yb - top * esc - 12, { size: 10.5, color: C.texto2, weight: 700, align: 'center' });
        if (kc < 0.2 && nH) g.texto(['', 'd', 't', 'q'][nH], px(d) + dx, yb - top * esc - 26, { size: 10, color: C.tenue, align: 'center' });
      }
      if (t >= T2) {
        const k = suave(tramo(t, T2, T2 + 1));
        g.rotulo('NOE: × hasta ≈ 3 (CH₂, CH₃)', 470, 134, { size: 10.5, color: C.ok, alpha: k });
        g.rotulo('C=O: aumento pequeño', 140, 134, { size: 10.5, color: C.foton, alpha: k });
      }
    },
  };
}
