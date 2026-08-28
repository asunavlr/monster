import { useRef, useState } from 'react';
import { gsap, useGSAP, prefersReduced } from '../lib/anim.js';
import { HORAS } from '../dados.js';

/* ============================================================
   03 · A HORA

   Quatro horários, do fim da tarde ao amanhecer. A rolagem avança o
   relógio e o fundo escurece junto — e o verde acende UMA vez, às 3h,
   que é quando a lata é aberta.

   Isto substitui um bloco de verde chapado em tela cheia. A troca não é
   de gosto: verde ocupando a tela inteira o tempo todo deixa de ser
   corte e vira superfície, que é o erro que a identidade desta peça
   proíbe. Como acontecimento — um instante, no ponto certo — a mesma cor
   pesa muito mais.

   O gesto é PRESO porque a pausa É o conteúdo: sem prender, os quatro
   horários viram uma lista e o relógio não tem por onde correr.
   ============================================================ */

export default function Horas() {
  const root = useRef(null);
  const [ativo, setAtivo] = useState(0);

  useGSAP(
    () => {
      if (prefersReduced()) {
        setAtivo(2);
        return;
      }

      const passos = HORAS.length;

      ScrollTriggerPassos();

      function ScrollTriggerPassos() {
        gsap.to(
          { p: 0 },
          {
            p: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              /* uma tela por horário: menos que isso e a leitura de cada
                 um vira um piscar */
              end: `+=${passos * 90}%`,
              pin: true,
              scrub: 0.5,
              onUpdate: (self) => {
                const i = Math.min(passos - 1, Math.floor(self.progress * passos));
                setAtivo(i);
              },
            },
          }
        );
      }
    },
    { scope: root }
  );

  const hora = HORAS[ativo];

  return (
    <section
      className="hs"
      ref={root}
      data-acende={hora.acende ? '1' : '0'}
      aria-labelledby="hs-t"
    >
      {/* o clarão: só existe no passo que acende */}
      <div className="hs-clarao" aria-hidden="true" />

      <div className="hs-in">
        <p className="rotulo" id="hs-t">
          03 · a hora
        </p>

        {/* o relógio: os dígitos trocam, a caixa não se move */}
        <p className="hs-relogio" aria-live="polite">
          {hora.h}
        </p>

        <h2 className="hs-titulo">{hora.t}</h2>
        <p className="hs-texto">{hora.d}</p>

        {/* a régua: mostra onde a rolagem está sem precisar de número */}
        <ol className="hs-regua" aria-hidden="true">
          {HORAS.map((x, i) => (
            <li key={x.h} data-on={i <= ativo ? '1' : '0'} data-acende={x.acende ? '1' : '0'}>
              <span />
              <b>{x.h}</b>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
