# Monster Energy — landing page conceito

Peça de demonstração. Comply Inc., ago/2026.

> **Aviso.** A Monster não encomendou este trabalho. Marca, logotipo e
> modelos de lata pertencem a Monster Energy Company e foram FORNECIDOS
> pelo cliente para esta peça de demonstração — não foram recriados nem
> raspados do site deles.
>
> Publicar exigiria aprovação da marca. O rodapé traz o aviso e a página
> está com `noindex`.
>
> As direções visuais estão em `mockups/`, publicadas em canvas.

---

## 1. O que a marca é, em uma frase

Não é refrigerante com cafeína: é **identidade**. A lata é preta, a garra
é verde, e a marca vive em skate, MMA, fórmula, metal e madrugada. O
produto quase não aparece nos anúncios deles — o que aparece é o mundo em
volta.

## 2. O que a landing deles faz hoje, e o que erra

A monsterenergy.com/pt-br é um catálogo: grade de latas, filtro de sabor,
notícias. Funciona como prateleira e falha como marca — o site é a única
peça da Monster que **não** parece Monster. A energia toda mora nos vídeos
e nos eventos; a página é fria.

**A tese deste redesenho:** a página precisa ter a mesma temperatura da
marca. Não mais informação — mais presença.

## 3. A ideia central

> **A garra corta. Tudo na página é consequência de um corte.**

As três marcas da garra não entram como logotipo no canto: elas são o
**mecanismo de transição**. Uma seção não termina — ela é rasgada, e a
seguinte aparece por dentro do rasgo. Isso dá à página um verbo próprio,
que é o que separa marca de catálogo.

Daí saem três decisões que valem para tudo:

- **Preto é o fundo, sempre.** Verde é corte e acento, nunca superfície.
- **Nada de foto de banco.** A lata é 3D, gerada em cena; o resto é tipo,
  luz e movimento. Isto não é economia: é o que garante que a página
  continue coerente quando as fotos oficiais entrarem no lugar.
- **A rolagem é a câmera.** Cada seção declara sua profundidade e o
  scroll atravessa as camadas — o mesmo modelo usado no daps.

## 4. Roteiro

**01 · Abertura** — o corte. Três garras rasgam o preto e a página está
atrás.

**02 · Capa** ✔ feito — reescrita quatro vezes, e o que aprendi em cada
uma vale mais que a versão final:

1. Silhueta em CSS: sem produto, tentava substituí-lo.
2. Cilindro 3D com rótulo desenhado: inventava a arte, e arte inventada
   numa peça de marca é pior que não ter lata.
3. Modelo real + partículas: o objeto certo, mas o fundo era chuvisco —
   novecentos pontos finos a alta velocidade leem como ruído, não espaço.
4. Modelo real + FOTOGRAFIA desfocada: o plano focal veio da foto, que é
   de onde ele vem numa imagem de verdade. Bokeh tem forma, cor e grão;
   desenhar isso com pontos custa caro e nunca convence.

A fonte também mudou: Anton não tem os acentos do português — "TRÊS"
saía "TRES" porque o navegador cai numa reserva glifo a glifo. Oswald
cobre latin-extended e mantém a condensada pesada.

**02 · Capa** — detalhe — a PAREDE DE TIPO (direção B dos estudos). A
manchete ocupa a tela e a lata ATRAVESSA as letras; a segunda linha é
vazada, e é dentro dela que o produto aparece. O produto não ilustra o
texto: ele o interrompe.

Não há 3D. Havia — um cilindro em three.js com o rótulo desenhado em
canvas — e saiu pelo motivo certo: sem a arte real do produto, uma lata
renderizada INVENTA um rótulo, e rótulo inventado numa peça de marca é
pior do que não ter lata. A silhueta em CSS é honesta sobre o que é, e
some sem prejuízo no dia em que a foto entrar. Saíram junto ~185KB de
three.js da primeira dobra.

**03 · Manifesto** ✔ feito — a QUEBRA (direção D). O sistema se inverte:
verde é superfície, preto é corte. Entra exatamente uma vez na página, e
isso não é economia de ideia: verde chapado repetido transforma a marca
em qualquer energético; uma vez, no meio do percurso, é um susto. Por
isso também é curta — quebra de ritmo que ocupa muito tempo vira
capítulo.

**04 · Sabores** — a paleta inteira muda com o sabor escolhido, como no
daps, mas aqui o fundo é preto e só o acento troca.

**05 · O que tem dentro** — cafeína, taurina, ginseng, B. Ficha em
monoespaçada sobre preto.

**06 · O mundo Monster** — os territórios: moto, música, games, esporte.

**07 · Onde encontrar** — não é e-commerce: a Monster vende em varejo.
A seção é um localizador, não um carrinho.

**08 · Rodapé**

## 5. Stack

A mesma base dos projetos anteriores, pelo mesmo motivo: já sabemos onde
ela quebra.

- **React + Vite**, **Tailwind v4** pelo plugin
- **GSAP + ScrollTrigger** para a câmera e as sequências
- **Lenis** para a rolagem
- **framer-motion** só para transição de estado de componente

## 6. Regras herdadas dos projetos anteriores

0. **Efeito nunca é requisito.** Todo efeito de terceiro entra com
   checagem antes e reserva depois. Uma decoração em WebGL já derrubou
   uma página inteira neste histórico.
1. `prefers-reduced-motion` desliga o movimento, não a página.
2. **Celular é a leitura principal.** Sem `100vh`, sem `min-height` de
   tela cheia em seção empilhada, alvos de 48px, campos de 16px.
3. **Gravar estado não é efeito colateral de renderizar.**
4. **Sem `drop-shadow` em filho de elemento animado** — no Safari vira
   retângulo.
5. **Auditoria antes de cada commit**: classe usada sem regra, regra sem
   uso, imagem referenciada que não existe.
