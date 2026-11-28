// Animaciones 2D «Cómo funciona» del equipo nanalysis-100pro: id de componente (o clave usada en el recorrido) → escena de
// js/anim2d/escenas y sus parámetros. Las escenas nanalysis-* son propias de este equipo; las rmn-* se comparten con los demás equipos
// de RMN (no se usan rmn-iman ni las spinsolve-*, que describen un imán superconductor o el lock externo del Spinsolve).
const ESPIN = { anim: 'rmn-espin', titulo: 'Espines nucleares en un campo de 2,35 T', p: { B: 2.35 } };
const IMAN = { anim: 'nanalysis-iman', titulo: 'Imán de Halbach con piezas polares', p: { mhz: 100 } };
const LOCK = { anim: 'nanalysis-lock', titulo: 'Temperatura del imán y lock interno de ²H', p: { mhz: 100 } };
const PULSO = { anim: 'rmn-pulso', titulo: 'Pulso de 90° y señal en la bobina', p: { mhz: 100 } };
const FID = { anim: 'rmn-fid-fourier', titulo: 'Del FID al espectro' };
const DESPL = { anim: 'rmn-desplazamiento', titulo: 'Apantallamiento y desplazamiento químico', p: { mhz: 100 } };
const ACOP = { anim: 'rmn-acoplamiento', titulo: 'Acoplamiento J y regla n + 1', p: { J: 7.1, mhz: 100 } };
const SEGUNDO = { anim: 'rmn-segundo-orden', titulo: 'Efectos de segundo orden: de AX a AB', p: { J: 8 } };
const DESAC = { anim: 'rmn-desacoplamiento', titulo: 'Desacoplamiento de ¹H y NOE en el ¹³C', p: { mhz: 25.1 } };
const DEPT = { anim: 'rmn-dept', titulo: 'DEPT: CH, CH₂ y CH₃' };
const APT = { anim: 'nanalysis-apt', titulo: 'APT: el eco que separa C, CH, CH₂ y CH₃', p: { mhz: 25.1 } };
const HSQC = { anim: 'nanalysis-hsqc', titulo: 'Cómo se construye un mapa HSQC' };
const SENS = { anim: 'rmn-c13-sensibilidad', titulo: 'Por qué el ¹³C es poco sensible' };
const INTEG = { anim: 'rmn-integracion', titulo: 'Integración de las señales' };

export const ANIMACIONES = {
  iman: IMAN,
  polos: IMAN,
  shims: IMAN,
  carcasa_termica: LOCK,
  calefactor: LOCK,
  sensor: LOCK,
  control_temp: LOCK,
  lock: LOCK,
  sonda: PULSO,
  bobina_rf: PULSO,
  sintonia: PULSO,
  gradientes: HSQC,
  transmisor: DESAC,
  receptor: FID,
  digitalizador: FID,
  muestra: DESPL,
  guia: DESPL,
  carcasa: ESPIN,
  tapa: ESPIN,
  pantalla: INTEG,
  // claves usadas solo por el recorrido
  acoplamiento: ACOP,
  segundo_orden: SEGUNDO,
  dept: DEPT,
  apt: APT,
  hsqc: HSQC,
  sensibilidad_c13: SENS,
  integracion: INTEG,
};
