/* ============================================================
   A garra, em SVG.

   Três lâminas: largas na entrada, finas na saída. O que separa um corte
   de um risco é a variação de espessura — por isso cada lâmina é um
   caminho fechado com curva, não um traço de largura constante.

   Fica num componente porque a garra reaparece em quatro lugares (capa,
   divisas, mundo, rodapé) e em tamanhos muito diferentes. Desenhá-la
   como caminho e não como fonte é o que permite escalar sem perder o
   afiado da ponta.
   ============================================================ */

export default function Garra({ className = '', cor = 'currentColor', ...rest }) {
  return (
    <svg
      className={`garra ${className}`}
      viewBox="0 0 120 200"
      fill={cor}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d="M8 0c6 62 12 108 26 200-2-84-6-140-10-200z" />
      <path d="M44 0c7 66 14 114 30 200-3-88-8-146-13-200z" />
      <path d="M84 0c8 70 15 118 34 200-4-92-9-152-15-200z" />
    </svg>
  );
}
