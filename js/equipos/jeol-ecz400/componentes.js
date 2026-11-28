// Fichas técnicas del JEOL JNM-ECZ400S/L1 (consola ECZ Luminous de la serie S, 400 MHz, imán 400YH, sonda ROYALPROBE HFX de 5 mm).
// Fuentes: páginas de JEOL Ltd. (JNM-ECZL) y de JEOL USA (serie ECZL, imanes, ROYALPROBE HFX, cambiadores de muestras, Delta) y notas de
// prensa de JEOL (serie ECZ, 2014; ROYALPROBE HFX, 2017); fichas de laboratorios: West Virginia University (JNM-ECZ400S, imán 400YH),
// University College Dublin (ECZ S con ROYALPROBE HFX), UC Berkeley (ECZL400S con sonda HFX) y KIIT (JNM-ECZ400S/L1).
// Las frecuencias se calculan con las relaciones de frecuencia IUPAC (Ξ) para 9,39 T. «aprox.» = estimación o valor no publicado.

export const CATEGORIAS = [
  'Imán superconductor', 'Criostato', 'Bore', 'Sonda ROYALPROBE HFX', 'Muestra', 'Consola ECZ Luminous', 'Servicios y automatización', 'Instalación',
];

export const INFO = {
  /* ============ IMÁN ============ */
  iman: {
    nombre: 'Imán superconductor 400YH', en: '400 MHz JJ Series YH ("Year Hold") superconducting magnet', cat: 'Imán superconductor',
    funcion: 'Crea el campo B₀ de 9,39 T, vertical, muy homogéneo y estable, en el que el ¹H resuena a unos 400 MHz. Por fuera es un criostato de acero inoxidable pulido de 795 mm de diámetro con la placa negra de JEOL; dentro, la bobina trabaja sumergida en helio líquido.',
    detalles: [
      '«YH» significa Year Hold: JEOL anuncia un tiempo de permanencia del helio líquido de 365 días o más, es decir, un llenado de helio al año. El nitrógeno líquido dura al menos 14 días.',
      'Deriva del campo de 4 Hz/h como máximo (para el ¹H) y línea radial de 5 G a 0,5 m del eje, según la ficha de West Virginia University: es un imán con apantallamiento.',
      'Bore a temperatura ambiente de 54 mm. JEOL indica que necesita un techo de 2840 mm, para poder introducir la línea de trasvase de helio por arriba.',
      'Según JEOL, el criostato es compacto, tiene el centro de gravedad bajo, una placa base con anclajes sin contacto y varillas de material compuesto reforzado que sostienen los depósitos de helio y de nitrógeno.',
      'Frecuencias a 9,39 T: ¹H ≈ 399,8 MHz, ¹⁹F 376,2 MHz, ³¹P 161,8 MHz, ¹³C 100,5 MHz, ²H 61,4 MHz y ¹⁵N 40,5 MHz (ν = γB₀/2π).',
    ],
    specs: [['Campo', '9,39 T (¹H 400 MHz)'], ['Bore', '54 mm'], ['Diámetro exterior', '795 mm'], ['Helio', '≥ 365 días'], ['Nitrógeno', '≥ 14 días'], ['Deriva', '≤ 4 Hz/h'], ['Línea de 5 G', '0,5 m (radial)']],
    une: ['bobina', 'torretas', 'soporte', 'camara_vacio'],
  },
  bobina: {
    nombre: 'Solenoide superconductor', en: 'Main superconducting coil (NbTi, assumed)', cat: 'Imán superconductor',
    funcion: 'Solenoide de varias secciones devanado con hilo superconductor en matriz de cobre. A 4,2 K no tiene resistencia eléctrica: la corriente circula indefinidamente sin disipar calor y genera el campo de 9,39 T.',
    detalles: [
      'JEOL no publica el conductor de este imán; a 9,4 T lo habitual es el niobio-titanio (temperatura crítica ≈ 9 K), y así se ha representado.',
      'El devanado está impregnado y sujeto para que las fuerzas magnéticas no lo muevan: un desplazamiento mínimo puede calentar un punto del hilo y provocar un quench.',
      'Quench: si una zona deja de ser superconductora, la energía almacenada se disipa en segundos, el helio se evapora de golpe y sale por las válvulas de sobrepresión. La sala necesita ventilación y detector de oxígeno.',
    ],
    specs: [['Temperatura', '4,2 K (baño de helio)'], ['Conductor', 'No publicado (NbTi, supuesto)']],
    une: ['crioshims', 'bobina_apant', 'interruptor', 'deposito_he'],
  },
  crioshims: {
    nombre: 'Crioshims', en: 'Superconducting cryo-shims', cat: 'Imán superconductor',
    funcion: 'Bobinas de corrección superconductoras dentro del criostato. Se ajustan una vez, al cargar el imán, para corregir las mayores imperfecciones del campo; después las corrigen a diario los shims a temperatura ambiente.',
    detalles: ['La ficha de West Virginia University cita expresamente el criostato «with cryo-shims». Su posición sobre la bobina principal es aproximada en el modelo.'],
    specs: [['Ajuste', 'En la instalación (corrientes persistentes)']],
    une: ['bobina', 'shims'],
  },
  bobina_apant: {
    nombre: 'Bobina de apantallamiento', en: 'Active shielding coil', cat: 'Imán superconductor',
    funcion: 'Bobina superconductora exterior, en serie con la principal y con la corriente en sentido contrario. Cancela casi todo el campo fuera del imán y apenas reduce el del centro.',
    detalles: ['Gracias a ella, la línea de 5 G queda a 0,5 m del eje en dirección radial. JEOL destaca que el pequeño campo de dispersión permite instalar varios equipos de RMN cerca unos de otros.'],
    specs: [['5 G radial', '0,5 m']],
    une: ['bobina', 'iman'],
  },
  interruptor: {
    nombre: 'Interruptor de modo persistente', en: 'Persistent-mode superconducting switch', cat: 'Imán superconductor',
    funcion: 'Tramo de hilo superconductor que cierra el circuito de la bobina sobre sí misma. Durante la carga se calienta para que la fuente externa pueda introducir la corriente; al enfriarlo, el bucle queda cerrado y la fuente se retira.',
    detalles: ['La pequeña deriva que queda (≤ 4 Hz/h) la compensa el lock de deuterio.'],
    specs: [],
    une: ['bobina'],
  },

  /* ============ CRIOSTATO ============ */
  deposito_he: {
    nombre: 'Depósito de helio líquido', en: 'Liquid helium vessel (4.2 K)', cat: 'Criostato',
    funcion: 'Recipiente anular que contiene la bobina sumergida en helio líquido a 4,2 K. El helio que se evapora sale por los cuellos y enfría de paso la pantalla de radiación.',
    detalles: [
      'En el 400YH el helio dura al menos 365 días: el criostato está diseñado para que entre muy poco calor.',
      'La instalación incluye sensores de nivel de helio y de nitrógeno y una línea de trasvase de helio (ficha de West Virginia University).',
    ],
    specs: [['Temperatura', '4,2 K'], ['Permanencia', '≥ 365 días']],
    une: ['bobina', 'escudos', 'cuellos', 'torretas'],
  },
  escudos: {
    nombre: 'Pantallas de radiación', en: 'Radiation shields', cat: 'Criostato',
    funcion: 'Cilindros metálicos intermedios envueltos en superaislante que interceptan el calor radiado desde las paredes a temperatura ambiente. La exterior está unida al depósito de nitrógeno (77 K); la interior se enfría con el vapor frío del helio.',
    detalles: ['La potencia radiada crece con T⁴: una superficie a 77 K entre la pared caliente y el helio reduce muchísimo el calor que le llega.'],
    specs: [['Temperaturas', '77 K y una intermedia entre 4,2 y 77 K']],
    une: ['deposito_n2', 'deposito_he', 'camara_vacio'],
  },
  deposito_n2: {
    nombre: 'Depósito de nitrógeno líquido', en: 'Liquid nitrogen vessel (77 K)', cat: 'Criostato',
    funcion: 'Depósito anular con nitrógeno líquido a 77 K que mantiene fría la pantalla exterior y reduce el calor que llega al helio.',
    detalles: ['Se rellena con más frecuencia que el helio: en el 400YH, al menos cada 14 días según la ficha de West Virginia University.'],
    specs: [['Temperatura', '77 K'], ['Permanencia', '≥ 14 días']],
    une: ['escudos', 'torretas', 'cuellos'],
  },
  camara_vacio: {
    nombre: 'Cámara de vacío (vaso exterior)', en: 'Outer vacuum chamber', cat: 'Criostato',
    funcion: 'Envolvente exterior estanca de acero inoxidable. El alto vacío entre ella y los depósitos elimina la conducción y la convección del aire; solo queda la radiación, que frenan las pantallas.',
    detalles: ['Su pared interior es el tubo del bore, de 54 mm, a temperatura ambiente, que atraviesa el imán de arriba abajo.'],
    specs: [['Diámetro', '795 mm'], ['Bore', '54 mm']],
    une: ['escudos', 'iman', 'shims'],
  },
  cuellos: {
    nombre: 'Cuellos del criostato', en: 'Cryostat necks', cat: 'Criostato',
    funcion: 'Tubos largos de pared fina que unen los depósitos con las torretas de la tapa. Por ellos se llena y sale el gas evaporado; su pequeña sección limita el calor que entra por conducción.',
    detalles: ['Por un cuello de helio bajan el sensor de nivel y, durante la carga del imán, las barras de corriente.'],
    specs: [['Cuellos', '2 de helio y 2 de nitrógeno en el modelo (aprox.)']],
    une: ['deposito_he', 'deposito_n2', 'torretas'],
  },
  torretas: {
    nombre: 'Torretas de helio y de nitrógeno', en: 'Helium and nitrogen turrets', cat: 'Criostato',
    funcion: 'Prolongaciones de los cuellos sobre la tapa: puertos de llenado, salidas del gas evaporado, válvulas antirretorno y válvulas de sobrepresión para un quench.',
    detalles: ['En las fotografías de JEOL, dos torretas altas de acero sobresalen de la tapa del 400YH; su número y su disposición exacta son aproximados en el modelo.'],
    specs: [],
    une: ['cuellos', 'deposito_he', 'deposito_n2'],
  },

  /* ============ BORE ============ */
  shims: {
    nombre: 'Shims a temperatura ambiente', en: 'Room-temperature shim coils (digital matrix shim)', cat: 'Bore',
    funcion: 'Tubo con bobinas de corrección que se introduce en el bore desde abajo. Sus corrientes, ajustadas para cada muestra, compensan las pequeñas inhomogeneidades del campo en el volumen de la muestra.',
    detalles: [
      'La ECZ Luminous de 400 MHz usa un sistema de shim de matriz digital con 25 funciones (las de mayor campo, uno de Lagrange con 44).',
      'El shimado por gradientes mide el mapa de campo a lo largo del tubo y calcula los valores de shim en segundos; puede hacerse con la señal del ²H, del ¹H o del ¹⁹F, útil para muestras en disolventes fluorados.',
      'El shimado 3D por gradientes (en los tres ejes) corrige también los términos radiales.',
    ],
    specs: [['Funciones', '25 (matriz digital)'], ['Shimado', 'Por gradientes 1D y 3D (²H, ¹H o ¹⁹F)']],
    une: ['shim_unidad', 'sonda', 'crioshims'],
  },
  elevador: {
    nombre: 'Elevador neumático y turbina', en: 'Sample lift and spinner turbine (upper stack)', cat: 'Bore',
    funcion: 'Tubo superior por el que viaja la muestra. Con aire comprimido se sube la muestra hasta la boca del imán y se baja sobre un colchón de aire hasta la turbina, justo encima de la sonda.',
    detalles: ['La turbina puede hacer girar el portamuestras para promediar la inhomogeneidad transversal; con un buen shimado 3D muchos espectros se registran sin giro.'],
    specs: [['Accionamiento', 'Aire comprimido seco']],
    une: ['spinner', 'muestra', 'asc', 'unidad_aux'],
  },

  /* ============ SONDA ============ */
  sonda: {
    nombre: 'Sonda ROYALPROBE HFX', en: 'ROYALPROBE HFX 5 mm liquid NMR probe (auto-switchable)', cat: 'Sonda ROYALPROBE HFX',
    funcion: 'Sonda de 5 mm para líquidos que se introduce en el bore desde abajo. Tiene una bobina de alta frecuencia (HF) para ¹H y ¹⁹F y una de baja frecuencia (LF) para heteronúcleos. Según JEOL, es la primera sonda de líquidos capaz de conmutar su bobina HF entre sintonía simple y sintonía doble.',
    detalles: [
      'En sintonía simple, la bobina HF se sintoniza a ¹H (o a ¹⁹F) con las mismas sensibilidad y anchura de pulso que la ROYALPROBE estándar.',
      'En sintonía doble, la bobina HF resuena a la vez a ¹H y a ¹⁹F: permite experimentos ¹H{¹⁹F}, ¹⁹F{¹H}, ¹³C{¹H,¹⁹F} y correlaciones X{¹H,¹⁹F}, muy útiles para fármacos fluorados.',
      'La bobina LF se sintoniza a cualquier núcleo entre el ³¹P y el ¹⁵N. La sintonía automática sirve para todos los núcleos y para el cambio de modo (requiere la unidad de sintonía automática).',
      'Tiene una bobina de gradiente en z apantallada activamente y canal de ²H para el lock. Temperatura de trabajo de −100 a +150 °C (fichas de KIIT y de West Virginia University).',
      'JEOL la presentó en 2017. La placa de conectores de la base queda hacia abajo, como en sus fotografías.',
    ],
    specs: [['Tubo', '5 mm'], ['Bobina HF', '¹H, ¹⁹F o ¹H + ¹⁹F'], ['Bobina LF', '³¹P … ¹⁵N'], ['Gradiente', 'z, apantallado'], ['Temperatura', '−100 … +150 °C']],
    tune: ['Auto Tune', 'modo HF: single / dual', 'x_pulse (90°)'],
    une: ['bobina_rf', 'conmutador', 'sintonia', 'motores', 'gradiente', 'preamplificador'],
  },
  bobina_rf: {
    nombre: 'Bobinas de RF HF y LF', en: 'Saddle RF coils: HF (¹H/¹⁹F) and LF (X)', cat: 'Sonda ROYALPROBE HFX',
    funcion: 'Dos bobinas coaxiales en silla de montar, giradas 90°, que rodean la zona central del tubo. Con el imán vertical, su campo de RF (B₁) es horizontal, perpendicular a B₀. Emiten los pulsos y recogen la señal inducida por la magnetización.',
    detalles: [
      'La bobina HF trabaja a 399,8 MHz (¹H) y a 376,2 MHz (¹⁹F); la LF, a 100,5 MHz para el ¹³C o a 161,8 MHz para el ³¹P.',
      'JEOL no publica cuál de las dos bobinas es la interior; en el modelo la interior es la LF (supuesto).',
      'Un pulso de duración τ gira la magnetización un ángulo θ = γB₁τ.',
    ],
    specs: [['Orientación de B₁', 'Horizontal, ⊥ B₀'], ['Posición relativa', 'Supuesta']],
    une: ['sonda', 'sintonia', 'conmutador', 'muestra'],
  },
  conmutador: {
    nombre: 'Conmutador de modo HFX', en: 'HFX single/dual-tune switching network', cat: 'Sonda ROYALPROBE HFX',
    funcion: 'Circuito de la bobina HF que, a la orden del espectrómetro, la deja en sintonía simple (una resonancia) o le añade una segunda resonancia para que trabaje a la vez a ¹H y a ¹⁹F. La curva de sintonía pasa de tener un mínimo de reflexión a tener dos.',
    detalles: [
      'JEOL lo presenta como una conmutación automática entre modos «sin comprometer» la sintonía simple: el usuario no cambia de sonda ni de cables.',
      'La construcción interna (relés, diodos o condensadores conmutados) no está publicada: en el modelo es una pequeña placa con dos relés (supuesto).',
    ],
    specs: [['Modos', 'Simple (¹H o ¹⁹F) · Doble (¹H + ¹⁹F)'], ['Construcción', 'No publicada']],
    une: ['bobina_rf', 'sintonia', 'motores'],
  },
  sintonia: {
    nombre: 'Circuito de sintonía y adaptación', en: 'Tuning and matching circuits', cat: 'Sonda ROYALPROBE HFX',
    funcion: 'Condensadores variables que forman con cada bobina un circuito resonante a la frecuencia de trabajo (sintonía) y lo adaptan a los 50 Ω de los cables (adaptación), para que la potencia llegue a la bobina y la señal vuelva sin reflejarse.',
    detalles: ['Cada disolvente y cada concentración salina desplazan algo la resonancia. Los motores de la base reajustan los condensadores hasta minimizar la potencia reflejada.'],
    specs: [['Impedancia', '50 Ω'], ['Ajuste', 'Automático (motores)']],
    tune: ['Auto Tune'],
    une: ['bobina_rf', 'motores', 'conmutador'],
  },
  motores: {
    nombre: 'Motores de sintonía automática', en: 'Auto-tune drive (in the probe base, assumed layout)', cat: 'Sonda ROYALPROBE HFX',
    funcion: 'Motores en la base de la sonda que giran, a través de varillas, los condensadores de sintonía y de adaptación. Los dirige la unidad de sintonía automática (ATU) mientras mide la potencia reflejada.',
    detalles: ['JEOL ofrece la unidad de sintonía automática como accesorio, y las fichas de los laboratorios indican que la sonda está «lista» para ella. Número y disposición de los motores, supuestos.'],
    specs: [['Control', 'Unidad de sintonía automática (ATU)']],
    une: ['sintonia', 'unidad_aux', 'sonda'],
  },
  gradiente: {
    nombre: 'Bobina de gradiente en z', en: 'Actively shielded z-gradient coil', cat: 'Sonda ROYALPROBE HFX',
    funcion: 'Bobina que, con pulsos de corriente, hace que el campo varíe linealmente a lo largo del tubo durante un tiempo breve. Marca o desenfoca la magnetización según su altura en la muestra.',
    detalles: [
      'Se usa en el shimado por gradientes, en los experimentos 2D con selección por gradientes (HSQC, HMBC, COSY), en la supresión de disolvente y en DOSY.',
      'Está apantallada activamente para que el pulso no induzca corrientes en las partes metálicas del imán.',
    ],
    specs: [['Eje', 'z (un eje)'], ['Amplificador', '10 A en la serie S']],
    une: ['amp_gradiente', 'shims', 'sonda'],
  },

  /* ============ MUESTRA ============ */
  muestra: {
    nombre: 'Tubo de RMN de 5 mm', en: '5 mm NMR tube', cat: 'Muestra',
    funcion: 'Tubo de vidrio de 5 mm con unos 0,6 mL de disolución, que llena unos 4 cm de altura centrados en las bobinas.',
    detalles: [
      'El disolvente deuterado (CDCl₃, DMSO-d₆, D₂O…) aporta la señal de ²H del lock y evita una señal gigantesca de ¹H.',
      'Referencias: TMS (0 ppm) para ¹H y ¹³C; CFCl₃ (0 ppm) para ¹⁹F. Para ¹H, del orden de 2 a 10 mg de compuesto; para ¹³C, de 10 a 50 mg.',
    ],
    specs: [['Diámetro', '5 mm'], ['Volumen típico', '≈ 0,6 mL']],
    une: ['spinner', 'bobina_rf', 'lock'],
  },
  spinner: {
    nombre: 'Portamuestras (spinner)', en: 'Sample spinner', cat: 'Muestra',
    funcion: 'Rotor en el que se encaja el tubo. Se asienta en la turbina del elevador y fija la altura de la muestra respecto a las bobinas.',
    detalles: ['La profundidad del tubo se ajusta con un medidor para que la disolución quede centrada en la bobina.'],
    specs: [],
    une: ['muestra', 'elevador'],
  },

  /* ============ CONSOLA ============ */
  sts: {
    nombre: 'Smart Transceiver System (STS)', en: 'STS: sequencer, DDS, synthesizer, transmitter, receiver and digitizer on one RF board', cat: 'Consola ECZ Luminous',
    funcion: 'Placa de RF que reúne el secuenciador, la síntesis digital directa (DDS), el sintetizador de frecuencia, el transmisor, el receptor, la adquisición y el control de puertas. Genera los pulsos y digitaliza la señal.',
    detalles: [
      'Configuración estándar: dos unidades de cuatro fuentes de frecuencia (una para HF y otra para LF) y un receptor; ampliable hasta cuatro placas, ocho núcleos, 32 fuentes y cuatro receptores.',
      'El secuenciador controla frecuencia, fase y amplitud con una resolución de 5 ns; la memoria de secuencia funciona en flujo continuo, con capacidad casi ilimitada.',
      'Detección digital en cuadratura (DQD) con conversión A/D de 16 bits a 100 Msps; mezcla conversión directa con sobremuestreo y superheterodino con submuestreo según la frecuencia.',
      'Como el canal HF tiene varias fuentes de frecuencia, puede emitir ¹H y ¹⁹F a la vez por la misma bobina: así la serie S, de dos canales, hace los experimentos H, F, X de la sonda HFX sin hardware adicional.',
    ],
    specs: [['Fuentes de frecuencia', '8 (estándar)'], ['Receptores', '1'], ['Resolución temporal', '5 ns'], ['Digitalizador', '16 bits · 100 Msps']],
    tune: ['x_offset', 'x_sweep', 'scans', 'relaxation_delay'],
    une: ['amplificadores', 'preamplificador', 'lock', 'estacion'],
  },
  amplificadores: {
    nombre: 'Amplificadores de RF', en: 'RF power amplifiers (HF 50 W, LF 150 W)', cat: 'Consola ECZ Luminous',
    funcion: 'Amplifican linealmente los pulsos del STS hasta la potencia que necesita la sonda, conservando su forma, fase y duración. Hay uno para el canal HF (¹H/¹⁹F) y otro para el LF (heteronúcleos).',
    detalles: ['En la serie S son de 50 W (HF) y 150 W (LF); las series R y G llevan 100 y 300 W, con opciones de más potencia en la G.'],
    specs: [['HF', '50 W'], ['LF', '150 W']],
    une: ['sts', 'preamplificador'],
  },
  amp_gradiente: {
    nombre: 'Amplificador de gradiente', en: 'Pulsed field gradient amplifier (10 A)', cat: 'Consola ECZ Luminous',
    funcion: 'Suministra los pulsos de corriente, de forma y duración controladas, a la bobina de gradiente de la sonda.',
    detalles: [], specs: [['Corriente', '10 A (serie S)']],
    une: ['gradiente', 'sts'],
  },
  shim_unidad: {
    nombre: 'Unidad de shims', en: 'Digital matrix shim supply (25 shims)', cat: 'Consola ECZ Luminous',
    funcion: 'Fuentes de corriente estabilizadas para cada bobina de shim, controladas digitalmente, con las que se hace el shimado manual o por gradientes.',
    detalles: [], specs: [['Canales', '25']],
    une: ['shims', 'lock'],
  },
  lock: {
    nombre: 'Lock digital de deuterio', en: 'Digital ²H lock', cat: 'Consola ECZ Luminous',
    funcion: 'Observa continuamente la resonancia del ²H del disolvente, a 61,4 MHz, y corrige el campo para mantenerla fija: la frecuencia del ¹H de la muestra queda estabilizada.',
    detalles: ['En la ECZ Luminous el lock está controlado digitalmente por el STS; JEOL destaca su respuesta rápida frente a las fluctuaciones del campo en medidas largas.'],
    specs: [['Núcleo', '²H (61,4 MHz)']],
    une: ['sts', 'shim_unidad', 'muestra'],
  },
  preamplificador: {
    nombre: 'Preamplificador', en: 'Low-noise wideband SiGe preamplifier', cat: 'Consola ECZ Luminous',
    funcion: 'Junto al imán, deja pasar los pulsos de potencia hacia la sonda y, en cuanto terminan, amplifica con muy poco ruido la señal de microvoltios que vuelve de ella.',
    detalles: [
      'La ECZ Luminous incorpora un preamplificador de banda ancha de silicio-germanio (SiGe); JEOL cita una mejora de sensibilidad de un 10 % aproximadamente con la ROYALPROBE y la ROYALPROBE HFX.',
      'Forma y posición de la caja son aproximadas en el modelo.',
    ],
    specs: [['Tecnología', 'SiGe, banda ancha'], ['Ganancia de sensibilidad', '≈ 10 % (según JEOL)']],
    une: ['sonda', 'amplificadores', 'sts', 'lock'],
  },

  /* ============ SERVICIOS Y AUTOMATIZACIÓN ============ */
  unidad_aux: {
    nombre: 'Unidad auxiliar', en: 'Auxiliary unit next to the console (auto-tune unit, VT and air; assumed)', cat: 'Servicios y automatización',
    funcion: 'Pequeña caja blanca con pantalla que JEOL muestra junto a la consola de la serie S. En el modelo agrupa la unidad de sintonía automática (ATU), la regulación del gas de temperatura variable de la sonda y el aire del elevador.',
    detalles: [
      'JEOL no detalla en la página del producto qué contiene esta unidad: la asignación de funciones es una suposición didáctica.',
      'La unidad de sintonía automática sí está documentada como accesorio: permite la sintonía y la adaptación automáticas de las sondas preparadas para ello.',
    ],
    specs: [['Funciones (supuestas)', 'ATU · gas VT · aire']],
    une: ['motores', 'elevador', 'sonda', 'consola'],
  },
  asc: {
    nombre: 'Cambiador de muestras de acceso fácil', en: 'Easy Access auto sample changer (64 positions)', cat: 'Servicios y automatización',
    funcion: 'Carrusel a la altura de la cintura con un manipulador que lleva cada tubo hasta la sonda por una columna y un arco sobre el imán. Se carga sin escalera y el tubo no se vuelve a tocar.',
    detalles: [
      'JEOL lo ofrece para 30, 64 o 100 muestras; UC Berkeley usa uno de 64 posiciones con su ECZL400S y University College Dublin uno de 100.',
      'La alternativa es el ASC24, un carrusel de 24 posiciones sobre el imán.',
      'Forma de la columna y del arco, aproximada a partir de la fotografía de JEOL.',
    ],
    specs: [['Posiciones', '64 (también 30 o 100)'], ['Acceso', 'Carrusel a la altura de la cintura']],
    une: ['elevador', 'iman', 'estacion'],
  },
  cableado: {
    nombre: 'Cableado y conducciones', en: 'RF, shim, gradient and control cables; VT gas and lift air', cat: 'Servicios y automatización',
    funcion: 'Cables coaxiales de RF entre la consola, el preamplificador y la sonda; cables de shim, de gradiente y de los motores de sintonía; manguera del gas VT y cable del termopar; manguera del aire del elevador; red con el ordenador.',
    detalles: ['Todo lo que se acerca al imán debe ser amagnético: las herramientas de acero se atraen con fuerza cerca del bore.'],
    specs: [['Servicios externos', 'Aire comprimido seco, electricidad, helio y nitrógeno líquidos']],
    une: ['preamplificador', 'sonda', 'shims', 'consola'],
  },

  /* ============ INSTALACIÓN ============ */
  consola: {
    nombre: 'Consola ECZ Luminous (serie S)', en: 'JNM-ECZL S series console', cat: 'Instalación',
    funcion: 'Armario blanco compacto con la electrónica del espectrómetro: STS, amplificadores de RF y de gradiente, shims, lock y alimentación. La serie S es el modelo de entrada de la ECZ Luminous, dedicado a la RMN de disoluciones a 400 MHz.',
    detalles: [
      'Mide 536 × 730 × 855 mm (ancho × fondo × alto). JEOL presentó la ECZ Luminous el 1 de noviembre de 2021, con tres series: G (buque insignia, hasta 1,3 GHz), R (hasta 600 MHz, también sólidos) y S.',
      'Nomenclatura: JNM es el prefijo de los equipos de RMN de JEOL; ECZ, la generación de consolas (2014); 400, la frecuencia del ¹H; S, el modelo de rutina. Los laboratorios citan este equipo como JNM-ECZ400S/L1 o ECZL400S; el sufijo /L1 aparece en los equipos con consola Luminous (su significado exacto no está publicado).',
      'Dos canales de RF (HF y LF). Con el Multi Frequency Drive System, JEOL hace experimentos de triple resonancia con un espectrómetro de dos canales.',
      'Varios usuarios pueden trabajar a distancia desde ordenadores en red.',
    ],
    specs: [['Dimensiones', '536 × 730 × 855 mm'], ['Canales', '2'], ['Software', 'Delta']],
    une: ['sts', 'amplificadores', 'shim_unidad', 'lock'],
  },
  soporte: {
    nombre: 'Patas del imán', en: 'Magnet legs and ring', cat: 'Instalación',
    funcion: 'Aro bajo el criostato y tres patas negras de sección cuadrada que elevan el imán lo suficiente para introducir la sonda desde abajo.',
    detalles: ['Altura de las patas aproximada a partir de las fotografías.'],
    specs: [['Patas', '3']],
    une: ['plataforma', 'iman', 'sonda'],
  },
  plataforma: {
    nombre: 'Plataforma antivibración', en: 'Anti-vibration platform (base plate)', cat: 'Instalación',
    funcion: 'Placa base triangular sobre la que descansan las patas, con apoyos elásticos y patas niveladoras. Aísla el imán de las vibraciones del suelo, que moverían la muestra y aparecerían como bandas laterales junto a las líneas.',
    detalles: ['La ficha de West Virginia University cita el imán «400YH with anti-vibration platform»; JEOL menciona la placa base y los anclajes sin contacto. Los apoyos elásticos son supuestos.'],
    specs: [],
    une: ['soporte'],
  },
  estacion: {
    nombre: 'Estación de trabajo con Delta', en: 'Delta NMR workstation', cat: 'Instalación',
    funcion: 'Ordenador con Delta, el programa de JEOL que controla el espectrómetro y procesa los datos: transformada de Fourier, fase, línea base, deconvolución, detección automática de picos y espectros multidimensionales.',
    detalles: [
      'Delta visualiza datos de hasta 4 dimensiones y procesa hasta 8; también maneja los equipos JEOL anteriores (ECS, ECA, ECX).',
      'En la pantalla del modelo, el ¹H del 4-fluorotolueno: los aromáticos aparecen desdoblados por el acoplamiento con el ¹⁹F.',
    ],
    specs: [['Programa', 'Delta']],
    une: ['sts', 'consola'],
  },
};
