// Configuración del equipo para el visor: JEOL JNM-ECZ400S/L1 (consola ECZ Luminous de la serie S, imán 400YH de 9,39 T,
// sonda ROYALPROBE HFX de 5 mm, software Delta).
import { buildEquipo } from './equipo.js';
import { INFO, CATEGORIAS } from './componentes.js';
import { RECORRIDO } from './recorrido.js';
import { Simulacion, PANEL } from './sim.js';
import { RECURSOS } from './recursos.js';
import { PELICULA } from './pelicula.js';

const EXT = ['iman', 'torretas', 'soporte', 'plataforma', 'asc', 'preamp', 'unidad_aux', 'consola_frente', 'consola_der', 'consola_techo'];

export default {
  id: 'jeol-ecz400',
  build(root) { const eq = buildEquipo(root); eq.update(); return eq; },
  onExplode(eq) { eq.update(); },
  INFO, CATEGORIAS, RECORRIDO, RECURSOS, PELICULA,
  // la simulación ilumina las bobinas y el conmutador: al salir de la película se apagan
  cineReset(eq) { for (const m of [...(eq.bobinasRF || []), ...(eq.reles || [])]) m.material.emissiveIntensity = 0; },
  tuneTitulo: 'Parámetros en Delta',
  encuadreCaja: true,
  modos: { equipo: 'Instalación completa', analizador: 'Imán y sonda HFX' },
  FOCO: {
    equipo: EXT,
    analizador: ['camara_vacio', 'sonda', 'sonda_base', 'shims', 'elevador'],
  },
  DIRS: { equipo: [0.5, 0.34, 1], analizador: [1, 0.42, 1] },
  EXTERIOR: ['iman', 'torretas', 'soporte', 'plataforma', 'asc', 'consola', 'estacion', 'preamplificador', 'unidad_aux', 'cableado', 'sonda'],
  MAIN_TAGS: ['camara_vacio', 'deposito_n2', 'deposito_he', 'bobina', 'crioshims', 'bobina_apant', 'cuellos', 'shims', 'sonda', 'elevador', 'preamplificador',
    'sts', 'amplificadores', 'unidad_aux'],
  ao: {
    equipo: { radius: 6.0, thickness: 6.0, distanceExponent: 1.5, distanceFallOff: 1, scale: 1.4, samples: 16, screenSpaceRadius: false },
    analizador: { radius: 2.5, thickness: 2.5, distanceExponent: 1.5, distanceFallOff: 1, scale: 1.4, samples: 16, screenSpaceRadius: false },
  },
  sim: { Clase: Simulacion, panel: PANEL, foco: ['bobina_rf', 'conmutador', 'sintonia', 'gradiente'], dir: [1, 0.3, 1], pad: 1.5 },
  about: `
    <p>Reconstrucción 3D de un espectrómetro de resonancia magnética nuclear <b>JEOL JNM-ECZ400S/L1</b>: consola compacta <b>ECZ Luminous de la serie S</b>
      (el modelo de JEOL dedicado a la RMN de disoluciones a 400 MHz), imán superconductor <b>400YH</b> (9,39 T, bore de 54 mm, un llenado de helio al año),
      sonda <b>ROYALPROBE HFX</b> de 5 mm, cambiador de muestras de 64 posiciones y software <b>Delta</b>. Complementa a los Bruker AVANCE NEO del catálogo:
      aquí el protagonista es el flúor, porque la bobina de alta frecuencia de la HFX conmuta entre sintonía simple y sintonía doble (¹H + ¹⁹F).</p>
    <h4>Nombre del modelo</h4>
    <p>JNM es el prefijo de los espectrómetros de RMN de JEOL; ECZ, la generación de consolas presentada en 2014; 400, la frecuencia del ¹H; S, el modelo de
      rutina. En 2021 JEOL renovó la consola como <b>ECZ Luminous</b> (JNM-ECZL, series G, R y S). Los laboratorios citan este equipo como JNM-ECZ400S/L1
      (así figura en la ficha de KIIT) o como ECZL400S (UC Berkeley); el sufijo «/L1» acompaña a los equipos con consola Luminous, pero JEOL no publica su
      significado, por lo que se mantiene el nombre del catálogo.</p>
    <h4>Contenido</h4>
    <table class="specs">
      <tr><td>Instalación completa</td><td>Imán 400YH sobre sus tres patas y la plataforma antivibración, torretas, cambiador de muestras de acceso fácil con su columna y su arco, preamplificador, consola de la serie S con la unidad auxiliar, cableado y puesto de control con Delta.</td></tr>
      <tr><td>Imán y sonda HFX</td><td>Criostato en corte (vacío, pantallas, nitrógeno, helio, solenoide, crioshims y bobina de apantallamiento) y sonda ROYALPROBE HFX en corte: bobinas HF y LF, bobina de gradiente, circuito de sintonía, conmutador de modo y motores de sintonía automática; módulos de la consola (STS, amplificadores, gradiente, shims, lock).</td></tr>
      <tr><td>Simulación</td><td>Lectura de espectros de tres compuestos fluorados: ¹H, ¹H{¹⁹F}, ¹⁹F, ¹⁹F{¹H}, ¹³C{¹H}, ¹³C{¹H,¹⁹F}, HSQC editado, HSQC{¹⁹F} y HMBC, con la curva de sintonía de la bobina HF y el efecto de usar una bobina fija en ¹H.</td></tr>
    </table>
    <h4>Precisión y fuentes</h4>
    <p><b>Publicado por el fabricante</b> (páginas de JEOL Ltd. y JEOL USA, notas de prensa de 2014, 2017 y 2021): arquitectura del Smart Transceiver System
      (ocho fuentes de frecuencia, un receptor, 5 ns, DQD de 16 bits a 100 Msps), potencias de los amplificadores de la serie S (50 W HF, 150 W LF, gradiente de
      10 A), dimensiones de la consola (536 × 730 × 855 mm), shims de matriz digital (25), lock digital, preamplificador SiGe (≈ 10 % más de sensibilidad),
      imán 400YH (365 días de helio, 795 mm de diámetro, techo de 2840 mm), conmutación simple/doble de la ROYALPROBE HFX, bobina LF de ³¹P a ¹⁵N y experimentos
      ¹H{¹⁹F}, ¹⁹F{¹H}, ¹³C{¹H,¹⁹F}; cambiadores de 30, 64 o 100 posiciones; funciones de Delta.
      <b>Publicado por laboratorios usuarios</b> (West Virginia University, University College Dublin, UC Berkeley, KIIT): campo de 9,39 T, bore de 54 mm, deriva
      ≤ 4 Hz/h, línea de 5 G a 0,5 m, nitrógeno ≥ 14 días, crioshims, gradiente z apantallado, temperatura de −100 a +150 °C y cambiadores de 64 y 100 posiciones.
      <b>Supuesto en el modelo</b>: la construcción interna del criostato (radios, alturas, conductor de NbTi, número y posición de cuellos y torretas), la altura
      del vaso y de las patas (estimadas a partir de las fotografías), los apoyos elásticos de la plataforma, la disposición interior de la sonda (qué bobina es
      la interior, forma del conmutador, motores y varillas), la forma y posición del preamplificador, la función de la pequeña unidad blanca junto a la consola,
      la disposición de los módulos dentro del armario, la forma de la columna y del arco del cambiador y el recorrido de los cables.
      En la simulación, desplazamientos químicos y constantes de acoplamiento son valores de bibliografía redondeados; las intensidades de ¹³C, la S/R y el efecto
      de una sintonía incorrecta son orientativos.</p>`,
};
