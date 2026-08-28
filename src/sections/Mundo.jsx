import { useRef } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';
import { MUNDO } from '../dados.js';
import Marca from './Marca.jsx';

/* ============================================================
   06 · O MUNDO MONSTER

   Faixa horizontal dirigida pela rolagem vertical: a página desce e os
   territórios andam para o lado. É o gesto que a marca usa em vídeo —
   travelling lateral — traduzido para o scroll.

   A seção é PRESA enquanto a faixa corre, e essa é a única pausa da
   página. Vale porque aqui a pausa É o conteúdo: sem ela, os quatro
   territórios virariam uma lista.

   No celular a faixa vira lista empilhada. Prender rolagem em telefone
   custa mais do que entrega, e o travelling não sobrevive a 360px.
   ============================================================ */

export default function Mundo() {
  const root = useRef(null);
  const trilho = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      if (window.matchMedia('(max-width: 900px)').matches) return;

      const faixa = trilho.current;
      /* o percurso é a largura que sobra, medida a cada refresh: fixar
         em px quebraria no resize e em qualquer mudança de fonte */
      const percurso = () => faixa.scrollWidth - faixa.parentElement.clientWidth;

      gsap.to(faixa, {
        x: () => -percurso(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${percurso()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
    },
    { scope: root }
  );

  return (
    <section className="mu" id="mundo" ref={root}>
      <div className="mu-janela">
        <div className="mu-trilho" ref={trilho}>
          <div className="mu-abre">
            <p className="rotulo">06 · o mundo monster</p>
            <h2 className="titulo">
              a marca <span className="destaque">mora</span> aqui
            </h2>
            <p className="mu-sub">
              A Monster não patrocina esses lugares. Ela nasceu dentro deles —
              e é por isso que o logo aparece antes do produto.
            </p>
          </div>

          {MUNDO.map((m, i) => (
            <article className="mu-card" key={m.id}>
              <Marca className="mu-marca-svg" cor="var(--acento)" />
              <p className="mu-num">{String(i + 1).padStart(2, '0')}</p>
              <h3>{m.t}</h3>
              <p>{m.d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
