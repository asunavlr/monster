import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { LINHA } from "../dados.js";

/* ============================================================
   05 · A LINHA

   ESCOLHA DE PERSONAGEM. Uma esteira só: as latas atravessam a tela e a
   que chega ao centro é a escolhida — cresce, ganha o modelo 3D e passa
   a girar. As vizinhas ficam menores e apagadas nas laterais.

   A versão anterior separava as coisas em dois andares (palco em cima,
   miniaturas embaixo) e o movimento morava na tira de baixo enquanto o
   destaque acontecia em cima. São dois carrosséis fingindo ser um: o
   olho tem que ligar sozinho a lata pequena que se moveu à lata grande
   que trocou. Aqui é o MESMO objeto que anda, cresce e vira 3D.

   POSIÇÃO É CALCULADA, NÃO ROLADA. Cada lata recebe `--pos` (a distância
   em vagas até o centro) e se desloca por transform. Não é rolagem
   nativa como antes porque aqui as vagas não têm o mesmo tamanho — a do
   meio é muito maior — e um contêiner rolável não sabe centralizar item
   de largura variável sem pular.

   O CANVAS É ÚNICO E FICA NO CENTRO. Uma cena por lata seria uma cena
   por lata; a esteira troca de modelo dentro da mesma cena, que é o que
   já dá a dissolução de uma lata na outra.
   ============================================================ */

/* as latas que têm GLB, e o mapa entre o índice do catálogo e o da cena */
const COM_MODELO = LINHA.filter((o) => o.modelo);
const NA_CENA = LINHA.map((o) => COM_MODELO.findIndex((m) => m.id === o.id));

