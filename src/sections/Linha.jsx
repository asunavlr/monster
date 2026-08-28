import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { LINHA } from "../dados.js";

/* ============================================================
   05 · A LINHA

   O catálogo. Quatro latas reais, em PNG recortado, sobre um plinto de
   luz na cor de cada linha.

   TRÊS MOVIMENTOS, e cada um faz uma coisa diferente:

   · PARALAXE — cada lata sobe num ritmo próprio enquanto a página rola.
     Não é enfeite: latas paradas numa grade lêem como planilha, e o
     deslocamento diferente entre vizinhas é o que dá volume à fileira.

   · ZOOM — passar o mouse aproxima a lata e acende o plinto. É a
     vitrine: o produto vem à frente, o resto recua.

     O zoom para em 1.35. As fotos têm 148 px de largura nativa, e além
     disso o navegador passa a inventar pixel — a lata ficaria macia
     justo no momento em que o olho foi convidado a olhar de perto.

   · DESTAQUE — a comum ocupa duas colunas e abre a fila. Catálogo sem
     hierarquia é lista de preço.
   ============================================================ */

export default function Linha() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      gsap.from(".ln-item", {
        y: 40,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: root.current, start: "top 76%", once: true },
      });

      /* o paralaxe por lata. A distância vem do índice, então vizinhas
         nunca andam juntas — que é o ponto. */
      gsap.utils.toArray(".ln-lata", root.current).forEach((lata, k) => {
        gsap.fromTo(
          lata,
          { yPercent: 6 + (k % 3) * 5 },
          {
            yPercent: -(6 + ((k + 1) % 3) * 5),
            ease: "none",
            immediateRender: false,
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section className="ln" id="linha" ref={root} aria-labelledby="ln-t">
      <header className="ln-topo">
        <p className="rotulo">05 · a linha</p>
        <h2 className="titulo" id="ln-t">
          monster energy <span className="destaque">drinks</span>
        </h2>
      </header>

      <ul className="ln-grade">
        {LINHA.map((p) => (
          <li
            className={`ln-item${p.destaque ? " ln-item--destaque" : ""}`}
            key={p.id}
            style={{ "--c": p.cor }}
          >
            <div className="ln-palco">
              {/* o plinto: a luz da cor da linha no chão da vitrine */}
              <span className="ln-luz" aria-hidden="true" />
              <img
                className="ln-lata"
                src={p.img}
                alt={`Lata de ${p.nome} ${p.sub}`}
                loading="lazy"
                draggable={false}
              />
            </div>

            <div className="ln-texto">
              <p className="ln-sub">{p.sub}</p>
              <h3>{p.nome}</h3>
              <p className="ln-desc">{p.d}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
