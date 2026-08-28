import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';
import { MARCA, SABORES } from '../dados.js';

/* ============================================================
   02 · A CAPA

   A lata é o assunto. Tudo o mais — tipo, tarja, apoio — é moldura.

   Isto é a terceira versão desta seção, e as duas anteriores erraram
   pelo mesmo motivo: sem o produto, elas tentavam substituí-lo — uma com
   uma silhueta em CSS, outra com um cilindro de rótulo inventado. Com o
   modelo real em mãos, a composição inverte: o objeto ocupa o centro e a
   tipografia recua para o papel de legenda.

   A manchete é partida ao meio de propósito. `DESPERTE` acima da lata e
   `A FERA` abaixo: a lata fica DENTRO da frase, não ao lado dela.
   ============================================================ */

export default function Capa() {
  const root = useRef(null);
  const palco = useRef(null);
  const cena = useRef(null);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    let vivo = true;
    let c = null;

    import('../lib/cena.js')
      .then(({ montarCena }) => montarCena(palco.current, { acento: SABORES[0].acento }))
      .then((r) => {
        if (!vivo) return r?.destruir();
        if (!r) return;
        c = r;
        cena.current = r;
        setPronto(true);
      })
      .catch(() => {
        /* sem cena a capa continua: tipo e tarja sustentam a seção */
      });

    return () => {
      vivo = false;
      c?.destruir();
      cena.current = null;
    };
  }, []);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      gsap
        .timeline({ delay: 2.15 })
        .from('.cp-linha span', { yPercent: 110, duration: 1, ease: 'power3.out', stagger: 0.12 })
        .from('.cp-apoio', { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.07 }, '-=0.5');

      /* a rolagem dirige a câmera: a lata sobe e se afasta enquanto a
         manchete escorre por cima — uma variável só, lida pela cena */
      gsap.to(
        { p: 0 },
        {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
          onUpdate() {
            cena.current?.setRolagem(this.targets()[0].p);
          },
        }
      );

      const alvo = root.current;
      const mover = (e) => {
        const r = alvo.getBoundingClientRect();
        cena.current?.setAlvo(
          (e.clientX - r.left) / r.width - 0.5,
          (e.clientY - r.top) / r.height - 0.5
        );
      };
      const sair = () => cena.current?.solta();
      if (window.matchMedia('(pointer: fine)').matches) {
        alvo.addEventListener('mousemove', mover);
        alvo.addEventListener('mouseleave', sair);
      }
      return () => {
        alvo.removeEventListener('mousemove', mover);
        alvo.removeEventListener('mouseleave', sair);
      };
    },
    { scope: root }
  );

  return (
    <section className="cp" id="topo" ref={root} data-pronto={pronto ? '1' : '0'}>
      <div className="cp-palco" ref={palco} aria-hidden="true" />

      <h1 className="titulo cp-h1">
        <span className="cp-linha cp-linha--alto">
          <span>desperte</span>
        </span>
        <span className="cp-linha cp-linha--baixo">
          <span>a fera</span>
        </span>
      </h1>

      <p className="cp-esq cp-apoio">{MARCA.tagline}</p>

      <div className="cp-dir cp-apoio">
        <p className="cp-num">160</p>
        <p className="cp-num-r">mg de cafeína · 473 ml</p>
      </div>

      <a className="cp-desce cp-apoio" href="#sabores" aria-label="Ir para os sabores">
        <span />
        role
      </a>
    </section>
  );
}
