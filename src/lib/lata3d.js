/* ============================================================
   A lata em 3D.

   Módulo carregado sob demanda: o three pesa mais que o resto da página
   junta, e ninguém deve pagar por ele antes de a capa chegar perto.

   REGRA 0 — efeito nunca é requisito. Esta função falha de três jeitos
   (sem WebGL, contexto que não responde, contexto perdido) e em todos
   devolve `null`; quem chama mantém o que já estava na tela.

   O RÓTULO É DESENHADO EM CANVAS, não é foto. Não temos as fotos
   oficiais, e uma lata renderizada com arte inventada é honesta sobre o
   que é — um conceito. Quando a arte real entrar, troca-se a função que
   pinta o canvas e nada mais.
   ============================================================ */

export function temWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    /* perguntar se o contexto RESPONDE, não só se nasceu: já vi
       getShaderPrecisionFormat devolver null com o contexto criado */
    return !!gl && !!gl.getShaderPrecisionFormat(gl.VERTEX_SHADER, gl.HIGH_FLOAT);
  } catch {
    return false;
  }
}

/* A garra: três cortes paralelos, desenhados por caminho e não por
   fonte. Cada corte é uma lâmina — larga no começo, fina na ponta —,
   que é o que separa "risco" de "corte". */
function garra(g, x, y, alt, cor) {
  g.save();
  g.translate(x, y);
  g.fillStyle = cor;
  for (let i = 0; i < 3; i++) {
    const dx = i * alt * 0.19;
    const larg = alt * 0.085 * (1 - i * 0.12);
    g.beginPath();
    g.moveTo(dx, 0);
    g.quadraticCurveTo(dx + alt * 0.1, alt * 0.5, dx + alt * 0.02, alt);
    g.lineTo(dx + alt * 0.02 + larg * 0.35, alt);
    g.quadraticCurveTo(dx + alt * 0.1 + larg, alt * 0.5, dx + larg, 0);
    g.closePath();
    g.fill();
  }
  g.restore();
}

