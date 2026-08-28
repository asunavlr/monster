import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/anim.js';
import { MENU } from '../dados.js';
import Marca from './Marca.jsx';

/* ============================================================
   A barra.

   Some ao rolar para baixo e volta na subida: rolar para cima é quase
   sempre "quero ir para outro lugar". Sobre o preto ela não precisa de
   vidro nem de sombra — uma linha basta.

   No celular existe MENU. Deixar os links sumirem abaixo de 900px é
   apagar a navegação inteira no aparelho mais usado.
   ============================================================ */

export default function Nav() {
  const root = useRef(null);
  const [oculta, setOculta] = useState(false);
  const [fundo, setFundo] = useState(false);
  const [menu, setMenu] = useState(false);

  useGSAP(
    () => {
      ScrollTrigger.create({ start: 100, end: 'max', onToggle: (s) => setFundo(s.isActive) });
      ScrollTrigger.create({
        start: 240,
        end: 'max',
        onUpdate: (s) => setOculta(s.direction === 1 && !menu),
      });
      gsap.from(root.current, { y: -18, autoAlpha: 0, duration: 0.7, delay: 2.4 });
    },
    { scope: root, dependencies: [menu] }
  );

  /* o menu fecha ao navegar: sem isto, tocar num link rola por baixo de
     uma folha que continua cobrindo a tela */
  useEffect(() => {
    if (!menu) return;
    const clicou = (e) => e.target.closest('a') && setMenu(false);
    const esc = (e) => e.key === 'Escape' && setMenu(false);
    document.addEventListener('click', clicou);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('click', clicou);
      document.removeEventListener('keydown', esc);
    };
  }, [menu]);

  return (
    <header
      className="nv"
      ref={root}
      data-oculta={oculta ? '1' : '0'}
      data-fundo={fundo ? '1' : '0'}
    >
      <div className="nv-in">
        <a className="nv-marca" href="#topo" aria-label="Monster Energy — início">
          <Marca className="nv-marca-svg" cor="var(--acento)" />
          <b>monster</b>
        </a>

        <nav className="nv-links" aria-label="Principal">
          {MENU.map(([id, rot]) => (
            <a key={id} href={`#${id}`}>
              {rot}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="nv-menu"
          onClick={() => setMenu((v) => !v)}
          aria-expanded={menu}
          aria-label={menu ? 'Fechar menu' : 'Abrir menu'}
        >
          {menu ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.nav
            className="nv-folha"
            aria-label="Menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {MENU.map(([id, rot]) => (
              <a key={id} href={`#${id}`}>
                {rot}
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
