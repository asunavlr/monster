/* ============================================================
   A cena do herói.

   Três latas reais (um GLB por sabor), giro contínuo, troca com
   dissolução e um campo de partículas EM 3D.

   Por que as partículas passaram do CSS para a cena: pontos em DOM não
   têm profundidade — eles fingem distância com tamanho e opacidade, mas
   não se movem com a câmera, então o olho percebe que estão colados na
   tela. Dentro da cena, cada ponto tem Z de verdade: a perspectiva os
   encolhe sozinha, o paralaxe da câmera os desloca em velocidades
   diferentes, e a névoa apaga os do fundo. É a diferença entre desenhar
   profundidade e ter profundidade.

   REGRA 0 — efeito nunca é requisito: falha em qualquer ponto devolve
   `null` e a página segue sem cena.
   ============================================================ */

/* O verde que a lata REFLETE. Não é o `--verde` da marca (#a6ff00) por
   um motivo físico: aquele é a cor da tinta sob luz branca, e usá-lo
   como cor de LUZ soma duas vezes — o reflexo estoura em amarelo-limão e
   o alumínio perde o desenho. Este é o mesmo tom rebaixado, que devolve
   verde no metal sem queimar o realce. */
export const VERDE_AMBIENTE = 0x4e7d0a;

export function temWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    return (
      !!gl && !!gl.getShaderPrecisionFormat(gl.VERTEX_SHADER, gl.HIGH_FLOAT)
    );
  } catch {
    return false;
  }
}

/* `desvio` e `escala` são parâmetros porque a cena passou a ser usada em
   dois lugares com composições diferentes: no herói a lata vive na
   metade DIREITA (o texto ocupa a esquerda), e no catálogo ela fica
   CENTRADA, porque lá a lata é o assunto e a lista corre por baixo. Sem
   isso, o catálogo herdaria o deslocamento do herói e a lata escolhida
   apareceria torta no palco. */
