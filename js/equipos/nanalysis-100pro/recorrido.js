// Recorrido guiado del Nanalysis 100PRO.
const EXT = ['lateral_der', 'lateral_izq', 'cubierta', 'frente', 'trasera', 'pantalla', 'patas'];
const SIM = ['bobina_rf', 'sintonia', 'gradientes'];
const ELEC = ['lock', 'transmisor', 'receptor', 'digitalizador', 'drivers', 'control_temp', 'fuente', 'chasis'];
export const RECORRIDO = [
  {
    titulo: 'RMN de 100 MHz en la mesa',
    texto: 'El Nanalysis 100PRO es un espectrómetro de resonancia magnética nuclear de sobremesa. Su imán permanente crea un campo de 2,35 T, en el que el ¹H resuena a 100 MHz y el ¹³C a 25 MHz. No necesita helio ni nitrógeno líquidos: se enchufa a la red y se maneja desde su propia pantalla táctil.',
    modo: 'equipo', e1: 0, xray: false, foco: EXT, dir: [0.75, 0.42, 1], pad: 1.1, resaltar: [],
  },
  {
    titulo: 'La muestra entra por la torreta',
    texto: 'Se usa un tubo de RMN estándar de 5 mm con 0,5–0,7 mL de disolución, que se deja caer por el embudo de la torreta hasta la bobina. Encima puede montarse el cambiador AUTOsample-100, con dos carruseles de 25 tubos, o la celda del kit de flujo.',
    modo: 'equipo', e1: 0, xray: true, foco: ['muestra', 'guia', 'sonda', 'torreta'], dir: [0.6, 0.7, 1], pad: 1.3, resaltar: ['tapa', 'muestra'],
  },
  {
    titulo: 'Un imán de Halbach de piezas hexagonales',
    texto: 'Según una patente de Nanalysis, el imán está formado por barras de imán permanente de sección hexagonal alrededor de una cavidad central. Cada barra está imanada en una dirección que gira a lo largo del conjunto: los campos se suman en la cavidad, donde B₀ es horizontal y perpendicular al tubo, y casi se anulan fuera (campo disperso < 2 G).',
    modo: 'analizador', e2: 0, xray: false, foco: ['iman', 'carcasa_termica'], dir: [1, 0.65, 1], pad: 1.15, resaltar: ['iman'], anim: 'iman',
  },
  {
    titulo: 'Piezas polares y shim',
    texto: 'Dentro de la cavidad, dos piezas polares de hierro concentran el flujo sobre la muestra y lo uniformizan; unas varillas roscadas en su cara trasera corrigen los defectos de fabricación. Sobre ellas, bobinas de shim electrónicas afinan el campo hasta líneas de menos de 0,5 Hz a media altura.',
    modo: 'analizador', e2: 0.55, xray: false, foco: ['polos', 'shims', 'sonda'], dir: [1, 0.5, 1], pad: 1.3, resaltar: ['polos', 'shims'], anim: 'polos',
  },
  {
    titulo: 'Temperatura constante',
    texto: 'La imanación de un imán permanente cambia con la temperatura, y con ella la frecuencia de resonancia: una milésima de grado ya movería las líneas del orden de cien hercios. El imán está en un recinto aislado, con calefactor, sensor y termostato, que lo mantiene algo por encima de la temperatura del laboratorio.',
    modo: 'analizador', e2: 0, xray: false, foco: ['carcasa_termica', 'control_temp'], dir: [1, 0.5, 1], pad: 1.1, resaltar: ['carcasa_termica', 'calefactor', 'sensor', 'control_temp'], anim: 'carcasa_termica',
  },
  {
    titulo: 'Lock interno de deuterio',
    texto: 'La deriva lenta que queda, de uno a diez hercios por hora, la corrige el lock: un canal de la sonda sigue la resonancia del ²H del disolvente deuterado, a 15,4 MHz, y el equipo se reajusta en cada transitorio. Con disolventes sin deuterar se puede elegir un lock de ¹H sobre una señal del disolvente.',
    modo: 'analizador', e2: 0.3, xray: true, foco: ['lock', 'sonda', 'receptor'], dir: [0.5, 0.55, 1], pad: 1.25, resaltar: ['lock', 'sonda'], anim: 'lock',
  },
  {
    titulo: 'La bobina y el pulso',
    texto: 'La disolución queda dentro de la bobina de radiofrecuencia. Un pulso de 100 MHz gira la magnetización, que precesa alrededor del campo horizontal e induce en la bobina una señal que se apaga en segundos, el FID. Su transformada de Fourier da el espectro.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: ['bobina_rf', 'sintonia'], anim: 'sonda',
  },
  {
    titulo: '100 frente a 60 MHz',
    texto: 'Las constantes J son las mismas en cualquier imán, pero 1 ppm son 100 Hz a 100 MHz y solo 60 Hz a 60 MHz. Con el selector de campo, compara el anillo del ibuprofeno (un sistema AA′BB′) o los protones vinílicos del crotonato de etilo: a menor campo crece el efecto tejado y los multipletes se solapan.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: [], anim: 'segundo_orden',
  },
  {
    titulo: 'Carbono 13 a 25 MHz',
    texto: 'Solo un 1,1 % de los carbonos es ¹³C y su γ es cuatro veces menor que la del ¹H: la señal es miles de veces más débil y hay que acumular cientos o miles de transitorios. La sonda multicanal irradia los ¹H mientras registra el ¹³C, y cada carbono da un singlete.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: [], anim: 'sensibilidad_c13',
  },
  {
    titulo: 'APT y DEPT',
    texto: 'El APT es un eco de espín de 7 ms en el que la señal de cada carbono se modula con su acoplamiento ¹J(C,H): C y CH₂ salen hacia un lado y CH y CH₃ hacia el otro, y los cuaternarios se ven. El DEPT-135 transfiere polarización desde los ¹H: los cuaternarios desaparecen. En el ibuprofeno, el CH₂ y el CH de 45 ppm salen con signos opuestos.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: [], anim: 'apt',
  },
  {
    titulo: 'Un mapa HSQC',
    texto: 'El HSQC correlaciona cada ¹H con el ¹³C al que está unido: se repite el experimento 128 veces alargando un retardo t₁ y una doble transformada de Fourier da un mapa con un pico por cada C–H. En la versión editada, los CH₂ salen con signo opuesto. Detecta el ¹H, así que es mucho más sensible que un DEPT.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: ['gradientes'], anim: 'hsqc',
  },
  {
    titulo: 'Cuantificar con un patrón interno',
    texto: 'En qNMR se pesan la muestra y un patrón de pureza conocida y se comparan sus integrales por protón. Solo funciona si todas las señales se relajan entre transitorios: con una espera D1 corta, el patrón, de T₁ largo, sale bajo y la pureza calculada sale alta. Prueba D1 = 1 s y D1 = 30 s.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: [], anim: 'integracion',
  },
  {
    titulo: 'Electrónica',
    texto: 'Detrás del imán están las tarjetas del canal de lock, el transmisor de 100, 94 y 25 MHz, el receptor, que amplifica la señal de microvoltios, y el control, que ejecuta la secuencia y digitaliza el FID. A la derecha, el termostato del imán, las fuentes de corriente de los shims y la fuente de alimentación.',
    modo: 'analizador', e2: 0.3, xray: false, foco: ELEC, dir: [-0.45, 0.6, 1], pad: 1.2, resaltar: ['lock', 'transmisor', 'receptor', 'digitalizador'], anim: 'transmisor',
  },
  {
    titulo: 'La pantalla y el programa',
    texto: 'El ordenador está en la pantalla táctil de 15,6″: se elige el disolvente y el experimento y se pulsa un botón. Los datos se exportan en JCAMP-DX o CSV, y el panel trasero tiene red, USB, serie y HDMI para el acceso remoto o la interfaz NMReady-CONNECT.',
    modo: 'equipo', e1: 0, xray: false, foco: ['pantalla', 'frente', 'lateral_der'], dir: [0.45, 0.5, 1], pad: 1.1, resaltar: ['pantalla', 'conexiones'], anim: 'pantalla',
  },
];
