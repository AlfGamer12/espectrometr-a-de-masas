// Configuración del equipo para el visor: Magritek Spinsolve 80 Carbon (RMN de sobremesa de 80 MHz, imán permanente Halbach de 1,88 T).
import { buildEquipo } from './equipo.js';
import { INFO, CATEGORIAS } from './componentes.js';
import { RECORRIDO } from './recorrido.js';
import { Simulacion, PANEL } from './sim.js';
import { RECURSOS } from './recursos.js';
import { PELICULA } from './pelicula.js';

export default {
  id: 'magritek-spinsolve80',
  build(root) { const eq = buildEquipo(root); eq.update(); return eq; },
  onExplode(eq) { eq.update(); },
  INFO, CATEGORIAS, RECORRIDO, RECURSOS, PELICULA,
  // la simulación ilumina la bobina de RF: al salir de la película se apaga
  cineReset(eq) { for (const m of eq.bobinasRF || []) m.material.emissiveIntensity = 0; },
  tuneTitulo: 'Parámetros en el programa Spinsolve',
  modos: { equipo: 'Equipo completo', analizador: 'Imán y sonda' },
  FOCO: {
    equipo: ['tapa', 'panel_frontal', 'banda', 'panel_trasero', 'zocalo', 'portatil'],
    analizador: ['iman', 'carcasa_termica', 'blindaje', 'sonda', 'receptor', 'digitalizador', 'fuente', 'control_temp', 'chasis'],
  },
  DIRS: { equipo: [-0.5, 0.4, 1], analizador: [1, 0.55, 1] },
  EXTERIOR: ['tapa', 'carcasa', 'indicador', 'ordenador', 'cables', 'conexiones', 'muestra'],
  MAIN_TAGS: ['iman', 'carcasa_termica', 'blindaje', 'shims', 'sonda', 'bobina_rf', 'lock', 'muestra', 'transmisor', 'receptor', 'digitalizador', 'fuente', 'control_temp', 'conexiones'],
  ao: {
    equipo: { radius: 3.0, thickness: 3.0, distanceExponent: 1.5, distanceFallOff: 1, scale: 1.4, samples: 16, screenSpaceRadius: false },
    analizador: { radius: 1.2, thickness: 1.2, distanceExponent: 1.5, distanceFallOff: 1, scale: 1.4, samples: 16, screenSpaceRadius: false },
  },
  sim: { Clase: Simulacion, panel: PANEL, foco: ['bobina_rf', 'lock', 'sintonia'], dir: [1, 0.35, 1], pad: 2.2 },
  about: `
    <p>Reconstrucción 3D de un espectrómetro de RMN de sobremesa <b>Magritek Spinsolve 80 Carbon</b>: imán permanente de tipo Halbach
      de 1,88 T (¹H a 80 MHz, ¹³C a 20,1 MHz), sin criógenos, con lock externo que permite medir en disolventes no deuterados, sonda de dos
      canales (¹H/¹⁹F y ¹³C) para tubos estándar de 5 mm, gradientes de campo pulsados en x, y, z y control desde un ordenador con el
      programa Spinsolve.</p>
    <h4>Contenido</h4>
    <table class="specs">
      <tr><td>Equipo completo</td><td>Carcasa ovalada con tapa y puerto de muestra, banda con el indicador de estado, panel de conexiones,
        portátil con el programa Spinsolve y cables.</td></tr>
      <tr><td>Imán y sonda</td><td>Imán Halbach en corte (16 segmentos con la dirección de su imanación), envolvente de acero, calefactor,
        sensor y aislamiento del termostato, bobinas de shim y de gradiente, sonda con la bobina de RF, la sintonía y la referencia del lock;
        transmisor, receptor, control y digitalizador, fuentes de shim, termostato, fuente de alimentación y ventilador.</td></tr>
      <tr><td>Simulación</td><td>Espectros de ¹H calculados por diagonalización exacta del hamiltoniano de espín a 80 MHz y a 400 MHz
        (efectos de segundo orden y solapamientos); ¹³C a 20,1 MHz con y sin desacoplamiento de ¹H, DEPT-135 y DEPT-90; relación señal/ruido
        y duración del experimento según el número de transitorios; seguimiento de la saponificación del acetato de etilo en agua.</td></tr>
    </table>
    <h4>Precisión y fuentes</h4>
    <p>Elaborado a partir de las páginas de Magritek sobre la familia Spinsolve, el Spinsolve 80, Spinsolve ULTRA y las opciones multinúcleo,
      de sus fotografías de producto y de fichas de laboratorios universitarios que usan el equipo. Son datos del fabricante: la frecuencia de
      80 MHz, el lock externo sin disolvente deuterado, la resolución (&lt; 0,35 Hz al 50 % de la altura; &lt; 0,2 Hz en la versión ULTRA), la
      sensibilidad (&gt; 200:1 con etilbenceno al 1 % en sistemas de dos canales), las dimensiones (58 × 43 × 40 cm), el peso (72,5 kg), el
      campo disperso (&lt; 2 G), el consumo (&lt; 40 W), los gradientes x, y, z y el uso de imanes Halbach con control de temperatura.
      <b>Magritek no publica la construcción interna</b>: el número y la forma de los segmentos del imán, los radios, la envolvente de acero,
      el tipo de bobina de RF, la disposición de la referencia del lock y de la electrónica, el panel de conexiones y la temperatura del
      imán son aproximados o supuestos. En la simulación, desplazamientos químicos y constantes de acoplamiento son valores de bibliografía
      redondeados; la relación señal/ruido se calibra con la especificación del fabricante y su escala con el campo y con el núcleo es
      orientativa, igual que los tiempos de repetición, el NOE y la constante de velocidad de la saponificación.</p>`,
};
