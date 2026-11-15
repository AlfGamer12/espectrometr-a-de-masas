// Autores del sitio: se muestran al pie de la portada y en «Información del modelo» de cada visor.
export const AUTORES = [
  'alfonsormoreno@mail.uniatlantico.edu.co',
  'jssilvera@mail.uniatlantico.edu.co',
  'robertocpolo@mail.uniatlantico.edu.co',
];

/** Bloque HTML con los autores y sus enlaces de correo. */
export function creditosHTML() {
  return `<div class="autores"><span class="autores-t">Elaborado por</span>
    ${AUTORES.map((c) => `<a href="mailto:${c}">${c}</a>`).join('')}
    <span class="autores-u">Universidad del Atlántico</span></div>`;
}
