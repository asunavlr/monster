import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles/app.css";

/* a sonda de desempenho existe SÓ em desenvolvimento: o `import.meta.env.DEV`
   é estático, então o módulo inteiro some do pacote de produção */
if (import.meta.env.DEV) {
  import("./lib/sonda.js").then(({ ligarSonda }) => ligarSonda());
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
