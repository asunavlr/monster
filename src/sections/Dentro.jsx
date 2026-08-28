import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { DENTRO } from "../dados.js";

/* ============================================================
   05 · O QUE TEM DENTRO

   Ficha técnica sobre preto, em monoespaçada. É a única seção da página
   sem gesto nenhum: quem chega aqui quer conferir número, não assistir.

   Os valores entram escalonados na primeira passagem e ficam. Repetir a
   entrada a cada rolagem vira tique.
   ============================================================ */

export default function Dentro() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.from(".dt-item", {
        y: 24,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: root.current, start: "top 72%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section className="dt" id="dentro" ref={root}>
      <header className="dt-topo">
        <p className="rotulo">05 · o que tem dentro</p>
        <h2 className="titulo">
          a fórmula, <span className="destaque">sem enfeite</span>
        </h2>
      </header>

      <dl className="dt-lista">
        {DENTRO.map((d) => (
          <div className="dt-item" key={d.t}>
            <dt>{d.t}</dt>
            <dd>
              <b>{d.r}</b>
              <span>{d.d}</span>
            </dd>
          </div>
        ))}
      </dl>

      {/* o que a página NÃO afirma também é informação */}
      <p className="dt-nota">
        Valores do rótulo brasileiro de 473 ml. Não recomendado para crianças,
        gestantes, idosos e pessoas sensíveis à cafeína.
      </p>
    </section>
  );
}
