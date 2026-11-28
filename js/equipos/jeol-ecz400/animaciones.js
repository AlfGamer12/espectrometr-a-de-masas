// Animaciones 2D «Cómo funciona» del equipo jeol-ecz400: id de componente → escena de js/anim2d/escenas y sus parámetros.
// Escenas propias: jeol-iman, jeol-hfx, jeol-desacoplo-f y jeol-hsqc. Los componentes que no aparecen aquí no tienen animación propia.
const ESPIN = { anim: 'rmn-espin', titulo: 'Espines nucleares en un campo de 9,39 T', p: { B: 9.39 } };
const IMAN = { anim: 'jeol-iman', titulo: 'El imán 400YH: un año de helio' };
const HFX = { anim: 'jeol-hfx', titulo: 'Conmutación de la bobina HF: sintonía simple y doble' };
const DESAC = { anim: 'jeol-desacoplo-f', titulo: 'Desacoplar el ¹⁹F con la misma bobina que observa el ¹H' };
const HSQC = { anim: 'jeol-hsqc', titulo: 'HSQC y HMBC: mapas que unen ¹H y ¹³C' };
const PULSO = { anim: 'rmn-pulso', titulo: 'Pulso de 90° y FID', p: { mhz: 400 } };
const FID = { anim: 'rmn-fid-fourier', titulo: 'Del FID al espectro', p: { grupos: [[4.43, 2, 'OCH₂'], [1.40, 3, 'CH₃']] } };
const DESPL = { anim: 'rmn-desplazamiento', titulo: 'Apantallamiento y desplazamiento químico', p: { mhz: 400 } };

export const ANIMACIONES = {
  iman: ESPIN,
  lock: ESPIN,
  bobina: IMAN,
  bobina_apant: IMAN,
  interruptor: IMAN,
  crioshims: IMAN,
  deposito_he: IMAN,
  deposito_n2: IMAN,
  escudos: IMAN,
  camara_vacio: IMAN,
  torretas: IMAN,
  sonda: HFX,
  conmutador: HFX,
  sintonia: HFX,
  motores: HFX,
  unidad_aux: HFX,
  bobina_rf: DESAC,
  sts: DESAC,
  preamplificador: FID,
  shims: FID,
  amplificadores: PULSO,
  gradiente: HSQC,
  amp_gradiente: HSQC,
  estacion: HSQC,
  muestra: DESPL,
  cuellos: IMAN,
};
