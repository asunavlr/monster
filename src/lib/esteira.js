/* ============================================================
   A ESTEIRA 3D DO CATÁLOGO.

   Um carrossel de verdade em três dimensões: as latas existem TODAS ao
   mesmo tempo, numa fileira, e escolher move a fileira. Não há transição
   entre uma lata e outra porque não há troca — o que muda é onde a
   fileira está.

   Foi assim que a dissolução saiu de cena. A versão anterior tinha um
   objeto só no palco e trocava a pele dele por cross-fade: duas latas
   ocupando o mesmo espaço, uma sumindo enquanto a outra aparecia. Isso
   funciona quando as latas são parecidas e denuncia na hora quando não
   são — a preta virando branca passava por um cinza que não é lata
   nenhuma.

   A PROFUNDIDADE É O QUE FAZ O CARROSSEL. As latas de fora não só
   encolhem: elas RECUAM em Z. A perspectiva encolhe sozinha, a névoa as
   apaga e o desfoque de campo não precisa ser desenhado — a distância
   faz o trabalho, que é a diferença entre um carrossel 3D e três imagens
   de tamanhos diferentes lado a lado.

   REGRA 0 — efeito nunca é requisito: falha em qualquer ponto devolve
   `null` e a seção segue com as artes 2D.
   ============================================================ */

import { temWebGL, VERDE_AMBIENTE } from "./cena.js";
import { pegarModelo } from "./modelos.js";

