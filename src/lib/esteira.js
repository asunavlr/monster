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

export async function montarEsteira(host, { itens, aoTrocar } = {}) {
  if (!temWebGL() || !itens?.length) return null;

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

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(larg(), alt());
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  /* a névoa apaga as latas do fundo da fileira: é ela que transforma
     "latas menores" em "latas longe" */
  cena.fog = new THREE.FogExp2(0x000000, 0.055);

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
      n.material.color.set(alto ? 0xffffff : 0x0a0a0a);
      n.material.emissive?.set(alto ? 0xdfe9d0 : VERDE_AMBIENTE);
    });
    return q;
  };
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(ambiente(), 0.04).texture;

  const chave = new THREE.DirectionalLight(0xffffff, 2.4);
  chave.position.set(2.4, 3.2, 4.2);
  cena.add(chave);

  const contra = new THREE.SpotLight(0xa6ff00, 260, 0, Math.PI / 5, 0.6, 1.6);
  contra.position.set(-3.4, 2.6, -3.4);
  cena.add(contra);

  /* ---------- a fileira ---------- */

  /* PASSO em unidades de cena. Vale a pena entender a conta: a 30° de
     fov e z=9 a cena tem ~8.6 de largura visível num 16:9, então 3.4
     deixa a vizinha entrando pela borda — perto o bastante para se ver
     que há mais, longe o bastante para não disputar com a escolhida. */
  const PASSO = 3.4;
  /* o recuo em Z por vaga de distância: é ele que faz a fileira ter
     profundidade em vez de ser uma régua */
  const FUNDO = 2.1;
  const TOMBO = -0.42;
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
    const caixa = new THREE.Box3().setFromObject(obj);
    const tam = caixa.getSize(new THREE.Vector3());
    const centro = caixa.getCenter(new THREE.Vector3());
    const e = 3.1 / tam.y;
    obj.scale.setScalar(e);
    obj.position.sub(centro.multiplyScalar(e));
    obj.rotation.set(0, 0, 0);
    obj.traverse((n) => {
      if (!n.isMesh) return;
      n.material = n.material.clone();
      n.material.envMapIntensity = 1.4;
      if (n.material.map) {
        n.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      }
      if (n.material.metalness === undefined || n.material.metalness < 0.2) {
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

  for (const item of itens) {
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
    vagas.push({ berco, obj, item });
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
  let giro = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let vivo = true;
  let raf = 0;

  const relogio = new THREE.Clock();

  const loop = () => {
    if (!vivo) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(relogio.getDelta(), 0.05);

    desloc += (alvo - desloc) * Math.min(1, dt * 6);
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 4);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 4);
    giro += dt * 0.42;

    vagas.forEach((v, k) => {
      const d = k - desloc;
      const ad = Math.abs(d);
      v.berco.position.set(
        d * PASSO + mouse.x * 0.4,
        mouse.y * -0.2,
        -ad * FUNDO,
      );
      /* SÓ A DO CENTRO GIRA. Uma fileira inteira girando vira vitrine de
         relojoaria: o olho não sabe qual seguir, e o giro deixa de
         marcar quem está escolhido. */
      v.obj.rotation.y = FRENTE + (ad < 0.5 ? giro : 0);
      /* as de fora ficam um pouco menores ALÉM da perspectiva: só o
         recuo em Z não separa o bastante num fov fechado */
      const e = 1 - Math.min(ad, 3) * 0.06;
      v.berco.scale.setScalar(e);
    });

    camera.position.x += (mouse.x * 1.1 - camera.position.x) * 0.05;
    camera.lookAt(0, 0, -0.6);
    renderer.render(cena, camera);
  };
  loop();

  const ro = new ResizeObserver(() => {
    renderer.setSize(larg(), alt());
    camera.aspect = larg() / alt();
    camera.updateProjectionMatrix();
  });
  ro.observe(host);

  return {
    /* ir para uma vaga é só mudar o alvo: o loop faz o resto, e por isso
       trocar durante o movimento não acumula animação nem embola */
    irPara(k) {
      const n = vagas.length;
      /* caminho mais curto no anel: da última para a primeira o correto
         é seguir em frente, não voltar a fileira inteira */
      let d = (((k - alvo) % n) + n) % n;
      if (d > n / 2) d -= n;
      alvo += d;
      aoTrocar?.(((k % n) + n) % n);
    },
    /* o alvo pode crescer além do fim: normalizar devolve a vaga real */
    vagaAtual() {
      const n = vagas.length;
      return ((Math.round(alvo) % n) + n) % n;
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
