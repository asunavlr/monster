import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, prefersReduced } from '../../lib/anim.js';
import { SABORES } from '../../dados.js';

/* ============================================================
   A base compartilhada dos três heróis.

   A CENA É UMA SÓ. O que muda entre as versões é enquadramento,
   composição do tipo e o que passa na frente — não o objeto. Manter a
   cena única evita o erro clássico de comparação: três versões que
   diferem também na qualidade do render não são comparáveis, porque a
   escolha vira "qual ficou mais bonito de renderizar".
   ============================================================ */

export function useCena(root, palco, { enquadre } = {}) {
  const cena = useRef(null);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    let vivo = true;
    let c = null;

    import('../../lib/cena.js')
      .then(({ montarCena }) => montarCena(palco.current, { acento: SABORES[0].acento }))
      .then((r) => {
        if (!vivo) return r?.destruir();
        if (!r) return;
        c = r;
        cena.current = r;
        if (enquadre) r.enquadrar(enquadre);
        setPronto(true);
        /* a entrada só existe se houver cena: sem ela, o herói já nasce
           no estado final e ninguém vê falta */
        if (!prefersReduced()) r.entrar(gsap);
      })
      .catch(() => {});

    return () => {
      vivo = false;
      c?.destruir();
      cena.current = null;
    };
  }, []);

  useGSAP(
    () => {
      if (prefersReduced()) return;

      gsap.to(
        { p: 0 },
        {
          p: 1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
          onUpdate() {
            cena.current?.setRolagem(this.targets()[0].p);
          },
        }
      );

      /* O PARALAXE DAS CAMADAS DE TEXTO.

         Cada elemento com data-z declara a própria profundidade, e o
         mouse desloca todos na direção contrária — quanto mais fundo,
         menos anda. É a mesma regra da cena 3D aplicada ao DOM: sem ela
         o texto fica colado na tela enquanto o objeto tem volume, e as
         duas coisas parecem de páginas diferentes. */
      const camadas = gsap.utils.toArray('[data-z]', root.current).map((el) => ({
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }),
        amp: 46 * Number(el.dataset.z),
      }));

      const alvo = root.current;
      const mover = (e) => {
        const r = alvo.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        cena.current?.setAlvo(nx, ny);
        camadas.forEach((c) => {
          c.x(-nx * c.amp);
          c.y(-ny * c.amp * 0.6);
        });
      };
      const sair = () => {
        cena.current?.solta();
        camadas.forEach((c) => (c.x(0), c.y(0)));
      };

      if (window.matchMedia('(pointer: fine)').matches) {
        alvo.addEventListener('mousemove', mover);
        alvo.addEventListener('mouseleave', sair);
      }
      return () => {
        alvo.removeEventListener('mousemove', mover);
        alvo.removeEventListener('mouseleave', sair);
      };
    },
    { scope: root }
  );

  return { pronto };
}

/* A poeira: pontos que atravessam a cena devagar, em profundidades
   diferentes. Não é enfeite — é o que dá ESPAÇO à cena. Sem partícula
   nenhuma, o preto não tem distância e a lata parece colada num papel
   em vez de suspensa no ar.

   Semente fixa em vez de Math.random no render: com StrictMode o
   componente monta duas vezes e as posições mudariam entre elas. */
export function Poeira({ n = 26 }) {
  const pontos = Array.from({ length: n }, (_, i) => {
    const s = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = s - Math.floor(s);
    const t = Math.sin(i * 78.233) * 43758.5453;
    const r2 = t - Math.floor(t);
    return {
      x: r1 * 100,
      y: r2 * 100,
      prof: 0.25 + r2 * 0.75,
      atraso: r1 * 14,
      dur: 12 + r2 * 16,
    };
  });

  return (
    <div className="po" aria-hidden="true">
      {pontos.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            '--p': p.prof,
            animationDelay: `-${p.atraso}s`,
            animationDuration: `${p.dur}s`,
          }}
        />
      ))}
    </div>
  );
}
