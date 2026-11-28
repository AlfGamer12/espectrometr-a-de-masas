// Guion del modo película del JEOL JNM-ECZ400S/L1 (≈ 3 min 40 s). El texto de cada plano es a la vez subtítulo y guion de narración
// (audio opcional: audio/jeol-ecz400/01.mp3, 02.mp3…). Los números van escritos con letras para que la voz los lea bien.
const EXT = ['iman', 'torretas', 'soporte', 'plataforma', 'asc', 'preamp', 'unidad_aux', 'consola_frente', 'consola_der'];
const SIM = ['bobina_rf', 'conmutador', 'sintonia', 'gradiente'];
// la simulación ilumina las bobinas y el conmutador; al salir de ella se apagan
const apagar = (app) => { if (!app.S.simOn) for (const m of [...(app.eq.bobinasRF || []), ...(app.eq.reles || [])]) m.material.emissiveIntensity = 0; };

export const PELICULA = [
  {
    intro: true, tarjeta: 6, dur: 16, modo: 'equipo', e1: 0, xray: false, foco: EXT, dir: [0.5, 0.34, 1], pad: 1.1, trans: 0, orbita: -2.2, acercar: 0.06,
    texto: 'El JNM-ECZ400S/L1 de JEOL es un espectrómetro de resonancia magnética nuclear de cuatrocientos megahercios. Su sonda trabaja a la vez con el hidrógeno y con el flúor, un átomo presente en muchos fármacos modernos.',
  },
  {
    cap: 'Imán', titulo: '400YH · 9,39 T', dur: 17, modo: 'equipo', e1: 0, xray: true, foco: ['iman', 'torretas', 'soporte'], dir: [1, 0.35, 1], pad: 1.1,
    trans: 3.0, orbita: 2.5, acercar: 0.05, resaltar: ['bobina', 'bobina_apant'],
    texto: 'El cilindro de acero pulido es el criostato. Dentro, un solenoide superconductor bañado en helio líquido crea un campo vertical de nueve coma tres nueve teslas. Una segunda bobina, con la corriente al revés, confina el campo cerca del imán.',
  },
  {
    cap: 'Criostato', titulo: 'Un año de helio', dur: 17, modo: 'analizador', e2: 0, xray: false, foco: ['camara_vacio', 'deposito_he'], dir: [1, 0.4, 1], pad: 1.1,
    trans: 3.0, orbita: -3, acercar: 0.06, resaltar: ['deposito_he', 'deposito_n2', 'escudo_n2', 'escudo_he'],
    texto: 'Las letras Y H vienen del inglés «year hold», un año de autonomía: el helio líquido dura al menos trescientos sesenta y cinco días. Lo protegen una pantalla enfriada con su propio vapor, un depósito de nitrógeno líquido y una cámara de alto vacío.',
  },
  {
    cap: 'Bore', titulo: 'Shims, sonda y muestra', dur: 17, modo: 'analizador', e2: 0.75, xray: false, foco: ['shims', 'sonda', 'sonda_base', 'elevador', 'muestra'], dir: [1, 0.3, 1], pad: 1.1,
    trans: 3.0, orbita: -2.5, resaltar: ['shims', 'sonda', 'sonda_base', 'elevador'], eventos: [{ t: 11, e2: 0 }],
    texto: 'Por el bore suben desde abajo el tubo de shims y la sonda, y baja desde arriba la muestra sobre un colchón de aire. Veinticinco bobinas de shim afinan el campo dentro de la muestra.',
  },
  {
    cap: 'Sonda', titulo: 'Bobina HF y bobina LF', dur: 17, modo: 'analizador', e2: 0, xray: true, foco: ['bobina_rf', 'gradiente', 'spinner'], dir: [1, 0.3, 1], pad: 1.4,
    trans: 3.0, orbita: 3, acercar: 0.06, resaltar: ['bobina_rf', 'gradiente', 'muestra'],
    texto: 'La sonda Royal Probe HFX tiene dos bobinas de radiofrecuencia. La de alta frecuencia trabaja con el hidrógeno y con el flúor; la de baja frecuencia, con el carbono trece, el fósforo o el nitrógeno. Las rodea una bobina de gradiente.',
  },
  {
    cap: 'Sonda', titulo: 'La conmutación HFX', dur: 18, modo: 'analizador', e2: 0, xray: true, sim: true, ctl: { muestra: 'fluorotolueno', exp: 'h', sonda: 'auto' },
    foco: SIM, dir: [1, 0.3, 1], pad: 1.6, resaltar: ['conmutador', 'sintonia'], eventos: [{ t: 8, ctl: { exp: 'hf' } }],
    texto: 'La bobina de alta frecuencia puede sintonizarse a un solo núcleo o a dos a la vez. Al pedir un espectro de hidrógeno con el flúor desacoplado, la sonda conmuta sola: en la curva de sintonía aparece un segundo mínimo, a trescientos setenta y seis megahercios.',
  },
  {
    cap: 'Simulación', titulo: '¹H y ¹H{¹⁹F}', dur: 20, modo: 'analizador', e2: 0, xray: true, sim: true, ctl: { muestra: 'fluorotolueno', exp: 'h', sonda: 'auto' },
    foco: SIM, dir: [1, 0.3, 1], pad: 1.6, resaltar: [], eventos: [{ t: 11, ctl: { exp: 'hf' } }],
    texto: 'En el cuatro-fluorotolueno, los protones del anillo están desdoblados también por el flúor. Al irradiar el flúor, esos desdoblamientos desaparecen y solo quedan los acoplamientos entre hidrógenos.',
  },
  {
    cap: 'Simulación', titulo: 'El espectro de ¹⁹F', dur: 19, modo: 'analizador', e2: 0, xray: true, sim: true, ctl: { muestra: 'fluorotolueno', exp: 'f', sonda: 'auto' },
    foco: SIM, dir: [1, 0.3, 1], pad: 1.6, resaltar: [], eventos: [{ t: 10, ctl: { sonda: 'fijaH' } }],
    texto: 'El flúor diecinueve es casi tan sensible como el hidrógeno. Su señal es un triplete de tripletes por los cuatro protones vecinos. Con una bobina fija en hidrógeno, la potencia se refleja y la señal de flúor casi desaparece.',
  },
  {
    cap: 'Simulación', titulo: '¹³C{¹H,¹⁹F}', dur: 21, modo: 'analizador', e2: 0, xray: true, sim: true, ctl: { muestra: 'tfe', exp: 'c', sonda: 'auto' },
    foco: SIM, dir: [1, 0.3, 1], pad: 1.6, resaltar: [], eventos: [{ t: 11, ctl: { exp: 'chf' } }],
    texto: 'En el carbono trece del trifluoroetanol, el grupo CF tres es un cuadruplete de doscientos setenta y ocho hercios. Si además del hidrógeno se desacopla el flúor, cada carbono da un singlete, con una consola de solo dos canales.',
  },
  {
    cap: 'Simulación', titulo: 'HSQC y HMBC', dur: 21, modo: 'analizador', e2: 0, xray: true, sim: true, ctl: { muestra: 'fluorotolueno', exp: 'hsqc', sonda: 'auto' },
    foco: SIM, dir: [1, 0.3, 1], pad: 1.6, resaltar: [], eventos: [{ t: 11, ctl: { exp: 'hmbc' } }],
    texto: 'El mapa HSQC une cada protón con su carbono. El HMBC muestra carbonos a dos y tres enlaces, como el carbono unido al flúor, que no tiene hidrógenos. Con estas correlaciones se asigna la molécula entera.',
  },
  {
    cap: 'Consola', titulo: 'ECZ Luminous, serie S', dur: 18, modo: 'analizador', e2: 0.5, xray: false, sim: false, accion: apagar,
    foco: ['sts', 'amplificadores', 'amp_gradiente', 'shim_unidad', 'lock', 'fuente', 'preamp'], dir: [0.6, 0.45, 1], pad: 1.1, trans: 3.2, orbita: -2.5,
    resaltar: ['sts', 'amplificadores', 'preamp'],
    texto: 'La consola cabe en un armario de ochenta y cinco centímetros de alto. Una sola placa genera las frecuencias, los pulsos y la detección digital, con una resolución de cinco nanosegundos, y puede emitir hidrógeno y flúor a la vez por el mismo canal.',
  },
  {
    cap: 'Automatización', titulo: 'Cambiador y Delta', dur: 16, modo: 'equipo', e1: 0.6, xray: false, accion: apagar, foco: ['iman', 'asc', 'torretas', 'soporte', 'estacion'],
    dir: [0.6, 0.4, 1], pad: 1.05, trans: 3.0, orbita: 2.5, resaltar: ['asc', 'estacion'],
    texto: 'El cambiador guarda sesenta y cuatro tubos a la altura de la cintura. Desde el programa Delta se preparan las colas de experimentos y se procesan los espectros, también a distancia.',
  },
  {
    dur: 10, modo: 'equipo', e1: 0, xray: false, accion: apagar, foco: EXT, dir: [0.5, 0.34, 1], pad: 1.1, trans: 3.0, orbita: -2, resaltar: [],
    texto: 'Hidrógeno, flúor y carbono en la misma sonda: un espectrómetro de rutina preparado para la química del flúor.',
  },
];
