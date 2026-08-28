import { useState } from 'react';
import { motion } from 'framer-motion';
import { SABORES } from '../dados.js';
import Marca from './Marca.jsx';

/* ============================================================
   04 · SABORES

   O sabor escolhido reescreve `--acento` na SEÇÃO, e tudo lá dentro
   deriva dele: a garra, o número, a borda, o brilho. Trocar de sabor
   deixa de ser marcar um botão e passa a ter consequência visível.

   O preto NÃO muda. Foi a decisão que mais mudou o resultado: pintar o
   fundo com a cor do sabor deixava a página parecendo qualquer marca de
   energético. Na Monster o preto é a superfície e a cor é o corte.
   ============================================================ */

export default function Sabores() {
  const [ativo, setAtivo] = useState(SABORES[0].id);
  const sabor = SABORES.find((s) => s.id === ativo);

  return (
    <section className="sb" id="sabores" style={{ '--acento': sabor.acento }}>
      <header className="sb-topo">
        <p className="rotulo">04 · sabores</p>
        <h2 className="titulo">
          escolha o seu <span className="destaque">corte</span>
        </h2>
      </header>

      <div className="sb-grade">
        <ul className="sb-lista" role="tablist" aria-label="Sabores">
          {SABORES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                role="tab"
                aria-selected={ativo === s.id}
                onClick={() => setAtivo(s.id)}
                style={{ '--cor': s.acento }}
              >
                {/* a pastilha viaja entre os itens com FLIP: um elemento
                    só, compartilhado, em vez de quatro que acendem */}
                {ativo === s.id && (
                  <motion.span
                    layoutId="sb-ativo"
                    className="sb-marca"
                    transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  />
                )}
                <i aria-hidden="true" />
                <b>{s.nome}</b>
              </button>
            </li>
          ))}
        </ul>

        <motion.div
          className="sb-painel"
          key={sabor.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <Marca className="sb-marca-svg" cor="var(--acento)" />
          <p className="sb-nome">{sabor.nome}</p>
          <p className="sb-nota">{sabor.nota}</p>
          <p className="sb-perfil">{sabor.perfil}</p>
        </motion.div>
      </div>
    </section>
  );
}
