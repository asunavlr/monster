import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { LINHA } from "../dados.js";
import { sem3d } from "../lib/modo.js";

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

/* a mesma seta nas duas pontas; quem vira é o CSS, com `scale(-1)` na da
   esquerda — dois desenhos espelhados sairiam com pesos diferentes */
function Chevron() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
}

export default function Linha() {
  const root = useRef(null);
  const palco = useRef(null);
  const esteira = useRef(null);
  const [i, setI] = useState(0);
  const [pronto, setPronto] = useState(false);

  const p = ITENS[i] ?? LINHA[0];
  /* o tema mora no produto: a Ultra é a lata branca da linha, e a
     vitrine assume a personalidade de quem está no palco */
  const tema = p.tema ?? "escuro";

  const irRef = useRef(null);
  /* ANDAR, não ir para um índice: o carrossel é um anel com mais vagas do
     que latas (as duas se repetem para a volta acontecer fora da tela),
     então o que a seta manda é um PASSO. Quem traduz passo em produto é a
     cena, que devolve o índice pelo `aoTrocar`. */
  const ir = (passo) => {
    if (esteira.current) esteira.current.andar(passo);
    else setI((k) => (((k + passo) % N) + N) % N);
  };
  irRef.current = ir;

  /* monta ao se aproximar: dois contextos WebGL vivos desde o primeiro
     quadro custam caro numa página que abre no herói */
  useEffect(() => {
    const alvo = root.current;
    /* interruptor de diagnóstico: ver src/lib/modo.js */
    if (!alvo || sem3d()) return;
    let vivo = true;
    let c = null;

    /* MONTAR CEDO, NÃO "AO SE APROXIMAR".

       A montagem cria um contexto WebGL e gera o mapa de ambiente, e
       isso é trabalho síncrono. Amarrado à aproximação da seção, ele
       caía no meio de uma rolagem — o mesmo erro que fazia os modelos
       serem decodificados ali.

       Agora acontece na primeira folga do navegador depois que a página
       assentou. O observador continua, mas só como rede: se a pessoa
       rolar direto até aqui antes de a folga chegar, ele monta na hora.

       `requestIdleCallback` não existe no Safari; o `setTimeout` cobre. */
    /* declarados antes de `montar` de propósito: ele fecha sobre os dois,
       e depender de a chamada acontecer só depois seria contar com a
       temporização em vez de garantir */
    let obs = null;
    let atraso = null;
    let montou = false;

    const montar = () => {
      if (montou || !vivo) return;
      montou = true;
      obs?.disconnect();
      cancelar();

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
    };

    const ocioso = window.requestIdleCallback;
    const cancelar = () =>
      ocioso && window.cancelIdleCallback
        ? cancelIdleCallback(atraso)
        : clearTimeout(atraso);

    atraso = ocioso
      ? ocioso(montar, { timeout: 4000 })
      : setTimeout(montar, 2500);

    obs = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) montar();
      },
      { rootMargin: "600px" },
    );
    obs.observe(alvo);

    return () => {
      vivo = false;
      obs?.disconnect();
      cancelar();
      c?.destruir();
      esteira.current = null;
    };
  }, []);

  /* A NÉVOA DA CENA SEGUE O TEMA DA SEÇÃO. Sem isto, com a seção clara
     as latas do fundo escureceriam em vez de sumir — um borrão escuro
     sobre fundo claro, que é o oposto de profundidade. Os valores batem
     com os do CSS. */
  useEffect(() => {
    esteira.current?.setNevoa(tema === "claro" ? 0xe9e9e6 : 0x000000);
  }, [tema, pronto]);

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

      if (Math.abs(d) > 60) {
        irRef.current(d < 0 ? 1 : -1);
        return;
      }

      /* CLIQUE ESCOLHE. Abaixo do limiar de arrasto o gesto foi um
         clique, e aí a lata sob o ponteiro vira a escolhida. O alvo sai
         de um raio lançado na cena, não de caixas em HTML: os objetos se
         movem em 3D, e caixa de clique em HTML por cima deles teria de
         ser reposicionada a cada quadro. */
      const r = el.getBoundingClientRect();
      const k = esteira.current?.vagaEm(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        ((e.clientY - r.top) / r.height) * 2 - 1,
      );
      if (k >= 0) esteira.current.irPara(k);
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
      data-tema={tema}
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
          onClick={() => ir(-1)}
          aria-label="anterior"
        >
          <Chevron />
        </button>
        <button
          className="ln-seta ln-seta--dir"
          type="button"
          onClick={() => ir(1)}
          aria-label="próximo"
        >
          <Chevron />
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
