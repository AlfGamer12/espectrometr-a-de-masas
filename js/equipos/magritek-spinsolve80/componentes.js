// Fichas técnicas del Magritek Spinsolve 80 Carbon (RMN de sobremesa de 80 MHz con imán permanente Halbach).
// Fuentes: páginas de Magritek (familia Spinsolve, Spinsolve 80 MHz, Spinsolve ULTRA, opciones multinúcleo, accesorios), sus fotografías
// de producto y un artículo de Magritek en Spectroscopy Europe sobre el control de temperatura por el imán. Las frecuencias se calculan con
// las razones giromagnéticas (γ/2π). «aprox.» = estimación o disposición no publicada por el fabricante.

export const CATEGORIAS = [
  'Imán permanente', 'Control de temperatura', 'Homogeneidad y gradientes', 'Sonda y muestra', 'Electrónica de RF', 'Alimentación y control',
  'Carcasa y puesto de trabajo',
];

export const INFO = {
  /* ============ IMÁN ============ */
  iman: {
    nombre: 'Imán permanente Halbach', en: 'Halbach permanent magnet (1.88 T)', cat: 'Imán permanente',
    funcion: 'Anillo de bloques de una aleación de tierras raras imanados en direcciones que giran a lo largo del anillo. La disposición de Halbach concentra el flujo dentro del hueco central y crea en él un campo B₀ horizontal, perpendicular al tubo de la muestra, de 1,88 T: el ¹H resuena a 80 MHz. No necesita corriente ni helio.',
    detalles: [
      'Frecuencia de Larmor: ν = γB₀/2π. Con γ/2π = 42,577 MHz/T para el ¹H, 80 MHz corresponden a B₀ = 1,88 T. En el mismo imán, el ¹³C resuena a 20,1 MHz y el ¹⁹F a 75,3 MHz.',
      'En un cilindro de Halbach ideal la imanación de cada bloque forma con el radio un ángulo que gira dos veces por vuelta. El campo interior es uniforme y vale B = Br·ln(rₑ/rᵢ), con Br la remanencia del material: con Br ≈ 1,3 T, un cociente de radios de 4,2 da 1,88 T. En el modelo se ha dimensionado así (aprox.).',
      'Magritek describe sus imanes como «imanes Halbach de alta homogeneidad» con una tecnología de shim patentada. No publica el material, el número de bloques ni sus dimensiones; el modelo usa 16 segmentos en dos anillos.',
      'Como en un imán Halbach casi todo el flujo queda dentro del anillo, el campo disperso es pequeño: según Magritek, menos de 2 G alrededor de todo el equipo.',
      'El campo es unas cinco veces menor que el de un equipo de 400 MHz: las separaciones en hercios entre señales también son cinco veces menores, mientras que las constantes de acoplamiento J no cambian.',
    ],
    specs: [['Campo', '1,88 T (¹H 80 MHz)'], ['¹³C · ¹⁹F', '20,1 MHz · 75,3 MHz'], ['Campo disperso', '< 2 G alrededor del equipo'], ['Criógenos', 'Ninguno'], ['Construcción', 'No publicada (modelo: 16 segmentos, aprox.)']],
    une: ['shims', 'blindaje', 'sonda', 'carcasa_termica'],
  },
  blindaje: {
    nombre: 'Envolvente de acero del imán', en: 'Soft-iron magnet enclosure (assumed)', cat: 'Imán permanente',
    funcion: 'Caja de acero dulce que rodea el imán. Recoge el poco flujo que escapa del anillo, protege el imán de piezas ferromagnéticas cercanas y, por su masa, ayuda a que la temperatura del conjunto sea uniforme.',
    detalles: ['Magritek no detalla cómo consigue un campo disperso inferior a 2 G; una envolvente de acero es la solución habitual y en el modelo es una suposición.'],
    specs: [['Material', 'Acero dulce (supuesto)']],
    une: ['iman', 'calefactor', 'carcasa_termica'],
  },

  /* ============ TEMPERATURA ============ */
  carcasa_termica: {
    nombre: 'Recinto termostatizado', en: 'Thermally insulated magnet housing', cat: 'Control de temperatura',
    funcion: 'Aislamiento térmico y carcasa que encierran el imán. Junto con el calefactor y el termostato mantienen el imán a una temperatura constante, porque la imanación de los materiales permanentes cambia con la temperatura y, con ella, el campo y la frecuencia de resonancia.',
    detalles: [
      'Orden de magnitud: la remanencia del NdFeB disminuye alrededor de un 0,1 % por kelvin (la del SmCo, unas tres veces menos). A 80 MHz, un 0,1 % son 80 kHz: una variación de una milésima de grado desplazaría las líneas unos 80 Hz si nada lo corrigiera.',
      'Por eso el imán se mantiene a temperatura constante, algo por encima de la del laboratorio, y la deriva residual la compensa el lock externo. Magritek no publica la temperatura de trabajo del imán.',
      'El fabricante especifica un intervalo de temperatura ambiente de trabajo de 14 a 28 °C.',
      'En algunos modelos, Magritek regula la temperatura de la muestra ajustando la del propio imán, sin flujo de gas (de la temperatura ambiente hasta 60 °C con el accesorio de control de temperatura).',
    ],
    specs: [['Temperatura ambiente', '14–28 °C'], ['Temperatura del imán', 'Constante; valor no publicado']],
    une: ['calefactor', 'control_temp', 'iman'],
  },
  calefactor: {
    nombre: 'Calefactor de lámina', en: 'Foil heater on the magnet enclosure', cat: 'Control de temperatura',
    funcion: 'Resistencia de lámina adherida a la envolvente del imán. El termostato regula su potencia para mantener el imán siempre a la misma temperatura, por encima de la ambiente, de modo que basta con calentar (aprox.).',
    detalles: ['El consumo total del equipo es inferior a 40 W según Magritek: el buen aislamiento permite mantener el imán caliente con muy poca potencia.'],
    specs: [['Tipo', 'Lámina resistiva (supuesto)']],
    une: ['control_temp', 'sensor', 'blindaje'],
  },
  sensor: {
    nombre: 'Sensor de temperatura del imán', en: 'Magnet temperature sensor', cat: 'Control de temperatura',
    funcion: 'Mide la temperatura del conjunto del imán y cierra el lazo de regulación del termostato.',
    detalles: ['El tipo de sensor y su posición no se publican; en el modelo se ha dibujado bajo la envolvente (aprox.).'],
    specs: [],
    une: ['control_temp', 'calefactor'],
  },
  control_temp: {
    nombre: 'Termostato del imán', en: 'Magnet temperature controller (PID)', cat: 'Control de temperatura',
    funcion: 'Placa que compara la temperatura medida con la consigna y ajusta la potencia del calefactor (regulación proporcional-integral-derivativa). Su estabilidad determina cuánto tiene que corregir el lock.',
    detalles: ['Tras un corte de corriente largo o un traslado, cualquier imán termostatizado necesita tiempo para volver al equilibrio: hasta entonces el campo deriva.'],
    specs: [['Regulación', 'Lazo cerrado sobre el calefactor (aprox.)']],
    une: ['calefactor', 'sensor', 'fuente'],
  },

  /* ============ HOMOGENEIDAD ============ */
  shims: {
    nombre: 'Bobinas de shim', en: 'Shim coils', cat: 'Homogeneidad y gradientes',
    funcion: 'Bobinas de corrección en el hueco del imán. Las corrientes que las recorren crean pequeños campos con distinta dependencia espacial que compensan las inhomogeneidades residuales del imán en el volumen de la muestra.',
    detalles: [
      'Magritek especifica la homogeneidad por la anchura de una línea de referencia a tres alturas: < 0,35 Hz al 50 %, < 15 Hz al 0,55 % y < 30 Hz al 0,11 % (Spinsolve 80); la versión ULTRA llega a < 0,2 Hz, < 8 Hz y < 16 Hz.',
      'El 0,55 % es la altura aproximada de cada satélite de ¹³C de un singlete (¹³C al 1,1 %, repartido en dos líneas): por eso la «falda» de la línea se mide ahí y a una quinta parte, el 0,11 %.',
      '0,35 Hz a 80 MHz son 0,0044 ppm: el campo varía menos de 4,4 partes por mil millones dentro de la muestra.',
      'El ajuste se hace con rutinas automáticas del programa Spinsolve sobre una muestra de referencia.',
    ],
    specs: [['Resolución 50 %', '< 0,35 Hz (ULTRA < 0,2 Hz)'], ['0,55 % · 0,11 %', '< 15 Hz · < 30 Hz (ULTRA < 8 · < 16 Hz)']],
    tune: ['Shim automático (programa Spinsolve)'],
    une: ['drivers', 'iman', 'gradientes'],
  },
  gradientes: {
    nombre: 'Bobinas de gradiente de campo pulsado', en: 'x, y, z pulsed-field-gradient coils', cat: 'Homogeneidad y gradientes',
    funcion: 'Tres bobinas que, durante unos milisegundos, hacen que el campo varíe linealmente en x, y o z. Desfasan y vuelven a enfocar la magnetización de forma selectiva: se usan en los experimentos 2D con gradientes (COSY, HSQC, HMBC) y en la supresión del disolvente.',
    detalles: ['Magritek incluye gradientes en x, y, z de serie y ofrece como opción gradientes más intensos (> 0,5 T/m) para espectroscopia de difusión (DOSY).'],
    specs: [['Ejes', 'x, y, z (de serie)'], ['Difusión (opción)', '> 0,5 T/m']],
    une: ['drivers', 'shims', 'sonda'],
  },
  drivers: {
    nombre: 'Fuentes de corriente de shim y gradientes', en: 'Shim and gradient current drivers', cat: 'Homogeneidad y gradientes',
    funcion: 'Suministran corrientes estables a las bobinas de shim y los pulsos de corriente de los gradientes, según las órdenes del control del espectrómetro.',
    detalles: ['Disposición dentro del equipo aproximada.'],
    specs: [],
    une: ['shims', 'gradientes', 'digitalizador'],
  },

  /* ============ SONDA Y MUESTRA ============ */
  sonda: {
    nombre: 'Sonda de dos canales (¹H/¹⁹F y ¹³C)', en: 'Dual-channel probe (1H/19F + 13C)', cat: 'Sonda y muestra',
    funcion: 'Sitúa la bobina de RF en el centro del imán, alrededor del tubo. En la versión Carbon tiene un canal para ¹H y ¹⁹F y un segundo canal para ¹³C: puede observar el ¹³C mientras irradia los ¹H para desacoplarlos.',
    detalles: [
      'Según Magritek, el primer canal (¹H y ¹⁹F) está en todos los sistemas y el segundo puede configurarse para ¹³C, ³¹P, ¹¹B, ⁷Li, ¹⁵N, ²³Na, ²⁹Si y otros núcleos.',
      'Protocolos de ¹³C disponibles: 1D con desacoplamiento de ¹H y/o ¹⁹F, DEPT, APT, HSQC, HSQC-ME y HMBC.',
      'No hace falta hacer girar la muestra.',
    ],
    specs: [['Canales', '¹H/¹⁹F + ¹³C (Carbon)'], ['Tubo', '5 mm de diámetro, 7″ de longitud'], ['Volumen mínimo', '200 µL'], ['Sensibilidad ¹H', '> 200:1 (dos canales, etilbenceno al 1 %, un transitorio)']],
    tune: ['Protocol (1D PROTON, 1D CARBON, DEPT…)', 'Number of scans', 'Acquisition time', 'Repetition time', 'Pulse angle'],
    une: ['bobina_rf', 'sintonia', 'lock', 'receptor', 'gradientes'],
  },
  bobina_rf: {
    nombre: 'Bobina de radiofrecuencia', en: 'RF transmit/receive coil', cat: 'Sonda y muestra',
    funcion: 'Rodea la parte de la muestra que se mide. Durante el pulso crea el campo de radiofrecuencia B₁, perpendicular a B₀, que gira la magnetización; después recoge la débil tensión que induce la magnetización al precesar (el FID).',
    detalles: [
      'Con B₀ horizontal, una bobina solenoidal coaxial con el tubo vertical da un B₁ vertical, perpendicular a B₀. El solenoide es más sensible que la bobina en silla de montar que obligan a usar los imanes superconductores verticales. Magritek no publica la geometría de su bobina: en el modelo es un solenoide (aprox.).',
      'Un pulso de duración τ gira la magnetización un ángulo θ = γB₁τ.',
      'La misma bobina debe trabajar a 80 MHz (¹H) y a 20,1 MHz (¹³C) para medir carbono con desacoplamiento de protón.',
    ],
    specs: [['Frecuencias', '80 MHz (¹H) · 75,3 MHz (¹⁹F) · 20,1 MHz (¹³C)']],
    une: ['sonda', 'sintonia', 'muestra'],
  },
  sintonia: {
    nombre: 'Circuito de sintonía y adaptación', en: 'Tuning and matching capacitors', cat: 'Sonda y muestra',
    funcion: 'Condensadores que forman con la bobina un circuito resonante a cada frecuencia de trabajo y lo adaptan a los 50 Ω de la línea, para que la potencia llegue a la muestra y la señal vuelva al receptor sin reflejarse.',
    detalles: ['Magritek destaca que las sondas multinúcleo vienen calibradas de fábrica. Posición y número de condensadores, aproximados.'],
    specs: [['Impedancia', '50 Ω']],
    une: ['bobina_rf', 'sonda'],
  },
  lock: {
    nombre: 'Lock externo', en: 'External hardware lock', cat: 'Sonda y muestra',
    funcion: 'Estabiliza la relación entre campo y frecuencia con una señal de referencia propia del equipo, independiente de la muestra. Por eso, según Magritek, no hace falta disolvente deuterado: se pueden medir disoluciones en disolventes normales, líquidos puros o mezclas de reacción tal cual.',
    detalles: [
      'En un espectrómetro de alto campo el lock sigue la señal de ²H del disolvente deuterado. Aquí la referencia está en el propio equipo: cuando el campo deriva (por ejemplo, con la temperatura), el sistema corrige la frecuencia o el campo para que la resonancia de referencia no se mueva, y con ella tampoco las de la muestra.',
      'Magritek no publica qué núcleo usa la referencia ni dónde está; en el modelo es un pequeño volumen sellado con su propia bobina junto a la muestra (esquema aproximado).',
      'Sin disolvente deuterado, la escala de ppm se fija con una señal conocida (un patrón interno como el TMS o la señal del disolvente). Las señales enormes de un disolvente protonado se atenúan con secuencias de supresión.',
    ],
    specs: [['Tipo', 'Lock externo de hardware'], ['Disolvente deuterado', 'No necesario']],
    une: ['sonda', 'digitalizador', 'muestra'],
  },
  muestra: {
    nombre: 'Tubo de RMN de 5 mm', en: 'Standard 5 mm NMR tube', cat: 'Sonda y muestra',
    funcion: 'Tubo estándar de 5 mm y 7 pulgadas, el mismo de los equipos de alto campo. Se introduce a mano por el puerto de la tapa o con el cambiador automático.',
    detalles: [
      'Volumen mínimo de muestra según Magritek: 200 µL.',
      'A 80 MHz la sensibilidad es menor que en alto campo: para ¹³C conviene trabajar con disoluciones concentradas o con el líquido puro.',
      'Con el accesorio de seguimiento de reacciones se sustituye el tubo por una celda de flujo por la que se bombea la mezcla.',
    ],
    specs: [['Tubo', '5 mm × 7″'], ['Volumen mínimo', '200 µL']],
    une: ['guia', 'bobina_rf', 'tapa'],
  },
  guia: {
    nombre: 'Guía del tubo', en: 'Sample tube guide (assumed)', cat: 'Sonda y muestra',
    funcion: 'Conducto que lleva el tubo desde el puerto de la tapa hasta la bobina y fija su altura, de modo que la disolución queda centrada en la zona homogénea.',
    detalles: ['Forma y material aproximados.'],
    specs: [],
    une: ['muestra', 'tapa', 'sonda'],
  },

  /* ============ ELECTRÓNICA DE RF ============ */
  transmisor: {
    nombre: 'Transmisor de RF', en: 'RF transmitter and power amplifier', cat: 'Electrónica de RF',
    funcion: 'Genera la radiofrecuencia a 80 MHz (¹H), 75,3 MHz (¹⁹F) o 20,1 MHz (¹³C), le da la fase, la duración y la forma de cada pulso y la amplifica hasta la potencia que necesita la bobina. En los espectros de ¹³C emite a la vez el desacoplamiento de ¹H.',
    detalles: ['Potencias y arquitectura no publicadas; en el modelo se agrupan en una placa (aprox.).'],
    specs: [['Frecuencias', '80 · 75,3 · 20,1 MHz']],
    une: ['receptor', 'digitalizador', 'sonda'],
  },
  receptor: {
    nombre: 'Receptor y preamplificador', en: 'T/R switch, low-noise preamplifier and receiver', cat: 'Electrónica de RF',
    funcion: 'Un conmutador deja pasar los pulsos hacia la bobina y, en cuanto terminan, conecta la bobina a un preamplificador de bajo ruido. La señal, de microvoltios, se amplifica y se mezcla con la frecuencia de referencia para llevarla a una frecuencia baja.',
    detalles: ['La detección en cuadratura (dos componentes desfasadas 90°) distingue las frecuencias por encima y por debajo de la portadora.'],
    specs: [['Detección', 'En cuadratura']],
    une: ['sonda', 'transmisor', 'digitalizador'],
  },
  digitalizador: {
    nombre: 'Control del espectrómetro y digitalizador', en: 'Pulse programmer, ADC and data interface', cat: 'Electrónica de RF',
    funcion: 'Ejecuta la secuencia de pulsos con una temporización exacta, digitaliza la señal, la filtra hasta la anchura espectral elegida, acumula los transitorios y envía el FID al ordenador.',
    detalles: ['También gobierna el lock, las corrientes de shim, los gradientes y el termostato. Arquitectura interna no publicada (aprox.).'],
    specs: [['Salida', 'FID complejo al programa Spinsolve']],
    une: ['receptor', 'transmisor', 'drivers', 'conexiones'],
  },

  /* ============ ALIMENTACIÓN Y CONTROL ============ */
  fuente: {
    nombre: 'Fuente de alimentación', en: 'Power supply', cat: 'Alimentación y control',
    funcion: 'Convierte la tensión de red en las tensiones continuas de la electrónica, del termostato y de las fuentes de shim.',
    detalles: ['Sin criógenos, aire comprimido ni agua de refrigeración: el equipo solo necesita un enchufe y el ordenador.'],
    specs: [['Red', '100–240 V~, 50/60 Hz'], ['Consumo', '< 40 W']],
    une: ['conexiones', 'receptor', 'control_temp'],
  },
  ventilador: {
    nombre: 'Ventilador', en: 'Cooling fan', cat: 'Alimentación y control',
    funcion: 'Renueva el aire del compartimento de la electrónica y lo expulsa por la rejilla de la parte alta trasera.',
    detalles: ['La rejilla está a la vista en las fotografías del fabricante; el ventilador y su posición son supuestos.'],
    specs: [],
    une: ['fuente'],
  },
  conexiones: {
    nombre: 'Panel de conexiones', en: 'Rear connector panel', cat: 'Alimentación y control',
    funcion: 'Entrada de red con interruptor, conexión de datos con el ordenador y conector para accesorios como el cambiador automático o el kit de seguimiento de reacciones.',
    detalles: ['Magritek no publica el panel trasero: tipo, número y posición de los conectores son aproximados.'],
    specs: [['Accesorios', 'Cambiador de 20 u 80 muestras, celdas de flujo, control de temperatura de la muestra']],
    une: ['fuente', 'digitalizador', 'cables'],
  },
  cableado: {
    nombre: 'Cableado interior', en: 'Internal RF, shim, heater and power wiring', cat: 'Alimentación y control',
    funcion: 'Coaxial de RF de la sonda al receptor y del transmisor al conmutador, cables de shim y gradientes, del calefactor y del sensor, de alimentación y de datos.',
    detalles: ['Recorridos aproximados.'],
    specs: [],
    une: ['sonda', 'receptor', 'fuente'],
  },
  chasis: {
    nombre: 'Chasis y bastidor de placas', en: 'Base plate and card cage', cat: 'Alimentación y control',
    funcion: 'Placa base de aluminio que sostiene el imán, la sonda y la electrónica, con las guías de las placas de RF.',
    detalles: [], specs: [],
    une: ['receptor', 'transmisor', 'digitalizador'],
  },

  /* ============ CARCASA Y PUESTO ============ */
  carcasa: {
    nombre: 'Carcasa', en: 'Instrument enclosure', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Cuerpo de planta ovalada con los paneles en gris oscuro satinado, una banda plateada en la esquina delantera izquierda y un zócalo plateado. Cabe en una mesa de laboratorio o en una vitrina de gases.',
    detalles: [
      'Dimensiones del fabricante: 58 × 43 × 40 cm; peso: 72,5 kg, sobre todo por el imán.',
      'La rejilla de ventilación está en la parte alta trasera derecha.',
    ],
    specs: [['Dimensiones', '58 × 43 × 40 cm'], ['Peso', '72,5 kg'], ['Temperatura ambiente', '14–28 °C']],
    une: ['tapa', 'indicador', 'conexiones'],
  },
  tapa: {
    nombre: 'Tapa y puerto de la muestra', en: 'Top cover with sample port', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Tapa gris clara con un disco central en el que está el orificio por el que se introduce el tubo. Sobre ella puede montarse el cambiador automático, cuyo brazo deja los tubos en el mismo orificio.',
    detalles: ['El cambiador de Magritek admite 20 u 80 muestras.'],
    specs: [['Acceso', 'Desde arriba, tubo vertical']],
    une: ['muestra', 'guia', 'carcasa'],
  },
  indicador: {
    nombre: 'Indicador de estado', en: 'Status LED', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Piloto luminoso de la banda plateada, verde en las fotografías del fabricante. Magritek no publica el significado de sus estados.',
    detalles: [], specs: [],
    une: ['carcasa'],
  },
  ordenador: {
    nombre: 'Ordenador con el programa Spinsolve', en: 'PC with Spinsolve software', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Controla el espectrómetro: se elige un protocolo (1D PROTON, 1D CARBON, DEPT, COSY, HSQC…), se ajustan unos pocos parámetros y se lanza la medida; el programa procesa el FID y muestra el espectro.',
    detalles: [
      'Magritek ofrece el programa estándar, pensado para medir sin complicaciones, y un paquete Expert para programar secuencias propias.',
      'Hay módulos para seguimiento de reacciones, cuantificación (qNMR) y trabajo en entornos regulados (qIDSolve).',
      'El tipo de conexión con el equipo no se ha podido comprobar; en el modelo es un cable de datos al panel trasero.',
    ],
    specs: [['Programa', 'Spinsolve (estándar o Expert)']],
    une: ['cables', 'digitalizador'],
  },
  cables: {
    nombre: 'Cables exteriores', en: 'Mains and data cables', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Cable de red y cable de datos entre el panel trasero y el ordenador.',
    detalles: [], specs: [],
    une: ['conexiones', 'ordenador'],
  },
};
