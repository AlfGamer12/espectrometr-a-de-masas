// Configuración del equipo para el visor: Nanalysis 100PRO (RMN de sobremesa de 100 MHz, imán permanente de 2,35 T, NMReady).
import { buildEquipo } from './equipo.js';
import { INFO, CATEGORIAS } from './componentes.js';
import { RECORRIDO } from './recorrido.js';
import { Simulacion, PANEL } from './sim.js';
import { RECURSOS } from './recursos.js';
import { PELICULA } from './pelicula.js';

export default {
  id: 'nanalysis-100pro',
  build(root) { const eq = buildEquipo(root); eq.update(); return eq; },
  onExplode(eq) { eq.update(); },
  INFO, CATEGORIAS, RECORRIDO, RECURSOS, PELICULA,
  // la simulación ilumina la bobina de RF: al salir de la película se apaga
  cineReset(eq) { for (const m of eq.bobinasRF || []) m.material.emissiveIntensity = 0; },
  tuneTitulo: 'Ajustes en el programa del equipo',
  modos: { equipo: 'Equipo completo', analizador: 'Imán y sonda' },
  FOCO: {
    equipo: ['lateral_der', 'lateral_izq', 'cubierta', 'frente', 'trasera', 'pantalla', 'patas'],
    analizador: ['iman', 'carcasa_termica', 'sonda', 'lock', 'transmisor', 'receptor', 'digitalizador', 'fuente', 'control_temp', 'chasis'],
  },
  DIRS: { equipo: [0.75, 0.42, 1], analizador: [1, 0.55, 1] },
  EXTERIOR: ['carcasa', 'tapa', 'indicador', 'pantalla', 'patas', 'cables', 'conexiones', 'muestra'],
  MAIN_TAGS: ['iman', 'polos', 'carcasa_termica', 'shims', 'sonda', 'bobina_rf', 'lock', 'muestra', 'transmisor', 'receptor', 'digitalizador', 'fuente', 'control_temp', 'conexiones'],
  ao: {
    equipo: { radius: 3.0, thickness: 3.0, distanceExponent: 1.5, distanceFallOff: 1, scale: 1.4, samples: 16, screenSpaceRadius: false },
    analizador: { radius: 1.2, thickness: 1.2, distanceExponent: 1.5, distanceFallOff: 1, scale: 1.4, samples: 16, screenSpaceRadius: false },
  },
  sim: { Clase: Simulacion, panel: PANEL, foco: ['bobina_rf', 'sintonia', 'gradientes'], dir: [1, 0.35, 1], pad: 2.4 },
  about: `
    <p>Reconstrucción 3D de un espectrómetro de RMN de sobremesa <b>Nanalysis 100PRO</b> (familia NMReady; hoy Nanalysis-100 en su
      versión multicanal): imán permanente de 2,35 T (¹H a 100 MHz, ¹⁹F a 94,1 MHz, ¹³C a 25,1 MHz), sin criógenos, con lock interno de
      ²H (o de ¹H), sonda para tubos estándar de 5 mm, gradientes opcionales y un ordenador con pantalla táctil de 15,6″ integrado en el
      propio equipo.</p>
    <h4>Contenido</h4>
    <table class="specs">
      <tr><td>Equipo completo</td><td>Cuerpo facetado con costados gris oscuro y banda superior blanca, torreta del puerto de muestra, tiras
        luminosas, rejillas de ventilación, patas antivibración, pantalla táctil en su brazo, panel de conexiones y cable de red.</td></tr>
      <tr><td>Imán y sonda</td><td>Imán de Halbach de imanes hexagonales en corte (con la dirección de su imanación), piezas polares con
        varillas de shim, bobinas de shim, recinto termostatizado con calefactor y sensor, sonda con la bobina de RF y la sintonía,
        gradientes opcionales, tubo y guía; tarjetas de lock, transmisor, receptor y control, termostato, fuentes de shim, fuente de
        alimentación y ventiladores.</td></tr>
      <tr><td>Simulación</td><td>¹H del ibuprofeno y del crotonato de etilo calculados por diagonalización exacta del hamiltoniano de espín
        a 100 y a 60 MHz; ¹³C{¹H}, APT y DEPT-135 a 25,1 MHz; mapa HSQC editado (CH/CH₃ frente a CH₂) con su duración y señal/ruido;
        qNMR de un lote de ibuprofeno con 1,3,5-trimetoxibenceno como patrón interno y el efecto de la espera D1 frente a T₁.</td></tr>
    </table>
    <h4>Precisión y fuentes</h4>
    <p><b>Datos publicados por Nanalysis</b> (página del Nanalysis-100, blog «100e vs. 100PRO» y otras entradas del blog): campo de 2,35 T y
      100 MHz con imán permanente sin criógenos; configuraciones ¹H/¹⁹F, ¹H/¹⁹F/¹³C, ¹H/¹⁹F/⁷Li y ¹H/¹⁹F/³¹P; anchura de línea &lt; 0,5 Hz
      al 50 % y &lt; 10 Hz al 0,55 %; sensibilidad &gt; 250:1 (un canal) y &gt; 220:1 (dos canales) con etilbenceno al 1 % en un
      transitorio; dimensiones con la pantalla de 43,2 × 38,74 × 81,28 cm; 110 kg; 100–240 V~, 50–60 Hz; ambiente de 18 a 26 °C; campo
      disperso &lt; 2 G fuera de la carcasa; lock interno de ¹H o ²H que se reajusta en cada transitorio; shim automático; pantalla táctil de
      15,6″ (1920 × 1080); Ethernet/WiFi, USB, serie y HDMI; gradientes opcionales; la biblioteca de experimentos (1D, T₁, T₂, COSY,
      TOCSY, JRES, HSQC, HSQC-ME, HMBC, DEPT, APT, HETCOR…), los paquetes de programa (qNMR, cinética, NMReady-CONNECT…), el cambiador
      AUTOsample-100 y el kit de flujo; patas antivibración y regulación térmica adicional. El aspecto exterior sigue sus fotografías de
      producto.</p>
    <p><b>Supuesto o aproximado:</b> Nanalysis no publica la construcción interna del 100PRO. La disposición del imán (18 imanes
      hexagonales en un conjunto de Halbach con dos piezas polares y varillas de shim) se ha tomado de la patente EP2812901 de Nanalysis,
      sin confirmación de que este modelo la use tal cual; el material del imán (NdFeB, como el NMReady-60), los radios y alturas, el
      recinto térmico con su calefactor y sensor, la forma de las bobinas de shim, de gradiente y de RF (solenoide), el reparto de canales
      de la sonda, la tarjeta de lock, la electrónica, los ventiladores, el panel trasero y el cableado son supuestos. Las medidas del
      cuerpo sin pantalla se han deducido de las fotografías; el consumo eléctrico no se publica. En la simulación, desplazamientos
      químicos y constantes de acoplamiento son valores de bibliografía redondeados; la relación señal/ruido se calibra con la
      especificación del fabricante y su escala con el campo, con el núcleo y en el HSQC es orientativa, igual que los T₁, el NOE, los
      tiempos de repetición y la pureza del lote de ibuprofeno.</p>`,
};
