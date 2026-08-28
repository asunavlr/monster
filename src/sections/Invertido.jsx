import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { INVERTIDO } from "../dados.js";

/* ============================================================
   03 · A INVERSÃO

   O sistema vira do avesso: verde é superfície, preto é tinta. Entra
   UMA vez na página, e é a única seção assim.

   A primeira versão desta ideia era só a palavra gigante num fundo
   verde, e o problema não era o gesto — era o vazio. Uma tela inteira de
   cor com quatro letras no meio não é minimalismo, é seção incompleta.

   Agora a mesma inversão carrega três blocos curtos. Eles cabem no fundo
   cheio porque são frases, não parágrafos: em cor saturada, texto longo
   cansa em três linhas e a leitura despenca.
   ============================================================ */

export default function Invertido() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      gsap.from(".iv-linha span", {
        yPercent: 110,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 72%", once: true },
      });

      gsap.from(".iv-bloco", {
        y: 26,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: { trigger: root.current, start: "top 58%", once: true },
      });

      /* a marca d'água anda devagar no sentido contrário à rolagem: é o
         que impede o bloco de cor de ficar completamente parado */
      gsap.fromTo(
        ".iv-agua",
        { xPercent: -4 },
        {
          xPercent: 4,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.9,
          },
        },
      );
    },
    { scope: root },
  );

  return (
    <section className="iv" ref={root} aria-labelledby="iv-t">
      {/* a marca d'água: o logotipo em escala de outdoor, quase da cor do
          fundo. Dá textura ao bloco sem acrescentar elemento novo. */}
      <img
        className="iv-agua"
        src="/marca/claw.png"
        alt=""
        aria-hidden="true"
      />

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
