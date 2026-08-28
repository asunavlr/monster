import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { SABORES } from "../dados.js";
import { sem3d } from "../lib/modo.js";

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

   COMPOSIÇÃO: coluna única, com o tipo ACIMA da lata e a ficha ABAIXO.
   Nada por cima do objeto — sobre uma lata preta, tipo branco some justo
   no meio, que é onde ela é mais escura.

   Os dois blocos ficam sobre PLACAS DE VIDRO. O fundo animado é claro e
   se move, então o contraste do texto mudaria a cada quadro; o vidro
   desfoca e escurece o que passa por baixo, e a leitura para de depender
   do que o shader está fazendo naquele instante.
   ============================================================ */

export default function Capa() {
  const root = useRef(null);
  const palco = useRef(null);
  const cena = useRef(null);
  const [pronto, setPronto] = useState(false);

  const sabor = SABORES[0];

  useEffect(() => {
    /* interruptor de diagnóstico: ver src/lib/modo.js */
    if (sem3d()) return;

    let vivo = true;
    let c = null;
    let parar = null;

    import("../lib/cena.js")
      .then(({ montarCena }) => montarCena(palco.current, { sabores: SABORES }))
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
        .timeline({ delay: 1.5 })
        .from(".cp-l span", {
          yPercent: 112,
          duration: 1,
          ease: "power3.out",
          stagger: 0.1,
        })
        .from(
          ".cp-ap",
          { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.07 },
          "-=0.55",
        );

      gsap.to(
        { p: 0 },
        {
          p: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
          onUpdate() {
            cena.current?.setRolagem(this.targets()[0].p);
          },
        },
      );

      /* Paralaxe por camada. Cada elemento declara `data-z` — a
         profundidade — e o mouse desloca todos na direção contrária,
         cada um na medida da sua distância. A palavra de fundo quase não
         anda; a legenda da frente anda muito. É essa diferença, e não o
         tamanho, que produz a sensação de espaço. */
      const camadas = gsap.utils
        .toArray("[data-z]", root.current)
        .map((el) => ({
          x: gsap.quickTo(el, "x", { duration: 1, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 1, ease: "power3" }),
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

      if (window.matchMedia("(pointer: fine)").matches) {
        alvo.addEventListener("mousemove", mover);
        alvo.addEventListener("mouseleave", sair);
      }
      return () => {
        alvo.removeEventListener("mousemove", mover);
        alvo.removeEventListener("mouseleave", sair);
      };
    },
    { scope: root },
  );

  return (
    <section
      className="cp"
      id="topo"
      ref={root}
      data-pronto={pronto ? "1" : "0"}
      style={{ "--acento": sabor.acento }}
    >
      <div className="cp-desfoque" aria-hidden="true" />

      {/* A COLUNA DE TEXTO. As duas placas viviam soltas na grade e o
          herói inteiro era uma pilha centrada — com a lata no meio, ela
          passava por cima da manchete e da ficha, e encolher a lata só
          trocava um problema por outro. Agrupadas numa coluna, a leitura
          fica de um lado e o objeto do outro. */}
      <div className="cp-coluna">
        <div className="cp-topo vidro" data-z="0.55">
          <p className="rotulo cp-ap">{sabor.nome} · 473 ml</p>

          <h1 className="titulo cp-h1">
            <span className="cp-l">
              <span>energia</span>
            </span>
            <span className="cp-l">
              <span className="destaque">sem freio</span>
            </span>
          </h1>

          <p className="cp-sub cp-ap">{sabor.perfil}</p>
        </div>

        <div className="cp-pe vidro" data-z="0.8">
          <dl className="cp-ficha cp-ap">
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

          <ul className="cp-selos cp-ap">
            {["taurina", "ginseng", "zero gordura", "gelada é melhor"].map(
              (t) => (
                <li key={t}>{t}</li>
              ),
            )}
          </ul>

          <div className="cp-acoes cp-ap">
            <a className="btn" href="#onde">
              onde encontrar
            </a>
            <a className="btn vazio" href="#dentro">
              o que tem dentro
            </a>
          </div>
        </div>
      </div>

      {/* O PALCO VEM DEPOIS DOS CARTÕES no documento — e é isso que o põe
          por cima deles.

          `z-index` sozinho não resolvia: um elemento com `backdrop-filter`
          é composto numa camada própria e vence vizinhos na pintura,
          mesmo com z-index menor. Tentei promover o canvas e não bastou.
          Com o canvas DEPOIS na ordem do documento, ele ganha o desempate
          sem depender de compositor. */}
      <div className="cp-palco" ref={palco} aria-hidden="true" />

      <p className="cp-desce cp-ap" data-z="1" aria-hidden="true">
        <span />
        role
      </p>
    </section>
  );
}
