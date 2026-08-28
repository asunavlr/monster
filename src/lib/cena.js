/* ============================================================
   A cena do herói: a lata de verdade.

   Diferente da tentativa anterior, aqui NÃO se inventa nada. O GLB traz
   uma malha com UV, tangentes e três texturas — inclusive a arte da
   lata. O trabalho é só iluminar e enquadrar.

   REGRA 0 — efeito nunca é requisito. Falha de quatro jeitos (sem
   WebGL, contexto que não responde, GLB que não carrega, contexto
   perdido) e em todos devolve `null`; quem chama segue sem cena.
   ============================================================ */

export function temWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    /* perguntar se o contexto RESPONDE, não só se nasceu */
    return !!gl && !!gl.getShaderPrecisionFormat(gl.VERTEX_SHADER, gl.HIGH_FLOAT);
  } catch {
    return false;
  }
}

export async function montarCena(host, { acento = '#a6ff00' } = {}) {
  if (!temWebGL()) return null;

  const THREE = await import('three');
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const larg = () => host.clientWidth || 1;
  const alt = () => host.clientHeight || 1;

  /* qualidade: em telas retina o padrão de 1 deixa a serrilha visível na
     borda curva da lata, e é a borda que denuncia render barato */
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2.5));
  renderer.setSize(larg(), alt());
  /* ACESFilmic mais exposição alta: alumínio sob luz dura estoura em
     linear, e é o tone mapping que devolve o metal sem queimar o verde */
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, larg() / alt(), 0.1, 100);

  /* O ambiente é o que faz metal parecer metal: sem um mapa de reflexo,
     `metalness: 1` renderiza preto. RoomEnvironment é gerado em código —
     não é mais um arquivo para baixar. */
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const grupo = new THREE.Group();
  cena.add(grupo);

  /* Luz de recorte na cor do sabor, vindo de trás: numa lata escura
     sobre fundo preto, é ela que separa o objeto do fundo. */
  const contra = new THREE.SpotLight(acento, 260, 0, Math.PI / 5, 0.6, 1.6);
  contra.position.set(-3.4, 2.6, -3.4);
  cena.add(contra);

  const chave = new THREE.DirectionalLight(0xffffff, 2.6);
  chave.position.set(2.6, 3.4, 4.2);
  cena.add(chave);

  const lata = await new Promise((ok) => {
    new GLTFLoader().load(
      '/modelo/lata.glb',
      (glb) => ok(glb.scene),
      undefined,
      () => ok(null)
    );
  });

  if (!lata) {
    renderer.dispose();
    host.contains(renderer.domElement) && host.removeChild(renderer.domElement);
    return null;
  }

  /* O modelo vem em escala e origem arbitrárias. Centralizar pela caixa
     envolvente e normalizar a altura é o que permite trocar de GLB sem
     recalibrar a câmera na mão. */
  const caixa = new THREE.Box3().setFromObject(lata);
  const tam = caixa.getSize(new THREE.Vector3());
  const centro = caixa.getCenter(new THREE.Vector3());
  const escala = 3.2 / tam.y;
  lata.scale.setScalar(escala);
  lata.position.sub(centro.multiplyScalar(escala));
  grupo.add(lata);

  lata.traverse((n) => {
    if (!n.isMesh) return;
    n.material.envMapIntensity = 1.35;
    /* anisotropia alta: o rótulo é lido em ângulo quase rasante na
       diagonal, e sem ela a arte borra justo onde a curva aparece */
    if (n.material.map) {
      n.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      n.material.map.needsUpdate = true;
    }
    /* o GLB não declara metalness; sem isto o alumínio fica de plástico */
    if (n.material.metalness === undefined || n.material.metalness < 0.2) {
      n.material.metalness = 0.85;
      n.material.roughness = 0.28;
    }
    n.material.needsUpdate = true;
  });

  /* a câmera olha de baixo, levemente: lata fotografada de cima parece
     item de prateleira; de baixo, parece monumento */
  camera.position.set(0, 0.35, 8.4);
  camera.lookAt(0, 0, 0);

  /* A INCLINAÇÃO DIAGONAL é constante e mora no eixo Z. Ela é o que tira
     a lata da pose de catálogo: de pé e centrada, o objeto é uma foto de
     prateleira; inclinado, ele está em movimento. */
  const TOMBO = -0.22;

  const alvo = { x: -0.06, y: 0.6 };
  const atual = { ...alvo };
  /* z começa longe: a entrada traz a lata do fundo */
  const entrada = { z: -46, giro: -7.2, escala: 0.55 };
  let girando = true;
  let vivo = true;
  let raf = 0;
  let t = 0;

  const loop = () => {
    if (!vivo) return;
    raf = requestAnimationFrame(loop);
    if (girando) {
      t += 0.0042;
      /* balanço, não giro: o verso da lata não é o assunto */
      alvo.y = 0.6 + Math.sin(t) * 0.5;
    }
    atual.x += (alvo.x - atual.x) * 0.055;
    atual.y += (alvo.y - atual.y) * 0.055;
    grupo.rotation.set(atual.x, atual.y + entrada.giro, TOMBO);
    grupo.position.z = entrada.z;
    grupo.scale.setScalar(entrada.escala);
    renderer.render(cena, camera);
  };
  loop();

  const redimensionar = () => {
    camera.aspect = larg() / alt();
    camera.updateProjectionMatrix();
    renderer.setSize(larg(), alt());
  };
  const ro = new ResizeObserver(redimensionar);
  ro.observe(host);

  const perdeu = (e) => {
    e.preventDefault();
    vivo = false;
    cancelAnimationFrame(raf);
  };
  renderer.domElement.addEventListener('webglcontextlost', perdeu);

  return {
    /* A ENTRADA: a lata vem do fundo girando e assenta na diagonal.

       Três valores animados juntos — profundidade, giro e escala —
       porque separados eles chegam em tempos diferentes e o objeto
       parece três coisas acontecendo, não uma. O giro de sete voltas
       negativas termina em zero: ela desacelera até parar de frente. */
    entrar(gsap) {
      return gsap.to(entrada, {
        z: 0,
        giro: 0,
        escala: 1,
        duration: 2.3,
        ease: 'power3.out',
      });
    },
    setAcento(cor) {
      contra.color.set(cor);
    },
    /* inclina PARA LONGE do cursor: objeto de vitrine não se vira para
       encarar quem olha */
    setAlvo(nx, ny) {
      girando = false;
      alvo.y = 0.6 - nx * 0.8;
      alvo.x = -0.06 - ny * 0.34;
    },
    solta() {
      t = Math.asin(Math.min(1, Math.max(-1, (alvo.y - 0.6) / 0.5)));
      girando = true;
      alvo.x = -0.06;
    },
    /* a rolagem afasta a câmera e sobe a lata: ela sai de cena por cima
       enquanto a próxima seção entra */
    setRolagem(p) {
      camera.position.z = 8.4 + p * 2.6;
      grupo.position.y = p * 1.4;
    },
    /* a mesma cena serve às três versões do herói; o enquadramento é o
       que muda entre elas */
    enquadrar({ y = 0, z = 8.4, fov = 30 } = {}) {
      camera.position.set(0, y, z);
      camera.fov = fov;
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    },
    destruir() {
      vivo = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', perdeu);
      lata.traverse((n) => {
        if (!n.isMesh) return;
        n.geometry.dispose();
        Object.values(n.material).forEach((v) => v?.isTexture && v.dispose());
        n.material.dispose();
      });
      pmrem.dispose();
      cena.environment?.dispose();
      renderer.dispose();
      host.contains(renderer.domElement) && host.removeChild(renderer.domElement);
    },
  };
}
