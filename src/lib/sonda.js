/* ============================================================
   A SONDA — só em desenvolvimento.

   Chega de adivinhar de onde vem o engasgo. Esta sonda mede três coisas
   ao mesmo tempo e mostra num painel:

   · FPS instantâneo e o PIOR QUADRO dos últimos dois segundos. Média
     esconde engasgo: 58 de média com um quadro de 180ms é exatamente a
     sensação de travar, e a média não conta isso.

   · TAREFAS LONGAS (`longtask`), que são blocos de JavaScript acima de
     50ms segurando a linha principal. Se o engasgo aparece aqui, a culpa
     é de código nosso; se NÃO aparece e mesmo assim o quadro estoura, a
     culpa é de pintura ou composição — CSS, não JS. Essa distinção é a
     que decide onde procurar.

   · A SEÇÃO EM QUE O PIOR QUADRO ACONTECEU, para o número ter endereço.

   O painel se ativa com a tecla `p` e some com ela. Nada disto vai para
   produção: o módulo inteiro é carregado sob `import.meta.env.DEV`.
   ============================================================ */

export function ligarSonda() {
  const painel = document.createElement("div");
  painel.style.cssText = `
    position:fixed; z-index:9999; left:8px; bottom:8px; display:none;
    padding:8px 10px; border:1px solid #a6ff00; border-radius:4px;
    background:rgba(0,0,0,.86); color:#a6ff00;
    font:11px/1.5 ui-monospace,monospace; white-space:pre; pointer-events:none;
  `;
  document.body.appendChild(painel);

  let ligado = false;
  addEventListener("keydown", (e) => {
    if (e.key !== "p" || e.metaKey || e.ctrlKey) return;
    ligado = !ligado;
    painel.style.display = ligado ? "block" : "none";
  });

  /* qual seção está no meio da tela agora */
  const ondeEstou = () => {
    const meio = innerHeight / 2;
    const secoes = document.querySelectorAll("section[class], footer[class]");
    for (const s of secoes) {
      const r = s.getBoundingClientRect();
      if (r.top <= meio && r.bottom >= meio) return s.className.split(" ")[0];
    }
    return "?";
  };

  /* tarefas longas: JS segurando a linha principal */
  let tarefas = [];
  try {
    new PerformanceObserver((lista) => {
      for (const t of lista.getEntries()) {
        tarefas.push({ ms: Math.round(t.duration), onde: ondeEstou() });
      }
      tarefas = tarefas.slice(-6);
    }).observe({ entryTypes: ["longtask"] });
  } catch {
    /* Safari não implementa longtask: o painel segue útil pelos quadros */
  }

  let anterior = performance.now();
  let pior = 0;
  let piorOnde = "";
  let quadros = 0;
  let soma = 0;
  let ultimoRelato = anterior;

  const passo = (agora) => {
    requestAnimationFrame(passo);
    const dt = agora - anterior;
    anterior = agora;
    if (dt > pior) {
      pior = dt;
      piorOnde = ondeEstou();
    }
    quadros++;
    soma += dt;

    if (agora - ultimoRelato < 500) return;
    ultimoRelato = agora;

    if (ligado) {
      const fps = Math.round(1000 / (soma / quadros));
      painel.textContent =
        `fps ${fps}\n` +
        `pior quadro ${Math.round(pior)}ms  (${piorOnde})\n` +
        `secao ${ondeEstou()}\n` +
        (tarefas.length
          ? `tarefas longas:\n` +
            tarefas.map((t) => `  ${t.ms}ms  ${t.onde}`).join("\n")
          : `tarefas longas: nenhuma`);
    }
    /* a janela do pior quadro reinicia a cada dois segundos: senão o
       painel congela no engasgo do carregamento e nunca mais muda */
    if (quadros > 120) {
      pior = 0;
      quadros = 0;
      soma = 0;
    }
  };
  requestAnimationFrame(passo);

  console.info("sonda: tecla P mostra o painel de quadros");
}
