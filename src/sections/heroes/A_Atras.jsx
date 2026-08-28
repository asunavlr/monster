import { useRef } from 'react';
import { MARCA } from '../../dados.js';
import { useCena, Poeira } from './base.jsx';

/* ============================================================
   HERÓI A · o tipo atrás da lata

   A palavra vive ATRÁS do objeto — grande, apagada, recortada pela
   lata que passa na frente. É a leitura de pôster de show: o nome não
   compete com a figura, ele a sustenta.

   A profundidade é declarada por camada em `data-z`, e o mouse move
   cada uma na medida da sua distância. A palavra de trás quase não se
   mexe; o rótulo da frente anda bastante. É essa diferença — e não o
   tamanho — que o olho lê como profundidade.
   ============================================================ */

export default function HeroiA() {
  const root = useRef(null);
  const palco = useRef(null);
  const { pronto } = useCena(root, palco, { enquadre: { y: 0.2, z: 8.6, fov: 30 } });

  return (
    <section className="hr hr-a" id="topo" ref={root} data-pronto={pronto ? '1' : '0'}>
      <Poeira />

      {/* fundo: a palavra gigante, quase apagada */}
      <p className="hra-fundo" data-z="0.15" aria-hidden="true">
        beast
      </p>

      <div className="hra-palco-fora">
        <div className="hra-palco" ref={palco} aria-hidden="true" />
      </div>

      <div className="hra-frente">
        <h1 className="titulo hra-h1" data-z="0.55">
          <span>desperte</span>
          <span className="destaque">a fera</span>
        </h1>

        <p className="hra-sub" data-z="0.8">
          160 mg de cafeína, taurina e ginseng em 473 ml.
        </p>
      </div>

      <p className="hr-canto hr-canto--esq" data-z="1">
        {MARCA.tagline}
      </p>
      <p className="hr-canto hr-canto--dir" data-z="1">
        role para ver
      </p>
    </section>
  );
}
