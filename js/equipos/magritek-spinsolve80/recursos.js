// Recursos de consulta del Magritek Spinsolve 80 y de la RMN de sobremesa. Enlaces abiertos y comprobados (nov. 2026).
export const RECURSOS = [
  {
    grupo: 'Documentación oficial del fabricante',
    items: [
      { titulo: 'Spinsolve 80 MHz · página de producto', url: 'https://magritek.com/products/benchtop-nmr-spectrometer-spinsolve/spinsolve-80/',
        tipo: 'Página', idioma: 'EN', fuente: 'Magritek', desc: 'Frecuencia, resolución (estándar y ULTRA), sensibilidad, lock externo, dimensiones, peso, campo disperso y ejemplos de seguimiento de reacciones.' },
      { titulo: 'Familia Spinsolve', url: 'https://magritek.com/products/benchtop-nmr-spectrometer-spinsolve/',
        tipo: 'Página', idioma: 'EN', fuente: 'Magritek', desc: 'Comparativa de los modelos de 60 a 100 MHz, consumo, temperatura de trabajo, núcleos, gradientes y fotografías.' },
      { titulo: 'Spinsolve ULTRA', url: 'https://magritek.com/products/benchtop-nmr-spectrometer-spinsolve/addons/spinsolve-ultra/',
        tipo: 'Página', idioma: 'EN', fuente: 'Magritek', desc: 'Imanes Halbach de alta homogeneidad, criterio de anchura de línea y supresión del disolvente en agua.' },
      { titulo: 'Opciones multinúcleo', url: 'https://magritek.com/products/benchtop-nmr-spectrometer-spinsolve/addons/multinuclear-options/',
        tipo: 'Página', idioma: 'EN', fuente: 'Magritek', desc: 'Segundo canal para ¹³C y otros núcleos, desacoplamiento de ¹H y ¹⁹F, DEPT, HSQC y HMBC.' },
      { titulo: 'Accesorios del Spinsolve', url: 'https://magritek.com/products/benchtop-nmr-spectrometer-spinsolve/addons/',
        tipo: 'Página', idioma: 'EN', fuente: 'Magritek', desc: 'Cambiador de muestras, kit de seguimiento de reacciones, control de temperatura, gradientes de difusión y programas.' },
      { titulo: 'Control de temperatura del Spinsolve', url: 'https://spectroscopyeurope.com/node/6224',
        tipo: 'Página', idioma: 'EN', fuente: 'Spectroscopy Europe', desc: 'Nota de Magritek: la temperatura de la muestra se regula ajustando la del imán, sin flujo de gas.' },
    ],
    },
  {
    grupo: 'Laboratorios universitarios',
    items: [
      { titulo: 'Spinsolve 80 MHz Carbon Ultra · Universidad Complutense de Madrid', url: 'https://cai.ucm.es/en/chemical-technologies/magnetic-resonance/facilities/spinsolve-80mhz-carbon-ultra/258/',
        tipo: 'Página', idioma: 'EN', fuente: 'CAI UCM', desc: '¹H, ¹³C y ¹⁹F sin disolventes deuterados, celda de flujo para cinéticas y cambiador de 20 muestras.' },
    ],
  },
  {
    grupo: 'Fundamentos y material didáctico',
    items: [
      { titulo: 'Benchtop NMR spectrometer', url: 'https://en.wikipedia.org/wiki/Benchtop_nuclear_magnetic_resonance_spectrometer',
        tipo: 'Página', idioma: 'EN', fuente: 'Wikipedia', desc: 'Historia y fabricantes de los espectrómetros de sobremesa con imán permanente.' },
      { titulo: 'Campos estables con imanes permanentes (Danieli et al., 2013)', url: 'https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.110.180801',
        tipo: 'Página', idioma: 'EN', fuente: 'Phys. Rev. Lett.', desc: 'Compensación de la deriva térmica de un imán de Halbach dipolar combinando materiales con distinto coeficiente de temperatura.' },
      { titulo: 'The Basics of NMR (J. P. Hornak)', url: 'https://www.cis.rit.edu/htbooks/nmr/',
        tipo: 'Página', idioma: 'EN', fuente: 'RIT', desc: 'Texto introductorio: espín, pulsos, FID, transformada de Fourier e instrumentación.' },
      { titulo: 'NMR Info/Data (colección de H. Reich)', url: 'https://organicchemistrydata.org/hansreich/resources/nmr/',
        tipo: 'Página', idioma: 'EN', fuente: 'ACS Div. Org. Chem.', desc: 'Desplazamientos químicos, acoplamientos, sistemas de espines y efectos de segundo orden.' },
    ],
  },
];
