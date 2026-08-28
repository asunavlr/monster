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

/* as latas que têm GLB, e de quebra o mapa entre os dois índices */
const COM_MODELO = LINHA.filter((o) => o.modelo);
const NA_CENA = LINHA.map((o) => COM_MODELO.findIndex((m) => m.id === o.id));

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
            /* SÓ AS QUE TÊM MODELO entram na cena — carregar `null`
               derrubaria o loader. Como isso torna o índice da cena
               diferente do índice do catálogo, a tradução vive em
               COM_MODELO e é usada nos dois sentidos. */
            sabores: COM_MODELO,
            desvio: 0,
            escala: 4.2,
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

  /* O CARROSSEL SEGUE A ESCOLHA — e a escolha segue o carrossel.

     São dois sentidos e eles se mordem: rolar até o centro dispara a
     seleção, e a seleção rola até o centro. Sem trava, um clique faria a
     rolagem programada disparar uma nova seleção, que rolaria de novo.

     `dirigindo` é essa trava: ela marca que a rolagem em curso partiu do
     código, e o ouvinte a ignora até ela terminar. */
  const dirigindo = useRef(false);
  const parada = useRef(null);

  useEffect(() => {
    const alvo = trilho.current?.children?.[i];
    if (!alvo) return;
    dirigindo.current = true;
    clearTimeout(parada.current);
    alvo.scrollIntoView({
      behavior: prefersReduced() ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
    parada.current = setTimeout(() => {
      dirigindo.current = false;
    }, 600);
    return () => clearTimeout(parada.current);
  }, [i]);

  /* ANDAR PARA O LADO É ESCOLHER. O item mais próximo do centro do
     trilho vira o selecionado assim que a rolagem descansa — é o gesto
     de escolher personagem, onde a vaga do meio é a escolhida.

     O debounce de 90ms existe porque o evento de rolagem dispara dezenas
     de vezes por gesto: sem ele, arrastar de uma ponta à outra montaria
     e desmontaria a lata em cada item do caminho. */
  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    let t = null;

    const descansou = () => {
      if (dirigindo.current) return;
      const meio = el.scrollLeft + el.clientWidth / 2;
      let perto = 0;
      let menor = Infinity;
      [...el.children].forEach((li, k) => {
        const c = li.offsetLeft + li.offsetWidth / 2;
        const d = Math.abs(c - meio);
        if (d < menor) {
          menor = d;
          perto = k;
        }
      });
      escolherRef.current(perto);
    };

    const aoRolar = () => {
      clearTimeout(t);
      t = setTimeout(descansou, 90);
    };
    el.addEventListener("scroll", aoRolar, { passive: true });
    return () => {
      clearTimeout(t);
      el.removeEventListener("scroll", aoRolar);
    };
  }, []);

  const escolherRef = useRef(null);

  const escolher = (k) => {
    if (k === i || k < 0 || k >= LINHA.length) return;
    setI(k);
    /* só troca a lata da cena quando a escolhida TEM modelo; nas outras
       o palco fica com a arte ampliada e a cena para onde estava */
    if (NA_CENA[k] >= 0) cena.current?.trocar(gsap, NA_CENA[k]);
  };
  escolherRef.current = escolher;

  return (
    <section
      className="ln"
      id="linha"
      ref={root}
      style={{ "--c": p.cor }}
      data-pronto={pronto && !!p.modelo ? "1" : "0"}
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

        {/* A ARTE NO PALCO. Faz dois papéis com a mesma tag:

            · reserva, enquanto o WebGL não sobe (ou nunca sobe);
            · substituta definitiva das latas sem GLB — elas aparecem
              pela própria arte ampliada, em vez de emprestarem o modelo
              de outra lata.

            Por isso o `data-3d` não olha só se a cena está pronta: ele
            pergunta se ESTA lata tem modelo. */}
        <img
          className="ln-reserva"
          src={p.img}
          alt=""
          aria-hidden="true"
          key={p.id}
        />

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
