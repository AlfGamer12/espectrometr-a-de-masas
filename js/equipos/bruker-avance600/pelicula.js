// Guion del modo película del Bruker AVANCE NEO 600 con CryoProbe Prodigy (≈ 4 min). El texto de cada plano es a la vez subtítulo y
// guion de narración (audio opcional: audio/bruker-avance600/01.mp3, 02.mp3…). Escrito para leerse en voz alta: sin símbolos.
const EXT = ['iman', 'torretas', 'soporte', 'amortiguadores', 'samplecase', 'dewar', 'unidad_prodigy', 'consola_frente', 'consola_der'];
const SIM = ['bobina_rf', 'intercambiador', 'sintonia'];
const CRIO = ['sonda_tapa', 'linea_transferencia', 'dewar', 'unidad_prodigy', 'soporte'];
// la simulación ilumina las bobinas y las partes frías; al salir de ella se apagan
const apagar = (app) => { if (!app.S.simOn) app.sim.brillo?.(0, 0, 0); };

export const PELICULA = [
  {
    intro: true, tarjeta: 6, dur: 16, modo: 'equipo', e1: 0, xray: false, foco: EXT, dir: [0.42, 0.34, 1], pad: 1.15, trans: 0, orbita: -2.2, acercar: 0.06,
    texto: 'El AVANCE NEO 600 de Bruker es un espectrómetro de resonancia magnética nuclear con un imán de catorce coma un teslas y una criosonda. Está pensado para el núcleo que más cuesta medir en química orgánica: el carbono trece.',
  },
  {
    cap: 'Imán', titulo: 'Catorce coma un teslas', dur: 17, modo: 'equipo', e1: 0, xray: true, foco: ['iman', 'torretas', 'soporte'], dir: [1, 0.35, 1], pad: 1.1,
    trans: 3.0, orbita: 2.5, acercar: 0.05, resaltar: ['bobina', 'bobina_apant'],
    texto: 'En este campo, los protones resuenan a seiscientos megahercios y el carbono trece a ciento cincuenta y uno. La bobina superconductora trabaja sumergida en helio líquido, a cuatro kelvin, dentro de un criostato con nitrógeno y vacío.',
  },
  {
    cap: 'Imán', titulo: 'Niobio-estaño y niobio-titanio', dur: 16, modo: 'analizador', e2: 0, xray: true, foco: ['bobina', 'bobina_apant', 'interruptor'], dir: [1, 0.35, 1], pad: 1.2,
    trans: 3.0, orbita: -3, acercar: 0.05, resaltar: ['bobina'],
    texto: 'A este campo, la parte interior de la bobina suele ser de niobio-estaño, que soporta campos más altos, y las exteriores de niobio-titanio. Una bobina exterior con la corriente opuesta confina el campo cerca del imán.',
  },
  {
    cap: 'Carbono trece', titulo: 'Una señal muy débil', dur: 17, modo: 'analizador', e2: 0.75, xray: false, foco: ['shims', 'sonda', 'elevador', 'muestra', 'spinner'], dir: [1, 0.3, 1], pad: 1.1,
    trans: 3.0, orbita: 2.5, resaltar: ['muestra'], eventos: [{ t: 11, e2: 0 }],
    texto: 'Solo uno de cada cien carbonos es carbono trece, y su señal es casi seis mil veces más débil que la del hidrógeno. Se compensa sumando muchos transitorios, pero la relación señal ruido solo crece con la raíz cuadrada de su número.',
  },
  {
    cap: 'Criosonda', titulo: 'CryoProbe Prodigy', dur: 18, modo: 'equipo', e1: 0, xray: false, foco: CRIO, dir: [0.15, 0.25, 1], pad: 1.1,
    trans: 3.2, orbita: -2.5, acercar: 0.05, resaltar: ['sonda_tapa', 'linea_transferencia', 'dewar', 'unidad_prodigy'],
    texto: 'La solución es enfriar la sonda. La CryoProbe Prodigy recibe nitrógeno líquido por una línea de transferencia aislada por vacío, desde un recipiente apoyado en una báscula. Al lado, su unidad de control vigila temperaturas y vacío.',
  },
  {
    cap: 'Criosonda', titulo: 'Bobinas frías, muestra caliente', dur: 19, modo: 'analizador', e2: 0, xray: true, foco: ['bobina_rf', 'intercambiador', 'inserto_vt', 'sintonia'], dir: [1, 0.3, 1], pad: 1.35,
    trans: 3.0, orbita: 3, acercar: 0.06, resaltar: ['bobina_rf', 'intercambiador', 'inserto_vt'],
    texto: 'En la cabeza de la sonda, las bobinas de radiofrecuencia descansan sobre un bloque de cobre enfriado por el nitrógeno, a unos ciento noventa grados bajo cero. Un espacio de vacío las separa del tubo por el que sube el gas que mantiene la muestra a temperatura ambiente.',
  },
  {
    cap: 'Criosonda', titulo: 'Menos ruido térmico', dur: 18, modo: 'analizador', e2: 0, xray: true, foco: ['preamp_frio'], dir: [1, 0.45, 0.8], pad: 3.2,
    trans: 3.0, orbita: -2.5, acercar: 0.05, resaltar: ['preamp_frio', 'conducciones'],
    texto: 'El ruido nace del movimiento térmico de los electrones en la bobina y en el preamplificador. Al enfriarlos baja la temperatura y también la resistencia, y el ruido disminuye. Bruker indica que la señal ruido del carbono trece mejora entre dos y tres veces.',
  },
  {
    cap: 'Simulación', titulo: 'Acoplado y desacoplado', dur: 20, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { muestra: 'acetato', exp: 'acoplado', sonda: 'crio3', campo: '600', ns: '256' }, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: ['bobina_rf'],
    eventos: [{ t: 10, ctl: { exp: 'cpd' } }],
    texto: 'Sin desacoplar, cada carbono del acetato de etilo se desdobla por sus hidrógenos: cuadrupletes para los metilos y un triplete para el metileno. Al irradiar los protones con la bobina exterior, cada carbono queda en una sola línea.',
  },
  {
    cap: 'Simulación', titulo: 'El efecto NOE', dur: 17, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'ig' }, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], eventos: [{ t: 9, ctl: { exp: 'cpd' } }],
    texto: 'La irradiación de los protones también refuerza las señales de los carbonos con hidrógenos: es el efecto NOE. El carbonilo, sin hidrógenos, apenas gana, y por eso las alturas no son proporcionales al número de carbonos.',
  },
  {
    cap: 'Simulación', titulo: 'DEPT', dur: 21, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { muestra: 'fenilbutanona', exp: 'dept135', ns: '256' }, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], eventos: [{ t: 12, ctl: { exp: 'dept90' } }],
    texto: 'Con el DEPT ciento treinta y cinco, los metilos y los metinos salen hacia arriba y los metilenos hacia abajo. En la cuatro fenilbutan dos ona se distinguen el metilo y el metileno, separados menos de medio ppm. Con el DEPT noventa solo quedan los metinos.',
  },
  {
    cap: 'Simulación', titulo: 'Criosonda frente a sonda normal', dur: 22, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { exp: 'cpd', sonda: 'ta', ns: '256' }, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], eventos: [{ t: 11, ctl: { sonda: 'crio3' } }],
    texto: 'Con la sonda a temperatura ambiente y doscientos cincuenta y seis transitorios, las señales de los carbonos cuaternarios apenas asoman del ruido. Con la criosonda, la señal ruido se triplica: la sonda normal necesitaría nueve veces más tiempo para igualarla.',
  },
  {
    cap: 'Campo', titulo: 'Seiscientos frente a cuatrocientos', dur: 18, modo: 'analizador', e2: 0, xray: true, sim: true,
    ctl: { campo: '400', sonda: 'ta' }, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], eventos: [{ t: 9, ctl: { campo: '600', sonda: 'crio3' } }],
    texto: 'A cuatrocientos megahercios y con sonda normal, la señal es todavía menor. El campo más alto aporta casi el doble de sensibilidad, y la criosonda multiplica otra vez ese resultado.',
  },
  {
    cap: 'Consola', titulo: 'Pulsos y automatización', dur: 16, modo: 'analizador', e2: 0.5, xray: false, sim: false, accion: apagar,
    foco: ['fuente', 'amplificadores', 'transceptores', 'bsms', 'lock', 'vtu', 'servidor'], dir: [0.55, 0.45, 1], pad: 1.1, trans: 3.2, orbita: -2.5,
    resaltar: ['transceptores', 'amplificadores'],
    texto: 'En la consola, un transceptor por canal genera los pulsos del carbono y del hidrógeno y digitaliza la señal, y los amplificadores dan la potencia del desacoplamiento. El cambiador de muestras deja los experimentos largos para la noche.',
  },
  {
    cap: 'Seguridad', titulo: 'Criógenos', dur: 14, modo: 'equipo', e1: 0.6, xray: false, accion: apagar, foco: ['iman', 'samplecase', 'torretas', 'soporte', 'dewar', 'unidad_prodigy'],
    dir: [0.4, 0.4, 1], pad: 1.05, trans: 3.0, orbita: 2.5, resaltar: ['dewar', 'torretas'],
    texto: 'Alrededor del imán se respeta la línea de cinco gauss. El helio y el nitrógeno se evaporan a gas, que desplaza el oxígeno: la sala necesita ventilación y un detector de oxígeno.',
  },
  {
    dur: 10, modo: 'equipo', e1: 0, xray: false, accion: apagar, foco: EXT, dir: [0.42, 0.34, 1], pad: 1.15, trans: 3.0, orbita: -2, resaltar: [],
    texto: 'Bobinas frías y muestra a temperatura ambiente: menos ruido, más señal y espectros de carbono trece en una fracción del tiempo.',
  },
];
