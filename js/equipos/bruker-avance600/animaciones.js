// Animaciones 2D «Cómo funciona» del equipo bruker-avance600: id de componente → escena de js/anim2d/escenas y sus parámetros.
// Los componentes que no aparecen aquí no tienen animación propia.
const ESPIN = { anim: 'rmn-espin', titulo: 'Espines nucleares en un campo de 14,1 T', p: { B: 14.1 } };
const SENS = { anim: 'rmn-c13-sensibilidad', titulo: 'Por qué el ¹³C da tan poca señal' };
const SONDA = { anim: 'crio-sonda', titulo: 'Bobinas frías, muestra caliente' };
const RUIDO = { anim: 'crio-ruido', titulo: 'Ruido térmico: por qué se enfría la sonda' };
const TIEMPO = { anim: 'crio-tiempo', titulo: 'Ganancia de S/R y ahorro de tiempo', p: { horas: 8 } };
const DESAC = { anim: 'rmn-desacoplamiento', titulo: 'Desacoplamiento de ¹H y NOE', p: { mhz: 150.9 } };
const DEPT = { anim: 'rmn-dept', titulo: 'DEPT: CH, CH₂ y CH₃' };
const FT = { anim: 'rmn-fid-fourier', titulo: 'Del FID al espectro' };

export const ANIMACIONES = {
  iman: ESPIN,
  lock: ESPIN,
  muestra: SENS,
  sonda: SONDA,
  bobina_rf: SONDA,
  crio_vacio: SONDA,
  inserto_vt: SONDA,
  intercambiador: SONDA,
  dewar_n2: SONDA,
  linea_transferencia: SONDA,
  preamp_frio: RUIDO,
  unidad_prodigy: RUIDO,
  sintonia: RUIDO,
  estacion: TIEMPO,
  servidor: FT,
  amplificadores: DESAC,
  transceptores: DEPT,
};
