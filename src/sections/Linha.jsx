import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { LINHA } from "../dados.js";

/* ============================================================
   05 · A LINHA

   CARROSSEL 3D. As latas existem todas ao mesmo tempo, numa fileira
   dentro de uma cena só, e escolher move a fileira. Não há transição
   entre uma lata e outra porque não há troca: o que muda é onde a
   fileira está.

   É por isso que a dissolução saiu. Antes havia um objeto no palco e a
   troca substituía a pele dele por cross-fade — duas latas no mesmo
   lugar, uma sumindo enquanto a outra aparecia. Entre latas parecidas
   passa; entre a preta e a branca, o meio da transição é um cinza que
   não é lata nenhuma.

   SÓ ENTRAM AS LATAS COM MODELO. Numa fileira 3D não há como colocar uma
   arte plana no meio das outras sem que ela apareça como um adesivo
   quando a fileira gira. Dragon e Juice entram assim que os GLB
   chegarem — o resto do código não muda, porque a lista já sai de
   `dados.js` filtrada por quem tem modelo.
   ============================================================ */

const ITENS = LINHA.filter((o) => o.modelo);
const N = ITENS.length;

export default function Linha() {
  const root = useRef(null);
  const palco = useRef(null);
  const esteira = useRef(null);
  const [i, setI] = useState(0);
  const [pronto, setPronto] = useState(false);

  const p = ITENS[i] ?? LINHA[0];

  const irRef = useRef(null);
  const ir = (bruto) => {
    const k = ((bruto % N) + N) % N;
    /* a cena é a fonte da verdade do movimento; o React só acompanha */
    if (esteira.current) esteira.current.irPara(k);
    else setI(k);
  };
  irRef.current = ir;

  /* monta ao se aproximar: dois contextos WebGL vivos desde o primeiro
     quadro custam caro numa página que abre no herói */
  useEffect(() => {
    const alvo = root.current;
    if (!alvo) return;
    let vivo = true;
    let c = null;

    const obs = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        obs.disconnect();
        import("../lib/esteira.js")
          .then(({ montarEsteira }) =>
            montarEsteira(palco.current, {
              itens: ITENS,
              aoTrocar: (k) => setI(k),
            }),
          )
          .then((r) => {
            if (!vivo) return r?.destruir();
            if (!r) return;
            c = r;
            esteira.current = r;
            setPronto(true);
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
      esteira.current = null;
    };
  }, []);

  /* teclado, arrasto e o mouse que inclina a fileira */
  useEffect(() => {
    const el = palco.current;
    if (!el) return;

    const tecla = (e) => {
      if (e.key === "ArrowRight") irRef.current(i + 1);
      if (e.key === "ArrowLeft") irRef.current(i - 1);
    };

    /* o arrasto conta DISTÂNCIA, não velocidade: limiar em pixels é
       previsível no trackpad e no dedo, enquanto velocidade obriga a
       calibrar por dispositivo */
    let x0 = null;
    const desce = (e) => {
      x0 = e.clientX;
      el.setPointerCapture?.(e.pointerId);
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      esteira.current?.setAlvo(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        ((e.clientY - r.top) / r.height) * 2 - 1,
      );
    };
    const sobe = (e) => {
      if (x0 == null) return;
      const d = e.clientX - x0;
      x0 = null;
      if (Math.abs(d) > 60) irRef.current(i + (d < 0 ? 1 : -1));
    };
    const sai = () => esteira.current?.solta();

    el.addEventListener("keydown", tecla);
    el.addEventListener("pointerdown", desce);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", sobe);
    el.addEventListener("pointercancel", sobe);
    el.addEventListener("pointerleave", sai);
    return () => {
      el.removeEventListener("keydown", tecla);
      el.removeEventListener("pointerdown", desce);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", sobe);
      el.removeEventListener("pointercancel", sobe);
      el.removeEventListener("pointerleave", sai);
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
    },
    { scope: root },
  );

  return (
    <section
      className="ln"
      id="linha"
      ref={root}
      style={{ "--c": p.cor }}
      data-3d={pronto ? "1" : "0"}
      aria-labelledby="ln-t"
    >
      <header className="ln-topo">
        <p className="rotulo">05 · a linha</p>
        <h2 className="titulo" id="ln-t">
          monster energy <span className="destaque">drinks</span>
        </h2>
      </header>

      <div className="ln-esteira">
        <span className="ln-chao" aria-hidden="true" />

        {/* a cena inteira: a fileira de latas vive aqui dentro */}
        <div
          className="ln-palco"
          ref={palco}
          tabIndex={0}
          role="listbox"
          aria-label="escolha o produto"
          aria-activedescendant={`ln-${p.id}`}
        />

        {/* a reserva 2D, para quando o WebGL não sobe: sem ela a seção
            ficaria um retângulo preto em vez de um catálogo */}
        {!pronto && <img className="ln-reserva" src={p.img} alt={p.nome} />}

        <button
          className="ln-seta ln-seta--esq"
          type="button"
          onClick={() => ir(i - 1)}
          aria-label="anterior"
        >
          ‹
        </button>
        <button
          className="ln-seta ln-seta--dir"
          type="button"
          onClick={() => ir(i + 1)}
          aria-label="próximo"
        >
          ›
        </button>
      </div>

      <div className="ln-ficha" key={p.id}>
        <p className="ln-sub">{p.sub}</p>
        <h3 id={`ln-${p.id}`}>{p.nome}</h3>
        <p className="ln-desc">{p.d}</p>
        <p className="ln-conta" aria-hidden="true">
          {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
        </p>
      </div>
    </section>
  );
}
