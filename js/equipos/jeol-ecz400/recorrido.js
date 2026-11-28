// Recorrido guiado del JEOL JNM-ECZ400S/L1.
const EXT = ['iman', 'torretas', 'soporte', 'plataforma', 'asc', 'preamp', 'unidad_aux', 'consola_frente', 'consola_der'];
const SIM = ['bobina_rf', 'conmutador', 'sintonia', 'gradiente'];
export const RECORRIDO = [
  {
    titulo: 'Un 400 MHz de rutina, pensado para el flúor',
    texto: 'El JNM-ECZ400S/L1 de JEOL combina un imán superconductor de 9,39 T, una consola compacta de la serie S y la sonda ROYALPROBE HFX. Esa sonda puede trabajar a la vez con el ¹H y con el ¹⁹F, algo muy útil porque muchos fármacos actuales llevan átomos de flúor.',
    modo: 'equipo', e1: 0, xray: false, foco: EXT, pad: 1.05, resaltar: [],
  },
  {
    titulo: 'El imán 400YH',
    texto: 'El cilindro de acero pulido, de 79,5 cm de diámetro, es el criostato. Dentro, un solenoide superconductor sumergido en helio líquido crea un campo vertical de 9,39 T en el que el ¹H resuena a unos 400 MHz. Una bobina exterior con corriente opuesta deja la línea de 5 G a medio metro del eje.',
    modo: 'equipo', e1: 0, xray: true, foco: ['iman', 'torretas', 'soporte'], dir: [1, 0.35, 1], pad: 1.1,
    resaltar: ['bobina', 'bobina_apant'],
  },
  {
    titulo: 'Un llenado de helio al año',
    texto: '«YH» significa Year Hold: JEOL anuncia al menos 365 días de helio líquido. El helio a 4,2 K está rodeado por una pantalla enfriada con su propio vapor, un depósito de nitrógeno líquido a 77 K, que dura al menos dos semanas, y una cámara de alto vacío.',
    modo: 'analizador', e2: 0, xray: false, foco: ['camara_vacio', 'deposito_he'], dir: [1, 0.4, 1], pad: 1.1,
    resaltar: ['deposito_he', 'deposito_n2', 'escudo_n2', 'escudo_he'], anim: 'deposito_he',
  },
  {
    titulo: 'Crioshims y shims',
    texto: 'Sobre la bobina principal hay bobinas de corrección superconductoras, los crioshims, que se ajustan una vez al instalar el imán. A diario se corrige el campo con 25 shims a temperatura ambiente, que la consola ajusta por gradientes en segundos, incluso con la señal del ¹⁹F.',
    modo: 'analizador', e2: 0, xray: true, foco: ['crioshims', 'bobina', 'shims'], dir: [1, 0.35, 1], pad: 1.2,
    resaltar: ['crioshims', 'shims'], anim: 'shims',
  },
  {
    titulo: 'La sonda ROYALPROBE HFX',
    texto: 'La sonda sube por el bore desde abajo y sitúa sus bobinas en el centro magnético; la muestra baja desde arriba empujada por aire. La placa de conectores de la base mira hacia el suelo: de ella salen los cables de radiofrecuencia, del gradiente, de la temperatura y de los motores de sintonía.',
    modo: 'analizador', e2: 0.75, xray: false, foco: ['shims', 'sonda', 'sonda_base', 'elevador', 'muestra'], dir: [1, 0.3, 1], pad: 1.1,
    resaltar: ['sonda', 'sonda_base', 'elevador'],
  },
  {
    titulo: 'Dos bobinas: HF y LF',
    texto: 'Alrededor del tubo hay dos bobinas en silla de montar, giradas 90°. La de alta frecuencia trabaja con el ¹H, a 399,8 MHz, y con el ¹⁹F, a 376,2 MHz. La de baja frecuencia se sintoniza a un heteronúcleo entre el ³¹P y el ¹⁵N; para el ¹³C, a 100,5 MHz. Las rodea una bobina de gradiente en z.',
    modo: 'analizador', e2: 0, xray: true, foco: ['bobina_rf', 'gradiente', 'spinner'], dir: [1, 0.3, 1], pad: 1.4,
    resaltar: ['bobina_rf', 'gradiente', 'muestra'], anim: 'bobina_rf',
  },
  {
    titulo: 'La conmutación HFX',
    texto: 'La bobina HF puede estar en sintonía simple, con un solo mínimo de reflexión en ¹H o en ¹⁹F, o en sintonía doble, con dos mínimos a la vez. La sonda cambia de modo sola y los motores de la base reajustan los condensadores: no hay que cambiar de sonda ni de cables.',
    modo: 'analizador', e2: 0, xray: true, foco: ['conmutador', 'sintonia', 'bobina_rf'], dir: [1, 0.3, 1], pad: 1.6,
    resaltar: ['conmutador', 'sintonia', 'motores'], anim: 'conmutador',
  },
  {
    titulo: 'Simulación: ¹H y ¹H{¹⁹F}',
    texto: 'Abre la simulación con el 4-fluorotolueno. En el ¹H, los protones aromáticos están desdoblados por el flúor: H-3,5 parece un triplete porque sus acoplamientos con el H vecino y con el F son casi iguales. Elige ¹H{¹⁹F}: la bobina pasa a sintonía doble, se irradia el ¹⁹F y solo quedan los acoplamientos H–H.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: ['conmutador'], anim: 'bobina_rf',
  },
  {
    titulo: 'El espectro de ¹⁹F',
    texto: 'El ¹⁹F tiene espín ½, abundancia del 100 % y casi la sensibilidad del ¹H, y sus desplazamientos ocupan cientos de ppm. En el ¹⁹F del 4-fluorotolueno se ve un triplete de tripletes por los cuatro protones del anillo; con ¹⁹F{¹H} queda un singlete. Prueba la bobina fija en ¹H: la señal de ¹⁹F casi desaparece.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], anim: 'conmutador',
  },
  {
    titulo: '¹³C{¹H,¹⁹F}: un singlete por carbono',
    texto: 'En el ¹³C{¹H} de un compuesto fluorado, cada carbono cercano al flúor es un doblete o un cuadruplete: en el trifluoroetanol, el CF₃ se abre 278 Hz. La consola de dos canales emite el ¹H y el ¹⁹F a la vez por la bobina HF y el ¹³C por la LF: con ¹³C{¹H,¹⁹F} todo colapsa en singletes y se asigna sin confusiones.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], anim: 'sts',
  },
  {
    titulo: 'HSQC y HMBC',
    texto: 'Los mapas 2D unen cada ¹H con los ¹³C. El HSQC muestra los carbonos unidos directamente a cada protón; editado, los CH₂ salen con el signo opuesto. El HMBC muestra carbonos a dos y tres enlaces, incluidos los cuaternarios como el C–F. La bobina de gradiente selecciona las señales útiles en cada transitorio.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], anim: 'gradiente',
  },
  {
    titulo: 'La consola ECZ Luminous',
    texto: 'En un armario de 536 × 730 × 855 mm, el Smart Transceiver System reúne en una placa el secuenciador, con resolución de 5 ns, la síntesis de frecuencia, el transmisor y el receptor digital. Los amplificadores dan 50 W al canal HF y 150 W al LF; junto al imán, un preamplificador de silicio-germanio amplifica la señal recibida.',
    modo: 'analizador', e2: 0.5, xray: false, foco: ['sts', 'amplificadores', 'amp_gradiente', 'shim_unidad', 'lock', 'fuente', 'preamp'], dir: [0.6, 0.45, 1], pad: 1.1,
    resaltar: ['sts', 'amplificadores', 'preamp'],
  },
  {
    titulo: 'Automatización, Delta y seguridad',
    texto: 'El cambiador de acceso fácil guarda 64 tubos a la altura de la cintura y los lleva al imán por la columna y el arco. Desde Delta se lanzan las colas de experimentos y se procesan los datos, también a distancia. Junto al imán no deben acercarse marcapasos ni herramientas de hierro, y la sala se ventila por si el helio se evaporara de golpe.',
    modo: 'equipo', e1: 0.6, xray: false, foco: ['iman', 'asc', 'torretas', 'soporte', 'estacion'], dir: [0.6, 0.4, 1], resaltar: ['asc', 'estacion'],
  },
];
