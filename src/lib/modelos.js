/* ============================================================
   O DEPÓSITO DE MODELOS.

   ISTO EXISTE POR CAUSA DE UM ENGASGO MUITO ESPECÍFICO, e vale contar
   inteiro porque o sintoma apontava para o lugar errado.

   A página travava ao entrar na seção verde. Não era a animação do
   título, nem o desfoque, nem o shader: é que a seção seguinte é o
   catálogo 3D, e a cena dele montava "quando se aproximasse" — 300px
   antes. Ou seja, exatamente ali.

   Montar significa DECODIFICAR os GLB, e decodificar é síncrono na
   thread principal: são megabytes virando geometria e textura enquanto a
   pessoa rola. Nenhuma otimização de pintura ia consertar isso, porque
   não era pintura — era um bloco de JavaScript segurando o quadro.

   A correção é a que o próprio usuário propôs: fazer esse trabalho
   DURANTE A TELA DE ABERTURA, que é o único momento em que a espera já
   está combinada com quem olha.

   Como funciona: uma promessa por URL, guardada. Quem pedir o mesmo
   arquivo depois recebe a mesma promessa, já resolvida, e clona a cena.
   Clonar custa a árvore de objetos; a geometria é compartilhada.

   REGRA 0 continua valendo: falha em carregar devolve `null` e a cena
   segue sem aquele modelo.
   ============================================================ */

const guardados = new Map();

async function abrir(url) {
  const { GLTFLoader } =
    await import("three/examples/jsm/loaders/GLTFLoader.js");
  const carregador = new GLTFLoader();
  return new Promise((ok) =>
    carregador.load(
      url,
      (g) => ok(g.scene),
      undefined,
      () => ok(null),
    ),
  );
}

/* devolve a cena ORIGINAL; quem usa deve clonar */
export function pegarModelo(url) {
  if (!guardados.has(url)) guardados.set(url, abrir(url));
  return guardados.get(url);
}

/* chamado durante a cortina de abertura. Não devolve nada e não é
   esperado por ninguém: o objetivo é só ADIANTAR o trabalho, e quem
   precisar do modelo depois pega a mesma promessa. */
export function precarregarModelos(urls) {
  urls.filter(Boolean).forEach(pegarModelo);
}
