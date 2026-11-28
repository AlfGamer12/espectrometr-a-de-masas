// Recorrido guiado del Magritek Spinsolve 80 Carbon.
const EXT = ['tapa', 'panel_frontal', 'banda', 'panel_trasero', 'zocalo', 'portatil'];
const SIM = ['bobina_rf', 'lock', 'sintonia'];
const ELEC = ['transmisor', 'receptor', 'digitalizador', 'drivers', 'control_temp', 'fuente', 'chasis'];
export const RECORRIDO = [
  {
    titulo: 'RMN en la mesa del laboratorio',
    texto: 'El Spinsolve 80 es un espectrómetro de resonancia magnética nuclear de sobremesa. Su imán permanente crea un campo de 1,88 T en el que los protones resuenan a 80 MHz y el ¹³C a 20 MHz. No necesita helio ni nitrógeno líquidos: solo un enchufe y un ordenador.',
    modo: 'equipo', e1: 0, xray: false, foco: EXT, dir: [-0.5, 0.4, 1], pad: 1.12, resaltar: [],
  },
  {
    titulo: 'La muestra entra por arriba',
    texto: 'Se usa un tubo de RMN estándar de 5 mm, con al menos 200 µL de disolución, que se introduce por el orificio de la tapa hasta la bobina. No hace falta hacerlo girar. Sobre la tapa puede montarse un cambiador automático de 20 u 80 muestras.',
    modo: 'equipo', e1: 0, xray: true, foco: ['muestra', 'guia', 'sonda'], dir: [-0.45, 0.6, 1], pad: 1.25, resaltar: ['tapa', 'muestra'],
  },
  {
    titulo: 'Un imán de Halbach',
    texto: 'Dentro hay un anillo de bloques de un material magnético permanente, cada uno imanado en una dirección distinta. Con la disposición de Halbach, sus campos se suman en el hueco y crean un campo horizontal y uniforme, perpendicular al tubo; fuera casi se anulan y el campo disperso es inferior a 2 G.',
    modo: 'analizador', e2: 0, xray: false, foco: ['iman', 'carcasa_termica'], dir: [1, 0.6, 1], pad: 1.15, resaltar: ['iman'], anim: 'iman',
  },
  {
    titulo: 'Temperatura constante',
    texto: 'La imanación de los imanes permanentes cambia con la temperatura, y con ella la frecuencia de resonancia: con un material como el NdFeB, una milésima de grado ya movería las líneas del orden de cien hercios. El imán está aislado y un termostato, con su calefactor y su sensor, lo mantiene siempre a la misma temperatura.',
    modo: 'analizador', e2: 0, xray: false, foco: ['carcasa_termica', 'control_temp'], dir: [1, 0.5, 1], pad: 1.1, resaltar: ['carcasa_termica', 'calefactor', 'sensor', 'control_temp'], anim: 'carcasa_termica',
  },
  {
    titulo: 'Shims y gradientes',
    texto: 'En el hueco del imán, unas bobinas de shim corrigen las pequeñas imperfecciones del campo: la línea de referencia mide menos de 0,35 Hz a media altura, unas 4 partes por mil millones. Dentro, tres bobinas de gradiente en x, y, z sirven para los experimentos 2D y la supresión del disolvente.',
    modo: 'analizador', e2: 0.6, xray: false, foco: ['shims', 'gradientes', 'sonda'], dir: [1, 0.45, 1], pad: 1.15, resaltar: ['shims', 'gradientes'], anim: 'shims',
  },
  {
    titulo: 'La bobina y la muestra',
    texto: 'La disolución queda dentro de la bobina de radiofrecuencia de la sonda. Como B₀ es horizontal, un solenoide alrededor del tubo da un campo B₁ vertical, perpendicular a B₀. La sonda tiene dos canales: ¹H y ¹⁹F a 80 y 75 MHz, y ¹³C a 20 MHz.',
    modo: 'analizador', e2: 0, xray: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: ['bobina_rf', 'muestra', 'sintonia'], anim: 'sonda',
  },
  {
    titulo: 'Lock externo: sin deuterio',
    texto: 'Junto a la muestra hay una referencia propia del equipo. El lock externo sigue su resonancia y corrige la deriva del campo, sea cual sea la muestra. Por eso no hace falta disolvente deuterado: se pueden medir líquidos puros, disoluciones en disolventes normales o mezclas de reacción.',
    modo: 'analizador', e2: 0, xray: true, foco: SIM, dir: [0.8, 0.45, 1], pad: 2.0, resaltar: ['lock'], anim: 'lock',
  },
  {
    titulo: 'Pulso de 90° y FID',
    texto: 'Un pulso a 80 MHz gira la magnetización, que deja de apuntar a lo largo del campo horizontal y precesa alrededor de él. Al hacerlo induce en la bobina una señal que se amortigua en segundos, el FID. Su transformada de Fourier da el espectro.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: ['bobina_rf'], anim: 'receptor',
  },
  {
    titulo: '80 frente a 400 MHz',
    texto: 'Los desplazamientos en ppm y las constantes J son los mismos en cualquier imán, pero a 80 MHz 1 ppm son solo 80 Hz. Los multipletes ocupan cinco veces más ppm, se solapan y, cuando Δν/J es pequeño, aparecen efectos de segundo orden. Compara las muestras con el selector de campo.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: [], anim: 'ordenador',
  },
  {
    titulo: 'Carbono 13 a 20 MHz',
    texto: 'Solo un 1,1 % de los carbonos es ¹³C y su γ es cuatro veces menor que la del ¹H: la señal es miles de veces más débil. Hay que acumular cientos o miles de transitorios y usar muestras concentradas. Con desacoplamiento de ¹H, cada carbono da un singlete.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: [], anim: 'sensibilidad_c13',
  },
  {
    titulo: 'DEPT',
    texto: 'El DEPT transfiere polarización de los ¹H a los ¹³C unidos a ellos. En el DEPT-135, CH y CH₃ salen hacia arriba y CH₂ hacia abajo; en el DEPT-90 solo quedan los CH. Los carbonos sin hidrógenos no aparecen.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: [], anim: 'dept',
  },
  {
    titulo: 'Seguimiento de una reacción',
    texto: 'Sin deuterio, el equipo puede seguir una reacción en agua. En la saponificación del acetato de etilo, el singlete del acetilo baja y crece el del acetato. Con concentraciones iniciales iguales, 1/[éster] crece linealmente con el tiempo y la pendiente es la constante de velocidad.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: [],
  },
  {
    titulo: 'Electrónica',
    texto: 'El transmisor genera los pulsos a 80 y a 20 MHz y el desacoplamiento; el receptor amplifica la señal de microvoltios y la placa de control la digitaliza. Otras placas alimentan los shims y los gradientes y regulan la temperatura del imán. Todo el equipo consume menos de 40 W.',
    modo: 'analizador', e2: 0.3, xray: false, foco: ELEC, dir: [0.45, 0.6, 1], pad: 1.25, resaltar: ['transmisor', 'receptor', 'digitalizador'], anim: 'transmisor',
  },
  {
    titulo: 'El puesto de trabajo',
    texto: 'Desde el programa Spinsolve se elige un protocolo (protón, carbono, DEPT, COSY, HSQC…), se ajustan unos pocos parámetros y se lanza la medida. El equipo se conecta al ordenador y a la red eléctrica por el panel trasero.',
    modo: 'equipo', e1: 0, xray: false, foco: ['portatil', 'panel_trasero', 'tapa'], dir: [0.35, 0.45, 1], pad: 1.05, resaltar: ['portatil', 'conexiones'],
  },
];
