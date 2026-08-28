/* ============================================================
   A lata.

   Não é 3D. Chegou a ser — um cilindro em three.js com o rótulo
   desenhado em canvas —, e o resultado foi ruim pelo motivo certo: sem
   a arte real do produto, a lata 3D INVENTA um rótulo, e rótulo
   inventado numa peça de marca é pior do que não ter lata.

   Isto aqui é uma silhueta honesta: gradiente de alumínio, a marca
   original em faixas e o corpo do texto. Ela não finge ser foto, e some
   sem prejuízo no dia em que a foto de verdade entrar.

   De quebra, tira ~185KB de three.js e um contexto WebGL da primeira
   dobra — que é o que mais pesa no celular.
   ============================================================ */

export default function Lata({ className = '', escala = 1 }) {
  return (
    <div className={`lt ${className}`} style={{ '--e': escala }} aria-hidden="true">
      <span className="lt-corpo">
        <span className="lt-marca" />
        <b>marca</b>
        <i>473 ml · 160 mg</i>
      </span>
    </div>
  );
}
