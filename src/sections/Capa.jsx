import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';
import { SABORES } from '../dados.js';

/* ============================================================
   02 · A CAPA

   A lata gira no centro, trocando de sabor sozinha. A palavra de fundo
   fica ATRÁS dela; a manchete, na frente. Três planos, três velocidades
   de paralaxe — é a diferença entre eles que o olho lê como espaço.

   SOBRE A COPY, terceira tentativa. As duas anteriores erraram de jeitos
   opostos: "desperte a fera" era o slogan traduzido, que não diz nada; e
   "três da manhã / é só o começo" era frase de campanha genérica — serve
   para energético, café, academia, qualquer coisa.

   Esta versão não tenta ser poética. Ela diz o QUE É e para QUEM, que é
   o trabalho de um herói de produto: o nome, o número que importa e a
   ocasião. O resto da página tem espaço para o discurso.

   COMPOSIÇÃO: a manchete saiu de cima da lata e foi para a coluna
   esquerda. Texto centralizado sobre o objeto disputava com ele e
   perdia — sobre uma lata preta, tipo branco fica ilegível justo no
   meio, que é onde a lata é mais escura.
   ============================================================ */

export default function Capa() {
  const root = useRef(null);
  const palco = useRef(null);
  const cena = useRef(null);
  const [pronto, setPronto] = useState(false);

  const sabor = SABORES[0];

  useEffect(() => {
    let vivo = true;
    let c = null;
    let parar = null;

    import('../lib/cena.js')
      .then(({ montarCena }) =>
        montarCena(palco.current, { sabores: SABORES })
      )
      .then((r) => {
        if (!vivo) return r?.destruir();
        if (!r) return;
        c = r;
        cena.current = r;
        setPronto(true);
        if (prefersReduced()) return;
        r.entrar(gsap);
      })
      .catch(() => {});

    return () => {
      vivo = false;
      clearTimeout(parar);
      c?.destruir();
      cena.current = null;
    };
  }, []);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      gsap
        .timeline({ delay: 2.1 })
        .from('.cp-l span', { yPercent: 112, duration: 1, ease: 'power3.out', stagger: 0.1 })
        .from('.cp-ap', { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.07 }, '-=0.55');

      gsap.to(
        { p: 0 },
        {
          p: 1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
          onUpdate() {
            cena.current?.setRolagem(this.targets()[0].p);
          },
        }
      );

      /* Paralaxe por camada. Cada elemento declara `data-z` — a
         profundidade — e o mouse desloca todos na direção contrária,
         cada um na medida da sua distância. A palavra de fundo quase não
         anda; a legenda da frente anda muito. É essa diferença, e não o
         tamanho, que produz a sensação de espaço. */
      const camadas = gsap.utils.toArray('[data-z]', root.current).map((el) => ({
        x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3' }),
        amp: 54 * Number(el.dataset.z),
      }));

      const alvo = root.current;
      const mover = (e) => {
        const r = alvo.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        cena.current?.setAlvo(nx, ny);
        camadas.forEach((c) => {
          c.x(-nx * c.amp);
          c.y(-ny * c.amp * 0.55);
        });
      };
      const sair = () => {
        cena.current?.solta();
        camadas.forEach((c) => (c.x(0), c.y(0)));
      };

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
    <section
      className="cp"
      id="topo"
      ref={root}
      data-pronto={pronto ? '1' : '0'}
      style={{ '--acento': sabor.acento }}
    >
      {/* PROFUNDIDADE FOTOGRÁFICA.

          Duas camadas de foto real atrás da lata 3D: a de trás bem
          desfocada e escura, a da frente com o gelo, quase sem foco. As
          duas andam com o mouse em velocidades diferentes.

          É isto que o campo de partículas não conseguia dar. Bokeh de
          verdade tem forma, cor e grão — desenhar isso com pontos custa
          caro e nunca convence. Com a foto no fundo e o objeto nítido na
          frente, a cena ganha o plano focal que faltava. */}
      <div className="cp-fotos" aria-hidden="true">
        <div className="cp-foto cp-foto--fundo" data-z="0.1">
          <img src="/fotos/8130174.jpg" alt="" loading="eager" />
        </div>
        <div className="cp-foto cp-foto--gelo" data-z="0.3">
          <img src="/fotos/8155195.jpg" alt="" loading="lazy" />
        </div>
      </div>

      <div className="cp-palco" ref={palco} aria-hidden="true" />

      <div className="cp-texto">
        <p className="rotulo cp-ap" data-z="0.9">
          {sabor.nome} · 473 ml
        </p>

        <h1 className="titulo cp-h1" data-z="0.5">
          <span className="cp-l">
            <span>energia</span>
          </span>
          <span className="cp-l">
            <span className="destaque">sem freio</span>
          </span>
        </h1>

        <p className="cp-sub cp-ap" data-z="0.7">
          {sabor.perfil}
        </p>

        <dl className="cp-ficha cp-ap" data-z="0.85">
          <div>
            <dt>160 mg</dt>
            <dd>cafeína</dd>
          </div>
          <div>
            <dt>B3 · B6 · B12</dt>
            <dd>vitaminas</dd>
          </div>
          <div>
            <dt>473 ml</dt>
            <dd>por lata</dd>
          </div>
        </dl>

        <div className="cp-acoes cp-ap" data-z="0.95">
          <a className="btn" href="#onde">
            onde encontrar
          </a>
          <a className="btn vazio" href="#dentro">
            o que tem dentro
          </a>
        </div>
      </div>

      <p className="cp-desce cp-ap" data-z="1" aria-hidden="true">
        <span />
        role
      </p>
    </section>
  );
}
