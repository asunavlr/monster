/* ============================================================
   Os dados da página.

   Conceito: a Monster não encomendou este trabalho. Os nomes de sabor e
   os números vêm do material público deles; onde não havia número
   confirmado, o campo simplesmente não existe — inventar dado de rótulo
   é o erro mais caro numa peça de marca.
   ============================================================ */

export const MARCA = {
  nome: "Monster Energy",
  grito: "unleash the beast",
  tagline: "energia para quem não desacelera",
};

/* A tarja rolante: frases curtas, caixa alta, sem ponto final. É a voz
   da marca em estado bruto. */
export const TARJA = [
  "unleash the beast",
  "160mg de cafeína",
  "3 da manhã",
  "desde 2002",
  "moto · música · games · esporte",
];

export const MENU = [
  ["linha", "a linha"],
  ["dentro", "o que tem dentro"],
  ["mundo", "o mundo monster"],
  ["onde", "onde encontrar"],
];

/* Cada sabor traz o próprio acento. A página inteira lê deste valor: o
   preto não muda, o verde sim. */
/* UM sabor, um modelo. A branca saiu junto com a verde: com uma lata
   só, o herói para de ser uma vitrine rotativa e passa a ser um
   retrato — que é o que a composição pede.

   Antes: dois sabores porque eram DOIS MODELOS. A troca no herói é real — cada
   lata é um GLB próprio, com a arte que ela tem de verdade. Listar um
   sabor sem modelo faria a roda mostrar a lata errada, que é pior do que
   mostrar menos sabores.

   A lata verde saiu: o brilho dela destoava das outras duas, e três
   objetos com tratamento de luz diferente na mesma roda parecem três
   renders, não três sabores. */
export const SABORES = [
  {
    id: "black",
    nome: "Black",
    modelo: "/modelo/lata-preta.glb",
    acento: "#c9c9c9",
    chamada: "o preto",
    nota: "mesma carga, outro humor",
    perfil: "mais seco e menos doce. a versão que não pede licença.",
  },
];

/* A ficha. Números do rótulo brasileiro de 473 ml. */
export const DENTRO = [
  { t: "160 mg", r: "cafeína", d: "na lata de 473 ml" },
  { t: "taurina", r: "aminoácido", d: "presente na fórmula desde o início" },
  { t: "ginseng", r: "extrato", d: "panax, na mistura de ervas" },
  {
    t: "vitaminas B",
    r: "B3 · B6 · B12",
    d: "as que a marca destaca no rótulo",
  },
];

/* Os territórios. A Monster não patrocina esporte: ela mora nele. */
export const MUNDO = [
  {
    id: "moto",
    t: "moto",
    d: "supercross, motocross, MotoGP. onde a marca nasceu grande.",
  },
  {
    id: "musica",
    t: "música",
    d: "metal, rap e festival. a garra em palco desde 2002.",
  },
  {
    id: "games",
    t: "games",
    d: "esports e madrugada. o público que a marca entendeu primeiro.",
  },
  {
    id: "esporte",
    t: "esporte",
    d: "skate, surf, fórmula. velocidade em qualquer superfície.",
  },
];

/* Não há e-commerce: a Monster vende em varejo. A seção é localizador,
   não carrinho — e essa diferença muda o desenho inteiro dela. */
export const ONDE = [
  { t: "mercado", d: "redes nacionais e regionais, refrigerados e gôndola" },
  { t: "conveniência", d: "postos e lojas 24h, onde a compra é por impulso" },
  { t: "delivery", d: "aplicativos de entrega rápida" },
  { t: "academia", d: "lojas de suplemento e boxes" },
];

/* ---------- a linha do tempo ----------

   A seção 03. Quatro horas, do fim da tarde ao amanhecer, e o fundo
   escurece junto com elas. O verde acende UMA vez, às 3h — o momento em
   que a lata é aberta.

   É o oposto do bloco verde que estava aqui: em vez de a cor ocupar uma
   tela inteira o tempo todo, ela vira acontecimento. Meia tela de verde
   por um instante, no ponto certo, pesa mais que uma seção inteira dela.

   As horas não são alegação de eficácia — são contexto de uso. A marca
   pode dizer onde a lata costuma estar; não pode prometer o que ela faz
   com o corpo de quem bebe. */
export const HORAS = [
  {
    h: "22:00",
    t: "ainda é cedo",
    d: "o turno vira, o servidor cai, o set começa. o dia dos outros acabou.",
  },
  {
    h: "00:00",
    t: "a virada",
    d: "quem ia embora foi. quem ficou tem trabalho pela frente.",
  },
  {
    h: "03:00",
    t: "a hora",
    d: "a lata abre. 160 mg, taurina, ginseng, e mais três horas de estrada.",
    acende: true,
  },
  {
    h: "06:00",
    t: "o resto do mundo acorda",
    d: "você já está do outro lado.",
  },
];

