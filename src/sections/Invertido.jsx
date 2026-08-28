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

      /* UMA LINHA DO TEMPO SÓ, e não dois ScrollTrigger disparando quase
         juntos: dois gatilhos separados a 72% e a 58% caíam a poucos
         quadros de distância um do outro, e o segundo pegava o navegador
         ainda montando as camadas do primeiro.

         Ao terminar, o `will-change` das camadas é devolvido: mantê-lo
         para sempre segura memória de textura à toa em sete elementos que
         não se movem mais. */
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 72%", once: true },
        onComplete: () => {
          gsap.set(".iv-linha span, .iv-bloco", { clearProps: "willChange" });
        },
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
      {/* A TEXTURA DO BLOCO NÃO É UM LOGOTIPO. A versão anterior punha a
          arte oficial inteira aqui atrás, em escala de outdoor: como ela
          é um lockup (garra + palavra + "energy"), ampliada saía cortada
          pela direita e lia como logo mal posicionado, não como marca
          d'água. Faixas diagonais na cor do próprio fundo dão a textura
          sem trazer um segundo logotipo para a tela. */}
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
