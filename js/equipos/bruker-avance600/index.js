// Configuración del equipo para el visor: Bruker AVANCE NEO 600 con CryoProbe Prodigy BBO (RMN de 600 MHz, imán Ascend 600 de 14,1 T).
import { buildEquipo } from './equipo.js';
import { INFO, CATEGORIAS } from './componentes.js';
import { RECORRIDO } from './recorrido.js';
import { Simulacion, PANEL } from './sim.js';
import { RECURSOS } from './recursos.js';
import { PELICULA } from './pelicula.js';

const EXT = ['iman', 'torretas', 'soporte', 'amortiguadores', 'samplecase', 'dewar', 'unidad_prodigy', 'consola_frente', 'consola_der', 'consola_techo'];

export default {
  id: 'bruker-avance600',
  build(root) { const eq = buildEquipo(root); eq.update(); return eq; },
  onExplode(eq) { eq.update(); },
  INFO, CATEGORIAS, RECORRIDO, RECURSOS, PELICULA,
  // la simulación ilumina las bobinas y las partes frías: al salir de la película se apagan
  cineReset(eq) {
    for (const m of eq.bobinasRF || []) m.material.emissiveIntensity = 0;
    for (const id of ['intercambiador', 'preamp_frio']) eq.root.getObjectByName(id)?.traverse((o) => { if (o.isMesh && o.material.emissive) o.material.emissiveIntensity = o.userData.baseEmissiveI ?? 0; });
  },
  tuneTitulo: 'Parámetros en TopSpin',
  encuadreCaja: true,
  modos: { equipo: 'Instalación completa', analizador: 'Criosonda e imán' },
  FOCO: {
    equipo: EXT,
    analizador: ['camara_vacio', 'sonda', 'shims', 'elevador'],
  },
  DIRS: { equipo: [0.42, 0.34, 1], analizador: [1, 0.42, 1] },
  EXTERIOR: ['iman', 'torretas', 'soporte', 'amortiguadores', 'samplecase', 'consola', 'estacion', 'cableado', 'dewar_n2', 'unidad_prodigy', 'linea_transferencia', 'sonda'],
  MAIN_TAGS: ['camara_vacio', 'deposito_n2', 'deposito_he', 'bobina', 'bobina_apant', 'cuellos', 'shims', 'sonda', 'elevador', 'crio_vacio', 'bobina_rf',
    'intercambiador', 'preamp_frio', 'transceptores', 'amplificadores'],
  ao: {
    equipo: { radius: 6.0, thickness: 6.0, distanceExponent: 1.5, distanceFallOff: 1, scale: 1.4, samples: 16, screenSpaceRadius: false },
    analizador: { radius: 2.5, thickness: 2.5, distanceExponent: 1.5, distanceFallOff: 1, scale: 1.4, samples: 16, screenSpaceRadius: false },
  },
  sim: { Clase: Simulacion, panel: PANEL, foco: ['bobina_rf', 'intercambiador', 'sintonia'], dir: [1, 0.3, 1], pad: 1.5 },
  about: `
    <p>Reconstrucción 3D de un espectrómetro de resonancia magnética nuclear <b>Bruker AVANCE NEO 600</b> con imán superconductor <b>Ascend 600</b>
      (14,1 T; ¹H a 600,13 MHz y ¹³C a 150,9 MHz; bore estándar de 54 mm) y criosonda <b>CryoProbe Prodigy BBO</b> de 5 mm, enfriada con nitrógeno líquido,
      con su recipiente de nitrógeno, su línea de transferencia y su unidad de control; cambiador SampleCase y consola AVANCE NEO de dos bahías.
      Complementa al AVANCE NEO 400 con sonda a temperatura ambiente del catálogo: aquí el protagonista es el ¹³C.</p>
    <h4>Contenido</h4>
    <table class="specs">
      <tr><td>Instalación completa</td><td>Imán sobre su soporte alto con amortiguadores, torretas, cambiador de muestras, criosonda bajo el imán, recipiente de nitrógeno líquido sobre su báscula, línea de transferencia, unidad Prodigy, consola, cableado y puesto de control.</td></tr>
      <tr><td>Criosonda e imán</td><td>Criostato en corte (vacío, pantallas, nitrógeno, helio, bobina principal de Nb₃Sn y NbTi, bobina de apantallamiento) y criosonda en corte: bobinas de RF frías (interior de ¹³C y exterior de ¹H) sobre el intercambiador de calor, vacío, tubo caliente con el gas VT y la muestra, conducciones del vástago y preamplificadores fríos.</td></tr>
      <tr><td>Simulación</td><td>Espectros de ¹³C de compuestos reales: desacoplado con y sin NOE, acoplado, DEPT-135 y DEPT-90; S/R frente al número de transitorios (∝ √NS), sonda a temperatura ambiente frente a CryoProbe (ganancia × 2–3 y ahorro de tiempo × 4–9) y campo de 600 frente a 400 MHz.</td></tr>
    </table>
    <h4>Precisión y fuentes</h4>
    <p>Elaborado a partir de las páginas de Bruker de los imanes Ascend, de la CryoProbe Prodigy y de la consola AVANCE NEO, y de las fichas de los laboratorios
      de RMN de las universidades de Delaware (NEO 600 con Prodigy BBO y SampleCase), Cornell y Pensilvania. Las frecuencias, el campo, el bore, el refrigerante de la
      criosonda, su ganancia de sensibilidad según Bruker y los principios de funcionamiento corresponden al equipo. Bruker no publica planos del criostato,
      de la criosonda ni del armario: <b>las dimensiones exteriores, los radios interiores, el reparto de secciones de Nb₃Sn y NbTi, la disposición interior de la
      criosonda (intercambiador, preamplificadores, conducciones), la forma de la unidad de control y del recipiente, el recorrido de la línea de transferencia
      y de los cables y la disposición de los módulos de la consola son aproximados</b>.
      En la simulación, los desplazamientos químicos de ¹³C son de bibliografía (citados en el código); las ¹J(C,H) son valores típicos dentro de los intervalos
      tabulados; los factores de NOE, la saturación de los carbonos cuaternarios y la S/R absoluta son orientativos.</p>`,
};
