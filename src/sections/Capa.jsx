import { useRef } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';
import { MARCA, SABORES } from '../dados.js';
import Lata from './Lata.jsx';
import MarqueeDiagonal from '../components/ui/marquee-diagonal.jsx';

/* ============================================================
   02 · A CAPA — a parede de tipo

   A manchete ocupa a tela e a LATA ATRAVESSA as letras. O produto não
   ilustra o texto: ele o interrompe. É o gesto que separa esta página
   de um catálogo, e a razão de a segunda linha ser vazada — o contorno
   deixa a lata aparecer por dentro da palavra.

   A lata vem depois do tipo no documento; é a ordem que a põe por cima,
   sem z-index disputando.

   O FUNDO é um marquee diagonal (port do 21st.dev) com blocos de sabor
   correndo em cinco fileiras de velocidades diferentes. Ele resolve o
   problema real desta peça: sem fotografia, a página estava parada, e
   tipo sozinho não sustenta uma capa de energético. A diferença de
   velocidade entre as fileiras é o que dá profundidade — não é
   decoração, é a camada de fundo que faltava.

   Não há 3D aqui. Havia, e saiu: sem a arte real do produto, uma lata
   renderizada inventa o rótulo — e numa peça de marca isso é pior do
   que uma silhueta assumida. Saiu junto ~185KB de three.js da primeira
   dobra.
   ============================================================ */

/* os blocos do fundo: um por sabor, mais os territórios da marca. Cor,
   número e palavra — nada que dependa de foto. */
const BLOCOS = [
  ...SABORES.map((s, i) => ({ cor: s.acento, num: String(i + 1).padStart(2, '0'), nome: s.nome })),
  { cor: '#a6ff00', num: '160', nome: 'mg cafeína' },
  { cor: '#ffffff', num: '473', nome: 'ml' },
];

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
      <MarqueeDiagonal className="cp-fundo" itens={BLOCOS} />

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
