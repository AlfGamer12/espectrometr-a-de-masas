// Recorrido guiado del Bruker AVANCE NEO 600 con CryoProbe Prodigy.
const SIM = ['bobina_rf', 'intercambiador', 'sintonia'];
const EXT = ['iman', 'torretas', 'soporte', 'amortiguadores', 'samplecase', 'dewar', 'unidad_prodigy', 'consola_frente', 'consola_der'];
export const RECORRIDO = [
  {
    titulo: 'Un 600 MHz para el carbono 13',
    texto: 'Este espectrómetro combina un imán de 14,1 T, en el que el ¹H resuena a 600 MHz y el ¹³C a 150,9 MHz, con una criosonda: una sonda cuyas bobinas y preamplificadores trabajan a la temperatura del nitrógeno líquido. Está pensado para lo que más cuesta en RMN: los espectros de ¹³C con poca muestra.',
    modo: 'equipo', e1: 0, xray: false, foco: EXT, pad: 1.15, resaltar: [],
  },
  {
    titulo: 'Un imán superconductor de 14,1 T',
    texto: 'El cilindro blanco es el criostato del imán Ascend 600. Dentro, la bobina superconductora trabaja sumergida en helio líquido a 4,2 K. El campo es vertical y la muestra entra por el bore de 54 mm que lo atraviesa de arriba abajo.',
    modo: 'equipo', e1: 0, xray: true, foco: ['iman', 'torretas', 'soporte'], dir: [1, 0.35, 1], pad: 1.1, resaltar: ['bobina', 'bobina_apant'],
  },
  {
    titulo: 'Helio, nitrógeno y vacío',
    texto: 'Como en cualquier imán superconductor, el helio líquido está rodeado por una pantalla enfriada con su vapor, un depósito de nitrógeno a 77 K y una cámara de alto vacío. Este nitrógeno es el del imán: la criosonda tiene su propio circuito de refrigeración.',
    modo: 'analizador', e2: 0, xray: false, foco: ['camara_vacio'], dir: [1, 0.4, 1], pad: 1.05, resaltar: ['deposito_he', 'deposito_n2', 'escudo_n2', 'escudo_he'],
  },
  {
    titulo: 'Nb₃Sn y NbTi',
    texto: 'A 14,1 T el campo en la parte interior de la bobina supera lo que admite el niobio-titanio a 4,2 K. Por eso la sección interior suele ser de niobio-estaño, de campo crítico más alto, y las exteriores de niobio-titanio. Una bobina exterior con corriente opuesta confina el campo.',
    modo: 'analizador', e2: 0, xray: true, foco: ['bobina', 'bobina_apant', 'interruptor'], dir: [1, 0.35, 1], pad: 1.2, resaltar: ['bobina', 'bobina_apant'],
  },
  {
    titulo: 'El problema del ¹³C',
    texto: 'Solo el 1,07 % de los carbonos es ¹³C y su razón giromagnética es cuatro veces menor que la del ¹H: la señal es unas 5900 veces más débil. Se compensa sumando transitorios, pero la relación señal/ruido solo crece con la raíz cuadrada de su número.',
    modo: 'analizador', e2: 0.75, xray: false, foco: ['shims', 'sonda', 'elevador', 'muestra', 'spinner'], dir: [1, 0.3, 1], pad: 1.1, resaltar: ['muestra'], anim: 'muestra',
  },
  {
    titulo: 'La criosonda bajo el imán',
    texto: 'La CryoProbe Prodigy entra en el bore desde abajo, como una sonda normal, pero su base es una carcasa de vacío. A ella llega la línea de transferencia desde un recipiente de nitrógeno líquido apoyado en una báscula; al lado, la unidad de control vigila temperaturas y vacío.',
    modo: 'equipo', e1: 0, xray: false, foco: ['sonda_tapa', 'linea_transferencia', 'dewar', 'unidad_prodigy', 'soporte'], dir: [0.15, 0.25, 1], pad: 1.1,
    resaltar: ['sonda_tapa', 'sonda', 'linea_transferencia', 'dewar', 'unidad_prodigy'], anim: 'dewar_n2',
  },
  {
    titulo: 'Bobinas frías, muestra caliente',
    texto: 'En la cabeza de la sonda, las bobinas de radiofrecuencia descansan sobre un intercambiador de cobre enfriado por el nitrógeno. Un espacio de vacío las separa del tubo caliente por el que sube el gas que regula la temperatura de la muestra: las bobinas están a unos −190 °C y la muestra, a 25 °C.',
    modo: 'analizador', e2: 0, xray: true, foco: ['bobina_rf', 'intercambiador', 'inserto_vt', 'sintonia'], dir: [1, 0.3, 1], pad: 1.35,
    resaltar: ['bobina_rf', 'intercambiador', 'inserto_vt'], anim: 'bobina_rf',
  },
  {
    titulo: 'Menos ruido térmico',
    texto: 'El ruido que acompaña a la señal nace del movimiento térmico de los electrones en la bobina y en el preamplificador, y crece con la raíz de la temperatura y de la resistencia. Enfriar ambos lo reduce: por eso también los preamplificadores van dentro de la sonda, en frío. Bruker indica para el ¹³C una ganancia de 2 a 3 veces en señal/ruido.',
    modo: 'analizador', e2: 0, xray: true, foco: ['preamp_frio'], dir: [1, 0.45, 0.8], pad: 3.2, resaltar: ['preamp_frio', 'conducciones'], anim: 'preamp_frio',
  },
  {
    titulo: '¹³C desacoplado y efecto NOE',
    texto: 'Mientras se adquiere la señal del ¹³C con la bobina interior, la exterior irradia los protones: los multipletes colapsan en un singlete por carbono y el NOE refuerza las señales de los carbonos con hidrógenos. Compara en la simulación el espectro acoplado, el desacoplado con NOE y el desacoplado sin NOE.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: ['bobina_rf'], anim: 'amplificadores',
  },
  {
    titulo: 'DEPT: CH, CH₂ y CH₃',
    texto: 'El DEPT transfiere la polarización de los protones a sus carbonos. Con un último pulso de 135°, los CH y CH₃ salen hacia arriba y los CH₂ hacia abajo; con 90°, solo los CH. Los carbonos cuaternarios no aparecen. En la 4-fenilbutan-2-ona, el CH₃ a 30,1 ppm y el CH₂ a 29,7 ppm se distinguen a simple vista.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], anim: 'transceptores',
  },
  {
    titulo: 'Señal/ruido y tiempo',
    texto: 'Con la sonda a temperatura ambiente, multiplicar por tres la relación señal/ruido exige nueve veces más transitorios. La criosonda lo consigue de partida: a igual señal/ruido, el experimento dura entre cuatro y nueve veces menos. Una noche de medida se convierte en una o dos horas.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], anim: 'estacion',
  },
  {
    titulo: '600 frente a 400 MHz',
    texto: 'Al pasar de 9,4 a 14,1 T, el ¹³C resuena a 150,9 MHz en lugar de 100,6 MHz. Los desplazamientos químicos en ppm no cambian, pero las señales se separan más en hercios y la sensibilidad crece aproximadamente con el campo elevado a tres medios, unas 1,8 veces.',
    modo: 'analizador', e2: 0, xray: true, sim: true, foco: SIM, dir: [1, 0.3, 1], pad: 1.5, resaltar: [], anim: 'iman',
  },
  {
    titulo: 'Consola y automatización',
    texto: 'En la consola, un transceptor por canal genera los pulsos de ¹³C y de ¹H y digitaliza la señal; los amplificadores dan la potencia de los pulsos y del desacoplamiento. El SampleCase coloca las muestras en el imán: los ¹³C largos se dejan para la cola de la noche.',
    modo: 'analizador', e2: 0.5, xray: false, foco: ['fuente', 'amplificadores', 'transceptores', 'bsms', 'lock', 'vtu', 'servidor'], dir: [0.55, 0.45, 1], pad: 1.1,
    resaltar: ['transceptores', 'amplificadores'],
  },
  {
    titulo: 'Seguridad',
    texto: 'Alrededor del imán se respeta la línea de 5 G. Hay dos fuentes de criógenos: el helio y el nitrógeno del imán y el nitrógeno líquido de la criosonda. Todos se evaporan a gas, que desplaza el oxígeno: la sala necesita ventilación y un detector de oxígeno.',
    modo: 'equipo', e1: 0.6, xray: false, foco: ['iman', 'samplecase', 'torretas', 'soporte', 'dewar', 'unidad_prodigy'], dir: [0.4, 0.4, 1], pad: 1.05, resaltar: ['dewar', 'torretas'],
  },
];
