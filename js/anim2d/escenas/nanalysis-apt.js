// APT (attached proton test): eco de espín de ¹³C con el desacoplador de ¹H apagado durante el primer retardo τ. En el sistema
// rotatorio, las componentes de la magnetización de un carbono unido a n protones giran a ±J/2, ±J… según los estados de sus H; tras
// τ = 1/J la señal vale cosⁿ(πJτ): +1 para C y CH₂, −1 para CH y CH₃. Con ¹J(C,H) entre 125 y 160 Hz, τ ≈ 7 ms (1/145 Hz) deja los
// signos bien definidos. Espectro final: ibuprofeno a 25,1 MHz (δ de bibliografía redondeados); C y CH₂ hacia arriba, CH y CH₃ hacia
// abajo (convención del dibujo; en algunos programas es la contraria). Parámetros: p.mhz (frecuencia del ¹³C, 25,1).
import { tramo, suave, clamp } from '../dibujo.js';
import { num, lor } from './rmn-util.js';

export default function crear(p = {}) {
  const mhz = p.mhz || 25.1, J = 145, tau = 1 / J;
  const T1 = 6, T2 = 13, T3 = 19, T4 = 24.5, dur = 30;
  const TIPOS = [['C', 0, 'C'], ['CH', 1, 'CH'], ['CH₂', 2, 'CH₂'], ['CH₃', 3, 'CH₃']];
  const binom = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]];
  const IBU = [[180.9, 0, 'COOH'], [140.9, 0, 'C-4'], [137.0, 0, 'C-1'], [129.4, 1, 'C-3,5'], [127.3, 1, 'C-2,6'], [45.0, 2, 'CH₂'], [44.9, 1, 'CH α'], [30.2, 1, 'CH'], [22.4, 3, '(CH₃)₂'], [18.1, 3, 'CH₃ α']];
  const altura = (n) => (n === 0 ? 0.35 : n === 1 ? 0.8 : n === 2 ? 0.75 : 0.85);

  /** Diagrama de vectores de un CHₙ en el plano transversal tras un tiempo te (s) de evolución acoplada. */
  function vectores(g, cx, cy, n, te, alpha) {
    const C = g.C, R = 34;
    g.circulo(cx, cy, R, { stroke: C.linea, lw: 1, alpha });
    g.linea([[cx - R - 6, cy], [cx + R + 6, cy]], { color: C.rejilla, lw: 1, alpha });
    g.linea([[cx, cy - R - 6], [cx, cy + R + 6]], { color: C.rejilla, lw: 1, alpha });
    const w = binom[n], tot = w.reduce((a, b) => a + b, 0);
    let sx = 0, sy = 0;
    w.forEach((peso, k) => {
      const m = k - n / 2, ang = Math.PI / 2 + 2 * Math.PI * m * J * te, L = R * 0.92 * (0.55 + 0.45 * (peso / Math.max(...w)));
      g.flecha(cx, cy, cx + Math.cos(ang) * L, cy - Math.sin(ang) * L, { color: C.e, lw: 1.8, punta: 6, alpha: alpha * 0.85 });
      sx += (peso / tot) * Math.cos(ang); sy += (peso / tot) * Math.sin(ang);
    });
    const sg = sy;
    g.flecha(cx, cy, cx + sx * R, cy - sy * R, { color: C.ion, lw: 3, punta: 8, alpha });
    return sg;
  }

  return {
    titulo: 'APT: el eco que separa C, CH, CH₂ y CH₃',
    dur,
    fases: [
      { t: 0, texto: 'El APT empieza con un pulso de 90° de ¹³C. Durante un retardo τ el desacoplador de ¹H está apagado: la magnetización de cada carbono se divide en componentes que giran a distinta velocidad según el estado (α o β) de los protones unidos, separadas por la constante ¹J(C,H).' },
      { t: T1, texto: `Tras τ = 1/J (unos ${num(tau * 1000, 1)} ms con J ≈ ${J} Hz), las componentes de un CH han girado media vuelta en sentidos opuestos y apuntan hacia abajo. Las del CH₂ dan una vuelta completa o no giran: vuelven arriba. El CH₃ queda abajo y el carbono sin H no se mueve.` },
      { t: T2, texto: 'La señal es proporcional a cosⁿ(πJτ): positiva para C y CH₂ y negativa para CH y CH₃. Un pulso de 180° y un segundo retardo, ya con desacoplamiento, refocalizan los desplazamientos químicos; se adquiere con desacoplamiento: un singlete por carbono, con su signo.' },
      { t: T3, texto: `Resultado en el ibuprofeno a ${num(mhz, 1)} MHz: los cuaternarios y el CH₂ hacia arriba, los CH y CH₃ hacia abajo. A diferencia del DEPT, los carbonos sin H sí aparecen, aunque débiles.` },
      { t: T4, texto: 'El CH₂ (45,0 ppm) y el CH (44,9 ppm) del ibuprofeno están separados solo 0,1 ppm, unos 2,5 Hz a 25 MHz: en el ¹³C normal parecen una sola señal, pero en el APT salen con signos opuestos. Un DEPT-135 los separa también; un DEPT-90 dejaría solo el CH.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 620, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < T2) {
        // secuencia arriba y diagramas de vectores
        const x0 = 40, x1 = 600, yC = 70, yH = 108;
        g.texto('¹³C', x0 - 8, yC - 6, { size: 11, weight: 700, align: 'right' }); g.texto('¹H', x0 - 8, yH - 6, { size: 11, weight: 700, align: 'right' });
        g.linea([[x0, yC], [x1, yC]], { color: C.tenue, lw: 1 }); g.linea([[x0, yH], [x1, yH]], { color: C.tenue, lw: 1 });
        g.rect(x0 + 20, yC - 24, 6, 24, { fill: C.e }); g.rect(x0 + 200, yC - 30, 12, 30, { fill: C.e });
        g.texto('90°', x0 + 23, yC - 30, { size: 9.5, align: 'center', color: C.e }); g.texto('180°', x0 + 206, yC - 36, { size: 9.5, align: 'center', color: C.e });
        g.texto('τ', x0 + 113, yC - 10, { size: 11, align: 'center', weight: 700 }); g.texto('τ', x0 + 300, yC - 10, { size: 11, align: 'center', weight: 700 });
        g.rect(x0 + 212, yH - 10, x1 - x0 - 212, 10, { fill: C.ion, alpha: 0.35 });
        g.texto('desacoplador apagado', x0 + 30, yH - 6, { size: 9.5, color: C.tenue });
        g.texto('desacoplamiento de ¹H', x0 + 400, yH - 16, { size: 9.5, color: C.ion });
        g.linea(Array.from({ length: 120 }, (_, i) => { const u = i / 119; return [x0 + 400 + u * 160, yC - 12 * Math.exp(-u * 3) * Math.cos(u * 50)]; }), { color: C.e, lw: 1.2 });
        const te = t < T1 ? tau * suave(tramo(t, 1, T1 - 0.5)) : tau;
        g.linea([[x0 + 26 + (te / tau) * 174, yC + 4], [x0 + 26 + (te / tau) * 174, yH + 4]], { color: C.ion, lw: 1.5 });
        TIPOS.forEach(([lab, n], i) => {
          const cx = 95 + i * 150, cy = 215;
          const s = vectores(g, cx, cy, n, te, 1);
          g.texto(lab, cx, cy - 50, { size: 13, weight: 700, align: 'center' });
          if (t >= T1) g.texto(s > 0 ? 'positivo ↑' : 'negativo ↓', cx, cy + 56, { size: 11.5, weight: 700, align: 'center', color: s > 0 ? C.ok : C.mal });
        });
        g.texto(`t = ${num(te * 1000, 1)} ms`, 600, 330, { size: 10.5, color: C.texto2, align: 'right' });
        return;
      }
      if (t < T3) {
        // cosⁿ(πJτ) frente a τ
        const gx = 70, gy = 190, gw = 480, gh = 120, k = suave(tramo(t, T2, T2 + 1.5));
        g.texto('Señal = cosⁿ(πJτ)', 40, 36, { size: 13, weight: 700 });
        g.linea([[gx, gy - gh], [gx, gy + gh]], { color: C.tenue, lw: 1 }); g.linea([[gx, gy], [gx + gw, gy]], { color: C.tenue, lw: 1 });
        const cols = [C.texto2, C.mal, C.ok, C.foton];
        TIPOS.forEach(([lab, n], i) => {
          g.linea(Array.from({ length: 201 }, (_, j) => { const u = (j / 200) * 2 * tau; return [gx + (u / (2 * tau)) * gw, gy - Math.cos(Math.PI * J * u) ** n * gh]; }), { color: cols[i], lw: 2, alpha: k });
          g.texto(lab, gx + gw + 8, gy - Math.cos(2 * Math.PI) ** n * gh * (n ? 1 : 1) + (i - 1.5) * 12, { size: 10.5, color: cols[i], weight: 700, alpha: k });
        });
        const xt = gx + gw / 2;
        g.linea([[xt, gy - gh - 6], [xt, gy + gh + 6]], { color: C.acento, lw: 1.4, dash: [4, 3] });
        g.texto(`τ = 1/J ≈ ${num(tau * 1000, 1)} ms`, xt + 6, gy + gh + 2, { size: 10.5, color: C.acento, weight: 700 });
        g.texto('+1', gx - 6, gy - gh, { size: 10, color: C.tenue, align: 'right' }); g.texto('−1', gx - 6, gy + gh, { size: 10, color: C.tenue, align: 'right' });
        g.texto('τ', gx + gw, gy + 14, { size: 10, color: C.tenue, align: 'right' });
        g.texto('C y CH₂ en +1; CH y CH₃ en −1', 330, 36, { size: 11.5, color: C.texto2, alpha: k });
        return;
      }
      // espectro APT del ibuprofeno
      const sx = 40, sw = 560, base = 178, hmax = 92, X = (d) => sx + ((195 - d) / 200) * sw;
      g.texto(`APT del ibuprofeno · ${num(mhz, 1)} MHz`, 30, 34, { size: 12.5, weight: 700 });
      g.linea([[sx, base], [sx + sw, base]], { color: C.tenue, lw: 1 });
      const k = suave(tramo(t, T3, T3 + 1.5)), zoom = suave(tramo(t, T4, T4 + 1.5));
      for (let d = 0; d <= 180; d += 20) g.texto(String(d), X(d), 330, { size: 9.5, color: C.tenue, align: 'center' });
      g.texto('δ (ppm)', sx + sw, 344, { size: 9.5, color: C.tenue, align: 'right' });
      const pts = [];
      for (let i = 0; i <= 900; i++) {
        const d = 195 - (200 * i) / 900; let v = 0;
        for (const [dc, n] of IBU) v += (n % 2 ? -1 : 1) * altura(n) * lor(d, dc, 0.25);
        pts.push([X(d), base - v * hmax * k]);
      }
      g.linea(pts, { color: C.e, lw: 1.3 });
      const usados = [];
      for (const [dc, n, lab] of IBU) {
        const s = n % 2 ? -1 : 1, x = X(dc), niv = usados.filter((u) => Math.abs(u - x) < 40).length; usados.push(x);
        g.texto(`${lab} ${s > 0 ? '↑' : '↓'}`, x, s > 0 ? base - hmax - 12 - niv * 11 : base + hmax + 14 + niv * 11, { size: 9.5, align: 'center', color: s > 0 ? C.ok : C.mal, alpha: k });
      }
      if (zoom > 0) {
        // ampliación de 45,0 / 44,9 ppm
        const zx = 250, zy = 48, zw = 165, zh = 100, Z = (d) => zx + ((45.2 - d) / 0.5) * zw;
        g.linea([[zx + zw, zy + zh], [X(45), base - 6]], { color: C.acento, lw: 1, dash: [3, 3], alpha: zoom });
        g.rect(zx, zy, zw, zh, { fill: C.panel, stroke: C.acento, lw: 1.2, r: 4, alpha: zoom });
        const zc = zy + zh / 2, w = 0.04;
        g.linea(Array.from({ length: 201 }, (_, i) => { const d = 45.2 - (0.5 * i) / 200; return [Z(d), zc - (altura(2) * lor(d, 45.0, w) - altura(1) * lor(d, 44.9, w)) * 42]; }), { color: C.e, lw: 1.4, alpha: zoom });
        g.linea(Array.from({ length: 201 }, (_, i) => { const d = 45.2 - (0.5 * i) / 200; return [Z(d), zc - (altura(2) * lor(d, 45.0, w) + altura(1) * lor(d, 44.9, w)) * 22 - 30]; }), { color: C.tenue, lw: 1, alpha: zoom * 0.8 });
        g.texto('45,0 CH₂ ↑', Z(45.0), zy + 10, { size: 9.5, align: 'center', color: C.ok, alpha: zoom });
        g.texto('44,9 CH ↓', Z(44.9), zy + zh - 8, { size: 9.5, align: 'center', color: C.mal, alpha: zoom });
        g.texto('gris: ¹³C normal', zx + 4, zy + zh - 8, { size: 9, color: C.tenue, alpha: zoom });
      }
    },
  };
}
