import { MARCA, MENU } from '../dados.js';

export default function Rodape() {
  return (
    <footer className="rp">
      <div className="rp-topo">
        <p className="rp-grito">{MARCA.grito}</p>
        <img className="rp-logo" src="/marca/claw.png" alt="Monster Energy" width="802" height="363" />
      </div>

      <nav className="rp-links" aria-label="Rodapé">
        {MENU.map(([id, rot]) => (
          <a key={id} href={`#${id}`}>
            {rot}
          </a>
        ))}
      </nav>

      {/* O aviso não é rodapé de praxe: é peça conceito de uma marca que
          não encomendou o trabalho, e quem abrir o link precisa saber
          disso antes de confundir com material oficial. */}
      <p className="rp-aviso">
        Conceito de redesenho, sem vínculo com a Monster Energy. Marca, garra e
        nomes de produto pertencem a Monster Energy Company. Peça de
        demonstração — não é material oficial.
      </p>

      <p className="rp-comply">
        Feito por{' '}
        <a href="https://comply.website" target="_blank" rel="noopener">
          Comply
        </a>
      </p>
    </footer>
  );
}