export async function montarEsteira(host, { itens, aoTrocar } = {}) {
  if (!temWebGL() || !itens?.length) return null;

  const THREE = await import("three");
  const { RoomEnvironment } =
    await import("three/examples/jsm/environments/RoomEnvironment.js");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  const larg = () => host.clientWidth || 1;
  const alt = () => host.clientHeight || 1;

  /* A RESOLUÇÃO DO CANVAS 3D ERA O QUE SOBRAVA.

     Este canvas cobre a seção inteira, ou seja, quase a janela toda. A
     2.5× de densidade, numa tela de 1440×900, são mais de DEZ MILHÕES de
     fragmentos por quadro — cada um com material PBR, mapa de ambiente e
     névoa. E ele desenha enquanto a capa está visível, que é exatamente
     o trecho em que a pessoa rola para a seção seguinte.

     O custo cresce com o QUADRADO da densidade: cair de 2.5 para 1.6
     corta 60% do trabalho. O que se perde é nitidez de borda no objeto —
     e é justamente por isso que o antisserrilhamento continua ligado:
     ele custa pouco perto disso e cuida da silhueta, que é o que o olho
     nota numa lata.

     Em telefone o teto é mais baixo ainda: lá a densidade física chega a
     3, e a GPU é uma fração da de mesa. */
  const densidade = () =>
    Math.min(devicePixelRatio || 1, window.innerWidth < 900 ? 1.3 : 1.6);
  renderer.setPixelRatio(densidade());
  renderer.setSize(larg(), alt());
  /* ---------- por que o realce insistia em ser branco ----------

     Não era a cor da luz. É o MAPEAMENTO DE TONS.

     O ACES filmic, que estava aqui, dessatura os realces em direção ao
     branco de propósito: é assim que cinema simula filme queimando. Um
     realce cuja intensidade passa de 1 vai para branco QUALQUER QUE SEJA
     a cor da luz — pintar a luz de verde não muda nada, porque o verde
     satura nos três canais antes de chegar ao olho.

     E a borda de um cilindro é justamente onde o especular se concentra,
     então era ali que todo realce estourava.

     Duas correções que trabalham juntas:

     · CINEON no lugar do ACES. Ele também é filmico, mas segura a cor
       muito mais alto na curva: o realce clareia sem lavar.

     · MENOS LUZ DIRETA E MAIS AMBIENTE. Se nada passa de 1, nada estoura.
       A luz principal cai pela metade e o ambiente verde ganha peso —
       e o que a lata reflete passa a ser majoritariamente o ambiente,
       que é verde por construção.
  */
  renderer.toneMapping = THREE.CineonToneMapping;
  renderer.toneMappingExposure = 1.0;
  host.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  /* a névoa apaga as latas do fundo da fileira: é ela que transforma
     "latas menores" em "latas longe".

     A COR DELA ACOMPANHA O FUNDO DA SEÇÃO, e isso não é enfeite: névoa
     é a cor para a qual o distante desaparece. Com a seção clara e a
     névoa preta, as latas do fundo ESCURECERIAM em vez de sumir — o
     oposto de profundidade, um borrão escuro sobre fundo claro. */
  cena.fog = new THREE.FogExp2(0x000000, 0.055);
  const nevoaAlvo = new THREE.Color(0x000000);

  const camera = new THREE.PerspectiveCamera(30, larg() / alt(), 0.1, 90);
  camera.position.set(0, 0.2, 9);
  camera.lookAt(0, 0, 0);

  /* mesmo ambiente verde do herói: metal devolve o que está em volta, e
     é daqui que sai o reflexo verde no alumínio */
  const ambiente = () => {
    const q = new RoomEnvironment();
    q.traverse((n) => {
      if (!n.isMesh || !n.material?.isMeshStandardMaterial) return;
      const alto = n.position.y > 0.8;
      n.material.color.set(alto ? 0x9ccb3a : 0x0a0a0a);
      n.material.emissive?.set(alto ? 0x6f9c22 : VERDE_AMBIENTE);
    });
    return q;
  };
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(ambiente(), 0.04).texture;

  /* AS BORDAS ERAM O QUE SOBRAVA DE BRANCO.

     O reflexo do CORPO da lata já vinha do ambiente verde, mas a borda —
     o realce que corre pela lateral do cilindro — é especular de LUZ
     DIRETA, e a luz direta continuava branca. Numa superfície curva o
     especular se concentra justamente na quina, então era ali que o
     branco insistia.

     Duas correções: a luz principal ganha cor (um branco puxado para o
     verde, não o verde da marca — luz na cor da tinta soma duas vezes e
     estoura), e a faixa clara do ambiente escurece, porque era ela que
     devolvia branco no reflexo do topo. */
  const chave = new THREE.DirectionalLight(0xd6f0a8, 1.0);
  chave.position.set(2.4, 3.2, 4.2);
  cena.add(chave);

  const contra = new THREE.SpotLight(0xa6ff00, 260, 0, Math.PI / 5, 0.6, 1.6);
  contra.position.set(-3.4, 2.6, -3.4);
  cena.add(contra);

  /* SEGUNDA BORDA. A luz de recorte vem de trás e da esquerda, então só
     aquele lado ganhava o fio verde; a outra quina ficava com o especular
     da luz principal e lia como branca. Uma segunda, fraca e do lado
     oposto, fecha o contorno da lata em verde nas duas bordas. */
  const recorte = new THREE.SpotLight(0xa6ff00, 120, 0, Math.PI / 4, 0.7, 1.8);
  recorte.position.set(3.8, 1.4, -3.2);
  cena.add(recorte);

  /* ---------- a fileira ---------- */

  /* PASSO em unidades de cena. Vale a pena entender a conta: a 30° de
     fov e z=9 a cena tem ~8.6 de largura visível num 16:9, então 3.9
     deixa a vizinha entrando pela borda — perto o bastante para se ver
     que há mais, longe o bastante para não disputar com a escolhida. */
  const estreito = () => window.innerWidth < 900;
  /* PASSO e ESCALA encolhem em telefone: a lata do centro a 4.1 ocupa
     85% da altura da cena, e sobre uma tela de 390px isso não deixa ar
     nem para a sombra. O passo acompanha, senão as vizinhas somem de
     vez e o carrossel parece ter um item só. */
  const PASSO_BASE = 3.9;
  /* o recuo em Z por vaga de distância: é ele que faz a fileira ter
     profundidade em vez de ser uma régua */
  const FUNDO = 2.1;
  const TOMBO = -0.42;
  const FRENTE = Math.PI;

  /* mesmo depósito da cena do herói: o GLB chega decodificado da tela
     de abertura em vez de parar a rolagem para decodificar aqui */
  const carregar = (url) => pegarModelo(url);

  const preparar = (obj) => {
    const caixa = new THREE.Box3().setFromObject(obj);
    const tam = caixa.getSize(new THREE.Vector3());
    const centro = caixa.getCenter(new THREE.Vector3());
    /* a lata do centro é o assunto da seção: ela cresce, e as vizinhas
       recuam ainda mais (ver o `escala` do loop) para a diferença entre
       escolhida e vizinha ser óbvia sem precisar de moldura */
    const e = 4.1 / tam.y;
    obj.scale.setScalar(e);
    obj.position.sub(centro.multiplyScalar(e));
    obj.rotation.set(0, 0, 0);
    obj.traverse((n) => {
      if (!n.isMesh) return;
      n.material = n.material.clone();
      n.material.envMapIntensity = 2.2;
      if (n.material.map) {
        n.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      }
      /* METAL SÓ ONDE NÃO HÁ TEXTURA. Este atalho existe para GLB sem
         material PBR decente, onde a lata sairia fosca como papel. Num
         modelo COM textura ele é destrutivo: um scan fotogramétrico é
         dielétrico, e forçar metalness 0.82 nele transforma a arte
         impressa em cromo e apaga o rótulo. */
      if (!n.material.map && (n.material.metalness ?? 0) < 0.2) {
        n.material.metalness = 0.82;
        n.material.roughness = 0.3;
      }
      n.material.needsUpdate = true;
    });
    return obj;
  };

  /* cache por URL: latas diferentes podem apontar para o mesmo GLB
     enquanto os modelos não chegam, e o parse não vem do cache do
     navegador — só o download vem */
  const cache = new Map();
  const vagas = [];

  /* O ANEL PRECISA DE MAIS VAGAS DO QUE LATAS.

     Um carrossel infinito dá a volta em algum ponto: a lata que está
     longe demais de um lado reaparece do outro. Com duas latas, esse
     ponto fica a UMA vaga do centro — ou seja, dentro da tela, e o
     salto aparece na cara.

     A saída é repetir a fileira: com seis vagas (as duas latas, três
     vezes), a volta acontece a três vagas do centro, onde a névoa e a
     perspectiva já apagaram tudo. Repetir custa clone de geometria, não
     download nem parse — o cache por URL garante isso.

     Quando chegarem mais modelos, o número de cópias cai sozinho: seis
     vagas continuam sendo o piso. */
  const MIN_VAGAS = 6;
  const copias = Math.max(1, Math.ceil(MIN_VAGAS / itens.length));
  const fila = [];
  for (let c = 0; c < copias; c++) {
    itens.forEach((o, k) => fila.push({ item: o, ordem: k }));
  }

  for (const { item, ordem } of fila) {
    let base = cache.get(item.modelo);
    if (base === undefined) {
      base = await carregar(item.modelo);
      cache.set(item.modelo, base);
    }
    if (!base) continue;

    /* CADA LATA TEM DOIS NÍVEIS: o berço posiciona e inclina, o objeto
       gira no próprio eixo. Foi o erro da primeira versão do herói ter
       os dois no mesmo nó — o eixo inclinado precessionava como pião. */
    const berco = new THREE.Group();
    const obj = preparar(base.clone(true));
    berco.add(obj);
    berco.rotation.set(-0.08, 0, TOMBO);
    cena.add(berco);
    /* `ordem` é o índice da LATA no catálogo; o índice da vaga é a
       posição no anel. Os dois são diferentes desde que há repetição, e
       confundi-los faria a ficha mostrar o produto errado. */
    /* cada vaga guarda o PRÓPRIO ângulo. Ver abaixo, no loop: é isso que
       impede a lata de saltar ao chegar no centro. */
    vagas.push({ berco, obj, item, ordem, giro: 0 });
  }

  if (!vagas.length) {
    renderer.dispose();
    host.contains(renderer.domElement) && host.removeChild(renderer.domElement);
    return null;
  }

  /* ---------- estado ---------- */

  let alvo = 0;
  /* `desloc` é a posição CONTÍNUA da fileira, em vagas. Ela persegue o
     alvo em vez de saltar: é essa defasagem que faz a esteira parecer
     ter peso, e é o que substitui a antiga dissolução. */
  let desloc = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let vivo = true;
  let pausado = false;
  let raf = 0;

  const relogio = new THREE.Clock();
  const raio = new THREE.Raycaster();

  const loop = () => {
    if (!vivo || pausado) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(relogio.getDelta(), 0.05);

    /* a névoa persegue o alvo em vez de saltar: a troca de tema tem de
       durar o mesmo tempo da transição de cor do CSS, ou a cena muda
       antes da caixa */
    cena.fog.color.lerp(nevoaAlvo, Math.min(1, dt * 1.6));

    desloc += (alvo - desloc) * Math.min(1, dt * 6);
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 4);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 4);

    const n = vagas.length;
    vagas.forEach((v, k) => {
      /* distância no ANEL, não na régua: é isso que faz a vaga que saiu
         por um lado reaparecer pelo outro, e o carrossel nunca acabar */
      let d = (((k - desloc) % n) + n) % n;
      if (d > n / 2) d -= n;
      const ad = Math.abs(d);
      const PASSO = PASSO_BASE * (estreito() ? 0.72 : 1);
      v.berco.position.set(
        d * PASSO + mouse.x * 0.4,
        mouse.y * -0.2,
        -ad * FUNDO,
      );
      /* SÓ A DO CENTRO GIRA — mas o giro não pode LIGAR e DESLIGAR.

         Era daí que vinha a teleportada na troca: o ângulo era
         `FRENTE + giro` no centro e `FRENTE` fora dele, e `giro` é um
         acumulador que a essa altura já vale vários radianos. A lata que
         chegava ao centro pulava de uma vez para a posição do
         acumulador, e a que saía voltava de um golpe para a face da
         marca — duas viradas instantâneas a cada troca.

         Agora cada lata tem o seu ângulo e ele só AVANÇA, nunca salta. A
         velocidade é ponderada pela proximidade do centro: no meio ela
         gira inteira, a uma vaga de distância já parou. Sair do centro
         vira desaceleração, e chegar vira arranque. */
      const peso = Math.max(0, 1 - ad);
      v.giro += dt * 0.42 * peso;
      v.obj.rotation.y = FRENTE + v.giro;
      /* SÓ A DO CENTRO CRESCE.

         A tentativa anterior subiu a escala base, e com isso TODAS as
         latas cresceram — o destaque não vem de aumentar a fileira,
         vem da diferença entre o meio e o resto.

         A queda é em dois trechos: forte na primeira vaga (é ali que a
         escolhida se separa) e suave depois, porque da segunda em diante
         a perspectiva e a névoa já fazem o trabalho. Os valores devolvem
         as vizinhas exatamente ao tamanho que tinham antes de a
         escolhida crescer. */
      const perto = Math.min(ad, 1);
      const longe = Math.max(0, Math.min(ad, 3) - 1);
      const e = 1 - perto * 0.29 - longe * 0.046;
      v.berco.scale.setScalar(e * (estreito() ? 0.74 : 1));
    });

    camera.position.x += (mouse.x * 1.1 - camera.position.x) * 0.05;
    camera.lookAt(0, 0, -0.6);
    renderer.render(cena, camera);
  };
  loop();

  /* ---------- pausa fora da tela ----------

     TRÊS CONTEXTOS WEBGL VIVOS AO MESMO TEMPO. O shader de fundo corre a
     página inteira, o herói tem a lata e o catálogo tem a esteira. Num
     telefone os três juntos derrubam a taxa de quadros da ROLAGEM, que é
     o único movimento que a pessoa está fazendo naquele instante.

     Uma cena que não está na tela não precisa de quadro nenhum. O
     observador desliga o laço quando ela sai e religa quando volta,
     zerando o relógio: sem isso o primeiro `delta` depois da pausa
     valeria os segundos todos que ela ficou parada, e a cena daria um
     salto no religar.

     A margem generosa evita ligar e desligar na borda, que custaria mais
     do que economiza. */
  const olho = new IntersectionObserver(
    (es) => {
      const visivel = es.some((e) => e.isIntersecting);
      if (visivel === !pausado) return;
      pausado = !visivel;
      if (!pausado && vivo) {
        relogio.getDelta();
        raf = requestAnimationFrame(loop);
      }
    },
    { rootMargin: "220px" },
  );
  olho.observe(host);

  const ro = new ResizeObserver(() => {
    renderer.setPixelRatio(densidade());
    renderer.setSize(larg(), alt());
    camera.aspect = larg() / alt();
    camera.updateProjectionMatrix();
  });
  ro.observe(host);

  return {
    /* ir para uma vaga é só mudar o alvo: o loop faz o resto, e por isso
       trocar durante o movimento não acumula animação nem embola.

       O ALVO É UM ÍNDICE, NÃO UM ACUMULADOR. A versão anterior somava o
       caminho mais curto no anel a cada troca, e com isso `alvo` crescia
       sem teto: 0, 1, 2, 3... enquanto as latas continuavam em k=0..n-1.
       A fileira ia embora para um lado e nunca voltava — era o carrossel
       que fugia da tela em vez de andar.

       Com duas latas o anel ainda é degenerado (ir uma para frente e uma
       para trás dá no mesmo lugar), e era por isso que a seta de voltar
       parecia não funcionar: as duas escolhiam o mesmo sentido. Índice
       direto resolve os dois: cada seta manda a vaga que quer, e a
       fileira desliza até lá pelo caminho visível. */
    /* ANDAR É SOMAR AO ALVO. Aqui o acumulador é correto — o oposto da
       versão anterior, onde ele crescia mas as latas ficavam presas a
       índices fixos e a fileira fugia da tela. Agora quem lê o alvo é o
       anel, que devolve tudo à volta de zero. */
    andar(passo) {
      alvo += passo;
      aoTrocar?.(vagas[this.vagaAtual()].ordem);
    },
    /* leva o anel até uma vaga específica pelo caminho mais curto */
    irPara(k) {
      const n = vagas.length;
      let d = (((k - alvo) % n) + n) % n;
      if (d > n / 2) d -= n;
      alvo += d;
      aoTrocar?.(vagas[this.vagaAtual()].ordem);
    },
    vagaAtual() {
      const n = vagas.length;
      return ((Math.round(alvo) % n) + n) % n;
    },

    /* QUAL LATA ESTÁ SOB O PONTEIRO. Um raio da câmera atravessa a cena
       e devolve a vaga atingida — é assim que clicar numa lata a
       escolhe, sem eu ter de manter caixas de clique em HTML por cima de
       objetos que se movem em 3D. */
    vagaEm(nx, ny) {
      raio.setFromCamera({ x: nx, y: -ny }, camera);
      const bate = raio.intersectObjects(
        vagas.map((v) => v.berco),
        true,
      );
      if (!bate.length) return -1;
      let no = bate[0].object;
      while (no && !vagas.some((v) => v.berco === no)) no = no.parent;
      return vagas.findIndex((v) => v.berco === no);
    },

    /* o tema da cena: a cor para a qual as latas distantes desaparecem */
    setNevoa(hex) {
      nevoaAlvo.set(hex);
    },
    setAlvo(nx, ny) {
      mouse.tx = nx;
      mouse.ty = ny;
    },
    solta() {
      mouse.tx = 0;
      mouse.ty = 0;
    },
    destruir() {
      vivo = false;
      cancelAnimationFrame(raf);
      olho.disconnect();
      ro.disconnect();
      vagas.forEach(({ obj }) =>
        obj.traverse((n) => {
          if (!n.isMesh) return;
          n.geometry.dispose();
          n.material.map?.dispose();
          n.material.dispose();
        }),
      );
      pmrem.dispose();
      cena.environment?.dispose();
      renderer.dispose();
      host.contains(renderer.domElement) &&
        host.removeChild(renderer.domElement);
    },
  };
}
