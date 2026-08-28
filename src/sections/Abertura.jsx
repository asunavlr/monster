import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReduced, pausarRolagem } from "../lib/anim.js";
import { MARCA } from "../dados.js";

/* ============================================================
   01 · A ABERTURA — o corte

   Três garras rasgam o preto e a página está atrás. É a tese da peça
   apresentada em dois segundos: nada aqui aparece, tudo é aberto.

   A cortina sai por `clip-path` com três faixas diagonais que crescem —
   não por opacidade. Sumir com fade seria a transição de qualquer site;
   o rasgo é o verbo desta marca.

   O QUE MUDOU AQUI. A versão anterior soletrava M-O-N-S-T-E-R com as
   letras subindo uma a uma. Duas coisas estavam erradas: soletrar é o
   recurso de quem não tem logotipo, e nós temos o oficial; e a palavra
   em tipo genérico ao lado do rótulo real da capa denunciava a troca de
   fonte no primeiro segundo.

   Agora quem abre é a GARRA, e ela não aparece: é RISCADA na tela por
   três faixas que a descobrem da esquerda para a direita, no mesmo
   ângulo do rasgo da cortina. O gesto da abertura e o gesto da saída
   passam a ser o mesmo.

   O FECHAMENTO É UM RELÓGIO PRÓPRIO, não o `onComplete` da timeline.
   No StrictMode o React monta, a limpeza mata a timeline e a segunda
   montagem sai no guarda — sem `onComplete`, a cortina nunca sairia.
   Um `setTimeout` não depende disso, e cortina precisa sair mesmo que a
   animação falhe.
   ============================================================ */

/* A CORTINA ENCURTOU. 2,1s era tempo de sobra para a animação, mas ela
   não é a única espera: o modelo do herói ainda vem depois. Somadas, as
   duas viravam uma abertura que parecia travada. 1,4s ainda dá para o
   rasgo acontecer sem pressa. */
const DURACAO = 1.4;

export default function Abertura({ aoFechar }) {
  const root = useRef(null);
  const tocou = useRef(false);
  const [saindo, setSaindo] = useState(false);

  useEffect(() => {
    if (prefersReduced()) {
      aoFechar?.();
      return;
    }
    const t = setTimeout(() => setSaindo(true), DURACAO * 1000);
    return () => clearTimeout(t);
  }, [aoFechar]);

  /* A rolagem fica travada enquanto a cortina está na tela: rolando
     durante a abertura, a pessoa chega ao meio da capa com as animações
     de entrada já gastas — disparadas para uma tela que ninguém viu.

     São duas travas porque `overflow: hidden` NÃO segura o Lenis: ele
     não usa a rolagem nativa, aplica a posição por script. */
  useEffect(() => {
    if (prefersReduced() || saindo) return;
    const raiz = document.documentElement;
    raiz.classList.add("travado");

    let tentar = 0;
    const insistir = setInterval(() => {
      if (pausarRolagem(true) || ++tentar > 40) clearInterval(insistir);
    }, 50);

    const comer = (e) => e.preventDefault();
    window.addEventListener("wheel", comer, { passive: false });
    window.addEventListener("touchmove", comer, { passive: false });
    const teclas = [
      "ArrowUp",
      "ArrowDown",
      "PageUp",
      "PageDown",
      "Home",
      "End",
      " ",
    ];
    const barrar = (e) => teclas.includes(e.key) && e.preventDefault();
    window.addEventListener("keydown", barrar, { passive: false });

    return () => {
      clearInterval(insistir);
      raiz.classList.remove("travado");
      pausarRolagem(false);
      window.removeEventListener("wheel", comer);
      window.removeEventListener("touchmove", comer);
      window.removeEventListener("keydown", barrar);
    };
  }, [saindo]);

  useGSAP(
    () => {
      if (prefersReduced() || tocou.current) return;
      tocou.current = true;

      const tl = gsap.timeline();
      /* a garra é descoberta por um `clip-path` que corre — não por
         opacidade. Fade é o "apareceu"; a passada é o "foi riscado". */
      tl.fromTo(
        ".ab-garra",
        { clipPath: "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0)", duration: 1, ease: "power2.inOut" },
      )
        .from(".ab-grito", { autoAlpha: 0, y: 10, duration: 0.5 }, "-=0.35")
        .fromTo(
          ".ab-barra i",
          { scaleX: 0 },
          { scaleX: 1, duration: DURACAO - 0.9, ease: "none" },
          0,
        );
    },
    { scope: root },
  );

  return (
    <div
      className="ab"
      ref={root}
      data-saindo={saindo ? "1" : "0"}
      aria-hidden={saindo}
    >
      {/* as três faixas do rasgo; cada uma abre com atraso próprio */}
      <span className="ab-lamina" data-i="0" />
      <span className="ab-lamina" data-i="1" />
      <span className="ab-lamina" data-i="2" />

      <div className="ab-meio">
        <img
          className="ab-garra"
          src="/marca/claw.png"
          alt="Monster Energy"
          width="802"
          height="363"
        />
        <p className="ab-grito">{MARCA.grito}</p>
        <p className="ab-barra">
          <i />
        </p>
      </div>
    </div>
  );
}
