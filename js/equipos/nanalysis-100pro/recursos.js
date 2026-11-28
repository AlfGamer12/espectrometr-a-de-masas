// Recursos de consulta del Nanalysis 100PRO y de la RMN de sobremesa. Páginas abiertas y comprobadas (nov. 2026); los PDF se citan
// tal como aparecen en la web del fabricante y en resultados de búsqueda, sin descargarlos.
export const RECURSOS = [
  {
    grupo: 'Documentación oficial del fabricante',
    items: [
      { titulo: 'Nanalysis-100 (100 MHz) · página de producto', url: 'https://www.nanalysis.com/100mhz',
        tipo: 'Página', idioma: 'EN', fuente: 'Nanalysis', desc: 'Especificación técnica (campo, núcleos, forma de línea, sensibilidad, dimensiones, peso, lock, pantalla, conectividad), gradientes, biblioteca de pulsos, paquetes de programa y accesorios.' },
      { titulo: '100e vs. 100PRO: what’s the difference?', url: 'https://www.nanalysis.com/nmready-blog/2020/1/16/100e-vs-100pro-whats-the-difference',
        tipo: 'Página', idioma: 'EN', fuente: 'Nanalysis', desc: 'Versión de un canal (¹H de rutina) frente a la multicanal (1D y 2D); opciones comunes: lock sin deuterio, control remoto y API.' },
      { titulo: 'Presentación del modelo de 100 MHz', url: 'https://www.nanalysis.com/nmready-blog/2019/8/21/introducingthe-newest-addition-to-our-family',
        tipo: 'Página', idioma: 'EN', fuente: 'Nanalysis', desc: 'Imán permanente de 2,35 T, patas antivibración, regulación térmica adicional y pantalla táctil externa.' },
      { titulo: 'Stability and benchtop NMR', url: 'https://www.nanalysis.com/nmready-blog/2015/5/25/stability-and-benchtop-nmr',
        tipo: 'Página', idioma: 'EN', fuente: 'Nanalysis', desc: 'Coeficiente de temperatura de los imanes de NdFeB y SmCo, imán a unos 30 °C y lock de frecuencia ágil.' },
      { titulo: 'How does the lock work?', url: 'https://www.nanalysis.com/nmready-blog/2021/4/26/how-does-the-lock-work',
        tipo: 'Página', idioma: 'EN', fuente: 'Nanalysis', desc: 'Señal de lock en dispersión y deriva típica del campo (1–10 Hz por hora).' },
      { titulo: 'Folleto Nanalysis 60 y 100 MHz (PDF)', url: 'https://www.nanalysis.com/s/250902_Nanalysis_60_100_Web_Brochure.pdf',
        tipo: 'PDF', idioma: 'EN', fuente: 'Nanalysis', desc: 'Folleto comercial con la especificación de los modelos de 60 y 100 MHz (enlazado desde la página de producto).' },
      { titulo: 'Patente EP2812901B1 · pieza polar para un conjunto de Halbach', url: 'https://patents.google.com/patent/EP2812901B1/en',
        tipo: 'Página', idioma: 'EN', fuente: 'Google Patents', desc: 'Patente de Nanalysis: imanes hexagonales en disposición de Halbach, piezas polares en la cavidad y varillas de shim.' },
    ],
  },
  {
    grupo: 'Laboratorios y distribuidores',
    items: [
      { titulo: 'NMR modelo 100PRO · Pontificia Universidad Javeriana', url: 'https://perfilesycapacidades.javeriana.edu.co/en/equipments/nmr-modelo-100pro/',
        tipo: 'Página', idioma: 'EN', fuente: 'Javeriana', desc: 'Equipo de RMN de sobremesa con imanes permanentes de tierras raras; tubos de 5 mm con 0,5–0,7 mL en disolvente deuterado.' },
      { titulo: 'NMReady-100PRO · ficha de distribuidor', url: 'https://gaiascience.com.sg/productdetails/nmready--100pro',
        tipo: 'Página', idioma: 'EN', fuente: 'Gaia Science', desc: 'Ficha de una versión anterior: lock interno de ¹H o ²H, configuraciones de dos núcleos y medidas sin pantalla.' },
    ],
  },
  {
    grupo: 'Fundamentos y material didáctico',
    items: [
      { titulo: 'Benchtop NMR spectrometer', url: 'https://en.wikipedia.org/wiki/Benchtop_nuclear_magnetic_resonance_spectrometer',
        tipo: 'Página', idioma: 'EN', fuente: 'Wikipedia', desc: 'Historia y fabricantes de los espectrómetros de sobremesa con imán permanente.' },
      { titulo: 'The Basics of NMR (J. P. Hornak)', url: 'https://www.cis.rit.edu/htbooks/nmr/',
        tipo: 'Página', idioma: 'EN', fuente: 'RIT', desc: 'Texto introductorio: espín, pulsos, FID, transformada de Fourier e instrumentación.' },
      { titulo: 'NMR Info/Data (colección de H. Reich)', url: 'https://organicchemistrydata.org/hansreich/resources/nmr/',
        tipo: 'Página', idioma: 'EN', fuente: 'ACS Div. Org. Chem.', desc: 'Desplazamientos químicos, acoplamientos, sistemas AA′BB′ y efectos de segundo orden, APT, DEPT y HSQC.' },
    ],
  },
];
