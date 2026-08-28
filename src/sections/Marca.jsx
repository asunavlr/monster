/* ============================================================
   A marca, em SVG.

   Três lâminas: largas na entrada, finas na saída. O que separa um corte
   de um risco é a variação de espessura — por isso cada lâmina é um
   caminho fechado com curva, não um traço de largura constante.

   DESENHO ORIGINAL desta peça. Chamava-se `Garra` e o nome estava
   errado: a garra é marca registrada da Monster, e nem ela nem os
   assets oficiais entram aqui. Se a peça virar conversa com a marca, é
   este componente que sai e o logo real entra — por isso ele é um
   componente só, usado em quatro lugares, e não um desenho espalhado.

   Caminho e não fonte: é o que permite escalar de 26px na barra a 96px
   no rodapé sem perder o afiado da ponta.
   ============================================================ */

export default function Marca({ className = '', cor = 'currentColor', ...rest }) {
  return (
    <svg
      className={`marca ${className}`}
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
