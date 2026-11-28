// Fichas técnicas del Nanalysis 100PRO (RMN de sobremesa de 100 MHz con imán permanente de 2,35 T; NMReady).
// Fuentes: página del Nanalysis-100 (antes 100e/100PRO) con su especificación técnica, el blog de Nanalysis («100e vs. 100PRO», la
// presentación del modelo de 100 MHz, «Stability and benchtop NMR», «How does the lock work?», «Wait… where's the solvent peak?»),
// sus fotografías de producto, la patente EP2812901 de Nanalysis (piezas polares en un conjunto de Halbach) y fichas de
// distribuidores. Las frecuencias se calculan con las razones giromagnéticas (γ/2π). «aprox.» = estimación o disposición no publicada.

export const CATEGORIAS = [
  'Imán permanente', 'Control de temperatura', 'Homogeneidad y gradientes', 'Sonda y muestra', 'Lock y electrónica de RF',
  'Alimentación y control', 'Carcasa y puesto de trabajo',
];

export const INFO = {
  /* ============ IMÁN ============ */
  iman: {
    nombre: 'Imán permanente de Halbach', en: 'Permanent Halbach magnet (2.35 T)', cat: 'Imán permanente',
    funcion: 'Conjunto de imanes permanentes de tierras raras, de sección hexagonal, colocados alrededor de una cavidad central e imanados en direcciones que giran a lo largo del conjunto (disposición de Halbach). Crea en la cavidad un campo B₀ horizontal de 2,35 T, perpendicular al tubo: el ¹H resuena a 100 MHz. No necesita helio, nitrógeno ni corriente.',
    detalles: [
      'Frecuencia de Larmor: ν = γB₀/2π. Con γ/2π = 42,577 MHz/T para el ¹H, 100 MHz corresponden a B₀ = 2,349 T. En el mismo imán el ¹⁹F resuena a 94,1 MHz, el ¹³C a 25,1 MHz y el ²H del lock a 15,4 MHz.',
      'Nanalysis describe sus imanes como «imanes permanentes compactos y muy homogéneos». En su patente EP2812901 el imán es un conjunto de Halbach de imanes hexagonales con una cavidad central de sección hexagonal en la que se alojan piezas polares. El modelo sigue esa disposición: 18 imanes en dos coronas de una red hexagonal, con la regla de Halbach (el imán situado a un ángulo ψ está imanado a 2ψ). Número, tamaño y material de los imanes del 100PRO no se publican (aprox.).',
      'En el blog de Nanalysis se explica que el NMReady-60 usa NdFeB, que da más campo que el SmCo pero varía más con la temperatura; para el modelo de 100 MHz no se ha encontrado el dato (se supone el mismo tipo de material).',
      'Según el fabricante, el campo disperso es inferior a 2 G en el exterior de la carcasa: el equipo puede estar en una mesa normal o en una vitrina.',
      'A 100 MHz, 1 ppm son 100 Hz: los multipletes ocupan menos ppm que a 60 u 80 MHz. Nanalysis destacaba al presentarlo una dispersión de desplazamientos químicos un 25 % mayor que la de los demás equipos de sobremesa de entonces.',
    ],
    specs: [['Campo', '2,35 T (¹H 100 MHz)'], ['¹⁹F · ¹³C · ²H', '94,1 · 25,1 · 15,4 MHz'], ['Campo disperso', '< 2 G fuera de la carcasa'], ['Criógenos', 'Ninguno'], ['Construcción', 'No publicada (modelo según la patente EP2812901, aprox.)']],
    une: ['polos', 'carcasa_termica', 'shims', 'sonda'],
  },
  polos: {
    nombre: 'Piezas polares con varillas de shim', en: 'Pole pieces with shimming rods', cat: 'Imán permanente',
    funcion: 'Dos piezas de un material de alta permeabilidad (hierro, aleaciones de hierro, níquel o cobalto) colocadas a ambos lados de la muestra, dentro de la cavidad del imán. Concentran el flujo en la zona de la muestra y hacen el campo más uniforme; en un canal de su cara trasera llevan varillas roscadas que se ajustan para corregir las imperfecciones de fabricación.',
    detalles: [
      'Así lo describe la patente EP2812901 de Nanalysis (inventores G. Leskowitz y G. McFeetors): piezas polares de sección trapezoidal que encajan en una cavidad hexagonal, con un canal en la cara trasera y varillas de shim magnéticamente permeables enroscadas en él.',
      'Es un ajuste pasivo («shim mecánico») que se hace en fábrica; el ajuste fino diario lo hacen las bobinas de shim electrónicas.',
      'Las medidas del modelo son una escala aproximada de las de la patente; no se sabe si el 100PRO usa exactamente este diseño.',
    ],
    specs: [['Material', 'Alta permeabilidad (Fe, Ni, Co y aleaciones), según la patente'], ['Forma', 'Trapezoidal, con canal trasero'], ['Ajuste', 'Varillas roscadas (shim pasivo)']],
    une: ['iman', 'shims', 'sonda'],
  },

  /* ============ TEMPERATURA ============ */
  carcasa_termica: {
    nombre: 'Recinto termostatizado del imán', en: 'Thermally regulated magnet enclosure', cat: 'Control de temperatura',
    funcion: 'Bote metálico, aislamiento y envolvente que encierran el imán. Junto con el calefactor, el sensor y el termostato mantienen el imán a temperatura constante, porque la imanación de los imanes permanentes cambia con la temperatura y, con ella, la frecuencia de resonancia.',
    detalles: [
      'Nanalysis explica en su blog que los materiales de imán permanente tienen un coeficiente de temperatura característico y que su NMReady-60e trabaja algo por encima de la temperatura ambiente (unos 30 °C), con lazos de realimentación que controlan la temperatura interior. Para el modelo de 100 MHz cita una «regulación térmica adicional» sin dar cifras.',
      'Orden de magnitud: la remanencia del NdFeB disminuye alrededor de un 0,1 % por kelvin. A 100 MHz un 0,1 % son 100 kHz: una milésima de grado ya movería las líneas unos 100 Hz si nada lo corrigiera. La deriva lenta que queda la corrige el lock.',
      'Intervalo de temperatura ambiente de trabajo según el fabricante: 18–26 °C. Construcción del recinto (bote, espuma, envolvente), aproximada.',
    ],
    specs: [['Temperatura ambiente', '18–26 °C'], ['Temperatura del imán', 'Constante, algo por encima de la ambiente (valor no publicado para el 100PRO)']],
    une: ['calefactor', 'sensor', 'control_temp', 'iman'],
  },
  calefactor: {
    nombre: 'Calefactor de lámina', en: 'Foil heater (assumed)', cat: 'Control de temperatura',
    funcion: 'Resistencia de lámina pegada al bote del imán. El termostato regula su potencia para que el imán esté siempre a la misma temperatura, por encima de la ambiente, de modo que basta con calentar.',
    detalles: ['Tipo y posición supuestos: Nanalysis solo menciona el control de temperatura por realimentación.'],
    specs: [['Tipo', 'Lámina resistiva (supuesto)']],
    une: ['control_temp', 'sensor', 'carcasa_termica'],
  },
  sensor: {
    nombre: 'Sensor de temperatura', en: 'Magnet temperature sensor', cat: 'Control de temperatura',
    funcion: 'Mide la temperatura del conjunto del imán y cierra el lazo de regulación.',
    detalles: ['Tipo y posición no publicados; en el modelo, bajo el recinto (aprox.).'],
    specs: [],
    une: ['control_temp', 'calefactor'],
  },
  control_temp: {
    nombre: 'Termostato del imán', en: 'Magnet temperature controller', cat: 'Control de temperatura',
    funcion: 'Tarjeta que compara la temperatura medida con la consigna y ajusta la potencia del calefactor (regulación proporcional-integral-derivativa). Cuanto más estable es, menos tiene que corregir el lock.',
    detalles: ['Tras un traslado o un corte de corriente largo, un imán termostatizado necesita horas para volver al equilibrio térmico; mientras tanto el campo deriva.'],
    specs: [['Regulación', 'Lazo cerrado sobre el calefactor (aprox.)']],
    une: ['calefactor', 'sensor', 'fuente'],
  },

  /* ============ HOMOGENEIDAD ============ */
  shims: {
    nombre: 'Bobinas de shim electrónicas', en: 'Electronic shim coils', cat: 'Homogeneidad y gradientes',
    funcion: 'Bobinas de corrección junto a la muestra. Las corrientes que las recorren crean pequeños campos con distinta dependencia espacial que compensan la falta de uniformidad residual del imán dentro de la muestra.',
    detalles: [
      'Nanalysis define el shim como «una corrección electrónica de las faltas de uniformidad espaciales del campo» y lo hace con rutinas automáticas. Su blog recomienda hacerlo con regularidad, aunque no hace falta interrumpir experimentos largos.',
      'Especificación de forma de línea: < 0,5 Hz al 50 % de la altura (< 0,005 ppm) y < 10 Hz al 0,55 % (< 0,10 ppm). El 0,55 % es la altura de los satélites de ¹³C de un singlete.',
      'Si el disolvente elegido no coincide con el de la muestra, el equipo hace lock y shim sobre una muestra de referencia.',
      'En el modelo son bobinas planas sobre las caras de las piezas polares; su forma y número no se publican (aprox.).',
    ],
    specs: [['Anchura de línea', '< 0,5 Hz al 50 % · < 10 Hz al 0,55 %'], ['Ajuste', 'Rutinas automáticas']],
    une: ['drivers', 'polos', 'gradientes'],
  },
  gradientes: {
    nombre: 'Gradientes de campo pulsado (opción)', en: 'Optional pulsed-field gradients', cat: 'Homogeneidad y gradientes',
    funcion: 'Bobina que durante milisegundos hace variar el campo a lo largo de la muestra. Desfasa y vuelve a enfocar la magnetización de forma selectiva: acorta los experimentos 2D y mejora la supresión del disolvente.',
    detalles: [
      'Nanalysis la ofrece como opción, con su biblioteca de secuencias: WET, 1D-CPMG-filter-WET, gCOSY, gTOCSY, gHSQC, gHSQC-ME, gHMQC y gHMBC.',
      'Sin gradientes, los experimentos 2D de la biblioteca estándar seleccionan las señales con ciclos de fase, que necesitan más transitorios por incremento.',
      'Geometría y eje del gradiente no publicados; en el modelo es un manguito alrededor de la cabeza de la sonda (aprox.).',
    ],
    specs: [['Estado', 'Opcional'], ['Secuencias', 'WET, gCOSY, gTOCSY, gHSQC(-ME), gHMQC, gHMBC']],
    une: ['drivers', 'sonda', 'shims'],
  },
  drivers: {
    nombre: 'Fuentes de corriente de shim y gradientes', en: 'Shim and gradient current drivers', cat: 'Homogeneidad y gradientes',
    funcion: 'Suministran corrientes estables a las bobinas de shim y, si hay gradientes, los pulsos de corriente de la bobina de gradiente, según las órdenes del control del espectrómetro.',
    detalles: ['Disposición dentro del equipo aproximada.'],
    specs: [],
    une: ['shims', 'gradientes', 'digitalizador'],
  },

  /* ============ SONDA Y MUESTRA ============ */
  sonda: {
    nombre: 'Sonda multicanal', en: 'Multi-channel probe', cat: 'Sonda y muestra',
    funcion: 'Sitúa la bobina de RF en el centro del imán, alrededor del tubo. El 100PRO es la versión multicanal: además de ¹H y ¹⁹F tiene un segundo núcleo, ¹³C en la configuración de este modelo, para observarlo mientras se desacoplan los ¹H y para los experimentos heteronucleares (DEPT, APT, HSQC, HMBC).',
    detalles: [
      'Configuraciones publicadas: ¹H/¹⁹F, ¹H/¹⁹F/¹³C, ¹H/¹⁹F/⁷Li y ¹H/¹⁹F/³¹P; otras bajo pedido. El 100e es la versión de un solo canal, pensada para espectros de ¹H de rutina.',
      'La sonda debe trabajar también a la frecuencia del ²H (15,4 MHz) para el lock interno sobre el disolvente deuterado. Cómo reparte Nanalysis esos canales entre bobinas no se publica (aprox.).',
      'Biblioteca de pulsos por defecto: 1D, T₁, T₂, COSY, TOCSY, JRES, HSQC, HSQC-ME, HMBC, DEPT, APT y HETCOR; ampliada: NOESY, ROESY y filtro CPMG.',
    ],
    specs: [['Configuración', '¹H/¹⁹F/¹³C (opciones con ⁷Li o ³¹P)'], ['Tubo', '5 mm estándar o celda de flujo opcional'], ['Sensibilidad ¹H', '> 250:1 (un canal) · > 220:1 (dos canales); etilbenceno al 1 %, un transitorio']],
    tune: ['Experimento (1D, DEPT, APT, HSQC…)', 'Número de transitorios', 'Disolvente (lock)', 'Núcleo observado'],
    une: ['bobina_rf', 'sintonia', 'lock', 'receptor', 'gradientes'],
  },
  bobina_rf: {
    nombre: 'Bobina de radiofrecuencia', en: 'RF transmit/receive coil', cat: 'Sonda y muestra',
    funcion: 'Rodea la parte de la muestra que se mide. Durante el pulso crea el campo de radiofrecuencia B₁, perpendicular a B₀, que gira la magnetización; después recoge la débil tensión que induce la magnetización al precesar (el FID).',
    detalles: [
      'Con B₀ horizontal y el tubo vertical, un solenoide coaxial con el tubo da un B₁ vertical, perpendicular a B₀. Nanalysis no publica la geometría de su bobina: en el modelo es un solenoide (aprox.).',
      'Un pulso de duración τ gira la magnetización un ángulo θ = γB₁τ.',
    ],
    specs: [['Frecuencias', '100 MHz (¹H) · 94,1 MHz (¹⁹F) · 25,1 MHz (¹³C)']],
    une: ['sonda', 'sintonia', 'muestra'],
  },
  sintonia: {
    nombre: 'Circuito de sintonía y adaptación', en: 'Tuning and matching capacitors', cat: 'Sonda y muestra',
    funcion: 'Condensadores que forman con la bobina un circuito resonante a cada frecuencia de trabajo y lo adaptan a los 50 Ω de la línea, para que la potencia llegue a la muestra y la señal vuelva al receptor sin reflejarse.',
    detalles: ['Número y posición de los condensadores, aproximados.'],
    specs: [['Impedancia', '50 Ω']],
    une: ['bobina_rf', 'sonda'],
  },
  muestra: {
    nombre: 'Tubo de RMN de 5 mm', en: 'Standard 5 mm NMR tube', cat: 'Sonda y muestra',
    funcion: 'Tubo estándar de 5 mm, el mismo de los equipos de alto campo, que se deja caer por el orificio de la torreta. Laboratorios universitarios que usan el equipo indican de 0,5 a 0,7 mL de disolución en disolvente deuterado.',
    detalles: [
      'Con el cambiador AUTOsample-100, montado encima, se encadenan hasta 50 tubos en dos carruseles de 25.',
      'Con el kit de flujo, el tubo se sustituye por una celda por la que se bombea la mezcla: el equipo funciona como detector en línea.',
      'Según Nanalysis se pueden medir muestras de concentración inferior a 1 mM, a costa de acumular más transitorios.',
    ],
    specs: [['Tubo', '5 mm'], ['Volumen típico', '0,5–0,7 mL']],
    une: ['guia', 'bobina_rf', 'tapa'],
  },
  guia: {
    nombre: 'Guía del tubo', en: 'Sample tube guide (assumed)', cat: 'Sonda y muestra',
    funcion: 'Conducto que lleva el tubo desde la torreta hasta la bobina y fija su altura, de modo que la disolución queda centrada en la zona homogénea.',
    detalles: ['Forma y material aproximados.'],
    specs: [],
    une: ['muestra', 'tapa', 'sonda'],
  },

  /* ============ LOCK Y RF ============ */
  lock: {
    nombre: 'Lock interno de ²H (o de ¹H)', en: 'Internal 2H / 1H lock', cat: 'Lock y electrónica de RF',
    funcion: 'Estabiliza la relación entre campo y frecuencia siguiendo una señal de la propia muestra: normalmente el ²H del disolvente deuterado. Cuando la señal se desplaza, el sistema corrige; según Nanalysis, el equipo vuelve a hacer lock en cada transitorio, así que la deriva es despreciable al acumular.',
    detalles: [
      'Especificación: lock interno con opciones de ¹H y de ²H. En el blog de Nanalysis: «el sistema de lock vigila la frecuencia de resonancia de la señal del canal de lock y, si detecta un desplazamiento, ajusta el campo». La deriva típica de un imán permanente es de 1 a 10 Hz por hora.',
      'Con disolventes sin deuterar se puede elegir el lock de ¹H, sobre una señal de protón del disolvente: Nanalysis lo ha usado para seguir reacciones sin tratamiento ni disolventes deuterados.',
      'A diferencia de los equipos con lock externo (una referencia propia del aparato), aquí el lock depende del disolvente: hay que indicar en el programa cuál es.',
      'En el modelo, el canal de lock es una tarjeta transceptora a la frecuencia del ²H (15,4 MHz) conectada a la sonda; su arquitectura no se publica (aprox.).',
    ],
    specs: [['Tipo', 'Interno, ²H u ¹H'], ['Frecuencia del ²H', '15,35 MHz'], ['Deriva típica sin corregir', '1–10 Hz/h (blog de Nanalysis)']],
    une: ['sonda', 'digitalizador', 'muestra'],
  },
  transmisor: {
    nombre: 'Transmisor de RF', en: 'RF transmitter and power amplifier', cat: 'Lock y electrónica de RF',
    funcion: 'Genera la radiofrecuencia a 100 MHz (¹H), 94,1 MHz (¹⁹F) o 25,1 MHz (¹³C), le da la fase, la duración y la forma de cada pulso y la amplifica hasta la potencia que necesita la bobina. En los espectros de ¹³C emite a la vez el desacoplamiento de ¹H.',
    detalles: ['Potencias y arquitectura no publicadas; en el modelo se agrupan en una tarjeta (aprox.).'],
    specs: [['Frecuencias', '100 · 94,1 · 25,1 MHz']],
    une: ['receptor', 'digitalizador', 'sonda'],
  },
  receptor: {
    nombre: 'Receptor y preamplificador', en: 'T/R switch, low-noise preamplifier and receiver', cat: 'Lock y electrónica de RF',
    funcion: 'Un conmutador deja pasar los pulsos hacia la bobina y, en cuanto terminan, la conecta a un preamplificador de bajo ruido. La señal, de microvoltios, se amplifica y se mezcla con la frecuencia de referencia para llevarla a una frecuencia baja.',
    detalles: ['La detección en cuadratura (dos componentes desfasadas 90°) distingue las frecuencias por encima y por debajo de la portadora.'],
    specs: [['Detección', 'En cuadratura']],
    une: ['sonda', 'transmisor', 'digitalizador'],
  },
  digitalizador: {
    nombre: 'Control del espectrómetro y digitalizador', en: 'Pulse programmer, ADC and data interface', cat: 'Lock y electrónica de RF',
    funcion: 'Ejecuta la secuencia de pulsos con temporización exacta, digitaliza la señal, acumula los transitorios y entrega el FID al ordenador de la pantalla. También gobierna el lock, el shim, los gradientes y el termostato.',
    detalles: ['Arquitectura interna no publicada (aprox.). Los datos se exportan en JCAMP-DX o CSV y se pueden abrir con Mnova, ACD/Labs, Delta, TopSpin, MATLAB y otros programas.'],
    specs: [['Formatos', 'JCAMP-DX, CSV']],
    une: ['receptor', 'transmisor', 'lock', 'pantalla'],
  },

  /* ============ ALIMENTACIÓN Y CONTROL ============ */
  fuente: {
    nombre: 'Fuente de alimentación', en: 'Power supply', cat: 'Alimentación y control',
    funcion: 'Convierte la tensión de red en las tensiones continuas de la electrónica, del termostato y de las fuentes de shim.',
    detalles: ['Sin criógenos, aire comprimido ni agua: el equipo se enchufa a una toma normal. Nanalysis no publica el consumo.', 'Según el fabricante, no necesita mantenimiento preventivo ni revisiones periódicas.'],
    specs: [['Red', '100–240 V~, 50–60 Hz'], ['Consumo', 'No publicado']],
    une: ['conexiones', 'digitalizador', 'control_temp'],
  },
  ventilador: {
    nombre: 'Ventiladores', en: 'Cooling fans (assumed)', cat: 'Alimentación y control',
    funcion: 'Renuevan el aire del compartimento de la electrónica a través de las rejillas blancas de la parte baja delantera de los costados.',
    detalles: ['Las rejillas se ven en las fotografías del fabricante; los ventiladores y su posición son supuestos.'],
    specs: [],
    une: ['fuente', 'carcasa'],
  },
  conexiones: {
    nombre: 'Panel de conexiones', en: 'Rear connector panel', cat: 'Alimentación y control',
    funcion: 'Entrada de red con interruptor y las conexiones de datos: Ethernet (o WiFi), USB, serie y HDMI, para la red del laboratorio, el acceso remoto, una pantalla o un ordenador externos y accesorios como la bomba del kit de flujo.',
    detalles: ['Nanalysis enumera la conectividad (Ethernet/WiFi, USB, serie y HDMI), pero no publica el panel: posición, número y orden de los conectores son aproximados.'],
    specs: [['Conectividad', 'Ethernet/WiFi, USB, serie, HDMI']],
    une: ['fuente', 'digitalizador', 'cables'],
  },
  cableado: {
    nombre: 'Cableado interior', en: 'Internal RF, lock, shim, heater and power wiring', cat: 'Alimentación y control',
    funcion: 'Coaxiales de la sonda al receptor y al canal de lock, del transmisor al conmutador; cables de shim, del calefactor y del sensor, de alimentación, de datos y de la pantalla.',
    detalles: ['Recorridos aproximados.'],
    specs: [],
    une: ['sonda', 'receptor', 'fuente'],
  },
  chasis: {
    nombre: 'Chasis', en: 'Base plate and card guides', cat: 'Alimentación y control',
    funcion: 'Placa base que sostiene el imán, la sonda y la electrónica, con las guías de las tarjetas de RF.',
    detalles: [], specs: [],
    une: ['patas', 'receptor', 'fuente'],
  },

  /* ============ CARCASA Y PUESTO ============ */
  carcasa: {
    nombre: 'Carcasa', en: 'Instrument enclosure', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Cuerpo alargado y facetado, con los costados en gris oscuro, una banda blanca en la parte superior y la torreta del puerto de muestra. Cabe en una mesa de laboratorio o en una vitrina de gases.',
    detalles: [
      'Dimensiones del fabricante con la pantalla: 43,2 × 38,74 × 81,28 cm (ancho × alto × fondo); peso: 110 kg, casi todo del imán. Fichas antiguas de distribuidores dan otras cifras para versiones anteriores (por ejemplo, 37,1 × 41,1 × 65,4 cm y 84 kg).',
      'Las rejillas blancas con lamas de la parte baja delantera de los costados sirven para la ventilación.',
    ],
    specs: [['Dimensiones (con pantalla)', '43,2 × 38,74 × 81,28 cm'], ['Peso', '110 kg'], ['Temperatura ambiente', '18–26 °C']],
    une: ['tapa', 'indicador', 'pantalla', 'patas'],
  },
  tapa: {
    nombre: 'Torreta y puerto de la muestra', en: 'Sample port turret', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Cúpula de la parte superior con un embudo metálico que conduce el tubo hasta la sonda. Sobre ella se monta el cambiador AUTOsample-100 o la conexión de la celda de flujo.',
    detalles: ['AUTOsample-100: dos carruseles de 25 tubos, con su propio programa de colas; puede lanzar experimentos 1D o rutinas básicas de elucidación estructural.'],
    specs: [['Acceso', 'Desde arriba, tubo vertical'], ['Cambiador', '2 × 25 tubos (opcional)']],
    une: ['muestra', 'guia', 'carcasa'],
  },
  indicador: {
    nombre: 'Tiras luminosas', en: 'Status light strips', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Tiras verdes en las aristas superiores, junto a la torreta, visibles en las fotografías del fabricante. Nanalysis no publica el significado de sus colores.',
    detalles: [], specs: [],
    une: ['carcasa'],
  },
  pantalla: {
    nombre: 'Pantalla táctil con ordenador', en: '15.6″ touchscreen computer', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Ordenador con pantalla táctil de 15,6″ en un brazo articulado. Se elige el disolvente y el experimento, se pulsa el botón de medida y el programa integrado procesa el FID y muestra el espectro; no hace falta otro ordenador.',
    detalles: [
      'Pantalla de 1920 × 1080 (16:9). También admite acceso remoto o un ordenador externo.',
      'Paquetes de programa: autenticación de usuarios, colas, cinética, diseñador de experimentos, supresión del disolvente, módulo qNMR, cualificación IQ/OQ y NMReady-CONNECT, una API para controlar y vigilar el equipo desde otros programas.',
      'En el modelo los rótulos de la pantalla están en español; el programa real está en inglés.',
    ],
    specs: [['Pantalla', '15,6″ táctil, 1920 × 1080'], ['Programa', 'Integrado (NMReady); API NMReady-CONNECT']],
    une: ['digitalizador', 'carcasa'],
  },
  patas: {
    nombre: 'Patas antivibración', en: 'Vibration-damping feet', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Apoyos que aíslan el equipo de las vibraciones de la mesa. Nanalysis las cita, junto con la regulación térmica adicional, entre las mejoras de estabilidad de su modelo de 100 MHz.',
    detalles: ['Número, forma y material, aproximados (las fotografías muestran tres apoyos negros por costado).'],
    specs: [],
    une: ['chasis', 'carcasa'],
  },
  cables: {
    nombre: 'Cable de red', en: 'Mains cable', cat: 'Carcasa y puesto de trabajo',
    funcion: 'Lleva la alimentación desde la toma de pared hasta la entrada del panel trasero.',
    detalles: [], specs: [],
    une: ['conexiones'],
  },
};
