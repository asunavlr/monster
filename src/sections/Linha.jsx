import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReduced } from "../lib/anim.js";
import { LINHA } from "../dados.js";

/* ============================================================
   05 · A LINHA

   O catálogo virou VITRINE 3D: a lata escolhida fica no centro do palco,
   girando no próprio eixo como no herói, e trocar de produto dissolve
   uma lata na outra em vez de trocar de foto.

   É a mesma `montarCena` do herói, montada uma segunda vez com dois
   parâmetros diferentes: `desvio: 0` (aqui a lata é o assunto e fica
   centrada — no herói ela vive na metade direita, porque o texto ocupa a
   esquerda) e escala maior, já que nada disputa a área.

   TRÊS CUIDADOS QUE VALE ENTENDER ANTES DE MEXER:

   · A CENA SÓ MONTA QUANDO A SEÇÃO CHEGA. Dois contextos WebGL vivos
     desde o primeiro quadro custam memória e bateria numa página que
     abre no herói. O IntersectionObserver adia isso para quando o
     catálogo entra em cena — e uma vez montado, fica.

   · AS QUATRO APONTAM PARA O MESMO GLB por ora. A cena guarda um cache
     por URL e clona, senão o mesmo arquivo de 2,5 MB seria decodificado
     quatro vezes.

   · AS MINIATURAS CONTINUAM SENDO OS PNG. Elas precisam ser legíveis a
     72px e carregar antes do 3D — um segundo canvas por item seria caro
     e ilegível nesse tamanho.
   ============================================================ */

export default function Linha() {
  const root = useRef(null);
  const palco = useRef(null);
  const trilho = useRef(null);
  const cena = useRef(null);
  const [i, setI] = useState(0);
  const [pronto, setPronto] = useState(false);

  const p = LINHA[i];

  /* monta a cena na primeira vez que a seção aparece */
  useEffect(() => {
    const alvo = root.current;
    if (!alvo) return;

    let vivo = true;
    let c = null;

    const montar = () => {
      import("../lib/cena.js")
        .then(({ montarCena }) =>
          montarCena(palco.current, {
            sabores: LINHA,
            desvio: 0,
            escala: 4.2,
            aoTrocar: (k) => setI(k),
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
    };

    const obs = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        obs.disconnect();
        montar();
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

      gsap.from(".ln-opcao", {
        y: 30,
        autoAlpha: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out",
        scrollTrigger: { trigger: ".ln-lista", start: "top 88%", once: true },
      });

      /* o mouse move a lata do palco, como no herói: sem isso a vitrine
         parece um vídeo em loop em vez de um objeto na sala */
      const mover = (e) => {
        const r = palco.current?.getBoundingClientRect();
        if (!r) return;
        cena.current?.setAlvo(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          ((e.clientY - r.top) / r.height) * 2 - 1,
        );
      };
      const sai = () => cena.current?.solta();
      const el = palco.current;
      el?.addEventListener("pointermove", mover);
      el?.addEventListener("pointerleave", sai);
      return () => {
        el?.removeEventListener("pointermove", mover);
        el?.removeEventListener("pointerleave", sai);
      };
    },
    { scope: root },
  );

  /* o carrossel segue a escolha. Vale para o clique numa lata fora da
     vista e para as setas, que podem dar a volta do último ao primeiro —
     sem isto a seta avançaria o 3D e o trilho ficaria para trás. */
  useEffect(() => {
    const alvo = trilho.current?.children?.[i];
    if (!alvo) return;
    alvo.scrollIntoView({
      behavior: prefersReduced() ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [i]);

  const escolher = (k) => {
    if (k === i) return;
    /* o React acompanha a cena, não o contrário: `trocar` dispara o
       `aoTrocar`, que chama o `setI`. Assim texto e lata nunca ficam
       fora de sincronia se a dissolução for interrompida. */
    if (cena.current) cena.current.trocar(gsap, k);
    else setI(k);
  };

  return (
    <section
      className="ln"
      id="linha"
      ref={root}
      style={{ "--c": p.cor }}
      data-pronto={pronto ? "1" : "0"}
      aria-labelledby="ln-t"
    >
      <header className="ln-topo">
        <p className="rotulo">05 · a linha</p>
        <h2 className="titulo" id="ln-t">
          monster energy <span className="destaque">drinks</span>
        </h2>
      </header>

      <div className="ln-vitrine">
        {/* o chão: camada própria porque ele precisa sangrar para fora da
            caixa. Como `background` da vitrine, o gradiente era cortado
            pela borda e virava uma sombra com quina reta. */}
        <span className="ln-chao" aria-hidden="true" />

        {/* o palco 3D. A lata escolhida gira aqui; a troca dissolve uma
            na outra dentro da própria cena. */}
        <div className="ln-palco" ref={palco} aria-hidden="true" />

        {/* enquanto o WebGL não sobe (ou não existe), o PNG segura o
            lugar — a vitrine nunca fica vazia */}
        <img className="ln-reserva" src={p.img} alt="" aria-hidden="true" />

        {/* a ficha vive fora do canvas: texto dentro de WebGL não é
            selecionável nem lido por leitor de tela */}
        <div className="ln-ficha" key={p.id}>
          <p className="ln-sub">{p.sub}</p>
          <h3>{p.nome}</h3>
          <p className="ln-desc">{p.d}</p>
        </div>
      </div>

      {/* O CARROSSEL. Não é uma fila de abas: ele arrasta, tem setas e
          encaixa por scroll-snap. Com quatro latas ele cabe na tela, mas
          a lista vai crescer — e uma grade fixa quebraria no quinto
          sabor, enquanto o carrossel só passa a rolar.

          A rolagem é NATIVA (overflow + scroll-snap), não simulada por
          transform: assim o trackpad, o gesto de toque e o teclado
          funcionam sem eu reimplementar nenhum dos três. */}
      <div className="ln-carrossel">
        <button
          className="ln-seta"
          type="button"
          onClick={() => escolher((i - 1 + LINHA.length) % LINHA.length)}
          aria-label="produto anterior"
        >
          ‹
        </button>

        <ul
          className="ln-trilho"
          ref={trilho}
          role="tablist"
          aria-label="linha de produtos"
        >
          {LINHA.map((o, k) => (
            <li key={o.id}>
              <button
                className="ln-opcao"
                type="button"
                role="tab"
                aria-selected={k === i}
                style={{ "--c": o.cor }}
                onClick={() => escolher(k)}
              >
                <img src={o.img} alt="" aria-hidden="true" loading="lazy" />
                <b>{o.nome}</b>
                <i>{o.sub}</i>
              </button>
            </li>
          ))}
        </ul>

        <button
          className="ln-seta"
          type="button"
          onClick={() => escolher((i + 1) % LINHA.length)}
          aria-label="próximo produto"
        >
          ›
        </button>
      </div>
    </section>
  );
}
