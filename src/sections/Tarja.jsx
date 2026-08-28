import { TARJA } from "../dados.js";

/* A tarja de frases. Duas metades idênticas e a animação até -50%: no
   corte, a segunda está exatamente onde a primeira começou, então o laço
   não tem emenda.

   Cada metade repete a lista três vezes porque METADE PRECISA SER MAIS
   LARGA QUE A TELA — cinco frases davam ~1200px, e em 1512 sobrava um vão
   à direita no meio do percurso. O espaçamento vive no padding do item,
   nunca em `gap` no trilho: `gap` entre 2n itens soma um intervalo a mais
   do que uma metade tem, e o laço sai do lugar por essa fração. */
const VOLTAS = 3;

const metade = (chave) => (
  <span key={chave}>
    {Array.from({ length: VOLTAS }).map((_, v) =>
      TARJA.map((t) => (
        <b key={`${chave}-${v}-${t}`}>
          {t}
          <i aria-hidden="true">/</i>
        </b>
      )),
    )}
  </span>
);

export default function Tarja() {
  return (
    <div className="tj" role="complementary" aria-label="Frases da marca">
      <div className="tj-trilho">
        {metade("a")}
        <span aria-hidden="true">{metade("b").props.children}</span>
      </div>
    </div>
  );
}
