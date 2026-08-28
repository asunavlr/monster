/* ============================================================
   INTERRUPTORES DE DIAGNÓSTICO.

   Não para o site: para descobrir, em cinco segundos e sem ferramenta
   nenhuma, DE ONDE vem um engasgo. Basta abrir a página com a chave na
   URL e rolar.

     ?sem3d      desliga as cenas 3D (capa e catálogo)
     ?semfundo   desliga o shader do fundo
     ?leve       desliga os dois

   O método é bissecção, e é o que eu deveria ter feito antes de trocar
   meia dúzia de coisas de uma vez: se com `?leve` a rolagem fica lisa, o
   custo é WebGL; se continua travando, o custo é do documento (pintura,
   layout, JavaScript) e nenhuma otimização de shader vai salvar.

   Ficam em produção de propósito: custam uma leitura de URL, e um dia
   ainda respondem "é a máquina ou é o site?" no telefone de alguém.
   ============================================================ */

const chaves = new URLSearchParams(
  typeof location === "undefined" ? "" : location.search,
);

const tem = (k) => chaves.has(k);

export const semTudo = () => tem("leve");
export const sem3d = () => semTudo() || tem("sem3d");
export const semFundo = () => semTudo() || tem("semfundo");
