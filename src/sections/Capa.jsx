import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';
import { SABORES } from '../dados.js';

/* ============================================================
   02 · A CAPA

   A lata gira no centro, trocando de sabor sozinha. A palavra de fundo
   fica ATRÁS dela; a manchete, na frente. Três planos, três velocidades
   de paralaxe — é a diferença entre eles que o olho lê como espaço.

   SOBRE A COPY. A versão anterior dizia "desperte a fera", que é o
   slogan traduzido e não diz nada que a marca já não tenha dito um
   milhão de vezes. Esta seção agora fala do que o produto FAZ na vida
   de quem compra: a hora em que ele é aberto. O nome do sabor entra
   como legenda do objeto, que é o que ele é.
   ============================================================ */

export default function Capa() {
  const root = useRef(null);
  const palco = useRef(null);
  const cena = useRef(null);
  const [i, setI] = useState(0);
  const [pronto, setPronto] = useState(false);

  const sabor = SABORES[i];

  useEffect(() => {
    let vivo = true;
    let c = null;
    let parar = null;

    import('../lib/cena.js')
      .then(({ montarCena }) =>
        montarCena(palco.current, { sabores: SABORES, aoTrocar: setI })
      )
      .then((r) => {
        if (!vivo) return r?.destruir();
        if (!r) return;
        c = r;
        cena.current = r;
        setPronto(true);
        if (prefersReduced()) return;
        r.entrar(gsap);
        /* a roda começa depois da entrada assentar: trocar de lata no
           meio do voo de chegada some com o gesto de entrada */
        parar = setTimeout(() => r.girarSabores(gsap), 3200);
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

  const escolher = (n) => {
    cena.current?.pararSabores();
    cena.current?.trocar(gsap, n);
  };

  return (
    <section
      className="cp"
      id="topo"
      ref={root}
      data-pronto={pronto ? '1' : '0'}
      style={{ '--acento': sabor.acento }}
    >
      {/* fundo: a palavra atrás da lata, quase parada */}
      <p className="cp-fundo" data-z="0.12" aria-hidden="true">
        monster
      </p>

      <div className="cp-palco" ref={palco} aria-hidden="true" />

      <div className="cp-frente">
        <h1 className="titulo cp-h1" data-z="0.5">
          <span className="cp-l">
            <span>três da manhã</span>
          </span>
          <span className="cp-l">
            <span className="destaque">é só o começo</span>
          </span>
        </h1>

        <p className="cp-sub cp-ap" data-z="0.7">
          160 mg de cafeína, taurina e vitaminas do complexo B. A lata que não
          pergunta que horas são.
        </p>
      </div>

      {/* a legenda do objeto: muda com a lata */}
      <div className="cp-legenda cp-ap" data-z="0.9" aria-live="polite">
        <p className="cp-legenda-n">{sabor.nome}</p>
        <p className="cp-legenda-d">{sabor.nota}</p>
      </div>

      <div className="cp-roda cp-ap" data-z="1" role="tablist" aria-label="Sabores">
        {SABORES.map((s, n) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={n === i}
            aria-label={s.nome}
            onClick={() => escolher(n)}
            style={{ '--c': s.acento }}
          >
            <span />
          </button>
        ))}
      </div>

      <p className="cp-desce cp-ap" data-z="1" aria-hidden="true">
        <span />
        role
      </p>
    </section>
  );
}
