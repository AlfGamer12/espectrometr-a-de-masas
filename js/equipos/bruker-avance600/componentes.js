// Fichas técnicas del Bruker AVANCE NEO 600 con CryoProbe Prodigy BBO (RMN de 600 MHz, imán Ascend 600 de 14,1 T, bore estándar).
// Fuentes: páginas de Bruker de los imanes Ascend, de la CryoProbe Prodigy, de las sondas de doble resonancia y de la consola AVANCE NEO;
// fichas de laboratorios universitarios (Delaware: NEO 600 con Prodigy BBO y SampleCase; Cornell: criosondas Prodigy a 83 K;
// Pennsylvania: NEO600 con Prodigy BBO). Frecuencias calculadas con las relaciones de frecuencia IUPAC (Ξ). «aprox.» = estimación.

export const CATEGORIAS = [
  'Imán superconductor', 'Criostato', 'CryoProbe', 'Refrigeración de la criosonda', 'Bore y muestra', 'Electrónica de RF', 'Control y servicios', 'Instalación',
];

export const INFO = {
  /* ============ IMÁN ============ */
  iman: {
    nombre: 'Imán superconductor Ascend 600', en: 'Ascend 600 superconducting magnet (54 mm standard bore)', cat: 'Imán superconductor',
    funcion: 'Crea el campo B₀ de 14,1 T, vertical, muy homogéneo y estable. En él los ¹H resuenan a 600 MHz y los ¹³C a 150,9 MHz. Por fuera es un criostato cilíndrico más grande que el de un imán de 400 MHz.',
    detalles: [
      'Frecuencias en este imán (ν = γB₀/2π, con las relaciones IUPAC): ¹H 600,13 MHz → B₀ = 14,10 T; ¹³C 150,90 MHz; ²H (lock) 92,12 MHz; ¹⁹F 564,7 MHz; ³¹P 242,9 MHz.',
      'Frente a 9,4 T, el campo es 1,5 veces mayor: los desplazamientos químicos en hercios se separan 1,5 veces más y la sensibilidad intrínseca crece aproximadamente como B₀^{3/2}, unas 1,8 veces.',
      'Bore estándar (SB) de 54 mm. Bruker fabrica los Ascend de bore estándar desde 300 MHz hasta 1,2 GHz; los 600 MHz también existen en versión Ascend Evo, con un año de autonomía de helio según Bruker.',
      'Apantallamiento activo y modo persistente: según Bruker, el campo tardaría cientos de años en disminuir un 1 %. Bruker recomienda un dispositivo electrónico de presión atmosférica para los sistemas de 600 MHz o más.',
      'Una tabla de consumos de Bruker da unos 16 mL/h de helio líquido para el Ascend 600 de bore estándar (13 mL/h para el de 400 MHz).',
    ],
    specs: [['Campo', '14,1 T (¹H 600 MHz)'], ['Bore', '54 mm (standard bore)'], ['Apantallamiento', 'Activo'], ['Consumo de helio', '≈ 16 mL/h (tabla de Bruker)'], ['Dimensiones', 'No publicadas en las fichas; modelo ≈ 76 cm de diámetro (aprox.)']],
    une: ['bobina', 'torretas', 'soporte', 'camara_vacio'],
  },
  bobina: {
    nombre: 'Bobina principal (Nb₃Sn y NbTi)', en: 'Main superconducting coil (Nb3Sn inner and NbTi outer sections)', cat: 'Imán superconductor',
    funcion: 'Solenoide de varias secciones conectadas en serie. A 14,1 T y 4,2 K la sección interior, donde el campo es mayor, necesita un superconductor de campo crítico más alto (niobio-estaño, Nb₃Sn); las exteriores pueden ser de niobio-titanio (NbTi), más dúctil y barato.',
    detalles: [
      'Bruker cita el NbTi y el Nb₃Sn como los superconductores de baja temperatura de sus imanes Ascend, sin detallar la disposición de cada modelo; el reparto de secciones del dibujo es la disposición habitual a este campo (aprox.).',
      'El Nb₃Sn es frágil: el hilo se devana antes de formar el compuesto por tratamiento térmico, y luego no admite deformaciones.',
      'Trabaja sumergida en helio líquido a 4,2 K, con la corriente circulando sin resistencia y sin disipar calor.',
      'Si una zona pierde la superconductividad (quench), la energía almacenada se disipa en segundos y el helio se evapora de golpe; la sala necesita ventilación y detector de oxígeno.',
    ],
    specs: [['Conductores', 'Nb₃Sn (interior) y NbTi (exterior) · reparto aprox.'], ['Temperatura', '4,2 K'], ['Corriente y energía', 'No publicadas']],
    une: ['bobina_apant', 'interruptor', 'deposito_he'],
  },
  bobina_apant: {
    nombre: 'Bobina de apantallamiento activo', en: 'Active shielding coil', cat: 'Imán superconductor',
    funcion: 'Bobina superconductora exterior en serie con la principal y con la corriente en sentido contrario. Cancela casi todo el campo fuera del imán y apenas reduce el del centro.',
    detalles: ['Sin ella, la línea de 5 G de un imán de 14,1 T quedaría a varios metros; con ella el equipo cabe en un laboratorio corriente.'],
    specs: [['Tipo', 'Superconductora, en serie con la principal']],
    une: ['bobina', 'iman'],
  },
  interruptor: {
    nombre: 'Interruptor de modo persistente', en: 'Persistent-mode superconducting switch', cat: 'Imán superconductor',
    funcion: 'Tramo de hilo superconductor que cierra la bobina sobre sí misma. Se calienta durante la carga para que la fuente externa introduzca la corriente; al enfriarlo, el bucle queda cerrado y la fuente se retira.',
    detalles: ['La calidad de las uniones superconductoras determina la deriva del campo, que el lock compensa.'],
    specs: [],
    une: ['bobina'],
  },

  /* ============ CRIOSTATO ============ */
  deposito_he: {
    nombre: 'Depósito de helio líquido', en: 'Liquid helium vessel (4.2 K)', cat: 'Criostato',
    funcion: 'Recipiente anular que contiene la bobina sumergida en helio líquido a 4,2 K. El helio que se evapora sale por los cuellos y enfría de paso la pantalla de radiación.',
    detalles: ['Un sensor de nivel indica cuánto helio queda; se rellena con una línea de trasvase desde un dewar por una torreta.', 'Nada de esto tiene que ver con el frío de la criosonda: el imán y la sonda tienen circuitos criogénicos independientes.'],
    specs: [['Temperatura', '4,2 K'], ['Volumen', 'No indicado en el modelo']],
    une: ['bobina', 'escudos', 'cuellos', 'torretas'],
  },
  escudos: {
    nombre: 'Pantallas de radiación', en: 'Radiation shields', cat: 'Criostato',
    funcion: 'Cilindros intermedios envueltos en superaislante que interceptan el calor radiado. La exterior está unida al depósito de nitrógeno (77 K); la interior se enfría con el vapor del helio.',
    detalles: ['La potencia radiada crece con T⁴: una superficie a 77 K reduce muchísimo el calor que llega al helio.'],
    specs: [['Temperaturas', '77 K (exterior) e intermedia (interior)']],
    une: ['deposito_n2', 'deposito_he', 'camara_vacio'],
  },
  deposito_n2: {
    nombre: 'Depósito de nitrógeno líquido del imán', en: 'Magnet liquid nitrogen vessel (77 K)', cat: 'Criostato',
    funcion: 'Depósito anular con nitrógeno líquido que mantiene fría la pantalla exterior y reduce la evaporación del helio.',
    detalles: ['Es independiente del recipiente de nitrógeno de la criosonda: se rellena por las torretas de nitrógeno de la tapa.'],
    specs: [['Temperatura', '77 K'], ['Torretas', '3 en el modelo (aprox.)']],
    une: ['escudos', 'torretas', 'cuellos'],
  },
  camara_vacio: {
    nombre: 'Cámara de vacío del criostato', en: 'Outer vacuum chamber', cat: 'Criostato',
    funcion: 'Envolvente estanca. El alto vacío entre ella y los depósitos elimina la conducción y la convección del aire; solo queda la radiación, que frenan las pantallas.',
    detalles: ['Su pared interior es el bore a temperatura ambiente por el que entran los shims, la criosonda y la muestra.'],
    specs: [['Bore a temperatura ambiente', '54 mm']],
    une: ['escudos', 'iman', 'shims'],
  },
  cuellos: {
    nombre: 'Cuellos del criostato', en: 'Cryostat necks', cat: 'Criostato',
    funcion: 'Tubos largos de pared fina que unen los depósitos con las torretas: por ellos se llena y sale el gas evaporado, con poca entrada de calor por conducción.',
    detalles: [], specs: [['Cuellos', '2 de helio y 3 de nitrógeno en el modelo (aprox.)']],
    une: ['deposito_he', 'deposito_n2', 'torretas'],
  },
  torretas: {
    nombre: 'Torretas de helio y de nitrógeno', en: 'Helium and nitrogen turrets', cat: 'Criostato',
    funcion: 'Prolongaciones de los cuellos sobre la tapa del imán con los puertos de llenado, las salidas de gas, las válvulas antirretorno y las de sobrepresión para un quench.',
    detalles: [], specs: [],
    une: ['cuellos', 'deposito_he', 'deposito_n2'],
  },

  /* ============ CRYOPROBE ============ */
  sonda: {
    nombre: 'CryoProbe Prodigy BBO de 5 mm', en: 'CryoProbe Prodigy BBO 5 mm (nitrogen-cooled)', cat: 'CryoProbe',
    funcion: 'Sonda de doble resonancia en la que las bobinas de RF y los preamplificadores se enfrían con nitrógeno líquido, mientras la muestra sigue a temperatura ambiente. Al reducir el ruido térmico, Bruker indica una sensibilidad de 2 a 3 veces mayor que con una sonda a temperatura ambiente para los núcleos X (del ¹⁵N al ³¹P, incluido el ¹³C) y de unas 2 veces para el ¹H.',
    detalles: [
      'BBO significa broadband observe: la bobina interior, la más próxima a la muestra, es de banda ancha y está optimizada para observar directamente heteronúcleos como el ¹³C; la exterior es de ¹H (y ¹⁹F), para desacoplar o para los pulsos del DEPT.',
      'Preamplificadores fríos para los tres canales (BB, ¹H y ²H), gradiente de campo en z, compatible con la sintonía automática (ATM) e intervalo de temperatura de la muestra de −40 a 150 °C (Bruker).',
      'Bruker ofrece la Prodigy BBO a 400, 500, 600 y 700 MHz. En la Universidad de Delaware, una Prodigy BBO de 5 mm en un 600 MHz cubre en el canal BB del ¹⁰⁹Ag al ³¹P.',
      'Se entrega con su unidad de control y un recipiente de nitrógeno líquido; no necesita compresor de helio, a diferencia de las CryoProbe enfriadas con helio.',
      'Disposición interior del modelo aproximada: Bruker no publica planos de la sonda.',
    ],
    specs: [['Tipo', 'Doble resonancia, observación directa de banda ancha'], ['Ganancia de S/R (Bruker)', '× 2–3 (¹⁵N–³¹P) · × ≈ 2 (¹H)'], ['Ahorro de tiempo', '× 4–9 a igual S/R'], ['Refrigerante', 'Nitrógeno líquido'], ['Muestra', '−40 a 150 °C']],
    tune: ['wobb / atma (sintonía)', 'P1 / PLW1 (pulso de ¹³C)', 'PCPD2 (desacoplamiento ¹H)'],
    une: ['bobina_rf', 'crio_vacio', 'intercambiador', 'preamp_frio', 'linea_transferencia', 'unidad_prodigy'],
  },
  bobina_rf: {
    nombre: 'Bobinas de RF frías', en: 'Cold RF coils (inner BB/¹³C, outer ¹H)', cat: 'CryoProbe',
    funcion: 'Dos bobinas coaxiales en silla de montar, giradas 90° y enfriadas a la temperatura del nitrógeno líquido. La interior, la de mejor factor de llenado, es la del canal de banda ancha (¹³C); la exterior, la del ¹H.',
    detalles: [
      'La misma bobina emite el pulso y recibe la señal. La magnetización que precesa induce microvoltios; el ruido que acompaña a esa señal procede sobre todo de la resistencia eléctrica de la bobina y del preamplificador.',
      'El ruido térmico (de Johnson) es v = √(4 k T R Δf): al enfriar la bobina baja T y además baja R, porque el metal conduce mejor en frío. Por eso la ganancia supera la que daría solo el cociente de temperaturas.',
      'La muestra no se enfría: queda separada de las bobinas por vacío y por el tubo caliente del gas VT. La propia muestra, sobre todo si es conductora (sales), añade ruido y limita la ganancia.',
      'Con el imán vertical, el campo de RF B₁ de las bobinas en silla de montar es horizontal, perpendicular a B₀.',
    ],
    specs: [['Bobina interior', 'BB (¹³C y otros X)'], ['Bobina exterior', '¹H / ¹⁹F'], ['Temperatura', 'De nitrógeno líquido (en Cornell, 83 K)']],
    une: ['sonda', 'intercambiador', 'sintonia', 'muestra'],
  },
  crio_vacio: {
    nombre: 'Aislamiento de vacío de la cabeza', en: 'Probe-head vacuum jacket', cat: 'CryoProbe',
    funcion: 'Pared exterior de la cabeza de la sonda, a temperatura ambiente. El vacío de su interior aísla las bobinas frías del tubo de shims, del gas VT y de la muestra, que siguen a temperatura ambiente.',
    detalles: ['Es el mismo principio del criostato del imán, a escala de centímetros: sin aire no hay conducción ni convección, y el calor solo llega por radiación y por los soportes.', 'Una pérdida de vacío obligaría a calentar la sonda y regenerarla.'],
    specs: [['Diámetro de la cabeza', '≈ 40 mm (cabe en el tubo de shims; aprox.)']],
    une: ['sonda', 'inserto_vt', 'bobina_rf'],
  },
  inserto_vt: {
    nombre: 'Tubo caliente de la muestra (gas VT)', en: 'Room-temperature sample bore with VT gas', cat: 'CryoProbe',
    funcion: 'Tubo de vidrio que rodea el tubo de RMN dentro de la cabeza fría. Por él sube el gas de temperatura variable desde la base de la sonda, de modo que la muestra se regula como en una sonda normal aunque a pocos milímetros haya bobinas a unos −190 °C.',
    detalles: ['Bruker indica para la Prodigy BBO un intervalo de temperatura de la muestra de −40 a 150 °C.'],
    specs: [['Temperatura de la muestra', '−40 a 150 °C (Bruker)']],
    une: ['crio_vacio', 'muestra', 'vtu'],
  },
  intercambiador: {
    nombre: 'Intercambiador de calor', en: 'Cold heat exchanger (LN₂-cooled block)', cat: 'CryoProbe',
    funcion: 'Bloque de cobre por cuyos canales circula el nitrógeno frío. Sostiene el soporte de las bobinas y extrae el calor que llega por radiación y por los soportes y el que disipan los pulsos.',
    detalles: ['Bruker describe que las bobinas y los preamplificadores se enfrían con nitrógeno líquido evaporado; la forma y la posición del bloque son aproximadas.'],
    specs: [['Refrigerante', 'Nitrógeno evaporado del recipiente de la Prodigy']],
    une: ['bobina_rf', 'linea_transferencia', 'preamp_frio'],
  },
  sintonia: {
    nombre: 'Sintonía y adaptación', en: 'Tuning and matching circuit (cold side)', cat: 'CryoProbe',
    funcion: 'Condensadores que forman con cada bobina un circuito resonante a su frecuencia (150,9 MHz para el ¹³C, 600,1 MHz para el ¹H) y lo adaptan a 50 Ω.',
    detalles: ['La Prodigy BBO es compatible con la sintonía automática (ATM): el canal de banda ancha se resintoniza al cambiar de núcleo.'],
    specs: [['Impedancia', '50 Ω'], ['Ajuste', 'Automático (ATM)']],
    tune: ['wobb', 'atma'],
    une: ['bobina_rf', 'preamp_frio'],
  },
  preamp_frio: {
    nombre: 'Preamplificadores criogénicos', en: 'Cold preamplifiers (BB, ¹H, ²H)', cat: 'CryoProbe',
    funcion: 'Primera etapa de amplificación de la señal, dentro de la propia sonda y enfriada con nitrógeno. El ruido que añade un amplificador también es de origen térmico: enfriado, añade menos.',
    detalles: [
      'En una sonda convencional el preamplificador está fuera, junto al imán (HPPR/2); aquí está en la base de la sonda, muy cerca de las bobinas.',
      'Bruker indica preamplificadores fríos para los canales BB, ¹H y ²H de la Prodigy BBO; dentro se protegen de los pulsos de potencia con conmutadores de transmisión y recepción.',
    ],
    specs: [['Canales', 'BB (X), ¹H/¹⁹F y ²H (lock)']],
    une: ['bobina_rf', 'intercambiador', 'transceptores', 'unidad_prodigy'],
  },

  /* ============ REFRIGERACIÓN DE LA CRIOSONDA ============ */
  dewar_n2: {
    nombre: 'Recipiente de nitrógeno líquido de la Prodigy', en: 'CryoProbe Prodigy LN₂ vessel on scale', cat: 'Refrigeración de la criosonda',
    funcion: 'Dewar presurizado de nitrógeno líquido junto al imán. Alimenta la criosonda a través de la línea de transferencia. Descansa sobre una báscula: el peso indica cuánto nitrógeno queda.',
    detalles: [
      'Bruker incluye en la Prodigy «la sonda, una unidad de control y un recipiente de nitrógeno líquido». La báscula y la disposición son las que se ven en fotografías de instalaciones (forma y tamaño aprox.).',
      'Con el accesorio Prodigy Nonstop se puede rellenar sin interrumpir las medidas: según Bruker, el llenado dura unos 15 minutos (5 kg/min).',
      'Al ser nitrógeno y no helio, el coste de funcionamiento es bajo; el nitrógeno evaporado sale como gas y la sala debe estar ventilada.',
    ],
    specs: [['Refrigerante', 'Nitrógeno líquido (77 K a presión atmosférica)'], ['Relleno', '≈ 15 min con Prodigy Nonstop (Bruker)'], ['Capacidad', 'No indicada en las fichas (aprox. en el modelo)']],
    une: ['linea_transferencia', 'unidad_prodigy', 'sonda'],
  },
  linea_transferencia: {
    nombre: 'Línea de transferencia', en: 'Vacuum-insulated LN₂ transfer line', cat: 'Refrigeración de la criosonda',
    funcion: 'Tubo con doble pared y vacío entre ambas que lleva el nitrógeno frío desde el recipiente hasta la base de la criosonda, bajo el imán, con muy poca entrada de calor.',
    detalles: ['En las fotografías de instalaciones baja en diagonal desde la cabeza del recipiente hasta la sonda, entre las patas del soporte. El recorrido del modelo es aproximado.'],
    specs: [['Aislamiento', 'Vacío entre dos paredes']],
    une: ['dewar_n2', 'sonda', 'intercambiador'],
  },
  unidad_prodigy: {
    nombre: 'Unidad de control de la Prodigy', en: 'CryoProbe Prodigy control unit', cat: 'Refrigeración de la criosonda',
    funcion: 'Controla el enfriamiento y el estado de la criosonda: temperaturas, vacío, nivel del nitrógeno y alimentación de los preamplificadores fríos, en comunicación con la consola.',
    detalles: ['Las funciones concretas y el aspecto exterior del modelo son aproximados: Bruker solo indica que la Prodigy incluye una unidad de control.'],
    specs: [],
    une: ['sonda', 'dewar_n2', 'servidor'],
  },

  /* ============ BORE Y MUESTRA ============ */
  shims: {
    nombre: 'Sistema de shim a temperatura ambiente', en: 'Room-temperature shim system', cat: 'Bore y muestra',
    funcion: 'Tubo con bobinas de corrección (Z, Z², X, Y…) que rodea la criosonda en el bore. Sus corrientes compensan las pequeñas inhomogeneidades del campo en el volumen de la muestra.',
    detalles: ['A 600 MHz, una línea de 1 Hz equivale a 0,0017 ppm: el campo debe ser homogéneo a mejor que una parte en 10⁹.', 'El shimado automático por gradientes (TopShim) usa la bobina de gradiente z de la sonda.'],
    specs: [['Control', 'Corrientes desde la unidad BSMS'], ['Procedimiento', 'Manual o automático (TopShim)']],
    une: ['bsms', 'sonda', 'elevador'],
  },
  elevador: {
    nombre: 'Elevador neumático y turbina', en: 'Sample lift and spinner turbine (upper stack)', cat: 'Bore y muestra',
    funcion: 'Tubo superior por el que viaja la muestra. Con aire comprimido se sube hasta la boca del imán y se baja hasta la turbina, donde queda asentada justo encima de la criosonda.',
    detalles: [], specs: [['Accionamiento', 'Aire comprimido seco (BSMS)']],
    une: ['spinner', 'muestra', 'samplecase', 'bsms'],
  },
  muestra: {
    nombre: 'Tubo de RMN de 5 mm', en: '5 mm NMR tube', cat: 'Bore y muestra',
    funcion: 'Tubo de vidrio de 5 mm con unos 0,6 mL de disolución en disolvente deuterado, centrado en las bobinas. Sigue a temperatura ambiente (o a la elegida) aunque las bobinas estén frías.',
    detalles: [
      'En ¹³C la señal es unas 5900 veces menor que en ¹H (abundancia del 1,07 % y γ cuatro veces menor): por eso una criosonda es tan útil cuando hay poca muestra.',
      'El CDCl₃ da en ¹³C un triplete 1:1:1 a 77,16 ppm (acoplamiento con el deuterio, que el desacoplamiento de ¹H no elimina).',
      'En la Universidad de Cornell indican espectros de ¹³C publicables en unos 10 minutos con 5 mg de una molécula pequeña usando sus criosondas Prodigy.',
    ],
    specs: [['Diámetro', '5 mm'], ['Volumen típico', '≈ 0,6 mL']],
    une: ['spinner', 'bobina_rf', 'inserto_vt', 'lock'],
  },
  spinner: {
    nombre: 'Spinner', en: 'Spinner (sample rotor)', cat: 'Bore y muestra',
    funcion: 'Rotor en el que se encaja el tubo; se asienta en la turbina y fija la altura de la muestra respecto a las bobinas.',
    detalles: [], specs: [],
    une: ['muestra', 'elevador'],
  },

  /* ============ ELECTRÓNICA DE RF ============ */
  amplificadores: {
    nombre: 'Amplificadores de RF', en: 'Linear RF power amplifiers', cat: 'Electrónica de RF',
    funcion: 'Amplifican los pulsos de los transceptores hasta la potencia que necesita la sonda. En ¹³C hay dos usos: los pulsos del canal X y el desacoplamiento continuo de ¹H durante la adquisición.',
    detalles: ['El desacoplamiento de banda ancha usa secuencias de pulsos compuestas para irradiar todos los ¹H con poca potencia media y sin calentar la muestra.', 'Las criosondas tienen límites de potencia y de duración del desacoplamiento que el programa vigila.'],
    specs: [['Canales', '¹H y X (banda ancha)']],
    une: ['transceptores', 'sonda'],
  },
  transceptores: {
    nombre: 'Transceptores TRX', en: 'TRX transceivers', cat: 'Electrónica de RF',
    funcion: 'Una tarjeta por canal genera la frecuencia y la forma de los pulsos, recibe y digitaliza la señal. En el DEPT, los canales de ¹H y de ¹³C emiten pulsos sincronizados con una fase exacta.',
    detalles: ['Recepción en cuadratura y filtrado digital a la anchura espectral elegida (≈ 240 ppm para ¹³C, unos 36 kHz a 150,9 MHz).', 'Bruker denomina TRX1200 a este transceptor.'],
    specs: [['Arquitectura', 'Un transceptor por canal']],
    tune: ['SFO1 · O1P (¹³C)', 'SFO2 · O2P (desacoplador ¹H)', 'SW · TD · RG'],
    une: ['amplificadores', 'preamp_frio', 'servidor'],
  },
  lock: {
    nombre: 'Lock de deuterio', en: '²H lock channel', cat: 'Electrónica de RF',
    funcion: 'Sigue sin pausa la resonancia del ²H del disolvente, a 92,1 MHz en este imán, y corrige el campo para que no derive durante las horas que puede durar un ¹³C.',
    detalles: ['Sin lock, la deriva en una acumulación larga ensancharía las líneas.'],
    specs: [['Núcleo', '²H (92,1 MHz a 14,1 T)']],
    une: ['bsms', 'preamp_frio', 'muestra'],
  },

  /* ============ CONTROL Y SERVICIOS ============ */
  bsms: {
    nombre: 'Unidad BSMS/2', en: 'BSMS/2 (shim, lift and spin control)', cat: 'Control y servicios',
    funcion: 'Suministra las corrientes de shim y controla el aire del elevador y del giro de la muestra.',
    detalles: [], specs: [],
    une: ['shims', 'lock', 'elevador'],
  },
  vtu: {
    nombre: 'Unidad de temperatura variable', en: 'Variable temperature unit', cat: 'Control y servicios',
    funcion: 'Regula la temperatura de la muestra con el gas que sube por el tubo caliente de la criosonda.',
    detalles: [], specs: [['Gas', 'Aire seco o nitrógeno']],
    une: ['inserto_vt', 'sonda'],
  },
  servidor: {
    nombre: 'Servidor de adquisición', en: 'Embedded acquisition server', cat: 'Control y servicios',
    funcion: 'Ordenador integrado que ejecuta los programas de pulsos, acumula los transitorios y entrega los datos a la estación de trabajo.',
    detalles: ['Un ¹³C de una muestra diluida puede acumular miles de transitorios durante horas: por eso estos experimentos suelen ir a las colas nocturnas.'],
    specs: [['Conexión', 'Ethernet con la estación de trabajo']],
    une: ['transceptores', 'estacion', 'unidad_prodigy'],
  },
  fuente: {
    nombre: 'Alimentación y distribución', en: 'Power supply and distribution', cat: 'Control y servicios',
    funcion: 'Fuentes de alimentación de los módulos de la consola.', detalles: [], specs: [],
    une: ['consola'],
  },
  cableado: {
    nombre: 'Cableado y conducciones', en: 'RF cables, shim cable, VT gas and lift air', cat: 'Control y servicios',
    funcion: 'Cables de RF entre la sonda y la consola, cable de shim, gas VT, aire del elevador, cables de la unidad Prodigy y del cambiador, y red con la estación de trabajo.',
    detalles: ['Recorrido esquemático. Con una criosonda, la preamplificación se hace dentro de la sonda.'],
    specs: [['Servicios', 'Aire comprimido seco, electricidad, helio y nitrógeno líquidos']],
    une: ['sonda', 'shims', 'consola'],
  },

  /* ============ INSTALACIÓN ============ */
  consola: {
    nombre: 'Consola AVANCE NEO (dos bahías)', en: 'AVANCE NEO console (Twobay cabinet)', cat: 'Instalación',
    funcion: 'Armario con los transceptores, los amplificadores de RF, la unidad BSMS con el lock, la regulación de temperatura, el servidor de adquisición y la alimentación.',
    detalles: ['Bruker fabrica la AVANCE NEO en armarios Onebay, Twobay y Nanobay según los canales y accesorios. Aquí se ha representado uno de dos bahías (configuración supuesta; disposición de módulos aproximada).'],
    specs: [['Software', 'TopSpin']],
    une: ['transceptores', 'amplificadores', 'bsms', 'servidor'],
  },
  soporte: {
    nombre: 'Soporte alto del imán', en: 'Magnet stand (raised)', cat: 'Instalación',
    funcion: 'Disco y tres columnas que elevan el imán. La criosonda, con su base de vacío y la conexión de la línea de transferencia, necesita más espacio bajo el imán que una sonda convencional.',
    detalles: ['Forma y altura aproximadas, a partir de fotografías de instalaciones de 600 MHz con criosonda.'],
    specs: [['Columnas', '3']],
    une: ['amortiguadores', 'iman', 'sonda'],
  },
  amortiguadores: {
    nombre: 'Amortiguadores antivibración', en: 'Vibration damping posts', cat: 'Instalación',
    funcion: 'Apoyos amortiguados que aíslan el imán de las vibraciones del suelo, que aparecerían como bandas laterales junto a las líneas.',
    detalles: [], specs: [],
    une: ['soporte'],
  },
  samplecase: {
    nombre: 'Cambiador de muestras SampleCase', en: 'SampleCase sample changer (24 positions)', cat: 'Instalación',
    funcion: 'Carrusel de 24 posiciones sobre el imán que coloca las muestras en el elevador y las retira al terminar.',
    detalles: ['En Delaware, el NEO 600 con Prodigy BBO usa un SampleCase: los ¹³C de muchos transitorios se reservan para la cola nocturna.', 'Bruker lo ofrece con 24 o 60 posiciones.'],
    specs: [['Posiciones', '24 (60 en SampleCase Plus)']],
    une: ['elevador', 'iman', 'estacion'],
  },
  estacion: {
    nombre: 'Estación de trabajo', en: 'TopSpin workstation', cat: 'Instalación',
    funcion: 'Ordenador con TopSpin para preparar el experimento, sintonizar, hacer el lock y el shim, lanzar la adquisición y procesar: transformada de Fourier, fase, línea base y referencia.',
    detalles: ['Un ¹³C{¹H} rutinario usa pulsos de 30°, desacoplamiento de ¹H y unos 2 s de espera entre transitorios (zgpg30).'],
    specs: [['Programa', 'TopSpin; automatización con IconNMR']],
    une: ['servidor', 'consola'],
  },
};