/* O rótulo, em canvas. Proporção 2:1 dá a volta da lata sem esticar. */
function rotulo(THREE, acento) {
  const W = 2048;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);

  /* o brilho vertical: lata de alumínio tem um realce que corre no eixo,
     e sem ele o cilindro lê como papel */
  const luz = g.createLinearGradient(0, 0, W, 0);
  luz.addColorStop(0, 'rgba(255,255,255,0)');
  luz.addColorStop(0.18, 'rgba(255,255,255,0.14)');
  luz.addColorStop(0.3, 'rgba(255,255,255,0)');
  luz.addColorStop(0.68, 'rgba(255,255,255,0)');
  luz.addColorStop(0.8, 'rgba(255,255,255,0.1)');
  luz.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = luz;
  g.fillRect(0, 0, W, H);

  /* a garra ocupa o corpo da lata; ela é o assunto, não o texto */
  garra(g, W * 0.09, H * 0.12, H * 0.76, acento);
  garra(g, W * 0.59, H * 0.12, H * 0.76, acento);

  g.fillStyle = '#fff';
  g.font = '700 62px "Barlow Condensed", sans-serif';
  g.textAlign = 'center';
  g.fillText('MONSTER', W * 0.37, H * 0.52);
  g.fillStyle = acento;
  g.font = '700 40px "Barlow Condensed", sans-serif';
  g.fillText('ENERGY', W * 0.37, H * 0.6);

  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.font = '500 24px "JetBrains Mono", monospace';
  g.fillText('473 ml · 160 mg cafeína', W * 0.37, H * 0.86);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export async function montarLata(host, acento) {
  if (!temWebGL()) return null;

  const THREE = await import('three');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return null;
  }

  const larg = () => host.clientWidth || 1;
  const alt = () => host.clientHeight || 1;

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(larg(), alt());
  host.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, larg() / alt(), 0.1, 100);
  camera.position.set(0, 0, 7.4);

  /* Quatro luzes, e cada uma faz uma coisa. Numa lata preta sobre fundo
     preto, é a luz que desenha a silhueta — sem a de trás, o objeto
     desaparece no fundo. */
  cena.add(new THREE.AmbientLight(0xffffff, 0.5));
  const chave = new THREE.DirectionalLight(0xffffff, 2.4);
  chave.position.set(3, 4, 5);
  cena.add(chave);
  const preenche = new THREE.DirectionalLight(0xffffff, 0.7);
  preenche.position.set(-4, -1, 3);
  cena.add(preenche);
  /* a de trás na cor do sabor: é ela que recorta a lata do preto e faz o
     acento existir no volume, não só no rótulo */
  const contra = new THREE.PointLight(acento, 60, 20);
  contra.position.set(-2.4, 1.5, -3.2);
  cena.add(contra);

  const grupo = new THREE.Group();
  cena.add(grupo);

  /* Corpo, tampo e base separados: uma lata não é um cilindro só, e o
     anel de alumínio no topo é o que a faz parecer lata. */
  const RAIO = 1;
  const ALTURA = 3.1;

  const corpo = new THREE.Mesh(
    new THREE.CylinderGeometry(RAIO, RAIO, ALTURA, 96, 1, true),
    new THREE.MeshStandardMaterial({
      map: rotulo(THREE, acento),
      roughness: 0.34,
      metalness: 0.55,
    })
  );
  grupo.add(corpo);

  const aluminio = new THREE.MeshStandardMaterial({
    color: 0xdfe3e8,
    roughness: 0.22,
    metalness: 1,
  });

  const tampo = new THREE.Mesh(
    new THREE.CylinderGeometry(RAIO * 0.9, RAIO, 0.16, 96),
    aluminio
  );
  tampo.position.y = ALTURA / 2 + 0.08;
  grupo.add(tampo);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(RAIO, RAIO * 0.92, 0.14, 96),
    aluminio
  );
  base.position.y = -ALTURA / 2 - 0.07;
  grupo.add(base);

  const alvo = { x: 0.06, y: 0.4 };
  const atual = { x: 0.06, y: 0.4 };
  let girando = true;
  let vivo = true;
  let raf = 0;
  let t = 0;

  const loop = () => {
    if (!vivo) return;
    raf = requestAnimationFrame(loop);
    /* Balanço, não giro completo: o verso da lata é liso e mostrá-lo
       metade do tempo desperdiça o objeto. ±26° basta para o cilindro
       ler como cilindro. */
    if (girando) {
      t += 0.005;
      alvo.y = 0.4 + Math.sin(t) * 0.45;
    }
    atual.x += (alvo.x - atual.x) * 0.06;
    atual.y += (alvo.y - atual.y) * 0.06;
    grupo.rotation.set(atual.x, atual.y, 0);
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

  /* contexto perdido acontece: aba em segundo plano, GPU sob pressão,
     economia de bateria. Sem isto a lata some e fica um buraco. */
  const perdeu = (e) => {
    e.preventDefault();
    vivo = false;
    cancelAnimationFrame(raf);
  };
  renderer.domElement.addEventListener('webglcontextlost', perdeu);

  return {
    setAcento(cor) {
      const antigo = corpo.material.map;
      corpo.material.map = rotulo(THREE, cor);
      corpo.material.needsUpdate = true;
      antigo?.dispose();
      contra.color.set(cor);
    },
    /* o mouse inclina a lata PARA LONGE do cursor: objeto de vitrine não
       se vira para encarar quem olha */
    setAlvo(nx, ny) {
      girando = false;
      alvo.y = 0.4 - nx * 0.7;
      alvo.x = 0.06 - ny * 0.32;
    },
    solta() {
      t = Math.asin(Math.min(1, Math.max(-1, (alvo.y - 0.4) / 0.45)));
      girando = true;
      alvo.x = 0.06;
    },
    destruir() {
      vivo = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', perdeu);
      corpo.material.map?.dispose();
      [corpo, tampo, base].forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      renderer.dispose();
      host.contains(renderer.domElement) && host.removeChild(renderer.domElement);
    },
  };
}
