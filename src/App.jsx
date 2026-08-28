import { useCallback, useEffect, useRef, useState } from "react";
import { useLenis } from "./lib/anim.js";
import Fundo from "./components/Fundo.jsx";
import { precarregarModelos } from "./lib/modelos.js";
import { sem3d } from "./lib/modo.js";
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
import { SABORES, LINHA } from "./dados.js";

export default function App() {
  /* A DECODIFICAÇÃO DOS MODELOS ACONTECE DURANTE A CORTINA.

     Ela é síncrona na thread principal, e antes acontecia quando o
     catálogo "se aproximava" — 300px antes dele, ou seja, exatamente ao
     entrar na seção verde. Era esse bloco de JavaScript segurando o
     quadro, e não pintura, que travava a rolagem ali.

     Aqui a mesma conta cai no único momento em que a espera já está
     combinada com quem olha: a tela de abertura. */
  useEffect(() => {
    if (sem3d()) return;
    const urls = [
      ...SABORES.map((s) => s.modelo),
      ...LINHA.map((o) => o.modelo),
    ];
    precarregarModelos(urls);
  }, []);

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