export async function montarCena(
  host,
  { sabores, aoTrocar, desvio = 0, escala = 3.7 } = {},
) {
  if (!temWebGL()) return null;

  const THREE = await import("three");
  const { GLTFLoader } =
    await import("three/examples/jsm/loaders/GLTFLoader.js");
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
  /* a névoa é o que dá ar à cena: sem ela as partículas do fundo têm o
     mesmo peso das da frente e a profundidade some */
  /* névoa mais rala: com a densidade anterior a faixa do fundo sumia
     por completo, e sem ela não há terceiro plano para o paralaxe */
  cena.fog = new THREE.FogExp2(0x000000, 0.032);

  const camera = new THREE.PerspectiveCamera(30, larg() / alt(), 0.1, 120);
  camera.position.set(0, 0.25, 9);
  camera.lookAt(0, 0, 0);

  /* A lata fica CENTRADA. Ela chegou a viver deslocada à direita, e o
     deslocamento era a causa do movimento errado: o grupo era transladado
     e DEPOIS rotacionado, então a rotação acontecia em torno da origem da
     cena e não do objeto — a lata orbitava em vez de girar. */

  /* A LATA VIVE NA METADE DIREITA. O texto ocupa a esquerda, então o
     objeto sai do centro — e sai com segurança, porque a inclinação mora
     no GRUPO e o giro no eixo do próprio objeto: deslocar o grupo move a
     lata, não a faz orbitar (que era o defeito da primeira versão, onde
     a rotação era aplicada depois da translação e girava em torno da
     origem da cena).

     HOJE ELE É ZERO E ISSO É DE PROPÓSITO: quem move a lata para a
     direita passou a ser a CAIXA, não a cena. O palco ocupa só a metade
     direita da capa, então dentro dele a lata volta a ser centrada — e
     um canvas com metade da área custa metade da composição por quadro.

     O parâmetro fica porque o catálogo pode querer outro enquadramento,
     e porque deslocar aqui é seguro: a inclinação mora no grupo e o giro
     no eixo do objeto, então transladar move a lata sem fazê-la orbitar
     (o defeito da primeira versão). */
  const DESVIO_X = desvio;
  const estreito = () => window.innerWidth < 900;

  /* ---------- o ambiente ----------

     O QUE A LATA REFLETE É ISTO. Metal não tem cor própria em render
     físico: ele devolve o que está em volta. Com o `RoomEnvironment`
     puro — um estúdio branco — a lata reflete cinza, e era daí que vinha
     o brilho lavado.

     Aqui o estúdio vira um ambiente montado: as luzes brancas do quarto
     padrão são substituídas por painéis VERDES, e sobra uma só faixa
     branca no alto. A branca é o que mantém a leitura do formato — um
     ambiente 100% verde tira toda referência neutra e o alumínio deixa
     de parecer alumínio, vira plástico pintado. */
  const ambiente = () => {
    const q = new RoomEnvironment();
    q.traverse((n) => {
      if (!n.isMesh || !n.material?.isMeshStandardMaterial) return;
      const alto = n.position.y > 0.8;
      /* a faixa do teto fica branca e fraca; o resto vira verde forte */
      n.material.color.set(alto ? 0x9ccb3a : 0x0a0a0a);
      if (n.material.emissive) {
        n.material.emissive.set(alto ? 0x6f9c22 : VERDE_AMBIENTE);
      }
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
  const chave = new THREE.DirectionalLight(0xd6f0a8, 1.1);
  chave.position.set(2.6, 3.4, 4.2);
  cena.add(chave);

  /* luz de recorte na cor do sabor, vinda de trás: numa lata escura
     sobre fundo preto é ela que separa o objeto do fundo */
  const contra = new THREE.SpotLight(0xa6ff00, 300, 0, Math.PI / 5, 0.6, 1.6);
  contra.position.set(-3.6, 2.8, -3.6);
  cena.add(contra);

  /* SEGUNDA BORDA. A luz de recorte vem de trás e da esquerda, então só
     aquele lado ganhava o fio verde; a outra quina ficava com o especular
     da luz principal e lia como branca. Uma segunda, fraca e do lado
     oposto, fecha o contorno da lata em verde nas duas bordas. */
  const recorte = new THREE.SpotLight(0xa6ff00, 120, 0, Math.PI / 4, 0.7, 1.8);
  recorte.position.set(3.8, 1.4, -3.2);
  cena.add(recorte);

  /* ---------- o campo de partículas ---------- */

  /* MENOS partículas e mais lentas. Novecentos pontos finos a
     velocidade alta viraram chuvisco de televisão: o olho lê ruído, não
     espaço. Cento e sessenta pontos grandes, quase parados e espalhados
     em três faixas de profundidade dão a mesma sensação com um décimo do
     movimento — e aí o paralaxe fica visível, que era o pedido. */
  /* com as fotos no fundo, o campo vira DETALHE — poucos pontos, quase
     invisíveis, só para o ar entre a lata e a foto não ficar morto */
  const N = 70;
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N);
  /* semente determinística: com StrictMode a cena monta duas vezes, e
     Math.random daria dois campos diferentes */
  const rnd = (i) => {
    const s = Math.sin(i * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (rnd(i) - 0.5) * 30;
    pos[i * 3 + 1] = (rnd(i + 91) - 0.5) * 22;
    /* três faixas de profundidade em vez de distribuição contínua: com
       planos separados, o deslocamento da câmera produz um paralaxe que
       se NOTA — no contínuo, tudo anda um pouco e nada se destaca */
    const faixa = Math.floor(rnd(i + 47) * 3);
    pos[i * 3 + 2] = [-4, -13, -26][faixa] + (rnd(i + 61) - 0.5) * 3;
    vel[i] = 0.12 + rnd(i + 13) * 0.22;
  }
  const geoPo = new THREE.BufferGeometry();
  geoPo.setAttribute("position", new THREE.BufferAttribute(pos, 3));

  const matPo = new THREE.PointsMaterial({
    color: 0xa6ff00,
    size: 0.1,
    /* sizeAttenuation é o ponto todo: sem ele o ponto de trás tem o
       mesmo tamanho do da frente e o campo vira ruído chapado */
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: true,
  });
  const poeira = new THREE.Points(geoPo, matPo);
  cena.add(poeira);

  /* ---------- as latas ---------- */

  const grupo = new THREE.Group();
  cena.add(grupo);

  /* A DIAGONAL. 24° é o ângulo em que a lata deixa de estar de pé e passa
     a estar caindo — abaixo disso ela lê como "torta". */
  const TOMBO = -0.42;

  /* A FACE. O GLB nasce com o verso para a câmera — a entrada terminava
     no código de barras, que é o pior primeiro quadro possível para uma
     peça de marca. Meia volta põe a garra de frente, e é nela que a
     entrada assenta antes de o giro contínuo começar. */
  const FRENTE = Math.PI;

  const carregador = new GLTFLoader();
  const carregar = (url) =>
    new Promise((ok) =>
      carregador.load(
        url,
        (g) => ok(g.scene),
        undefined,
        () => ok(null),
      ),
    );

  const preparar = (obj) => {
    /* escala e origem vêm arbitrárias do GLB; normalizar pela caixa
       envolvente é o que permite trocar de modelo sem recalibrar câmera */
    const caixa = new THREE.Box3().setFromObject(obj);
    const tam = caixa.getSize(new THREE.Vector3());
    const centro = caixa.getCenter(new THREE.Vector3());
    /* A LATA TEM QUE CABER NA FAIXA DO MEIO, entre o painel de cima e o
       de baixo — e a conta que importa é a da DIAGONAL, não a da altura.

       A 30° de fov e z=9, a cena tem ~4.8 unidades de altura visível.
       Inclinada em 24°, uma lata de altura h ocupa verticalmente
       h·cos(24°) + d·sen(24°) — sempre MAIS que h.

       Ela chegou a encolher para 2.0 quando ainda dividia a coluna com o
       texto. Isso era remendo: dava lata pequena E ainda por cima da
       manchete. Com o texto à esquerda e a lata na metade direita, o
       limite deixa de ser o texto e passa a ser a moldura — 3.7 chega
       perto de encher a altura da cena, que é onde ela impõe. */
    const e = escala / tam.y;
    obj.scale.setScalar(e);
    obj.position.sub(centro.multiplyScalar(e));
    /* o objeto fica DIREITO aqui; quem inclina é o grupo, abaixo */
    obj.rotation.set(0, 0, 0);

    obj.traverse((n) => {
      if (!n.isMesh) return;
      n.material = n.material.clone();
      n.material.envMapIntensity = 2.2;
      n.material.transparent = true;
      if (n.material.map) {
        n.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
        n.material.map.needsUpdate = true;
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

  /* CACHE POR URL. O catálogo aponta quatro sabores para o mesmo GLB
     enquanto os outros modelos não chegam, e sem isto o mesmo arquivo de
     2,5 MB seria decodificado quatro vezes — o download vem do cache do
     navegador, mas o parse não. Clonar custa a geometria compartilhada e
     um material novo, que `preparar` já cria de qualquer forma. */
  const cache = new Map();
  const latas = [];
  for (const s of sabores) {
    let base = cache.get(s.modelo);
    if (base === undefined) {
      base = await carregar(s.modelo);
      cache.set(s.modelo, base);
    }
    const o = base ? base.clone(true) : null;
    if (!o) continue;
    preparar(o);
    o.visible = false;
    grupo.add(o);
    latas.push({ obj: o, sabor: s });
  }
  if (!latas.length) {
    renderer.dispose();
    host.contains(renderer.domElement) && host.removeChild(renderer.domElement);
    return null;
  }

  let atual = 0;
  /* quem gira é o objeto visível; o grupo só inclina */
  const lataAtual = () => latas[atual].obj;
  latas[0].obj.visible = true;
  contra.color.set(latas[0].sabor.acento);
  matPo.color.set(latas[0].sabor.acento);

  const opacidade = (o, v) =>
    o.traverse((n) => n.isMesh && (n.material.opacity = v));
  latas.forEach((l, i) => opacidade(l.obj, i === 0 ? 1 : 0));

  /* ---------- estado do movimento ---------- */

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const entrada = { z: -46, giro: -7.2, escala: 0.55 };
  let giro = 0;
  let vivo = true;
  let pausado = false;
  let raf = 0;
  let rolagem = 0;

  const loop = () => {
    if (!vivo || pausado) return;
    raf = requestAnimationFrame(loop);

    /* GIRO CONTÍNUO. A lata não balança mais: ela gira devagar, sem
       parar, porque as três latas têm arte na volta inteira — e com arte
       nos 360°, parar o giro é esconder metade do produto. */
    /* o giro só começa depois de a entrada assentar: rodando durante a
       chegada, a lata nunca chega a mostrar a face de frente */
    if (entrada.z > -0.02) giro += 0.0035;

    mouse.x += (mouse.tx - mouse.x) * 0.055;
    mouse.y += (mouse.ty - mouse.y) * 0.055;

    /* GIRO NO PRÓPRIO EIXO — e a ORDEM é o que faz isso funcionar.

       A tentativa anterior punha a inclinação no objeto e girava o grupo
       em Y. O resultado era precessão: o eixo da lata estava tombado, e
       girar o PAI em Y faz esse eixo descrever um cone — a lata rodava
       como pião, não em torno de si.

       Agora é o contrário. O grupo carrega a inclinação, constante, e o
       objeto gira no PRÓPRIO Y — que, dentro do grupo tombado, é o eixo
       longo da lata. Ela roda em torno de si mesma sem sair da pose. */
    grupo.rotation.set(-0.08, 0, TOMBO);
    lataAtual().rotation.y = FRENTE + giro + entrada.giro;
    /* A LATA TAMBÉM ANDA. Só a câmera se movia, e o objeto no centro
       ficava praticamente parado enquanto o fundo deslizava — o olho lê
       isso como cenário solto atrás de um adesivo fixo.

       Deslocando o objeto no MESMO sentido do cursor, e a câmera no
       contrário, os dois se somam: a lata acompanha o gesto e o fundo
       corre atrás dela. */
    /* EM TELEFONE QUEM RESOLVE É A CAIXA, NÃO ESTE CÓDIGO.

       A tentativa anterior subia a lata e a encolhia por multiplicador
       daqui. Não funciona, e o motivo é geométrico: o campo de visão é
       VERTICAL, então a altura visível da cena é sempre a mesma (~4.8
       unidades) qualquer que seja o formato da tela. Como o palco cobria
       a seção inteira, e a seção em coluna única fica altíssima, 52% da
       altura da cena viravam centenas de pixels e a lata estourava por
       cima do texto.

       A correção está no CSS: em telefone o palco deixa de cobrir a
       seção e vira uma FAIXA no topo, do tamanho do respiro que a capa
       reserva. A lata volta a caber por construção, e aqui basta zerar o
       deslocamento lateral, que em coluna única não tem para onde ir. */
    grupo.position.set(
      (estreito() ? 0 : DESVIO_X) + mouse.x * 0.55,
      rolagem * 1.5 + mouse.y * -0.3,
      entrada.z,
    );
    grupo.scale.setScalar(entrada.escala);

    /* a câmera também anda com o mouse: é o deslocamento dela que faz o
       campo de partículas ter paralaxe de verdade, cada plano em uma
       velocidade */
    /* a câmera anda MAIS: é o deslocamento dela que produz o paralaxe do
       campo inteiro, e com 1.1 ele passava despercebido */
    /* o mouse move a CÂMERA, não o objeto: é o que produz paralaxe do
       campo inteiro sem interferir no giro da lata */
    camera.position.x += (mouse.x * 1.8 - camera.position.x) * 0.04;
    camera.position.y += (0.25 + mouse.y * -1.0 - camera.position.y) * 0.04;
    camera.position.z = 9 + rolagem * 2.4;
    camera.lookAt(0, rolagem * 0.6, 0);

    /* as partículas sobem e reaparecem embaixo */
    const p = geoPo.attributes.position.array;
    for (let i = 0; i < N; i++) {
      p[i * 3 + 1] += vel[i] * 0.012;
      if (p[i * 3 + 1] > 12) p[i * 3 + 1] = -12;
    }
    geoPo.attributes.position.needsUpdate = true;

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
      /* sem zerar relógio aqui: esta cena avança por incremento fixo
         por quadro, não por delta de tempo, então religar não dá salto.
         (E `relogio`, neste módulo, é o intervalo da roda de sabores,
         declarado mais abaixo — chamá-lo daqui seria erro de zona
         morta.) */
      if (!pausado && vivo) raf = requestAnimationFrame(loop);
    },
    { rootMargin: "220px" },
  );
  olho.observe(host);

  const redimensionar = () => {
    camera.aspect = larg() / alt();
    camera.updateProjectionMatrix();
    /* a densidade é recalculada aqui: passar de um monitor para outro, ou
       cruzar o limiar do celular, mudaria o teto e o canvas ficaria na
       densidade antiga */
    renderer.setPixelRatio(densidade());
    renderer.setSize(larg(), alt());
  };
  const ro = new ResizeObserver(redimensionar);
  ro.observe(host);

  const perdeu = (e) => {
    e.preventDefault();
    vivo = false;
    cancelAnimationFrame(raf);
  };
  renderer.domElement.addEventListener("webglcontextlost", perdeu);

  let relogio = null;

  return {
    entrar(gsap) {
      /* o giro da entrada termina em zero, e o zero agora é a face da
         marca: a lata chega mostrando a garra e só depois começa a rodar */
      return gsap.to(entrada, {
        z: 0,
        giro: 0,
        escala: 1,
        duration: 2.3,
        ease: "power3.out",
      });
    },

    /* A TROCA. Uma lata some enquanto a outra aparece, e as duas giram
       no mesmo eixo — então a transição parece o mesmo objeto mudando de
       pele, não dois objetos se substituindo.

       A luz de recorte e a cor das partículas mudam junto: é o que faz a
       cena inteira trocar de sabor, e não só a lata. */
    trocar(gsap, i) {
      if (i === atual || !latas[i]) return;
      const sai = latas[atual];
      const entra = latas[i];
      atual = i;

      entra.obj.visible = true;
      gsap.to(
        { v: 0 },
        {
          v: 1,
          duration: 0.9,
          ease: "power2.inOut",
          onUpdate() {
            const v = this.targets()[0].v;
            opacidade(entra.obj, v);
            opacidade(sai.obj, 1 - v);
          },
          onComplete() {
            sai.obj.visible = false;
          },
        },
      );
      gsap.to(contra.color, {
        ...new THREE.Color(entra.sabor.acento),
        duration: 0.9,
      });
      gsap.to(matPo.color, {
        ...new THREE.Color(entra.sabor.acento),
        duration: 0.9,
      });
      aoTrocar?.(i);
    },

    /* a roda de sabores anda sozinha; parar exige gesto de quem lê */
    girarSabores(gsap, intervalo = 4200) {
      clearInterval(relogio);
      relogio = setInterval(
        () => this.trocar(gsap, (atual + 1) % latas.length),
        intervalo,
      );
      return () => clearInterval(relogio);
    },
    pararSabores() {
      clearInterval(relogio);
      relogio = null;
    },

    setAlvo(nx, ny) {
      mouse.tx = nx;
      mouse.ty = ny;
    },
    solta() {
      mouse.tx = 0;
      mouse.ty = 0;
    },
    setRolagem(p) {
      rolagem = p;
    },
    enquadrar({ y = 0.25, z = 9, fov = 30 } = {}) {
      camera.position.set(0, y, z);
      camera.fov = fov;
      camera.updateProjectionMatrix();
    },

    destruir() {
      vivo = false;
      clearInterval(relogio);
      cancelAnimationFrame(raf);
      olho.disconnect();
      ro.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", perdeu);
      latas.forEach(({ obj }) =>
        obj.traverse((n) => {
          if (!n.isMesh) return;
          n.geometry.dispose();
          n.material.map?.dispose();
          n.material.dispose();
        }),
      );
      geoPo.dispose();
      matPo.dispose();
      pmrem.dispose();
      cena.environment?.dispose();
      renderer.dispose();
      host.contains(renderer.domElement) &&
        host.removeChild(renderer.domElement);
    },
  };
}
