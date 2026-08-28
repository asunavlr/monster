import { useRef } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';

/* ============================================================
   03 · O CORTE

   Uma faixa diagonal de verde atravessa a seção. O tipo atravessa com
   ela e TROCA DE COR na divisa: preto do lado verde, verde do lado
   preto. Nada se sobrepõe — é a mesma palavra, cortada.

   Por que assim, depois de duas tentativas descartadas:

   · O bloco verde de tela cheia (direção D) transformava o acento em
     superfície. Aqui a mesma cor ocupa um terço da tela na diagonal, e
     volta a ser corte.
   · A linha do tempo presa contava uma história que a página não precisa
     contar neste ponto — logo depois do herói, o leitor quer ver o
     produto, não ler um roteiro de quatro atos.

   A troca de cor na divisa é feita com DUAS cópias do mesmo texto, cada
   uma recortada pela sua metade. É o único jeito que funciona em todos
   os navegadores: `background-clip` com gradiente falha no meio do
   glifo, e `mix-blend-mode` muda a cor mas não a controla.
   ============================================================ */

const FRASE = 'a garra corta';

export default function Corte() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      /* a faixa cresce da diagonal conforme a seção entra: ela não
         aparece pronta, ela CORTA a tela */
      gsap.fromTo(
        '.co-faixa',
        { clipPath: 'polygon(0 100%, 0 100%, 0 100%, 0 100%)' },
        {
          clipPath: 'polygon(0 100%, 100% 0, 100% 34%, 0 100%)',
          duration: 1.1,
          ease: 'power4.out',
          scrollTrigger: { trigger: root.current, start: 'top 70%', once: true },
        }
      );

      gsap.from('.co-linha span', {
        yPercent: 110,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.06,
        scrollTrigger: { trigger: root.current, start: 'top 70%', once: true },
      });

      /* o texto de apoio desliza no eixo contrário ao da faixa: é o que
         faz a diagonal parecer um corte e não uma listra */
      gsap.fromTo(
        '.co-apoio',
        { x: 40, autoAlpha: 0 },
        {
          x: 0,
          autoAlpha: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: root.current, start: 'top 62%', once: true },
        }
      );
    },
    { scope: root }
  );

  return (
    <section className="co" ref={root} aria-labelledby="co-t">
      <div className="co-faixa" aria-hidden="true" />

      {/* a palavra em duas cópias: a de baixo em verde, a de cima em
          preto e recortada pela faixa */}
      <h2 className="co-tipo" id="co-t">
        <span className="co-linha co-linha--base">
          <span>{FRASE}</span>
        </span>
        <span className="co-linha co-linha--corte" aria-hidden="true">
          <span>{FRASE}</span>
        </span>
      </h2>

      <p className="co-apoio">
        Não é sobre a lata — é sobre a hora. Três da manhã, o último set, a
        volta que decide. A marca nasceu onde ninguém desacelera, e é ali que
        ela continua morando.
      </p>
    </section>
  );
}
