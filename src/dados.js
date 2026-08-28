/* ============================================================
   Os dados da página.

   Conceito: a Monster não encomendou este trabalho. Os nomes de sabor e
   os números vêm do material público deles; onde não havia número
   confirmado, o campo simplesmente não existe — inventar dado de rótulo
   é o erro mais caro numa peça de marca.
   ============================================================ */

export const MARCA = {
  nome: 'Monster Energy',
  grito: 'unleash the beast',
  tagline: 'energia para quem não desacelera',
};

/* A tarja rolante: frases curtas, caixa alta, sem ponto final. É a voz
   da marca em estado bruto. */
export const TARJA = [
  'unleash the beast',
  '160mg de cafeína',
  'a garra corta',
  'desde 2002',
  'moto · música · games · esporte',
];

export const MENU = [
  ['sabores', 'sabores'],
  ['dentro', 'o que tem dentro'],
  ['mundo', 'o mundo monster'],
  ['onde', 'onde encontrar'],
];

/* Cada sabor traz o próprio acento. A página inteira lê deste valor: o
   preto não muda, o verde sim. */
/* Dois sabores porque são DOIS MODELOS. A troca no herói é real — cada
   lata é um GLB próprio, com a arte que ela tem de verdade. Listar um
   sabor sem modelo faria a roda mostrar a lata errada, que é pior do que
   mostrar menos sabores.

   A lata verde saiu: o brilho dela destoava das outras duas, e três
   objetos com tratamento de luz diferente na mesma roda parecem três
   renders, não três sabores. */
export const SABORES = [
  {
    id: 'black',
    nome: 'Black',
    modelo: '/modelo/lata-preta.glb',
    acento: '#c9c9c9',
    chamada: 'o preto',
    nota: 'mesma carga, outro humor',
    perfil: 'mais seco e menos doce. a versão que não pede licença.',
  },
  {
    id: 'ultra',
    nome: 'Ultra',
    modelo: '/modelo/lata-branca.glb',
    acento: '#e6f4ff',
    chamada: 'o branco',
    nota: 'zero açúcar',
    perfil: 'cítrico claro, leve, sem o peso do original.',
  },
];

/* A ficha. Números do rótulo brasileiro de 473 ml. */
export const DENTRO = [
  { t: '160 mg', r: 'cafeína', d: 'na lata de 473 ml' },
  { t: 'taurina', r: 'aminoácido', d: 'presente na fórmula desde o início' },
  { t: 'ginseng', r: 'extrato', d: 'panax, na mistura de ervas' },
  { t: 'vitaminas B', r: 'B3 · B6 · B12', d: 'as que a marca destaca no rótulo' },
];

/* Os territórios. A Monster não patrocina esporte: ela mora nele. */
export const MUNDO = [
  { id: 'moto', t: 'moto', d: 'supercross, motocross, MotoGP. onde a marca nasceu grande.' },
  { id: 'musica', t: 'música', d: 'metal, rap e festival. a garra em palco desde 2002.' },
  { id: 'games', t: 'games', d: 'esports e madrugada. o público que a marca entendeu primeiro.' },
  { id: 'esporte', t: 'esporte', d: 'skate, surf, fórmula. velocidade em qualquer superfície.' },
];

/* Não há e-commerce: a Monster vende em varejo. A seção é localizador,
   não carrinho — e essa diferença muda o desenho inteiro dela. */
export const ONDE = [
  { t: 'mercado', d: 'redes nacionais e regionais, refrigerados e gôndola' },
  { t: 'conveniência', d: 'postos e lojas 24h, onde a compra é por impulso' },
  { t: 'delivery', d: 'aplicativos de entrega rápida' },
  { t: 'academia', d: 'lojas de suplemento e boxes' },
];
