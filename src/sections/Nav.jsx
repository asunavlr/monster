import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, pausarRolagem } from "../lib/anim.js";
import { MENU } from "../dados.js";

/* ============================================================
   A barra.

   NO ESTILO APPLE: barra fina, vidro fosco, links em peso leve e muito
   espaço entre eles. O hover não muda a cor do link — ele acende uma
   PASTILHA que desliza de um item para o outro.

   A pastilha é um elemento SÓ, movido com `quickTo`, e não um fundo por
   item que acende e apaga. É essa diferença que produz o deslize: com
   um fundo por item, o hover é um corte seco entre dois estados; com um
   elemento que viaja, o olho acompanha o percurso.

   Some ao rolar para baixo e volta na subida: rolar para cima é quase
   sempre "quero ir para outro lugar".

   No celular existe MENU. Deixar os links sumirem abaixo de 900px é
   apagar a navegação inteira no aparelho mais usado.
   ============================================================ */

export default function Nav() {
  const root = useRef(null);
  const trilho = useRef(null);
  const pastilha = useRef(null);
  const [oculta, setOculta] = useState(false);
  const [fundo, setFundo] = useState(false);
  const [menu, setMenu] = useState(false);

  useGSAP(
    () => {
      ScrollTrigger.create({
        start: 100,
        end: "max",
        onToggle: (s) => setFundo(s.isActive),
      });
      ScrollTrigger.create({
        start: 240,
        end: "max",
        onUpdate: (s) => setOculta(s.direction === 1 && !menu),
      });
      gsap.from(root.current, {
        y: -18,
        autoAlpha: 0,
        duration: 0.7,
        delay: 1.7,
      });

      if (!trilho.current || !pastilha.current) return;

      /* quickTo e não gsap.to por evento: o mouse atravessa vários links
         por segundo, e cada gsap.to criaria uma tween nova */
      const anda = {
        x: gsap.quickTo(pastilha.current, "x", {
          duration: 0.4,
          ease: "power3",
        }),
        w: gsap.quickTo(pastilha.current, "width", {
          duration: 0.4,
          ease: "power3",
        }),
      };

      const links = gsap.utils.toArray(".nv-links a", trilho.current);
      const mover = (el) => {
        const base = trilho.current.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        gsap.to(pastilha.current, { autoAlpha: 1, duration: 0.2 });
        anda.x(r.left - base.left);
        anda.w(r.width);
      };
      const sair = () =>
        gsap.to(pastilha.current, { autoAlpha: 0, duration: 0.25 });

      links.forEach((el) => {
        el.addEventListener("mouseenter", () => mover(el));
        el.addEventListener("focus", () => mover(el));
      });
      trilho.current.addEventListener("mouseleave", sair);

      return () => trilho.current?.removeEventListener("mouseleave", sair);
    },
    { scope: root, dependencies: [menu] },
  );

  /* a rolagem é liberada AQUI, no clique, e não só na limpeza do efeito:
     o salto para a âncora acontece logo depois deste handler, antes de o
     React rodar a limpeza, e com a rolagem ainda travada ele não sairia
     do lugar */
  const fechar = () => {
    pausarRolagem(false);
    setMenu(false);
  };

  /* COM O MENU ABERTO, A PÁGINA PARA. Sem isto o gesto de rolar dentro
     da folha vaza para a página atrás e, ao fechar, a pessoa está em
     outro lugar. `overflow: hidden` não resolve sozinho: o Lenis não usa
     a rolagem nativa, ele aplica a posição por script. */
  useEffect(() => {
    if (!menu) return;
    pausarRolagem(true);
    return () => pausarRolagem(false);
  }, [menu]);

  /* o menu fecha ao navegar: sem isto, tocar num link rola por baixo de
     uma folha que continua cobrindo a tela */
  useEffect(() => {
    if (!menu) return;
    const clicou = (e) => e.target.closest("a") && setMenu(false);
    const esc = (e) => e.key === "Escape" && setMenu(false);
    document.addEventListener("click", clicou);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("click", clicou);
      document.removeEventListener("keydown", esc);
    };
  }, [menu]);

  return (
    <header
      className="nv"
      ref={root}
      data-oculta={oculta ? "1" : "0"}
      data-fundo={fundo ? "1" : "0"}
    >
      <div className="nv-in">
        {/* o logotipo oficial, fornecido pelo cliente. Substituiu um
            desenho nosso que existia enquanto não havia o real. */}
        <a
          className="nv-marca"
          href="#topo"
          aria-label="Monster Energy, início"
        >
          <img
            src="/marca/claw.png"
            alt="Monster Energy"
            width="802"
            height="363"
          />
        </a>

        <div className="nv-trilho" ref={trilho}>
          {/* a pastilha viaja atrás dos links; um elemento só, não um
              fundo por item */}
          <span className="nv-pastilha" ref={pastilha} aria-hidden="true" />
          <nav className="nv-links" aria-label="Principal">
            {MENU.map(([id, rot]) => (
              <a key={id} href={`#${id}`}>
                {rot}
              </a>
            ))}
          </nav>
        </div>

        <a className="nv-cta" href="#onde">
          onde encontrar
        </a>

        <button
          type="button"
          className="nv-menu"
          onClick={() => setMenu((v) => !v)}
          aria-expanded={menu}
          aria-label={menu ? "Fechar menu" : "Abrir menu"}
        >
          {menu ? (
            <X size={20} aria-hidden="true" />
          ) : (
            <Menu size={20} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* A FOLHA SAI DO CABEÇALHO E VAI PARA O `body`.

          Ela vivia dentro de `<header class="nv">`, que tem `z-index: 60`
          e é um contexto de empilhamento: qualquer z-index de um filho
          só vale DENTRO dele. A folha em 95 continuava, no mundo lá fora,
          valendo 60 — abaixo da tarja (90), que cortava o topo dela, e
          disputando com o canvas da lata.

          Num portal para o `body`, o número passa a valer de verdade. É a
          mesma lição do canvas do herói, que precisou ir para o fim do
          documento: z-index só compara irmãos dentro do mesmo contexto. */}
      {createPortal(
        <AnimatePresence>
          {menu && (
            <motion.nav
              className="nv-folha"
              aria-label="Menu"
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* a folha cobre a tela toda, então ela precisa da própria
                  saída: o botão da barra fica escondido atrás dela */}
              <button
                type="button"
                className="nv-folha-x"
                onClick={fechar}
                aria-label="Fechar menu"
              >
                <X size={22} aria-hidden="true" />
              </button>

              {MENU.map(([id, rot]) => (
                <a key={id} href={`#${id}`} onClick={fechar}>
                  {rot}
                </a>
              ))}
              {/* a ação principal some da barra em telefone; sem ela aqui,
                  o menu lista tudo menos o que a página quer que aconteça */}
              <a className="nv-folha-cta" href="#onde" onClick={fechar}>
                onde encontrar
              </a>
            </motion.nav>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </header>
  );
}
