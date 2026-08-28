import { useCallback, useRef, useState } from 'react';
import { useLenis } from './lib/anim.js';
import Abertura from './sections/Abertura.jsx';
import Tarja from './sections/Tarja.jsx';
import Nav from './sections/Nav.jsx';
import HeroSwitch from './sections/heroes/Switch.jsx';
import Manifesto from './sections/Manifesto.jsx';
import Sabores from './sections/Sabores.jsx';
import Dentro from './sections/Dentro.jsx';
import Mundo from './sections/Mundo.jsx';
import Onde from './sections/Onde.jsx';
import Rodape from './sections/Rodape.jsx';

export default function App() {
  const root = useRef(null);
  const [aberto, setAberto] = useState(false);
  useLenis();

  const fechar = useCallback(() => setAberto(true), []);

  return (
    <div ref={root} data-pronto={aberto ? '1' : '0'}>
      <Abertura aoFechar={fechar} />

      <a className="skip" href="#main">
        Pular para o conteúdo
      </a>

      <Tarja />
      <Nav />

      <main id="main">
        <HeroSwitch />
        <Manifesto />
        <Sabores />
        <Dentro />
        <Mundo />
        <Onde />
      </main>

      <Rodape />
    </div>
  );
}