export default function Linha() {
  const root = useRef(null);
  const palco = useRef(null);
  const cena = useRef(null);
  const [i, setI] = useState(0);
  const [pronto, setPronto] = useState(false);

  const p = LINHA[i];
  const temModelo = !!p.modelo;

  const escolherRef = useRef(null);
  const escolher = (k) => {
    if (k === i || k < 0 || k >= LINHA.length) return;
    setI(k);
    /* a cena só troca quando a escolhida TEM modelo; nas outras o palco
       fica com a arte ampliada e a cena espera onde estava */
    if (NA_CENA[k] >= 0) cena.current?.trocar(gsap, NA_CENA[k]);
  };
  escolherRef.current = escolher;

  /* monta a cena na primeira vez que a seção se aproxima: dois contextos
     WebGL vivos desde o primeiro quadro custam caro numa página que abre
     no herói */
  useEffect(() => {
    const alvo = root.current;
    if (!alvo) return;
    let vivo = true;
    let c = null;

    const obs = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        obs.disconnect();
        import("../lib/cena.js")
          .then(({ montarCena }) =>
            montarCena(palco.current, {
              sabores: COM_MODELO,
              desvio: 0,
              escala: 4.4,
            }),
          )
          .then((r) => {
            if (!vivo) return r?.destruir();
            if (!r) return;
            c = r;
            cena.current = r;
            setPronto(true);
            if (!prefersReduced()) r.entrar(gsap);
          })
          .catch(() => {});
      },
      { rootMargin: "300px" },
    );
    obs.observe(alvo);

    return () => {
      vivo = false;
      obs.disconnect();
      c?.destruir();
      cena.current = null;
    };
  }, []);

  /* ---- teclado, arrasto e roda: as três formas de andar de lado ---- */
  useEffect(() => {
    const el = root.current?.querySelector(".ln-esteira");
    if (!el) return;

    const tecla = (e) => {
      if (e.key === "ArrowRight") escolherRef.current(i + 1);
      if (e.key === "ArrowLeft") escolherRef.current(i - 1);
    };

    /* o arrasto conta DISTÂNCIA, não velocidade: um limiar em pixels é
       previsível no trackpad e no dedo, enquanto velocidade obriga a
       calibrar por dispositivo */
    let x0 = null;
    const desce = (e) => {
      x0 = e.clientX;
      el.setPointerCapture?.(e.pointerId);
    };
    const sobe = (e) => {
      if (x0 == null) return;
      const d = e.clientX - x0;
      x0 = null;
      if (Math.abs(d) > 60) escolherRef.current(i + (d < 0 ? 1 : -1));
    };

    el.addEventListener("keydown", tecla);
    el.addEventListener("pointerdown", desce);
    el.addEventListener("pointerup", sobe);
    el.addEventListener("pointercancel", sobe);
    return () => {
      el.removeEventListener("keydown", tecla);
      el.removeEventListener("pointerdown", desce);
      el.removeEventListener("pointerup", sobe);
      el.removeEventListener("pointercancel", sobe);
    };
  }, [i]);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.from(".ln-topo > *", {
        y: 26,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 76%", once: true },
      });

      /* o mouse move a lata do centro, como no herói: sem isso a vitrine
         parece um vídeo em loop em vez de um objeto na sala */
      const el = palco.current;
      const mover = (e) => {
        const r = el?.getBoundingClientRect();
        if (!r) return;
        cena.current?.setAlvo(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          ((e.clientY - r.top) / r.height) * 2 - 1,
        );
      };
      const sai = () => cena.current?.solta();
      el?.addEventListener("pointermove", mover);
      el?.addEventListener("pointerleave", sai);
      return () => {
        el?.removeEventListener("pointermove", mover);
        el?.removeEventListener("pointerleave", sai);
      };
    },
    { scope: root },
  );

  return (
    <section
      className="ln"
      id="linha"
      ref={root}
      style={{ "--c": p.cor }}
      data-3d={pronto && temModelo ? "1" : "0"}
      aria-labelledby="ln-t"
    >
      <header className="ln-topo">
        <p className="rotulo">05 · a linha</p>
        <h2 className="titulo" id="ln-t">
          monster energy <span className="destaque">drinks</span>
        </h2>
      </header>

      <div
        className="ln-esteira"
        tabIndex={0}
        role="listbox"
        aria-label="escolha o produto"
        aria-activedescendant={`ln-${p.id}`}
      >
        <span className="ln-chao" aria-hidden="true" />

        <ul className="ln-vagas">
          {LINHA.map((o, k) => (
            <li
              className="ln-vaga"
              id={`ln-${o.id}`}
              key={o.id}
              role="option"
              aria-selected={k === i}
              /* `--pos` é a posição com sinal (para que lado sai) e
                 `--dist` é a distância absoluta, já limitada a 3.

                 A distância vem calculada daqui em vez de `abs()` no CSS
                 de propósito: `abs()` é recente demais para ser a peça
                 de que a esteira inteira depende — se ele falhar, TODA a
                 geometria vira `invalid at computed-value time` e as
                 latas empilham no centro. */
              style={{
                "--pos": k - i,
                "--dist": Math.min(Math.abs(k - i), 3),
                "--c": o.cor,
              }}
              onClick={() => escolher(k)}
            >
              <img src={o.img} alt={o.nome} loading="lazy" draggable={false} />
            </li>
          ))}
        </ul>

        {/* o canvas mora na vaga do meio, por cima da arte dela */}
        <div className="ln-palco" ref={palco} aria-hidden="true" />

        <button
          className="ln-seta ln-seta--esq"
          type="button"
          onClick={() => escolher(i - 1)}
          disabled={i === 0}
          aria-label="anterior"
        >
          ‹
        </button>
        <button
          className="ln-seta ln-seta--dir"
          type="button"
          onClick={() => escolher(i + 1)}
          disabled={i === LINHA.length - 1}
          aria-label="próximo"
        >
          ›
        </button>
      </div>

      <div className="ln-ficha" key={p.id}>
        <p className="ln-sub">{p.sub}</p>
        <h3>{p.nome}</h3>
        <p className="ln-desc">{p.d}</p>
        <p className="ln-conta" aria-hidden="true">
          {String(i + 1).padStart(2, "0")} /{" "}
          {String(LINHA.length).padStart(2, "0")}
        </p>
      </div>
    </section>
  );
}
