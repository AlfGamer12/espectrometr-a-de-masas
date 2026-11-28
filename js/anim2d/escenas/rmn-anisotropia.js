// RMN: anisotropía del anillo aromático. Con B₀ perpendicular al anillo, los electrones π circulan (corriente de anillo) y crean un
// campo inducido que se opone a B₀ en el centro y por encima y debajo del anillo, y lo refuerza fuera, en el plano, donde están los H:
// los H del benceno quedan desapantallados (7,36 ppm). En el [18]anuleno, los H interiores aparecen a ≈ −3 ppm y los exteriores a ≈ 9,3.
// Todo se dibuja en función de t (sin estado).
import { tramo, suave } from '../dibujo.js';
import { num } from './rmn-util.js';

export default function crear() {
  const T1 = 3.6, T2 = 7.6, T3 = 11.8, T4 = 16, dur = 21.5;
  const cx = 200, cy = 196, rx = 96, ry = 30;     // anillo en perspectiva
  const P = (a, kx = 1, ky = 1) => [cx + Math.cos(a) * rx * kx, cy + Math.sin(a) * ry * ky];

  /** Bucle de campo inducido: baja por el eje del anillo y sube por fuera. lado ±1, R anchura, Hh semialtura. */
  function bucle(g, lado, R, Hh, alpha, t) {
    const C = g.C, pts = [];
    for (let i = 0; i <= 60; i++) { const u = (i / 60) * Math.PI * 2; pts.push([cx + lado * R * (1 - Math.cos(u)), cy + Hh * Math.sin(u)]); }
    g.linea(pts, { color: C.mal, lw: 1.3, alpha: alpha * 0.55, dash: [4, 4] });
    // marcas que recorren el bucle (sentido: hacia abajo por dentro, hacia arriba por fuera)
    for (let k = 0; k < 3; k++) {
      const u = ((t * 0.55 + k / 3) % 1) * Math.PI * 2, u2 = u + 0.08;
      const a = [cx + lado * R * (1 - Math.cos(u)), cy + Hh * Math.sin(u)], b = [cx + lado * R * (1 - Math.cos(u2)), cy + Hh * Math.sin(u2)];
      g.flecha(a[0], a[1], b[0], b[1], { color: C.mal, lw: 1.6, punta: 7, alpha });
    }
  }

  return {
    titulo: 'Corriente de anillo en el benceno',
    dur,
    fases: [
      { t: 0, texto: 'Con el campo B₀ perpendicular al plano del anillo, los seis electrones π del benceno, deslocalizados por encima y por debajo del plano, pueden circular alrededor de todo el anillo.' },
      { t: T1, texto: 'B₀ induce esa circulación: la corriente de anillo. Su sentido es tal que el campo que crea se opone a B₀ en el centro del anillo (ley de Lenz).' },
      { t: T2, texto: 'Las líneas del campo inducido se cierran por fuera del anillo. Allí, en el plano del anillo, el campo inducido tiene el mismo sentido que B₀ y se suma a él.' },
      { t: T3, texto: 'Los H del benceno están justo en esa zona: sienten B₀ + B_ind, quedan desapantallados y resuenan a 7,36 ppm, bastante más a la izquierda que los H de un alqueno (etileno, 5,40 ppm).' },
      { t: T4, texto: 'Un H situado sobre la cara del anillo o en su interior sufre lo contrario y queda apantallado. En el [18]anuleno, los 12 H exteriores aparecen a ≈ 9,3 ppm y los 6 interiores a ≈ −3 ppm, a la derecha del TMS.' },
    ],
    dibujar(g, t) {
      const C = g.C;
      const kI = suave(tramo(t, T1, T1 + 1.2)), kL = suave(tramo(t, T2, T2 + 1.2)), kH = suave(tramo(t, T3, T3 + 1));
      g.rect(10, 10, 384, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      // B₀
      g.flecha(34, 320, 34, 50, { color: C.acento, lw: 3, punta: 10 });
      g.texto('B₀', 42, 56, { size: 13, color: C.acento, weight: 700 });
      // bucles del campo inducido (detrás del anillo)
      if (kL > 0) for (const lado of [-1, 1]) { bucle(g, lado, 58, 112, kL, t); bucle(g, lado, 92, 138, kL * 0.8, t + 0.3); }
      // nubes π
      for (const dy of [-20, 20]) g.linea(Array.from({ length: 49 }, (_, i) => P((i / 48) * Math.PI * 2, 1.05, 1.1)).map(([x, y]) => [x, y + dy]), { fill: C.e, alpha: 0.1, cerrar: true });
      // anillo
      const at = Array.from({ length: 6 }, (_, i) => P(-Math.PI / 2 + (i * Math.PI) / 3 + 0.26));
      g.linea([...at, at[0]], { color: C.metalOsc, lw: 3 });
      const hs = Array.from({ length: 6 }, (_, i) => P(-Math.PI / 2 + (i * Math.PI) / 3 + 0.26, 1.58, 1.58));
      hs.forEach(([x, y], i) => {
        g.linea([at[i], [x, y]], { color: C.metalOsc, lw: 2 });
        g.circulo(x, y, 8 + kH * 2.5, { fill: kH > 0 ? C.calor : C.neutro, alpha: 0.35 + 0.65 * Math.max(kH, 0.5) });
        g.texto('H', x, y + 0.5, { size: 9.5, color: '#fff', weight: 700, align: 'center' });
      });
      at.forEach(([x, y]) => g.circulo(x, y, 7, { fill: C.metalOsc }));
      // corriente de anillo: electrones que circulan
      if (kI > 0) {
        for (let k = 0; k < 6; k++) {
          const a = -t * 1.6 + (k * Math.PI) / 3;
          const [x, y] = P(a, 1.05, 1.1);
          g.electron(x, y - 20, { alpha: kI }); g.electron(x, y + 20, { alpha: kI });
        }
        const [ax, ay] = P(Math.PI / 2 + 0.25, 1.05, 1.1), [bx, by] = P(Math.PI / 2 - 0.25, 1.05, 1.1);
        g.flecha(ax, ay + 24, bx, by + 24, { color: C.e, lw: 2, punta: 7, alpha: kI });
        g.rotulo('corriente de anillo', cx, cy + 66, { size: 10.5, color: C.e, alpha: kI });
      }
      if (kL > 0) {
        g.flecha(cx, cy - 46, cx, cy + 30, { color: C.mal, lw: 3, punta: 9, alpha: kL });
        g.rotulo('B_ind opuesto a B₀', cx, 32, { size: 10.5, color: C.mal, alpha: kL });
        g.rotulo('fuera: a favor de B₀', 322, cy - 118, { size: 10, color: C.mal, alpha: kL });
      }
      if (kH > 0) g.rotulo('H desapantallados', 316, 322, { size: 10.5, color: C.calor, alpha: kH });

      /* --- panel derecho: escala δ, luego [18]anuleno --- */
      const X0 = 404, W = 226;
      g.rect(X0, 10, W, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      if (t < T4) {
        const k = suave(tramo(t, T3 - 0.4, T3 + 0.8));
        g.texto('Desplazamiento químico', X0 + 12, 28, { size: 11, color: C.texto2, weight: 700 });
        const y0 = 70, y1 = 310, Y = (d) => y0 + ((10 - d) / 10) * (y1 - y0), xe = X0 + 60;
        g.linea([[xe, y0], [xe, y1]], { color: C.tenue, lw: 1.2 });
        for (let d = 0; d <= 10; d += 2) { g.linea([[xe - 4, Y(d)], [xe, Y(d)]], { color: C.tenue }); g.texto(String(d), xe - 8, Y(d), { size: 10, color: C.tenue, align: 'right' }); }
        g.texto('δ (ppm)', xe - 8, y0 - 16, { size: 9.5, color: C.tenue, align: 'right' });
        const marca = (d, txt, col, a) => { g.linea([[xe, Y(d)], [xe + 22, Y(d)]], { color: col, lw: 3, alpha: a }); g.texto(`${txt} · ${num(d, 2)}`, xe + 28, Y(d), { size: 10.5, color: col, weight: 700, alpha: a }); };
        marca(5.40, '=CH₂ etileno', C.texto2, 0.5 + 0.5 * k);
        marca(7.36, 'Ar–H benceno', C.calor, k);
        if (k > 0) g.flecha(xe + 12, Y(5.4) - 8, xe + 12, Y(7.36) + 8, { color: C.calor, lw: 1.6, punta: 7, alpha: k });
        g.texto('Δδ ≈ 2 ppm: corriente de anillo', xe + 28, Y(7.36) + 16, { size: 9.5, color: C.calor, alpha: k });
      } else {
        const k = suave(tramo(t, T4, T4 + 1));
        g.texto('[18]Anuleno', X0 + 12, 28, { size: 11, color: C.texto2, weight: 700, alpha: k });
        const ax = X0 + W / 2, ay = 128, R = 66;
        g.circulo(ax, ay, R, { stroke: C.metalOsc, lw: 3, alpha: k });
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2, x = ax + Math.cos(a) * R, y = ay + Math.sin(a) * R;
          const dentro = i % 3 === 0;                         // 6 H interiores y 12 exteriores
          const hx = ax + Math.cos(a) * (dentro ? R - 22 : R + 18), hy = ay + Math.sin(a) * (dentro ? R - 22 : R + 18);
          g.linea([[x, y], [hx, hy]], { color: C.metalOsc, lw: 1.2, alpha: k });
          g.circulo(hx, hy, 4.5, { fill: dentro ? C.frio : C.calor, alpha: k });
        }
        const y0 = 238, xa = X0 + 16, xb = X0 + W - 16, X = (d) => xa + ((10 - d) / 14) * (xb - xa);
        g.linea([[xa, y0], [xb, y0]], { color: C.tenue, lw: 1.2, alpha: k });
        for (const d of [10, 6, 2, -2]) g.texto(String(d).replace('-', '−'), X(d), y0 + 12, { size: 9.5, color: C.tenue, align: 'center', alpha: k });
        g.linea([[X(0), y0 - 4], [X(0), y0 + 4]], { color: C.tenue, alpha: k });
        g.linea([[X(9.3), y0], [X(9.3), y0 - 46]], { color: C.calor, lw: 3, alpha: k });
        g.linea([[X(-3), y0], [X(-3), y0 - 24]], { color: C.frio, lw: 3, alpha: k });
        g.texto('12 H exteriores ≈ 9,3', X(9.3) + 6, y0 - 40, { size: 10, color: C.calor, weight: 700, alpha: k });
        g.texto('6 H interiores ≈ −3', X(-3), y0 - 32, { size: 10, color: C.frio, weight: 700, align: 'right', alpha: k });
        g.texto('δ (ppm)', xb, y0 + 26, { size: 9.5, color: C.tenue, align: 'right', alpha: k });
        g.texto('Fuera: B_ind se suma a B₀.', X0 + 14, 300, { size: 10.5, color: C.texto2, alpha: k });
        g.texto('Dentro: B_ind se opone a B₀.', X0 + 14, 318, { size: 10.5, color: C.texto2, alpha: k });
      }
    },
  };
}
