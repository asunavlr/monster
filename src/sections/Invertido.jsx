import { INVERTIDO } from "../dados.js";

/* ============================================================
   03 · A INVERSÃO

   O sistema vira do avesso: verde é superfície, preto é tinta. Entra
   UMA vez na página, e é a única seção assim.

   ESTA SEÇÃO NÃO ANIMA NADA. E é decisão, não esquecimento.

   Ela tinha o título entrando palavra a palavra, cada uma numa persiana
   de `overflow: hidden`, mais os blocos subindo e a textura andando com
   a rolagem. Travava a página ao entrar, e a causa é o tamanho: o título
   chega a 9rem, então cada palavra é uma superfície enorme que o
   navegador precisa rasterizar e transformar em camada — quatro delas,
   dentro do orçamento de um quadro, no exato instante em que a seção
   aparece.

   Tentei consertar promovendo as camadas antes com `will-change` e
   juntando os gatilhos num só. Melhorou e continuou travando, porque o
   custo não era o AGENDAMENTO, era o tamanho da coisa animada.

   O que se perde: quase nada. Esta seção já é o maior gesto da página —
   a única tela onde a cor inverte. Ela não precisa de entrada; a
   inversão É a entrada. O que se ganha é a rolagem lisa no meio do
   documento, que vale mais do que quatro palavras subindo.

   Se um dia isto voltar, a saída não é animar o tipo grande: é animar
   um RETÂNGULO por cima dele (uma faixa verde que desliza e o descobre),
   porque uma cor chapada é barata de compor e o texto fica parado.
   ============================================================ */

export default function Invertido() {
  return (
    <section className="iv" aria-labelledby="iv-t">
      {/* a textura: faixas diagonais na cor do próprio fundo, estáticas.
          Andavam com a rolagem e era mais um custo por quadro na mesma
          seção que já engasgava. */}
      <span className="iv-agua" aria-hidden="true" />

      <div className="iv-topo">
        <h2 className="iv-titulo" id="iv-t">
          {INVERTIDO.titulo}
        </h2>
        <p className="iv-frase">{INVERTIDO.linha}</p>
      </div>

      <ol className="iv-blocos">
        {INVERTIDO.blocos.map((b) => (
          <li className="iv-bloco" key={b.n}>
            <p className="iv-num">{b.n}</p>
            <h3>{b.t}</h3>
            <p className="iv-desc">{b.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
