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

/* As fotos são nomeadas pelo ASSUNTO, não pelo id do banco. A primeira
   leva veio de ids escolhidos no escuro e trouxe tomate e academia — o
   nome no arquivo é o que torna esse erro visível antes de subir. */
const FOTOS = [
  "/fotos/moto-salto.jpg",
  "/fotos/skate-noite.jpg",
  "/fotos/show-palco.jpg",
  "/fotos/moto-pista.jpg",
  "/fotos/games-arena.jpg",
  "/fotos/bmx-ar.jpg",
  "/fotos/moto-terra.jpg",
  "/fotos/show-festival.jpg",
  "/fotos/skate-parque.jpg",
  "/fotos/moto-alto.jpg",
  "/fotos/games-setup.jpg",
  "/fotos/show-plateia.jpg",
  "/fotos/moto-rua.jpg",
];

/* Cada coluna tem a sua velocidade — e o COMPRIMENTO tem que acompanhar.
   Uma coluna que desce `100vh × vel` precisa de altura sobrando nas duas
   pontas, senão ela acaba no meio do percurso e abre um buraco preto na
   grade (foi o que apareceu no meio da tela).

   Sete quadros por coluna, contra os quatro de antes: com quadro de 3/4
   numa coluna de ~19vw, sete somam bem mais que o dobro da tela, que é a
   folga que a velocidade mais alta (0.85) consome. */
/* A ALTURA DA SEÇÃO EM VH, repetida do CSS de propósito: o recuo inicial
   de cada coluna é derivado dela, e as duas contas têm que bater. Se o
   `min-height` de `.gl` mudar, este número muda junto — senão a coluna
   mais rápida termina antes do fim do percurso e abre um vão. */
const ALTURA = 100;

const COLUNAS = [
  { i: [0, 5, 10, 2, 7, 12, 4, 9, 1], vel: 0.5 },
  { i: [1, 6, 11, 3, 8, 0, 9, 12, 5], vel: 0.85 },
  { i: [2, 7, 12, 4, 9, 1, 6, 10, 3], vel: 0.32 },
  { i: [3, 8, 0, 5, 10, 2, 11, 7, 4], vel: 0.68 },
  { i: [4, 9, 1, 6, 11, 3, 8, 2, 12], vel: 0.44 },
];

export default function Galeria() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      gsap.utils.toArray(".gl-col", root.current).forEach((col) => {
        const vel = Number(col.dataset.vel);
        gsap.to(col, {
          /* o percurso é medido pela ALTURA DA SEÇÃO, não da janela: a
             seção passou a ter quase o dobro de uma tela, e amarrar o
             deslocamento à janela deixaria a coluna parada na maior
             parte do caminho. Recalculado a cada refresh, pelo resize. */
          y: () => (root.current?.offsetHeight || window.innerHeight) * vel,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            /* `scrub: true` gruda a animação no pixel da rolagem: cada
               salto de roda vira um salto na imagem, e é isso que lê
               como travado. Com um NÚMERO, o scrub vira perseguição
               amortecida — leva 1.1s para alcançar a posição da
               rolagem, então a coluna segue andando depois que a roda
               parou. */
            scrub: 1.1,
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
            style={{ marginTop: `${-(c.vel * ALTURA + 20)}vh` }}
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