/* A seção verde invertida. Ela funcionava como gesto e falhava como
   conteúdo — uma palavra gigante e nada em volta. Estes três blocos são
   o que faltava: a marca dizendo o que ela é, em três frases curtas que
   cabem num fundo de cor cheia sem virar parágrafo. */
export const INVERTIDO = {
  /* O título da inversão é a frase mais lida da página depois da capa —
     ela ocupa a tela inteira em preto sobre verde. "a garra corta" saiu:
     descrevia o logotipo, não a marca, e ninguém compra energético por
     causa do desenho. Esta fala da HORA, que é o que a marca vende. */
  titulo: "é sobre a hora",
  linha:
    "3 da manhã, último set, última volta. a lata é só o que estava na mão.",
  blocos: [
    {
      n: "01",
      t: "nasceu no barulho",
      d: "supercross, metal, madrugada. a marca não patrocinou esses lugares: ela apareceu dentro deles.",
    },
    {
      n: "02",
      t: "nunca pediu licença",
      d: "lata preta, garra verde, nada de mascote simpático. o desenho é o mesmo desde 2002.",
    },
    {
      n: "03",
      t: "anda onde você anda",
      d: "mercado, posto, academia, entrega. sempre gelada, sempre a um braço de distância.",
    },
  ],
};

/* ---------- a linha de produtos ----------

   A família como a loja apresenta: nome, cor da linha e o que ela é. As
   IMAGENS ESTÃO FALTANDO — temos duas latas em 3D e quatro fotos livres,
   nenhuma por sabor. Cada item traz `img: null`, e o cartão desenha uma
   `modelo` PODE SER NULO. A vitrine gira um GLB no centro, e só duas
   latas têm modelo: a preta e a Ultra. As outras duas entram assim
   mesmo, com a própria arte ampliada no palco — o carrossel de escolha
   precisa da linha inteira para fazer sentido, e emprestar o modelo de
   uma lata para outra faria a peça mentir sobre o catálogo.

   Quando os GLB chegarem, muda só este campo. */
export const LINHA = [
  {
    id: "energy",
    nome: "Monster Energy",
    sub: "o original",
    cor: "#a6ff00",
    d: "a receita de 2002. taurina, ginseng, 160 mg de cafeína.",
    img: "/produtos/original.png",
    modelo: "/modelo/lata-preta.glb",
    acento: "#a6ff00",
  },
  {
    id: "ultra",
    nome: "Monster Ultra",
    sub: "sem açúcares",
    cor: "#e8eef2",
    d: "corpo leve, sem açúcar, mesma cafeína.",
    img: "/produtos/ultra.png",
    modelo: "/modelo/lata-ultra.glb",
    acento: "#e8eef2",
    /* A ULTRA INVERTE A SEÇÃO. Ela é a lata branca da linha, e a vitrine
       assume a personalidade de quem está no palco: fundo claro, tipo
       preto, névoa clara.

       Não briga com a regra de que verde é corte e preto é superfície:
       aqui quem manda na cor não é a marca, é o PRODUTO — e a Ultra é
       branca por definição. Nenhum outro sabor faz isso. */
    tema: "claro",
  },
  {
    id: "dragon",
    nome: "Dragon Ice Tea",
    sub: "lemon",
    cor: "#d9e04c",
    d: "chá gelado com limão e cafeína.",
    img: "/produtos/dragon.png",
    /* SEM `modelo`: não existe GLB desta lata ainda. No palco ela aparece
       pela própria arte, ampliada, em vez de emprestar o modelo de outra
       — emprestar faria a peça mentir sobre o catálogo. */
    modelo: null,
    acento: "#d9e04c",
  },
  {
    id: "juice",
    nome: "Juice Monster",
    sub: "pacific punch",
    cor: "#ff7a5c",
    d: "suco de fruta na mistura, à base de guaraná.",
    img: "/produtos/juice.png",
    modelo: null,
    acento: "#ff7a5c",
  },
];

/* O rodapé em colunas, como um site de marca de verdade: produto,
   institucional e canais. Os destinos são âncoras da própria página ou
   `#`, porque a peça é conceito e um link morto que finge ir a uma loja
   real é pior que um link declarado inerte. */
export const RODAPE = [
  {
    t: "produto",
    l: [
      ["#linha", "a linha"],
      ["#dentro", "o que tem dentro"],
      ["#onde", "onde encontrar"],
    ],
  },
  {
    t: "a marca",
    l: [
      ["#mundo", "o mundo monster"],
      ["#", "atletas"],
      ["#", "eventos"],
    ],
  },
  {
    t: "canais",
    l: [
      ["#", "instagram"],
      ["#", "youtube"],
      ["#", "tiktok"],
    ],
  },
];
