import { ONDE } from '../dados.js';

/* ============================================================
   07 · ONDE ENCONTRAR

   Não é carrinho, é localizador — e essa diferença muda o desenho.
   A Monster vende em varejo; uma landing com botão "comprar" que leva a
   lugar nenhum promete o que a marca não entrega neste canal.

   O CTA honesto aqui é o mapa. Enquanto não houver localizador de
   verdade, o botão diz o que faz: procurar perto de você.
   ============================================================ */

export default function Onde() {
  return (
    <section className="on" id="onde">
      <header className="on-topo">
        <p className="rotulo">07 · onde encontrar</p>
        <h2 className="titulo">
          está <span className="destaque">perto</span> de você
        </h2>
      </header>

      <ul className="on-lista">
        {ONDE.map((o) => (
          <li key={o.t}>
            <b>{o.t}</b>
            <span>{o.d}</span>
          </li>
        ))}
      </ul>

      <div className="on-acoes">
        <a
          className="btn"
          href="https://www.google.com/maps/search/monster+energy+perto+de+mim"
          target="_blank"
          rel="noopener"
        >
          procurar perto de mim
        </a>
        <p className="on-nota">
          Abre uma busca no mapa. Um localizador próprio entraria aqui com o
          estoque real das redes parceiras.
        </p>
      </div>
    </section>
  );
}
