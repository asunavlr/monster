import { cn } from "@/lib/utils";

/* ============================================================
   Marquee diagonal — port do "Great UI Diagonal Marquee Carousel"
   (@saurabh-2607, 21st.dev), em JavaScript.

   DUAS MUDANÇAS em relação ao original, e as duas pelo mesmo motivo:
   não temos fotografia do produto.

   · Os cartões deixam de ser `<img>` e passam a ser BLOCOS — cor de
     sabor, número e palavra. O original recorta paisagens; aqui a
     carga visual vem da cor e do tipo, que é o que a marca tem.

   · O desvanecimento das pontas usa o preto da página em vez do branco
     do original, e existe em cima e embaixo — a faixa passa POR TRÁS da
     manchete, então precisa morrer antes de encostar nela.

   O resto é o original: cinco fileiras, velocidades diferentes,
   direções alternadas, rotação no conjunto. É a diferença de
   velocidade entre as fileiras que produz a profundidade.
   ============================================================ */

function Cartao({ item }) {
  return (
    <div className="mq-cartao" style={{ "--cor": item.cor }} aria-hidden="true">
      <span className="mq-num">{item.num}</span>
      <span className="mq-nome">{item.nome}</span>
    </div>
  );
}

function Fileira({ itens, velocidade, direcao }) {
  return (
    <div className="mq-fileira">
      <div
        className={cn("mq-trilho", direcao === -1 ? "mq-esq" : "mq-dir")}
        style={{ "--v": `${velocidade}s` }}
      >
        {/* duas cópias e a animação até -50%: no corte, a segunda está
            onde a primeira começou, então o laço não tem emenda */}
        {[0, 1].map((c) => (
          <div className="mq-grupo" key={c}>
            {itens.map((item, i) => (
              <Cartao item={item} key={`${c}-${i}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MarqueeDiagonal({
  itens,
  angulo = -22,
  base = 120,
  className,
}) {
  /* três repetições por fileira: uma cópia precisa ser MAIS LARGA QUE A
     TELA, senão aparece um vão no meio do percurso */
  const fila = [...itens, ...itens, ...itens];
  const inversa = [...fila].reverse();

  return (
    <div className={cn("mq", className)} aria-hidden="true">
      <div
        className="mq-conjunto"
        style={{ transform: `rotate(${angulo}deg)` }}
      >
        <Fileira itens={fila} velocidade={base} direcao={-1} />
        <Fileira itens={inversa} velocidade={base - 18} direcao={1} />
        <Fileira itens={fila} velocidade={base + 16} direcao={-1} />
        <Fileira itens={inversa} velocidade={base - 8} direcao={1} />
        <Fileira itens={fila} velocidade={base + 26} direcao={-1} />
      </div>

      <span className="mq-fade mq-fade--topo" />
      <span className="mq-fade mq-fade--base" />
    </div>
  );
}
