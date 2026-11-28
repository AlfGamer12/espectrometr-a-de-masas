// RMN: desacoplamiento del ¹⁹F con la sonda HFX, con el 2,2,2-trifluoroetanol (CF₃CH₂OH). Los tres ¹⁹F desdoblan el CH₂ en un
// cuadruplete 1:3:3:1 (³J(H,F) ≈ 8,6 Hz); al irradiar el ¹⁹F por la misma bobina HF que observa el ¹H, el cuadruplete colapsa en un
// singlete. En ¹³C, el CF₃ (¹J(C,F) ≈ 278 Hz) y el CH₂ (²J(C,F) ≈ 35 Hz) son cuadrupletes que colapsan con ¹³C{¹H,¹⁹F}.
// Parámetros: p.J (Hz, 8,6) · p.mhz (frecuencia de ¹H, 399,78). Valores de bibliografía redondeados.
import { tramo, suave } from '../dibujo.js';
import { num, pascal } from './rmn-util.js';

export default function crear(p = {}) {
  const J = p.J || 8.6, mhz = p.mhz || 399.78, fF = mhz * 0.940940, fC = mhz * 0.251450;
  const T1 = 5, T2 = 9.5, T3 = 14.5, dur = 21;

  return {
    titulo: 'Desacoplar el ¹⁹F con la misma bobina que observa el ¹H',
    dur,
    fases: [
      { t: 0, texto: `En el trifluoroetanol, los dos H del CH₂ tienen al lado tres átomos de ¹⁹F, de espín ½ como el ¹H. Igual que con protones vecinos, n = 3 núcleos dan n + 1 = 4 líneas 1:3:3:1, separadas por ³J(H,F) ≈ ${num(J, 1)} Hz.` },
      { t: T1, texto: `En la serie S, el canal HF tiene varias fuentes de frecuencia: emite a la vez los pulsos de ¹H (${num(mhz, 1)} MHz) y un tren continuo a la frecuencia del ¹⁹F (${num(fF, 1)} MHz). La bobina HF, en sintonía doble, deja pasar las dos.` },
      { t: T2, texto: 'La irradiación hace saltar los espines del ¹⁹F tan deprisa que el ¹H solo nota su promedio: el cuadruplete colapsa en un singlete con la misma área. Quedan los acoplamientos H–H, que son los que interesan para la estructura.' },
      { t: T3, texto: `En el ¹³C{¹H}, los carbonos cercanos al flúor siguen desdoblados: el CF₃ es un cuadruplete de ≈ 278 Hz y el CH₂, uno de ≈ 35 Hz. Con ¹³C{¹H,¹⁹F} la bobina LF observa el ¹³C a ${num(fC, 1)} MHz mientras la HF irradia ¹H y ¹⁹F: un singlete por carbono.` },
    ],
    dibujar(g, t) {
      const C = g.C, NAR = '#ff8a1f';
      /* --- canales de la secuencia --- */
      g.rect(10, 10, 620, 104, { fill: C.panel, stroke: C.linea, r: 8 });
      const enC = t >= T3, kF = t >= T1 ? suave(tramo(t, T1, T1 + 0.8)) : 0;
      const filas = enC ? [['HF · ¹H', 34, 'dec'], ['HF · ¹⁹F', 60, 'dec'], ['LF · ¹³C', 88, 'obs']] : [['HF · ¹H', 40, 'obs'], ['HF · ¹⁹F', 80, 'dec']];
      for (const [et, y, tipo] of filas) {
        g.texto(et, 22, y, { size: 11, color: C.texto, weight: 700 });
        g.linea([[90, y + 8], [612, y + 8]], { color: C.tenue, lw: 1 });
        const fluor = et.includes('¹⁹F');
        if (tipo === 'obs') {
          g.rect(118, y - 10, 8, 18, { fill: NAR });
          const fid = []; for (let i = 0; i <= 200; i++) { const u = i / 200; fid.push([134 + u * 470, y - 1 - 9 * Math.exp(-u * 3) * Math.sin(u * 90)]); }
          g.linea(fid, { color: C.e, lw: 1 });
        } else {
          const k = fluor ? (enC ? suave(tramo(t, T3 + 1.5, T3 + 2.2)) : kF) : 1;
          if (k > 0) for (let x = 118; x < 600; x += 9) g.rect(x, y - 6, 6, 14, { fill: fluor ? C.anion : C.foton, alpha: k * (0.55 + 0.45 * Math.sin(x * 0.7 + t * 12) ** 2) });
          else g.texto('apagado', 360, y, { size: 10, color: C.tenue, align: 'center' });
        }
      }
      if (!enC && t >= T1) g.rotulo(`una bobina, dos frecuencias: ${num(mhz, 1)} + ${num(fF, 1)} MHz`, 470, 22, { size: 10, color: C.anion, alpha: kF });

      /* --- espectro --- */
      g.rect(10, 122, 620, 228, { fill: C.panel, stroke: C.linea, r: 8 });
      const yb = 318, Hm = 140;
      if (!enC) {
        // ¹H del CH₂ en hercios alrededor de 3,93 ppm
        const kc = suave(tramo(t, T2, T2 + 2.5));
        const X = (hz) => 320 + hz * 7.5;
        g.linea([[40, yb], [600, yb]], { color: C.tenue, lw: 1 });
        for (let hz = -30; hz <= 30; hz += 10) g.texto(`${hz > 0 ? '+' : ''}${hz}`, X(hz), yb + 13, { size: 9.5, color: C.tenue, align: 'center' });
        g.texto('Hz desde 3,93 ppm', 600, yb + 28, { size: 9.5, color: C.tenue, align: 'right' });
        const co = pascal(3), lin = co.map((c, i) => [(i - 1.5) * J * (1 - kc), c / 8]);
        const w = 0.45, pts = [];
        for (let i = 0; i <= 600; i++) { const hz = -36 + (72 * i) / 600; let v = 0; for (const [c, a] of lin) v += a / (1 + ((hz - c) / w) ** 2); pts.push([X(hz), yb - Math.min(1.1, v * 0.75) * Hm]); }
        g.linea(pts, { color: C.ion, lw: 1.6 });
        g.texto(kc < 0.5 ? 'CH₂ · q 1:3:3:1 · ³J(H,F)' : 'CH₂ · singlete (¹⁹F desacoplado)', 320, 140, { size: 11, color: C.texto2, weight: 700, align: 'center' });
        if (kc < 0.3) for (let i = 0; i < 3; i++) { const x0 = X((i - 1.5) * J), x1 = X((i - 0.5) * J); g.linea([[x0, 190], [x1, 190]], { color: C.anion, lw: 1.2 }); }
        // estados de los tres ¹⁹F
        const est = ['↑↑↑', '↑↑↓ ×3', '↑↓↓ ×3', '↓↓↓'];
        if (kc < 0.3) est.forEach((s, i) => g.texto(s, X((i - 1.5) * J), 175, { size: 9.5, color: C.anion, align: 'center' }));
        else { const sp = t * 14; for (let i = 0; i < 3; i++) g.texto(Math.sin(sp + i * 2.1) > 0 ? '↑' : '↓', 300 + i * 20, 175, { size: 14, color: C.anion, align: 'center', weight: 700 }); }
        return;
      }
      // ¹³C: CF₃ (q, 278 Hz) y CH₂ (q, 35 Hz) en ppm
      const kc = suave(tramo(t, T3 + 2.2, T3 + 4.5));
      const d0 = 135, d1 = 50, X = (d) => 40 + ((d0 - d) / (d0 - d1)) * 560;
      g.linea([[40, yb], [600, yb]], { color: C.tenue, lw: 1 });
      for (let d = 60; d <= 130; d += 10) g.texto(String(d), X(d), yb + 13, { size: 9.5, color: C.tenue, align: 'center' });
      g.texto('δ ¹³C (ppm)', 600, yb + 28, { size: 9.5, color: C.tenue, align: 'right' });
      const sen = [[124.3, 278, 'CF₃', 0.55], [61.4, 35.5, 'CH₂', 1]], lin = [];
      for (const [d, Jc, , a] of sen) pascal(3).forEach((c, i) => lin.push([d + ((i - 1.5) * Jc * (1 - kc)) / fC, (a * c) / 8]));
      const pts = [];
      for (let i = 0; i <= 900; i++) { const d = d0 - ((d0 - d1) * i) / 900; let v = 0; for (const [c, a] of lin) v += a / (1 + ((d - c) / 0.05) ** 2); pts.push([X(d), yb - Math.min(1.1, v * 0.95) * Hm]); }
      g.linea(pts, { color: C.ion, lw: 1.5 });
      for (const [d, Jc, lab] of sen) g.texto(kc < 0.5 ? `${lab} · q · J(C,F) ${num(Jc, 0)} Hz` : `${lab} · s`, X(d), 140, { size: 10.5, color: C.texto2, weight: 700, align: 'center' });
      g.rotulo(kc < 0.5 ? '¹³C{¹H}: el flúor sigue acoplado' : '¹³C{¹H,¹⁹F}: un singlete por carbono', 320, 165, { size: 10.5, color: kc < 0.5 ? C.texto2 : C.ok });
    },
  };
}
