// Guion del modo película del Magritek Spinsolve 80 (≈ 4 min). El texto de cada plano es a la vez subtítulo y guion de narración
// (audio opcional: audio/magritek-spinsolve80/01.mp3, 02.mp3…). Escrito para leerse en voz alta: unidades y números con letras.
const EXT = ['tapa', 'panel_frontal', 'banda', 'panel_trasero', 'zocalo', 'portatil'];
const SIM = ['bobina_rf', 'lock', 'sintonia'];
const ELEC = ['transmisor', 'receptor', 'digitalizador', 'drivers', 'control_temp', 'fuente', 'chasis'];
// la simulación ilumina la bobina de RF; al salir de ella se apaga
const apagar = (app) => { if (!app.S.simOn) for (const m of app.eq.bobinasRF || []) m.material.emissiveIntensity = 0; };

export const PELICULA = [
  {
    intro: true, tarjeta: 6, dur: 15, modo: 'equipo', e1: 0, xray: false, foco: EXT, dir: [-0.5, 0.4, 1], pad: 1.12, trans: 0, orbita: -2.2, acercar: 0.06,
    texto: 'El Spinsolve ochenta de Magritek es un espectrómetro de resonancia magnética nuclear de sobremesa. Mide protón y carbono trece con un imán permanente, sin helio ni nitrógeno líquidos.',
  },
  {
    cap: 'Exterior', titulo: 'Un tubo de cinco milímetros', dur: 14, modo: 'equipo', e1: 0, xray: true, foco: ['muestra', 'guia', 'sonda'], dir: [-0.45, 0.6, 1], pad: 1.25,
    trans: 3.0, orbita: 2.5, acercar: 0.05, resaltar: ['tapa', 'muestra'],
    texto: 'La muestra va en un tubo de resonancia normal, de cinco milímetros, que se introduce por el orificio de la tapa. El equipo pesa unos setenta y dos kilos, casi todo por el imán.',
  },
  {
    cap: 'Imán', titulo: 'Un anillo de Halbach', dur: 18, modo: 'analizador', e2: 0, xray: false, foco: ['iman', 'carcasa_termica'], dir: [1, 0.6, 1], pad: 1.15,
    trans: 3.0, orbita: -3, acercar: 0.06, resaltar: ['iman'],
    texto: 'Dentro hay un anillo de bloques imanados en direcciones que giran a su alrededor: un imán de Halbach. Sus campos se suman en el hueco central y crean un campo horizontal de uno coma ocho ocho teslas, mientras que fuera casi se anulan.',
  },
  {
    cap: 'Temperatura', titulo: 'Un imán termostatizado', dur: 17, modo: 'analizador', e2: 0, xray: false, foco: ['carcasa_termica', 'control_temp'], dir: [1, 0.5, 1], pad: 1.1,
    trans: 3.0, orbita: 2.5, resaltar: ['carcasa_termica', 'calefactor', 'sensor', 'control_temp'],
    texto: 'La imanación de estos materiales cambia con la temperatura. Con un material como el neodimio hierro boro, una milésima de grado movería las señales unos cien hercios. Por eso el imán está aislado y un termostato lo mantiene siempre a la misma temperatura.',
  },
  {
    cap: 'Homogeneidad', titulo: 'Shims y gradientes', dur: 15, modo: 'analizador', e2: 0.6, xray: false, foco: ['shims', 'gradientes', 'sonda'], dir: [1, 0.45, 1], pad: 1.15,
    trans: 3.0, orbita: -2.5, resaltar: ['shims', 'gradientes'],
    texto: 'Unas bobinas de shim corrigen las pequeñas imperfecciones del campo hasta unas pocas partes por mil millones dentro de la muestra. Otras tres bobinas crean gradientes de campo para los experimentos bidimensionales.',
  },
  {
    cap: 'Sonda', titulo: 'Bobina y lock externo', dur: 17, modo: 'analizador', e2: 0, xray: true, foco: SIM, dir: [1, 0.35, 1], pad: 2.2,
    trans: 3.0, orbita: 3, acercar: 0.05, resaltar: ['bobina_rf', 'lock'],
    texto: 'La muestra queda dentro de la bobina de radiofrecuencia. A su lado, una referencia propia del equipo alimenta el lock externo, que corrige la deriva del campo. Por eso no hace falta disolvente deuterado.',
  },
  {
    cap: 'Simulación', titulo: 'Pulso y FID', dur: 18, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'h1', muestra: 'acetato', campo: '80', conc: '1', ns: '1', shim: '0.35' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: ['bobina_rf'],
    texto: 'Un pulso a ochenta megahercios gira la magnetización, que precesa alrededor del campo horizontal e induce en la bobina una señal que se apaga en segundos. Su transformada de Fourier da el espectro del acetato de etilo.',
  },
  {
    cap: 'Campo', titulo: '80 frente a 400 MHz', dur: 22, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'h1', muestra: 'butilo', campo: '80', ns: '16' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: [],
    eventos: [{ t: 11, ctl: { campo: '400' } }],
    texto: 'Las constantes de acoplamiento no dependen del campo, pero la separación entre señales sí. A ochenta megahercios, los dos grupos centrales del acetato de butilo se funden en un multiplete de segundo orden. A cuatrocientos, se separan.',
  },
  {
    cap: 'Campo', titulo: 'El anillo aromático', dur: 16, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'h1', muestra: 'etilbenceno', campo: '80', ns: '16' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: [],
    eventos: [{ t: 9, ctl: { campo: '400' } }],
    texto: 'En el etilbenceno, los cinco protones del anillo forman a ochenta megahercios un único bloque de señales. A cuatrocientos megahercios empiezan a distinguirse.',
  },
  {
    cap: 'Carbono 13', titulo: 'Muchos transitorios', dur: 20, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'c13', muestra: 'acetato', campo: '80', conc: '1', ns: '16' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: [],
    eventos: [{ t: 9, ctl: { ns: '4096' } }],
    texto: 'El carbono trece resuena a veinte megahercios y da muy poca señal: solo uno de cada cien carbonos es carbono trece. Con dieciséis transitorios apenas se ve. Con cuatro mil, unas cuatro horas y media de medida, aparecen los cuatro carbonos.',
  },
  {
    cap: 'Carbono 13', titulo: 'Desacoplamiento y DEPT', dur: 21, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'c13c', muestra: 'acetato', campo: '80', conc: 'puro', ns: '256' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: [],
    eventos: [{ t: 8, ctl: { exp: 'c13' } }, { t: 14, ctl: { exp: 'dept135' } }],
    texto: 'Sin desacoplar, cada carbono se abre en un multiplete que, a veinte megahercios, ocupa varios ppm. Al irradiar los protones queda una línea por carbono, y el DEPT ciento treinta y cinco separa los CH y CH tres, hacia arriba, de los CH dos, hacia abajo.',
  },
  {
    cap: 'Reacción', titulo: 'Saponificación en agua', dur: 22, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'reac', campo: '80', ns: '1' }, foco: SIM, dir: [1, 0.35, 1], pad: 2.2, resaltar: [],
    texto: 'Como no necesita deuterio, el equipo puede seguir una reacción en agua. En la saponificación del acetato de etilo, el singlete del éster baja y crece el del acetato. La inversa de la concentración frente al tiempo es una recta, y su pendiente es la constante de velocidad.',
  },
  {
    cap: 'Electrónica', titulo: 'Pulsos, señal y control', dur: 16, modo: 'analizador', e2: 0.3, xray: false, sim: false, accion: apagar,
    foco: ELEC, dir: [0.45, 0.6, 1], pad: 1.25, trans: 3.2, orbita: -2.5, resaltar: ['transmisor', 'receptor', 'digitalizador'],
    texto: 'Alrededor del imán están el transmisor, que genera los pulsos de protón y de carbono, el receptor, que amplifica la señal de microvoltios, y la electrónica que la digitaliza y la envía al ordenador. Todo el equipo consume menos de cuarenta vatios.',
  },
  {
    dur: 10, modo: 'equipo', e1: 0, xray: false, accion: apagar, foco: EXT, dir: [-0.5, 0.4, 1], pad: 1.12, trans: 3.0, orbita: -2, resaltar: [],
    texto: 'Un imán permanente, un lock externo y una sonda de dos canales: resonancia magnética nuclear sobre la mesa del laboratorio.',
  },
];
