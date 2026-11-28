// RMN: anisotropía del triple enlace y del carbonilo. En un alquino orientado a lo largo de B₀, los electrones π circulan alrededor
// del eje (cilindro π) y su campo se opone a B₀ sobre el eje, donde está el H terminal: ≡C–H apantallado (≈ 1,8–3,1 ppm).
// En un aldehído con B₀ perpendicular al plano, la circulación π refuerza el campo en el plano, donde está el H: H–C=O a 9,5–10,5 ppm.
// p.grupo: 'alquino' | 'carbonilo' | (por defecto) ambos en secuencia.
import { tramo, suave } from '../dibujo.js';

export default function crear(p = {}) {
  const solo = p.grupo;
  const TA = 0, TB = solo ? 0 : 9, TC = solo ? 9 : 18, dur = solo ? 13 : 23;

  function bucles(g, cx, cy, ancho, alto, alpha, t, vertical) {
    // bucles del campo inducido que bajan por el eje del circuito y suben por fuera
    const C = g.C;
    for (const lado of [-1, 1]) for (const [R, Hh] of [[ancho * 0.55, alto * 0.8], [ancho, alto]]) {
      const pts = [];
      for (let i = 0; i <= 60; i++) { const u = (i / 60) * Math.PI * 2; pts.push(vertical ? [cx + lado * R * (1 - Math.cos(u)), cy + Hh * Math.sin(u)] : [cx + lado * R * (1 - Math.cos(u)), cy + Hh * Math.sin(u)]); }
      g.linea(pts, { color: C.mal, lw: 1.2, alpha: alpha * 0.5, dash: [4, 4] });
      for (let k = 0; k < 2; k++) {
        const u = ((t * 0.5 + k / 2 + (R > ancho * 0.6 ? 0.25 : 0)) % 1) * Math.PI * 2, u2 = u + 0.09;
        g.flecha(cx + lado * R * (1 - Math.cos(u)), cy + Hh * Math.sin(u), cx + lado * R * (1 - Math.cos(u2)), cy + Hh * Math.sin(u2), { color: C.mal, lw: 1.5, punta: 6, alpha });
      }
    }
  }
  function escala(g, X0, marcas, k) {
    const C = g.C, y0 = 60, y1 = 320, Y = (d) => y0 + ((11 - d) / 11) * (y1 - y0), xe = X0 + 52;
    g.texto('δ (ppm)', xe - 8, y0 - 16, { size: 9.5, color: C.tenue, align: 'right' });
    g.linea([[xe, y0], [xe, y1]], { color: C.tenue, lw: 1.2 });
    for (let d = 0; d <= 10; d += 2) { g.linea([[xe - 4, Y(d)], [xe, Y(d)]], { color: C.tenue }); g.texto(String(d), xe - 8, Y(d), { size: 10, color: C.tenue, align: 'right' }); }
    for (const [a, b, txt, col, al] of marcas) {
      g.rect(xe + 4, Y(a), 18, Y(b) - Y(a), { fill: col, r: 3, alpha: k * al * 0.8 });
      g.texto(txt, xe + 28, (Y(a) + Y(b)) / 2, { size: 10.5, color: col, weight: 700, alpha: k * al });
    }
  }
  const at = (g, x, y, l, col) => { g.circulo(x, y, 11, { fill: col }); g.texto(l, x, y + 0.5, { size: 11, color: '#fff', weight: 700, align: 'center' }); };

  const fases = [];
  if (solo !== 'carbonilo') fases.push(
    { t: TA, texto: 'Alquino terminal, R–C≡C–H. Cuando su eje es paralelo a B₀, los cuatro electrones π, que forman un cilindro alrededor del eje, pueden circular a su alrededor.' },
    { t: TA + 3.5, texto: 'El campo inducido por esa circulación se opone a B₀ a lo largo del eje, justo donde está el H terminal: el H queda apantallado. Por eso los H acetilénicos (≈ 1,8–3,1 ppm) aparecen a la derecha de los alquénicos, aunque el C sp sea más electronegativo.' },
  );
  if (solo !== 'alquino') fases.push(
    { t: TB, texto: 'Aldehído, R–CHO. Con B₀ perpendicular al plano del grupo carbonilo, los electrones π del C=O circulan en ese plano.' },
    { t: TB + 3.5, texto: 'Su campo se opone a B₀ por encima y por debajo del enlace, pero lo refuerza en el plano, donde está el H del aldehído. Sumado al efecto inductivo del oxígeno, el H–C=O aparece muy a la izquierda: 9,5–10,5 ppm. Los alquenos siguen el mismo patrón (=C–H, 4,5–6,5 ppm).' },
  );
  fases.push({ t: TC, texto: 'Resumen: la anisotropía apantalla al H acetilénico y desapantalla a los H alquénicos, aromáticos y aldehídicos, que quedan en el plano del sistema π.' });

  return {
    titulo: 'Anisotropía del triple enlace y del carbonilo',
    dur,
    fases,
    dibujar(g, t) {
      const C = g.C;
      g.rect(10, 10, 410, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      g.flecha(34, 320, 34, 50, { color: C.acento, lw: 3, punta: 10 });
      g.texto('B₀', 42, 56, { size: 13, color: C.acento, weight: 700 });
      const X0 = 430, W = 200;
      g.rect(X0, 10, W, 340, { fill: C.panel, stroke: C.linea, r: 8 });
      const cx = 215, cy = 190;
      if (t < TB || (solo === 'alquino' && t < TC)) {
        // alquino vertical: H arriba, C≡C, R abajo
        const k = suave(tramo(t, TA + 3.5, TA + 4.7));
        g.texto('R–C≡C–H', cx, 30, { size: 12, color: C.texto2, weight: 700, align: 'center' });
        if (k > 0) bucles(g, cx, cy - 10, 58, 128, k, t, true);
        // cilindro π
        g.linea(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [cx + Math.cos(a) * 26, cy - 10 + Math.sin(a) * 9]; }), { color: C.e, lw: 1, alpha: 0.6 });
        g.rect(cx - 26, cy - 60, 52, 90, { fill: C.e, r: 20, alpha: 0.12 });
        for (const dx of [-5, 0, 5]) g.linea([[cx + dx, cy - 50], [cx + dx, cy + 22]], { color: C.metalOsc, lw: dx ? 1.6 : 2.4 });
        g.linea([[cx, cy + 22], [cx, cy + 92]], { color: C.metalOsc, lw: 2.4 });
        g.linea([[cx, cy - 50], [cx, cy - 92]], { color: C.metalOsc, lw: 2.4 });
        at(g, cx, cy - 50, 'C', C.metalOsc); at(g, cx, cy + 22, 'C', C.metalOsc); at(g, cx, cy + 96, 'R', C.neutro);
        g.circulo(cx, cy - 100, 10, { fill: k > 0 ? C.frio : C.neutro }); g.texto('H', cx, cy - 99.5, { size: 10, color: '#fff', weight: 700, align: 'center' });
        // electrones que giran alrededor del eje
        for (let i = 0; i < 4; i++) { const a = t * 2.2 + (i * Math.PI) / 2; g.electron(cx + Math.cos(a) * 26, cy - 10 + Math.sin(a) * 9, { alpha: 0.4 + 0.6 * Math.max(k, 0.3) }); }
        if (k > 0) {
          g.flecha(cx, cy - 128, cx, cy - 112, { color: C.mal, lw: 3, punta: 8, alpha: k });
          g.rotulo('B_ind se opone a B₀ sobre el eje', cx, 58, { size: 10.5, color: C.mal, alpha: k });
          g.rotulo('H apantallado', cx + 70, cy - 100, { size: 10.5, color: C.frio, alpha: k });
        }
        escala(g, X0, [[3.1, 1.8, '≡C–H', C.frio, 1], [6.5, 4.5, '=C–H', C.texto2, 0.5]], 1);
      } else if (t < TC) {
        // aldehído en el plano horizontal (visto de canto), B₀ vertical
        const t0 = solo ? 0 : TB, k = suave(tramo(t, t0 + 3.5, t0 + 4.7));
        g.texto('R–CHO (plano del carbonilo, de canto)', cx, 30, { size: 12, color: C.texto2, weight: 700, align: 'center' });
        if (k > 0) bucles(g, cx + 14, cy, 70, 120, k, t, false);
        g.rect(cx - 22, cy - 22, 72, 44, { fill: C.e, r: 18, alpha: 0.12 });
        g.linea([[cx - 70, cy - 10], [cx, cy]], { color: C.metalOsc, lw: 2.4 });
        g.linea([[cx, cy - 3], [cx + 46, cy - 3]], { color: C.metalOsc, lw: 2 }); g.linea([[cx, cy + 3], [cx + 46, cy + 3]], { color: C.metalOsc, lw: 2 });
        at(g, cx - 74, cy - 10, 'R', C.neutro); at(g, cx, cy, 'C', C.metalOsc); at(g, cx + 50, cy, 'O', C.mal);
        // el H está en el plano, por detrás del C (se dibuja desplazado en perspectiva)
        g.linea([[cx, cy], [cx - 46, cy + 12]], { color: C.metalOsc, lw: 2 });
        g.circulo(cx - 50, cy + 13, 10, { fill: k > 0 ? C.calor : C.neutro }); g.texto('H', cx - 50, cy + 13.5, { size: 10, color: '#fff', weight: 700, align: 'center' });
        for (let i = 0; i < 4; i++) { const a = -t * 2 + (i * Math.PI) / 2; g.electron(cx + 24 + Math.cos(a) * 34, cy + Math.sin(a) * 10, { alpha: 0.5 + 0.5 * Math.max(k, 0.2) }); }
        if (k > 0) {
          g.flecha(cx + 14, cy - 60, cx + 14, cy - 28, { color: C.mal, lw: 3, punta: 8, alpha: k });
          g.rotulo('B_ind opuesto a B₀ sobre el enlace', cx + 14, 58, { size: 10.5, color: C.mal, alpha: k });
          g.rotulo('H desapantallado (en el plano)', cx - 50, cy + 44, { size: 10.5, color: C.calor, alpha: k });
        }
        escala(g, X0, [[10.5, 9.5, 'H–C=O', C.calor, 1], [6.5, 4.5, '=C–H', C.texto2, 0.6], [3.1, 1.8, '≡C–H', C.texto2, 0.4]], 1);
      } else {
        const k = suave(tramo(t, TC, TC + 1));
        g.texto('Posición de los H según el sistema π', cx, 30, { size: 12, color: C.texto2, weight: 700, align: 'center', alpha: k });
        const filas = [['≡C–H (alquino)', 'sobre el eje: apantallado', C.frio], ['=C–H (alqueno)', 'en el plano: desapantallado', C.calor], ['Ar–H (aromático)', 'en el plano: corriente de anillo', C.calor], ['H–C=O (aldehído)', 'en el plano + efecto inductivo', C.calor]];
        filas.forEach(([a, b, col], i) => {
          const y = 92 + i * 56;
          g.rect(60, y - 20, 340, 42, { fill: C.vacio, r: 6, alpha: k });
          g.texto(a, 74, y - 4, { size: 12, color: col, weight: 700, alpha: k });
          g.texto(b, 74, y + 12, { size: 10.5, color: C.texto2, alpha: k });
        });
        escala(g, X0, [[10.5, 9.5, 'H–C=O', C.calor, 1], [8.5, 6.5, 'Ar–H', C.calor, 1], [6.5, 4.5, '=C–H', C.calor, 0.8], [3.1, 1.8, '≡C–H', C.frio, 1]], k);
      }
    },
  };
}
