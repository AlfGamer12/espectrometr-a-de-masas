// Guion del modo película del Nanalysis 100PRO (≈ 4 min). El texto de cada plano es a la vez subtítulo y guion de narración
// (audio opcional: audio/nanalysis-100pro/01.mp3, 02.mp3…). Escrito para leerse en voz alta: unidades y números con letras.
const EXT = ['lateral_der', 'lateral_izq', 'cubierta', 'frente', 'trasera', 'pantalla', 'patas'];
const SIM = ['bobina_rf', 'sintonia', 'gradientes'];
const ELEC = ['lock', 'transmisor', 'receptor', 'digitalizador', 'drivers', 'control_temp', 'fuente', 'chasis'];
// la simulación ilumina la bobina de RF; al salir de ella se apaga
const apagar = (app) => { if (!app.S.simOn) for (const m of app.eq.bobinasRF || []) m.material.emissiveIntensity = 0; };

export const PELICULA = [
  {
    intro: true, tarjeta: 6, dur: 15, modo: 'equipo', e1: 0, xray: false, foco: EXT, dir: [0.75, 0.42, 1], pad: 1.1, trans: 0, orbita: -2.2, acercar: 0.06,
    texto: 'El cien pro de Nanalysis es un espectrómetro de resonancia magnética nuclear de sobremesa. Trabaja a cien megahercios con un imán permanente, sin helio ni nitrógeno líquidos, y se maneja desde su propia pantalla táctil.',
  },
  {
    cap: 'Exterior', titulo: 'Un tubo por la torreta', dur: 14, modo: 'equipo', e1: 0, xray: true, foco: ['muestra', 'guia', 'sonda', 'torreta'], dir: [0.6, 0.7, 1], pad: 1.3,
    trans: 3.0, orbita: 2.5, acercar: 0.05, resaltar: ['tapa', 'muestra'],
    texto: 'La muestra va en un tubo de resonancia normal, de cinco milímetros, que se deja caer por el embudo de la torreta. El equipo completo pesa unos ciento diez kilos.',
  },
  {
    cap: 'Imán', titulo: 'Barras hexagonales', dur: 18, modo: 'analizador', e2: 0, xray: false, foco: ['iman', 'carcasa_termica'], dir: [1, 0.65, 1], pad: 1.15,
    trans: 3.0, orbita: -3, acercar: 0.06, resaltar: ['iman'],
    texto: 'Según una patente de Nanalysis, el imán está hecho de barras de sección hexagonal, imanadas en direcciones que giran a lo largo del conjunto. Sus campos se suman en la cavidad central y dan dos coma tres cinco teslas, mientras que fuera casi se anulan.',
  },
  {
    cap: 'Imán', titulo: 'Piezas polares y shim', dur: 16, modo: 'analizador', e2: 0.55, xray: false, foco: ['polos', 'shims', 'sonda'], dir: [1, 0.5, 1], pad: 1.3,
    trans: 3.0, orbita: 2.5, resaltar: ['polos', 'shims'],
    texto: 'Dentro de la cavidad, dos piezas polares de hierro concentran el campo sobre la muestra. Unas varillas roscadas corrigen los defectos de fabricación, y las bobinas de shim afinan el campo hasta líneas de medio hercio.',
  },
  {
    cap: 'Estabilidad', titulo: 'Temperatura y lock', dur: 19, modo: 'analizador', e2: 0.3, xray: true, foco: ['lock', 'sonda', 'carcasa_termica'], dir: [0.6, 0.55, 1], pad: 1.2,
    trans: 3.0, orbita: -2.5, resaltar: ['carcasa_termica', 'lock'],
    texto: 'El imán está aislado y termostatizado, porque su campo cambia con la temperatura. La pequeña deriva que queda la corrige el lock, que sigue la señal del deuterio del disolvente y se reajusta en cada transitorio.',
  },
  {
    cap: 'Simulación', titulo: 'Pulso y espectro', dur: 17, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'h1', muestra: 'ibuprofeno', campo: '100', conc: '0.25', ns: '1' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: ['bobina_rf'],
    texto: 'Un pulso de cien megahercios gira la magnetización, que precesa e induce en la bobina una señal que se apaga en segundos. Su transformada de Fourier da el espectro de protón del ibuprofeno.',
  },
  {
    cap: 'Campo', titulo: '100 frente a 60 MHz', dur: 22, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'h1', muestra: 'ibuprofeno', campo: '100', conc: '0.25', ns: '16' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: [],
    eventos: [{ t: 11, ctl: { campo: '60' } }],
    texto: 'Las constantes de acoplamiento no dependen del campo, pero la separación entre señales sí. A cien megahercios, los dos dobletes del anillo del ibuprofeno aún se distinguen, muy inclinados el uno hacia el otro. A sesenta, se acercan tanto que casi se funden en un solo bloque.',
  },
  {
    cap: 'Campo', titulo: 'Los protones vinílicos', dur: 16, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'h1', muestra: 'crotonato', campo: '100', conc: '0.25', ns: '16' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: [],
    eventos: [{ t: 9, ctl: { campo: '60' } }],
    texto: 'En el crotonato de etilo, los dos protones del doble enlace se acoplan con quince hercios. A menor campo, el efecto tejado los inclina más el uno hacia el otro.',
  },
  {
    cap: 'Carbono 13', titulo: 'Carbono a 25 MHz', dur: 18, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'c13', muestra: 'ibuprofeno', campo: '100', conc: '1', ns: '16' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: [],
    eventos: [{ t: 8, ctl: { ns: '1024' } }],
    texto: 'El carbono trece resuena a veinticinco megahercios y da muy poca señal. Con dieciséis transitorios solo asoman los carbonos más intensos; con mil, poco más de una hora de medida, aparecen los diez carbonos distintos del ibuprofeno.',
  },
  {
    cap: 'Carbono 13', titulo: 'APT y DEPT', dur: 21, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'apt', muestra: 'ibuprofeno', campo: '100', conc: '1', ns: '1024' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: [],
    eventos: [{ t: 12, ctl: { exp: 'dept135' } }],
    texto: 'En el APT, los carbonos sin hidrógeno y los CH dos salen hacia arriba, y los CH y CH tres hacia abajo. Así se distinguen el CH dos y el CH del ibuprofeno, separados solo una décima de ppm. En el DEPT ciento treinta y cinco, los cuaternarios desaparecen.',
  },
  {
    cap: 'Dos dimensiones', titulo: 'Mapa HSQC', dur: 20, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'hsqc', muestra: 'ibuprofeno', campo: '100', conc: '0.25', ns: '4' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: ['gradientes'],
    texto: 'El HSQC une cada protón con el carbono al que está unido. Se repite ciento veintiocho veces con un retardo creciente, y una doble transformada de Fourier da un mapa con un pico por cada enlace carbono hidrógeno.',
  },
  {
    cap: 'Cuantificación', titulo: 'qNMR con patrón interno', dur: 22, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'qnmr', campo: '100', ns: '16', d1: '1' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.4, resaltar: [],
    eventos: [{ t: 11, ctl: { d1: '30' } }],
    texto: 'Para cuantificar se pesa la muestra con un patrón de pureza conocida y se comparan sus integrales. Con una espera corta, el patrón no se relaja y la pureza sale demasiado alta. Con treinta segundos de espera, el error baja a medio punto.',
  },
  {
    cap: 'Electrónica', titulo: 'Lock, pulsos y señal', dur: 16, modo: 'analizador', e2: 0.3, xray: false, sim: false, accion: apagar,
    foco: ELEC, dir: [-0.45, 0.6, 1], pad: 1.2, trans: 3.2, orbita: 2.5, resaltar: ['lock', 'transmisor', 'receptor', 'digitalizador'],
    texto: 'Detrás del imán están las tarjetas del canal de lock, del transmisor, del receptor, que amplifica la señal de microvoltios, y del control, que ejecuta la secuencia y digitaliza la señal.',
  },
  {
    dur: 11, modo: 'equipo', e1: 0, xray: false, accion: apagar, foco: EXT, dir: [0.75, 0.42, 1], pad: 1.1, trans: 3.0, orbita: -2, resaltar: ['pantalla'],
    texto: 'Un imán permanente, un lock de deuterio y una sonda de varios canales: espectros de protón, de carbono y bidimensionales sobre la mesa del laboratorio.',
  },
];
