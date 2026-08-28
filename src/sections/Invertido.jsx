import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { INVERTIDO } from "../dados.js";

/* ============================================================
   03 · A INVERSÃO

   O sistema vira do avesso: verde é superfície, preto é tinta. Entra
   UMA vez na página, e é a única seção assim.

   A ENTRADA VOLTOU. Ela chegou a sair porque parecia ser a causa do
   engasgo aqui — não era, e a medição mostrou isso.

   Ela é feita do jeito barato: as palavras sobem dentro de persianas de
   `overflow: hidden`, com as camadas promovidas ANTES pelo CSS, e num
   gatilho só. Promover antes importa porque, sem isso, o navegador
   descobre que precisa de camada no primeiro quadro do tween e monta
   quatro superfícies de texto grande de uma vez.
   ============================================================ */

export default function Invertido() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      /* um gatilho só: dois disparando a poucos quadros de distância
         faziam o segundo pegar o navegador ainda montando as camadas do
         primeiro. E ao fim o `will-change` é devolvido, para não segurar
         memória de textura em elementos que não se movem mais. */
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 72%", once: true },
        onComplete: () =>
          gsap.set(".iv-linha span, .iv-bloco", { clearProps: "willChange" }),
      });

      tl.from(".iv-linha span", {
        yPercent: 110,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.08,
      }).from(
        ".iv-bloco",
        {
          y: 26,
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.out",
        },
        "-=0.45",
      );
    },
    { scope: root },
  );

  return (
    <section className="iv" ref={root} aria-labelledby="iv-t">
      {/* a textura: faixas diagonais na cor do próprio fundo. Ficam
          PARADAS: animá-las era mais um custo por quadro numa seção que
          já tem a entrada do título. */}
      <span className="iv-agua" aria-hidden="true" />

      <div className="iv-topo">
        <h2 className="iv-titulo" id="iv-t">
          {INVERTIDO.titulo.split(" ").map((w) => (
            <span className="iv-linha" key={w}>
              <span>{w}</span>
            </span>
          ))}
        </h2>
        <p className="iv-frase">{INVERTIDO.linha}</p>
      </div>

      <ol className="iv-blocos">
        {INVERTIDO.blocos.map((b) => (
          <li className="iv-bloco" key={b.n}>
            <p className="iv-num">{b.n}</p>
            <h3>{b.t}</h3>
            <p className="iv-desc">{b.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
