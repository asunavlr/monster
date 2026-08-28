import { useEffect, useState } from 'react';
import A_Atras from './A_Atras.jsx';
import B_Lado from './B_Lado.jsx';
import C_Rasgo from './C_Rasgo.jsx';

/* Comparador. Some quando uma versão for escolhida. */
const HEROIS = {
  a: { c: A_Atras, n: 'A · tipo atrás', d: 'a palavra vive atrás da lata' },
  b: { c: B_Lado, n: 'B · diagonal', d: 'objeto à direita, ficha à esquerda' },
  c: { c: C_Rasgo, n: 'C · rasgo', d: 'a lata dentro do corte' },
};

const ler = () => {
  const q = new URLSearchParams(location.search).get('hero');
  return q && HEROIS[q] ? q : 'a';
};

export default function HeroSwitch() {
  const [k, setK] = useState('a');
  useEffect(() => setK(ler()), []);

  const trocar = (novo) => {
    const url = new URL(location.href);
    url.searchParams.set('hero', novo);
    /* recarrega: cada herói monta a própria cena WebGL e os próprios
       ScrollTriggers, e trocar em memória deixaria os anteriores
       pendurados */
    location.replace(url.toString());
  };

  const Escolhido = HEROIS[k].c;

  return (
    <>
      <Escolhido key={k} />
      <aside className="hr-switch">
        <p>herói · 3 versões</p>
        {Object.entries(HEROIS).map(([id, v]) => (
          <button key={id} type="button" data-on={id === k ? '1' : '0'} onClick={() => trocar(id)}>
            <b>{v.n}</b>
            <span>{v.d}</span>
          </button>
        ))}
      </aside>
    </>
  );
}
