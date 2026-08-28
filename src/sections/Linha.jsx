import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { LINHA } from "../dados.js";

/* ============================================================
   05 · A LINHA

   A família de produtos, como a loja deles apresenta: uma faixa de
   latas, nome em cima, descrição embaixo.

   AS FOTOS DE PRODUTO NÃO EXISTEM AQUI. Temos duas latas em 3D e quatro
   fotos livres — nenhuma por sabor. Cada cartão desenha uma silhueta com
   a cor da linha no lugar da foto.

   Isso é uma escolha, não uma pendência escondida: silhueta assumida diz
   "falta a foto"; uma foto errada no lugar diz "este é o produto", e aí
   a peça mente sobre o catálogo de quem a encomendaria.
   ============================================================ */

export default function Linha() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.from(".ln-item", {
        y: 34,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.07,
        ease: "power2.out",
        scrollTrigger: { trigger: root.current, start: "top 72%", once: true },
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
          <li className="ln-item" key={p.id} style={{ "--c": p.cor }}>
            <h3>{p.nome}</h3>

            <div className="ln-lata">
              {p.img ? (
                <img src={p.img} alt={p.nome} loading="lazy" />
              ) : (
                /* a silhueta: forma de lata com a cor da linha. Não imita
                   foto — assume que é marcador. */
                <span className="ln-silhueta" aria-hidden="true">
                  <i />
                </span>
              )}
            </div>

            <p className="ln-desc">{p.d}</p>
          </li>
        ))}
      </ul>

      <p className="ln-nota">
        Silhuetas no lugar das fotos de produto: o material oficial de cada
        linha entraria aqui.
      </p>
    </section>
  );
}
