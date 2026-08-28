import { useRef } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';

/* ============================================================
   03 · MANIFESTO — a quebra

   Aqui o sistema se inverte: verde é superfície, preto é o corte. É a
   direção D dos estudos, e ela entra EXATAMENTE uma vez na página.

   Isso não é economia de ideia, é o que a faz funcionar. Verde chapado
   em tela cheia, repetido, transforma a marca em qualquer energético;
   usado uma vez, no meio do percurso, ele é um susto — que é o efeito
   que a seção quer.

   Por isso ela também é curta: uma palavra, uma frase. Quebra de ritmo
   que ocupa muito tempo deixa de ser quebra e vira capítulo.
   ============================================================ */

export default function Manifesto() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      /* a palavra cresce um pouco enquanto a seção passa: o gesto é de
         zoom de câmera, não de entrada — ela já está lá quando chega */
      gsap.fromTo(
        '.mf-palavra',
        { scale: 0.94 },
        {
          scale: 1.06,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.9 },
        }
      );
      gsap.from('.mf-texto', {
        autoAlpha: 0,
        y: 18,
        duration: 0.7,
        scrollTrigger: { trigger: root.current, start: 'top 62%', once: true },
      });
    },
    { scope: root }
  );

  return (
    <section className="mf" ref={root} aria-labelledby="mf-t">
      <h2 className="mf-palavra" id="mf-t">
        fera
      </h2>

      <div className="mf-texto">
        <p>
          Não é sobre a lata. É sobre a hora — três da manhã, o último set, a
          volta que decide. A marca nasceu no lugar onde ninguém desacelera, e
          é ali que ela continua morando.
        </p>
      </div>
    </section>
  );
}
