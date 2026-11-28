// Recursos de consulta del Bruker AVANCE NEO 600 con CryoProbe Prodigy y de la RMN de ¹³C. Enlaces abiertos y comprobados (nov. 2026).
export const RECURSOS = [
  {
    grupo: 'Documentación oficial del fabricante',
    items: [
      { titulo: 'CryoProbe Prodigy · página de producto', url: 'https://www.bruker.com/en/products-and-solutions/mr/nmr/cryoprobes/CryoProbe-Prodigy.html',
        tipo: 'Página', idioma: 'EN', fuente: 'Bruker', desc: 'Bobinas y preamplificadores enfriados con nitrógeno, ganancia de 2 a 3 veces, versiones BBO, BBI y TCI, accesorio Nonstop.' },
      { titulo: 'CryoProbes de doble resonancia (DCH, DUL, DUX)', url: 'https://www.bruker.com/en/products-and-solutions/mr/nmr/cryoprobes/Double-Resonance-Probes.html',
        tipo: 'Página', idioma: 'EN', fuente: 'Bruker', desc: 'Criosondas con la bobina interior optimizada para el ¹³C y la exterior para desacoplar ¹H.' },
      { titulo: 'Imanes Ascend · página de producto', url: 'https://www.bruker.com/en/products-and-solutions/mr/nmr/ascend-nmr-magnets.html',
        tipo: 'Página', idioma: 'EN', fuente: 'Bruker', desc: 'Bore estándar de 54 mm, de 300 MHz a 1,2 GHz, superconductores NbTi y Nb₃Sn, baño de helio a 4,2 K.' },
      { titulo: 'Consolas AVANCE NEO', url: 'https://www.bruker.com/neo',
        tipo: 'Página', idioma: 'EN', fuente: 'Bruker', desc: 'Armarios Onebay, Twobay y Nanobay, transceptor TRX1200 por canal y servidor de adquisición.' },
      { titulo: 'SampleCase · cambiador de muestras', url: 'https://www.bruker.com/en/products-and-solutions/mr/nmr/nmr-automation/SampleCase.html',
        tipo: 'Página', idioma: 'EN', fuente: 'Bruker', desc: '24 o 60 posiciones para imanes apantallados de bore estándar; versiones calefactada y refrigerada.' },
      { titulo: 'Consumo de helio de los imanes Ascend', url: 'https://www.news-medical.net/Advanced-magnet-technology-Ascend-NMR-magnets',
        tipo: 'Página', idioma: 'EN', fuente: 'News-Medical / Bruker', desc: 'Tabla de consumos típicos de helio de los imanes de bore estándar (600 MHz: 16 mL/h).' },
    ],
  },
  {
    grupo: 'Laboratorios universitarios con criosonda Prodigy',
    items: [
      { titulo: 'NEO 600 MHz con Prodigy · University of Delaware', url: 'https://sites.udel.edu/nmr/instrumentation/aviii600/',
        tipo: 'Página', idioma: 'EN', fuente: 'U. Delaware', desc: 'Prodigy BBO de 5 mm y SampleCase; S/R de 2 a 3 veces la de una sonda convencional; ¹³C largos en la cola nocturna.' },
      { titulo: 'What is a cryoprobe? · Cornell University', url: 'https://nmr.chem.cornell.edu/nmr-instrumentation/what-is-a-cryoprobe',
        tipo: 'Página', idioma: 'EN', fuente: 'Cornell', desc: 'Criosondas Prodigy a 83 K, la muestra a temperatura ambiente y el mismo espectro en 1/4 a 1/9 del tiempo.' },
      { titulo: 'New Cryo-Probe on the NEO600 · University of Pennsylvania', url: 'https://web.sas.upenn.edu/nmr-lab/?p=107',
        tipo: 'Página', idioma: 'EN', fuente: 'U. Pennsylvania', desc: 'Actualización de un NEO 600 con una Prodigy BBO y un cambiador de 24 muestras.' },
      { titulo: 'Bruker CryoProbe Prodigy · Ohio State University', url: 'https://u.osu.edu/cbcnmr/?p=449',
        tipo: 'Página', idioma: 'EN', fuente: 'Ohio State', desc: 'Bobinas y preamplificadores enfriados con nitrógeno evaporado y aislados por vacío de la muestra.' },
    ],
  },
  {
    grupo: 'Fundamentos de la RMN de ¹³C',
    items: [
      { titulo: 'Coupling constants · Duke NMR Center', url: 'https://sites.duke.edu/nmrcenter/coupling-constants/',
        tipo: 'Página', idioma: 'EN', fuente: 'Duke', desc: 'Intervalos típicos de ¹J(C,H): alifáticos, C–O, alquenos, aromáticos y alquinos.' },
      { titulo: 'NMR Info/Data (colección de H. Reich)', url: 'https://organicchemistrydata.org/hansreich/resources/nmr/',
        tipo: 'Página', idioma: 'EN', fuente: 'ACS Div. Org. Chem.', desc: 'Desplazamientos químicos de ¹³C, DEPT, NOE y espectros comentados.' },
      { titulo: 'The Basics of NMR (J. P. Hornak)', url: 'https://www.cis.rit.edu/htbooks/nmr/',
        tipo: 'Página', idioma: 'EN', fuente: 'RIT', desc: 'Texto introductorio: espín, pulsos, FID, transformada de Fourier e instrumentación.' },
    ],
  },
];
