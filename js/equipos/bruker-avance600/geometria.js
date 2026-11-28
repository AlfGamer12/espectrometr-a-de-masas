// Geometría común del Bruker AVANCE NEO 600 con CryoProbe Prodigy (cm, mundo). Eje del imán vertical en x = z = 0; suelo en y = 0.
// Bruker no publica planos del criostato Ascend 600 ni de la criosonda: radios y alturas interiores son aproximados. El imán
// es más grande que el Ascend 400 de la instalación hermana y descansa sobre un soporte más alto, porque la criosonda (con su
// conexión para la línea de transferencia de nitrógeno) necesita más espacio bajo el imán.
// Las utilidades de torneado y de corte son las mismas del AVANCE NEO 400 (se importan, no se copian).
export { torno, tapas, vaso, anillo, lienzo, logoBruker, PHI0, PHIL } from '../bruker-avance400/geometria.js';

/** Criostato y centro magnético. */
export const MAG = {
  R: 38, Y0: 100, Y1: 226,         // vaso exterior (cámara de vacío): radio y alturas de la base y de la tapa (aprox.)
  YC: 160,                         // centro magnético (centro de la bobina y de las bobinas de RF)
  BORE: 2.7,                       // bore a temperatura ambiente: 54 mm de diámetro (standard bore)
};
/** Capas del criostato, de fuera adentro: [radio interior, radio exterior, y0, y1, espesor de pared]. */
export const CAPAS = {
  ovc: [MAG.BORE, MAG.R, MAG.Y0, MAG.Y1, 0.5],
  escudoN2: [3.5, 36.6, 103.4, 222.6, 0.2],     // pantalla a 77 K unida al depósito de nitrógeno
  depositoN2: [30.0, 36.0, 165, 222, 0.35],     // depósito anular de nitrógeno líquido (parte alta)
  escudoHe: [3.8, 29.4, 106, 219.6, 0.2],       // pantalla de radiación enfriada por el vapor de helio
  depositoHe: [4.2, 27.0, 108.5, 216.5, 0.4],   // depósito de helio líquido a 4,2 K
};
export const NIVEL = { He: 205, N2: 214 };
/** Bobina principal en dos secciones: interior de Nb₃Sn (campo más alto) y exterior de NbTi. Disposición aproximada. */
export const NB3SN = { ri: 5.4, ro: 8.0, y0: 132, y1: 188 };
export const NBTI = { ri: 8.3, ro: 12.0, y0: 136, y1: 184 };
export const BOBINA = { ri: NB3SN.ri, ro: NBTI.ro, y0: NB3SN.y0, y1: NB3SN.y1 };
export const APANT = { ri: 19.0, ro: 20.8, y0: 140, y1: 180 };
/** Cuellos de helio (2) y de nitrógeno (3): [x, z]. */
export const CUELLOS_HE = [[-13, -8], [-13, 8]];
export const CUELLOS_N2 = [[-16.5, -28.58], [-33, 0], [-16.5, 28.58]];
/** Inserciones del bore. */
export const SHIM = { ri: 2.05, ro: 2.6, y0: 93, y1: 215, brida: [8.5, 92, 94.4] };
/** CryoProbe: base (carcasa de vacío con los preamplificadores fríos), vástago y cabeza con las bobinas frías. */
export const SONDA = {
  r: 1.95, rIn: 1.75, yTallo: 86, yCab: 148, y1: 163.5,
  base: { w: 18, y0: 52, y1: 86, t: 0.8 },
};
export const BOB_RF = { r1: 0.40, h1: 1.8, r2: 0.60, h2: 2.3 };   // interior: canal X (¹³C); exterior: ¹H
export const INSERTO = { ri: 0.30, ro: 0.34, y0: 149, y1: SONDA.y1 }; // tubo caliente por el que sube el gas VT alrededor de la muestra
export const INTERC = { ri: 0.42, ro: 1.5, y0: 151, y1: 154 };       // intercambiador de calor (bloque frío de cobre)
export const SOPORTE_FRIO = { ri: 0.66, ro: 0.70, y0: 154, y1: 163 }; // soporte de las bobinas, unido al intercambiador
export const PLACA_FRIA = { x0: -8, x1: -1, z0: -8, z1: -1, y0: 62.5, y1: 63.5 }; // placa fría de los preamplificadores
export const TUBO = { r: 0.25, ri: 0.21, y0: 157.8, y1: 175.6, liq: [158.0, 162.0] };
export const SPINNER = { r: 1.25, y0: 164.3, y1: 168.3 };
export const ELEV = { ri: 1.6, ro: 1.95, y0: 168, y1: 234, turbina: [1.35, 164, 168], collar: [3.6, 228, 234] };
/** Soporte alto: disco bajo el imán y tres columnas con amortiguador. Ángulos medidos desde +z hacia +x. */
export const SOPORTE = { ri: 22, ro: 42, y0: 97, rPata: 36, ang: [100, 220, 340], pata: 10 };
export const pataXZ = (a) => [SOPORTE.rPata * Math.sin((a * Math.PI) / 180), SOPORTE.rPata * Math.cos((a * Math.PI) / 180)];
/** Recipiente de nitrógeno líquido de la Prodigy sobre su báscula, y unidad de control. */
export const DEWAR = { x: -74, z: 20, r: 23, y0: 7, y1: 104, cuello: 7, cabeza: [6, 110, 118] };
export const UNIDAD = { x0: -47, x1: -21, z0: 46, z1: 76, y0: 4, y1: 44 };
/** Consola AVANCE NEO de dos bahías (frontal hacia +z): armario, bahías y módulos [y0, y1]. */
export const CONS = { x0: 150, x1: 270, xm: 210, z0: -95, z1: -15, y0: 6, y1: 140, mz0: -85, mz1: -25,
  b1: [154, 206], b2: [214, 266] };
export const MODULOS = { fuente: [9, 26], transceptores: [28, 56], bsms: [58, 76], lock: [58, 76], vtu: [78, 90], servidor: [92, 104],
  amplificadores: [9, 52] };
/** Mesa del puesto de control, ordenador y su conector de red (cara trasera, −z). */
export const MESA = { x0: -215, x1: -110, z0: 60, z1: 125, y: 74 };
export const PC = { x: -126, y: 23.5, z: 82, w: 18, h: 44, d: 32 };
export const PC_RED = [PC.x + 4, 34, PC.z - PC.d / 2 - 1.2];
