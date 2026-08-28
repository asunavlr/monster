import { useCallback, useRef, useState } from "react";
import { useLenis } from "./lib/anim.js";
import Fundo from "./components/Fundo.jsx";
import Abertura from "./sections/Abertura.jsx";
import Tarja from "./sections/Tarja.jsx";
import Nav from "./sections/Nav.jsx";
import Capa from "./sections/Capa.jsx";
import Invertido from "./sections/Invertido.jsx";
import Linha from "./sections/Linha.jsx";
import Dentro from "./sections/Dentro.jsx";
import Galeria from "./sections/Galeria.jsx";
import Onde from "./sections/Onde.jsx";
import Rodape from "./sections/Rodape.jsx";

export default function App() {
  const root = useRef(null);
  const [aberto, setAberto] = useState(false);
  useLenis();

  const fechar = useCallback(() => setAberto(true), []);

  return (
    <div ref={root} data-pronto={aberto ? "1" : "0"}>
      <Fundo />

      <Abertura aoFechar={fechar} />

      <a className="skip" href="#main">
        Pular para o conteúdo
      </a>

      <Tarja />
      <Nav />

      <main id="main">
        <Capa />
        <Invertido />
        <Linha />
        <Dentro />
        <Galeria />
        <Onde />
      </main>

      <Rodape />
    </div>
  );
}
