import { MARCA, RODAPE } from "../dados.js";

/* ============================================================
   RODAPÉ

   A versão anterior era três linhas soltas embaixo de um grito grande, e
   terminava a página no vazio. Um rodapé de marca fecha o assunto: o
   grito em escala de outdoor, as colunas de destino, e só então o miúdo
   legal.

   A garra fica GRANDE e cortada pela base, como uma marca carimbada no
   fim da página — o mesmo gesto do rótulo, onde ela nunca cabe inteira.
   ============================================================ */

export default function Rodape() {
  return (
    <footer className="rp">
      <div className="rp-topo">
        {/* O LOGOTIPO FALTAVA. Um rodapé de marca que não assina é uma
            página que termina no meio: a garra grande atrás é textura, e
            textura não substitui assinatura. */}
        <img
          className="rp-logo"
          src="/marca/claw.png"
          alt="Monster Energy"
          width="802"
          height="363"
        />
        <div className="rp-grito">
          <p>{MARCA.grito}</p>
          <span>{MARCA.tagline}</span>
        </div>
      </div>

      <div className="rp-grade">
        {RODAPE.map((col) => (
          <nav className="rp-col" key={col.t} aria-label={col.t}>
            <h3>{col.t}</h3>
            <ul>
              {col.l.map(([href, rot]) => (
                <li key={rot}>
                  <a href={href}>{rot}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* a garra sangrando pela base; decorativa, some do leitor de tela */}
      <img
        className="rp-garra"
        src="/marca/claw.png"
        alt=""
        aria-hidden="true"
        width="802"
        height="363"
        loading="lazy"
      />

      <div className="rp-pe">
        {/* O aviso não é rodapé de praxe: é peça conceito de uma marca que
            não encomendou o trabalho, e quem abrir o link precisa saber
            disso antes de confundir com material oficial. */}
        <p className="rp-aviso">
          Conceito de redesenho, sem vínculo com a Monster Energy. Marca, garra
          e nomes de produto pertencem a Monster Energy Company. Peça de
          demonstração — não é material oficial.
        </p>
        <p className="rp-comply">
          Feito por{" "}
          <a href="https://comply.website" target="_blank" rel="noopener">
            Comply
          </a>
        </p>
      </div>
    </footer>
  );
}
