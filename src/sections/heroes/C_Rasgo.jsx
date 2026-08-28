import { useRef } from 'react';
import { MARCA } from '../../dados.js';
import { useCena, Poeira } from './base.jsx';

/* ============================================================
   HERÓI C · o rasgo

   A tela é cortada por uma faixa diagonal, e a lata aparece DENTRO do
   corte. Acima e abaixo, o mesmo tipo em espelho, deslocado — como se a
   página tivesse sido rasgada e as duas metades escorregado.

   É a mais autoral das três e a que menos serve para conteúdo: ela diz
   uma coisa só, muito alto. Boa como abertura de campanha, arriscada
   como página permanente.
   ============================================================ */

export default function HeroiC() {
  const root = useRef(null);
  const palco = useRef(null);
  const { pronto } = useCena(root, palco, { enquadre: { y: 0, z: 7.6, fov: 34 } });

  return (
    <section className="hr hr-c" id="topo" ref={root} data-pronto={pronto ? '1' : '0'}>
      <Poeira n={20} />

      <div className="hrc-metade hrc-metade--alto" data-z="0.3">
        <p aria-hidden="true">desperte</p>
      </div>

      {/* a faixa: a lata mora dentro dela */}
      <div className="hrc-faixa">
        <div className="hrc-palco" ref={palco} aria-hidden="true" />
      </div>

      <div className="hrc-metade hrc-metade--baixo" data-z="0.3">
        <p aria-hidden="true">a fera</p>
      </div>

      {/* o texto real para leitor de tela e busca; o de cima é decorativo */}
      <h1 className="hrc-oculto">desperte a fera</h1>

      <p className="hr-canto hr-canto--esq" data-z="1">
        {MARCA.tagline}
      </p>
      <p className="hr-canto hr-canto--dir" data-z="1">
        160 mg · 473 ml
      </p>
    </section>
  );
}
