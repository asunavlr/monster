import { useRef } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';
import { MARCA } from '../dados.js';
import Lata from './Lata.jsx';

/* ============================================================
   02 · A CAPA — a parede de tipo

   A manchete ocupa a tela e a LATA ATRAVESSA as letras. O produto não
   ilustra o texto: ele o interrompe. É o gesto que separa esta página
   de um catálogo, e a razão de a segunda linha ser vazada — o contorno
   deixa a lata aparecer por dentro da palavra.

   A lata vem depois do tipo no documento; é a ordem que a põe por cima,
   sem z-index disputando.

   Não há 3D aqui. Havia, e saiu: sem a arte real do produto, uma lata
   renderizada inventa o rótulo — e numa peça de marca isso é pior do
   que uma silhueta assumida. Saiu junto ~185KB de three.js da primeira
   dobra.
   ============================================================ */

export default function Capa() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      const tl = gsap.timeline({ delay: 2.2 });

      tl.from('.cp-linha span', {
        yPercent: 108,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.1,
      })
        /* a lata entra DEPOIS da manchete assentar: ela interrompe algo
           que já existe, e interromper o vazio não é interromper */
        .from('.cp-lata', { yPercent: 8, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, '-=0.5')
        .from('.cp-apoio', { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.08 }, '-=0.4');

      /* paralaxe da lata na rolagem: ela sobe mais devagar que o tipo,
         então a manchete escorre por trás dela */
      gsap.fromTo(
        '.cp-lata',
        { yPercent: -4 },
        {
          yPercent: 10,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.8 },
        }
      );
    },
    { scope: root }
  );

  return (
    <section className="cp" id="topo" ref={root}>
      <h1 className="titulo cp-h1">
        <span className="cp-linha">
          <span>desperte</span>
        </span>
        <span className="cp-linha cp-vazada">
          <span>a fera</span>
        </span>
      </h1>

      {/* depois do tipo no documento = por cima dele na tela */}
      <Lata className="cp-lata" />

      <p className="cp-sub cp-apoio">
        A lata atravessa a manchete. O produto não ilustra o texto — ele o
        interrompe.
      </p>

      <div className="cp-acoes cp-apoio">
        <a className="btn" href="#sabores">
          ver os sabores
        </a>
      </div>

      <p className="cp-rodape cp-apoio">{MARCA.tagline}</p>
    </section>
  );
}
