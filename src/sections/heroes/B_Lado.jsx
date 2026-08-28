import { useRef } from 'react';
import { MARCA, DENTRO } from '../../dados.js';
import { useCena, Poeira } from './base.jsx';

/* ============================================================
   HERÓI B · a lata em diagonal, ficha ao lado

   Composição de anúncio de revista: o objeto ocupa a direita em
   diagonal, o texto se organiza numa coluna à esquerda e a ficha entra
   embaixo como prova.

   É a versão que menos depende de efeito e a que mais aguenta conteúdo
   — a única das três em que cabe informação sem virar poluição.
   ============================================================ */

export default function HeroiB() {
  const root = useRef(null);
  const palco = useRef(null);
  const { pronto } = useCena(root, palco, { enquadre: { y: 0.1, z: 8.2, fov: 32 } });

  return (
    <section className="hr hr-b" id="topo" ref={root} data-pronto={pronto ? '1' : '0'}>
      <Poeira n={18} />

      <div className="hrb-texto">
        <p className="rotulo" data-z="0.9">
          {MARCA.tagline}
        </p>

        <h1 className="titulo hrb-h1" data-z="0.6">
          <span>desperte</span>
          <span className="destaque">a fera</span>
        </h1>

        <p className="hrb-sub" data-z="0.75">
          A lata que virou identidade de quem trabalha, joga e corre quando o
          resto dorme.
        </p>

        <dl className="hrb-ficha" data-z="0.9">
          {DENTRO.slice(0, 3).map((d) => (
            <div key={d.t}>
              <dt>{d.t}</dt>
              <dd>{d.r}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="hrb-palco" ref={palco} aria-hidden="true" />
    </section>
  );
}
