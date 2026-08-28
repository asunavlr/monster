import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';
import { MARCA, SABORES } from '../dados.js';
import Garra from './Garra.jsx';

/* ============================================================
   02 · A CAPA

   Tipo em corpo de outdoor, a lata em 3D ao lado e a garra atravessando
   as letras. A garra vem DEPOIS do tipo no documento: é a ordem que a
   põe por cima, sem z-index disputando.

   O 3D não sobe no celular. São ~185KB de three mais um contexto WebGL
   para um objeto decorativo; num aparelho com dados móveis isso atrasa a
   primeira dobra. No lugar entra a silhueta em CSS, que é leve e não
   deixa buraco.
   ============================================================ */

export default function Capa() {
  const root = useRef(null);
  const palco = useRef(null);
  const cena = useRef(null);
  const [tem3d, setTem3d] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(max-width: 900px)').matches) return () => {};

    let vivo = true;
    let c = null;
    import('../lib/lata3d.js')
      .then(({ montarLata }) => montarLata(palco.current, SABORES[0].acento))
      .then((l) => {
        if (!vivo) return l?.destruir();
        if (!l) return;
        c = l;
        cena.current = l;
        setTem3d(true);
      })
      .catch(() => {
        /* sem 3D a página segue: a capa não depende do efeito */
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

      gsap.from('.cp-linha span', {
        yPercent: 108,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.08,
        delay: 2.2,
      });
      gsap.from('.cp-apoio', {
        autoAlpha: 0,
        y: 14,
        duration: 0.7,
        stagger: 0.08,
        delay: 2.7,
      });

      /* a garra corta a manchete quando a página assenta: entra pelo
         topo e para, como um golpe — não como um objeto que desliza */
      gsap.fromTo(
        '.cp-corte',
        { yPercent: -120, autoAlpha: 0, rotate: -14 },
        { yPercent: 0, autoAlpha: 1, rotate: -8, duration: 0.5, ease: 'power4.in', delay: 3 }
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
    <section className="cp" id="topo" ref={root}>
      <div className="cp-texto">
        <p className="rotulo cp-apoio">{MARCA.tagline}</p>

        <h1 className="titulo cp-h1">
          {['unleash', 'the beast'].map((l) => (
            <span className="cp-linha" key={l}>
              <span>{l}</span>
            </span>
          ))}
        </h1>

        {/* depois do tipo no documento = por cima dele na tela */}
        <Garra className="cp-corte" cor="var(--acento)" />

        <p className="cp-sub cp-apoio">
          160 mg de cafeína, taurina e ginseng em 473 ml. A lata que virou
          identidade de quem trabalha, joga e corre quando o resto dorme.
        </p>

        <div className="cp-acoes cp-apoio">
          <a className="btn" href="#sabores">
            ver os sabores
          </a>
          <a className="btn vazio" href="#onde">
            onde encontrar
          </a>
        </div>
      </div>

      <figure className="cp-lata" data-3d={tem3d ? '1' : '0'}>
        <span className="cp-halo" aria-hidden="true" />
        <div className="cp-palco" ref={palco} />
        {/* reserva: sai do documento quando o 3D assume, em vez de ficar
            invisível — elemento com opacidade 0 continua sendo elemento */}
        {!tem3d && <span className="cp-silhueta" aria-hidden="true" />}
      </figure>
    </section>
  );
}
