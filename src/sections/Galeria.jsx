import { useRef } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";

/* ============================================================
   06 · A GALERIA — Skiper 30 na diagonal do marquee

   Duas ideias somadas:

   · Do SKIPER 30 (@gurvinder-singh02) vem o mecanismo: colunas de fotos
     que sobem em velocidades diferentes conforme a página rola. Foi
     portado de framer-motion para ScrollTrigger, porque GSAP e Lenis já
     estão montados e o efeito é o mesmo `y` proporcional à rolagem.

   · Do MARQUEE DIAGONAL (@saurabh-2607, 21st.dev) vem a inclinação: o
     conjunto inteiro é rotacionado, e as pontas se dissolvem no preto.

   A soma resolve o que cada um tem de fraco sozinho. As colunas retas do
   Skiper são bonitas e frias; o marquee diagonal é quente mas anda
   sozinho, sem relação com a leitura. Inclinadas E dirigidas pela
   rolagem, as fotos passam na diagonal no ritmo de quem lê.

   NÃO PRENDE A ROLAGEM. A versão anterior desta seção travava a página
   para andar de lado; aqui a rolagem continua sendo rolagem e o
   movimento é consequência dela.

   A geometria vem do Skiper e vale entender antes de mexer:
   · cada coluna começa PUXADA PARA CIMA e desce durante o percurso;
     sem esse recuo, ela nasce no lugar e não sobra caminho;
   · o conjunto girado precisa ser mais LARGO que a tela, senão as
     quinas aparecem no canto.
   ============================================================ */

const FOTOS = [
  "/fotos/8155195.jpg",
  "/fotos/mz-2519374.jpg",
  "/fotos/8130174.jpg",
  "/fotos/mz-1409999.jpg",
  "/fotos/5946045.jpg",
  "/fotos/mz-260352.jpg",
  "/fotos/4162483.jpg",
  "/fotos/mz-2820884.jpg",
  "/fotos/mz-1119796.jpg",
  "/fotos/mz-1552242.jpg",
  "/fotos/mz-2116475.jpg",
];

/* velocidade por coluna. O recuo inicial é DERIVADO dela: a coluna desce
   `100vh × vel`, então precisa começar ao menos essa distância acima, ou
   abre vão no topo no meio do percurso. */
const COLUNAS = [
  { i: [0, 3, 6, 9], vel: 0.5 },
  { i: [1, 4, 7, 10], vel: 0.85 },
  { i: [2, 5, 8, 0], vel: 0.32 },
  { i: [7, 1, 5, 3], vel: 0.68 },
  { i: [9, 6, 2, 8], vel: 0.44 },
];

export default function Galeria() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      gsap.utils.toArray(".gl-col", root.current).forEach((col) => {
        const vel = Number(col.dataset.vel);
        gsap.to(col, {
          /* recalculado a cada refresh para acompanhar o resize */
          y: () => window.innerHeight * vel,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });

      gsap.from(".gl-titulo", {
        y: 26,
        autoAlpha: 0,
        duration: 0.7,
        scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section className="gl" id="mundo" ref={root} aria-labelledby="gl-t">
      <div className="gl-conjunto" aria-hidden="true">
        {COLUNAS.map((c, ci) => (
          <div
            className="gl-col"
            key={ci}
            data-vel={c.vel}
            style={{ marginTop: `${-(c.vel * 100 + 20)}vh` }}
          >
            {c.i.map((idx, j) => (
              <div className="gl-quadro" key={`${ci}-${j}`}>
                <img src={FOTOS[idx]} alt="" loading="lazy" draggable={false} />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* as pontas morrem no preto: sem isso o conjunto girado mostra as
          quinas e o corte denuncia o truque */}
      <span className="gl-fade gl-fade--topo" aria-hidden="true" />
      <span className="gl-fade gl-fade--base" aria-hidden="true" />

      <div className="gl-titulo">
        <p className="rotulo">06 · o mundo monster</p>
        <h2 className="titulo" id="gl-t">
          a marca <span className="destaque">mora</span> aqui
        </h2>
        <p className="gl-sub">
          moto, música, games, esporte. a Monster não patrocina esses lugares —
          ela nasceu dentro deles.
        </p>
      </div>
    </section>
  );
}
