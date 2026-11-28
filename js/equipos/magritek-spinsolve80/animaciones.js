// Animaciones 2D «Cómo funciona» del equipo magritek-spinsolve80: id de componente (o clave usada en el recorrido) → escena de
// js/anim2d/escenas y sus parámetros. Las escenas spinsolve-* son propias de este equipo; las rmn-* se comparten con el AVANCE 400.
const ESPIN = { anim: 'rmn-espin', titulo: 'Espines nucleares en un campo de 1,88 T', p: { B: 1.88 } };
const HALBACH = { anim: 'spinsolve-halbach', titulo: 'El imán de Halbach', p: { Br: 1.3, cociente: 4.24 } };
const TEMP = { anim: 'spinsolve-temperatura', titulo: 'Temperatura del imán y lock externo', p: { mhz: 80, alfa: -0.12 } };
const SONDA = { anim: 'spinsolve-sonda', titulo: 'La sonda en un campo horizontal', p: { mhz: 80 } };
const CAMPO = { anim: 'spinsolve-campo', titulo: '80 MHz frente a 400 MHz' };
const FID = { anim: 'rmn-fid-fourier', titulo: 'Del FID al espectro' };
const DESPL = { anim: 'rmn-desplazamiento', titulo: 'Apantallamiento y desplazamiento químico', p: { mhz: 80 } };
const ACOP = { anim: 'rmn-acoplamiento', titulo: 'Acoplamiento J y regla n + 1', p: { J: 7.1, mhz: 80 } };
const SEGUNDO = { anim: 'rmn-segundo-orden', titulo: 'Efectos de segundo orden: de AX a AB', p: { J: 8 } };
const DESAC = { anim: 'rmn-desacoplamiento', titulo: 'Desacoplamiento de ¹H y NOE en el ¹³C', p: { mhz: 20.1 } };
const DEPT = { anim: 'rmn-dept', titulo: 'DEPT: CH, CH₂ y CH₃' };
const SENS = { anim: 'rmn-c13-sensibilidad', titulo: 'Por qué el ¹³C es poco sensible' };
const INTEG = { anim: 'rmn-integracion', titulo: 'Integración de las señales' };

export const ANIMACIONES = {
  iman: HALBACH,
  blindaje: HALBACH,
  shims: HALBACH,
  carcasa_termica: TEMP,
  calefactor: TEMP,
  sensor: TEMP,
  control_temp: TEMP,
  lock: TEMP,
  sonda: SONDA,
  bobina_rf: SONDA,
  sintonia: SONDA,
  guia: SONDA,
  transmisor: DESAC,
  receptor: FID,
  digitalizador: FID,
  muestra: DESPL,
  carcasa: ESPIN,
  tapa: ESPIN,
  ordenador: CAMPO,
  // claves usadas solo por el recorrido
  acoplamiento: ACOP,
  segundo_orden: SEGUNDO,
  dept: DEPT,
  sensibilidad_c13: SENS,
  integracion: INTEG,
};
