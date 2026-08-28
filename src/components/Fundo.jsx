import { useEffect, useRef } from "react";
import { semFundo } from "../lib/modo.js";

/* ============================================================
   O fundo animado — shader "Silk" (21st.dev Shader Builder).

   WebGL1 puro, sem biblioteca: um triângulo de tela cheia e um fragment
   shader. É a razão de ele custar quase nada — não há cena, câmera nem
   malha, só um passe de pixel.

   A PALETA É A DA MARCA, não a do preset. O original vai de quase-preto
   a lilás; aqui vai de preto a verde, e o topo é um verde REBAIXADO
   (#6fbf1a) em vez do ácido (#a6ff00). O ácido puro num fundo de tela
   cheia deixa de ser acento e vira superfície — que é exatamente o erro
   que a identidade desta peça proíbe. O verde cheio fica para o corte,
   o botão e o número.

   REGRA 0 — efeito nunca é requisito: sem WebGL, sem contexto ou sem
   compilar, o componente sai de cena e o preto sólido da página fica.
   ============================================================ */

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec3 u_colors[8];
// Sete vetores compactados + oito cores = 15 uniformes de fragmento, um
// abaixo do mínimo garantido do WebGL1. Os macros preservam a API u_*.
uniform vec4 u_scene;      // resolution.xy, time, contagem de cores
uniform vec4 u_shape;      // scale, intensity, paramA, warp
uniform vec4 u_surface;    // detail, contrast, brightness, saturation
uniform vec4 u_finish;     // hue, vignette, blur, grain
uniform vec4 u_transform;  // seed, rotation, drift, OKLab
uniform vec4 u_space;      // offset.xy, pointer.xy
uniform vec4 u_cursor;

#define u_resolution u_scene.xy
#define u_time u_scene.z
#define u_colorCount u_scene.w
#define u_scale u_shape.x
#define u_intensity u_shape.y
#define u_paramA u_shape.z
#define u_warp u_shape.w
#define u_detail u_surface.x
#define u_contrast u_surface.y
#define u_brightness u_surface.z
#define u_saturation u_surface.w
#define u_hue u_finish.x
#define u_vignette u_finish.y
#define u_blur u_finish.z
#define u_grain u_finish.w
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define u_seed u_transform.x
#else
// Mantém a entrada do hash dentro do ±2^14 garantido do mediump.
#define u_seed mod(u_transform.x, 31.0)
#endif
#define u_rotate u_transform.y
#define u_drift u_transform.z
#define u_oklab u_transform.w
#define u_offset u_space.xy
#define u_mouse u_space.zw
#define u_cursorPresence u_cursor.x
#define u_cursorEffect u_cursor.y
#define u_cursorStrength u_cursor.z
#define u_cursorRadius u_cursor.w

float hash21(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Ruído branco sem estrutura para o grão (hash12 do Dave Hoskins). O hash
// multiplicativo acima serve ao value noise, mas mostra uma malha alinhada
// aos eixos em coordenadas inteiras, que lê como rede sobre áreas chapadas.
float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  float n = sin(dot(p, vec2(41.0, 289.0)));
  return fract(vec2(15731.743, 7892.321) * n);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.0, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)),
    step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  // max() protege o ramo sRGB: interpolações fora de gamut podem mandar um
  // canal para negativo, e pow(negativo, …) é NaN, que mix()/step()
  // propagariam. O ramo linear corta esses canais em 0 adiante.
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055,
    step(0.0031308, c));
}
vec3 linToOklab(vec3 c) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  l = pow(max(l, 0.0), 1.0 / 3.0);
  m = pow(max(m, 0.0), 1.0 / 3.0);
  s = pow(max(s, 0.0), 1.0 / 3.0);
  return vec3(
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
}
vec3 oklabToLin(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
}
vec3 mixColour(vec3 a, vec3 b, float t) {
  if (u_oklab > 0.5) {
    vec3 la = linToOklab(srgbToLinear(a));
    vec3 lb = linToOklab(srgbToLinear(b));
    return clamp(linearToSrgb(oklabToLin(mix(la, lb, t))), 0.0, 1.0);
  }
  return mix(a, b, t);
}

// Mistura pelas cores da receita; x é limitado a 0..1. WebGL1 proíbe
// indexação dinâmica de uniforme no fragment shader, daí o laço constante.
vec3 palette(float x) {
  float n = max(u_colorCount - 1.0, 1.0);
  float f = clamp(x, 0.0, 1.0) * n;
  vec3 col = u_colors[0];
  for (int i = 0; i < 7; i++) {
    if (float(i) < n)
      col = mixColour(col, u_colors[i + 1],
        smoothstep(0.0, 1.0, clamp(f - float(i), 0.0, 1.0)));
  }
  return col;
}

vec3 hueRotate(vec3 col, float a) {
  const mat3 toYIQ = mat3(0.299, 0.596, 0.211,
                          0.587, -0.274, -0.523,
                          0.114, -0.322, 0.312);
  const mat3 toRGB = mat3(1.0, 1.0, 1.0,
                          0.956, -0.272, -1.106,
                          0.621, -0.647, 1.703);
  vec3 yiq = toYIQ * col;
  float ca = cos(a), sa = sin(a);
  yiq = vec3(yiq.x, yiq.y * ca - yiq.z * sa, yiq.y * sa + yiq.z * ca);
  return toRGB * yiq;
}

vec3 shade(vec2 uv, vec2 p, float t) {
  vec2 q = p * 1.6;
  float amp = 0.25 + u_intensity * 0.85;
  for (float i = 1.0; i < 5.0; i += 1.0) {
    q.x += amp / i * cos(i * 2.4 * q.y + t * 0.8 + u_seed);
    q.y += amp / i * cos(i * 1.7 * q.x + t * 0.6);
  }
  return palette(0.5 + 0.5 * sin(q.x + q.y));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 screenUv = uv;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy)
    / min(u_resolution.x, u_resolution.y);
  float cursorMask = 0.0;

  if (u_cursorPresence > 0.001) {
    vec2 cursor = (0.5 * u_mouse * u_resolution.xy)
      / min(u_resolution.x, u_resolution.y);
    vec2 cursorDelta = p - cursor;
    if (u_cursorEffect < 0.5) {
      p += cursor * u_cursorPresence * u_cursorStrength * 0.55;
    } else {
      float cursorDistance = length(cursorDelta);
      vec2 cursorDirection = cursorDelta / max(cursorDistance, 0.0001);
      cursorMask = u_cursorPresence
        * (1.0 - smoothstep(0.0, u_cursorRadius, cursorDistance));
      if (u_cursorEffect < 1.5) {
        p -= cursorDirection * cursorMask * u_cursorStrength * 0.24;
      } else if (u_cursorEffect < 2.5) {
        float cursorAngle = cursorMask * u_cursorStrength * 2.2;
        float cc = cos(cursorAngle), cs = sin(cursorAngle);
        p = cursor + mat2(cc, -cs, cs, cc) * cursorDelta;
      } else if (u_cursorEffect < 3.5) {
        float ripple = sin(
          cursorDistance / max(u_cursorRadius, 0.001) * 18.0 - u_time * 5.0);
        p -= cursorDirection * ripple * cursorMask * u_cursorStrength * 0.07;
      }
    }
  }

  uv = p * min(u_resolution.x, u_resolution.y) / u_resolution.xy + 0.5;
  p *= u_scale;
  if (abs(u_rotate) > 0.0001) {
    float cr = cos(u_rotate), sr = sin(u_rotate);
    p = mat2(cr, -sr, sr, cr) * p;
  }
  p += u_offset;
  if (u_drift > 0.0001)
    p += u_drift * vec2(sin(u_time * 0.31), cos(u_time * 0.23));
  if (u_warp > 0.0) {
    p += u_warp * (vec2(
      fbm(p * u_detail + u_seed),
      fbm(p * u_detail + vec2(5.2, 1.3))) - 0.5);
  }
  vec3 col;
  if (u_blur > 0.0) {
    float e = u_blur;
    float pe = e * u_scale;
    vec2 uvE = vec2(e) * min(u_resolution.x, u_resolution.y) / u_resolution.xy;
    col  = shade(uv, p, u_time) * 0.36;
    col += shade(uv + vec2(uvE.x, 0.0), p + vec2(pe, 0.0), u_time) * 0.16;
    col += shade(uv - vec2(uvE.x, 0.0), p - vec2(pe, 0.0), u_time) * 0.16;
    col += shade(uv + vec2(0.0, uvE.y), p + vec2(0.0, pe), u_time) * 0.16;
    col += shade(uv - vec2(0.0, uvE.y), p - vec2(0.0, pe), u_time) * 0.16;
  } else {
    col = shade(uv, p, u_time);
  }
  if (abs(u_contrast - 1.0) > 0.0001)
    col = (col - 0.5) * u_contrast + 0.5;
  if (abs(u_saturation - 1.0) > 0.0001) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(luma), col, u_saturation);
  }
  if (abs(u_hue) > 0.0001)
    col = hueRotate(col, u_hue);
  if (abs(u_brightness) > 0.0001)
    col += u_brightness;
  if (u_vignette > 0.0001) {
    float vd = length(screenUv - 0.5) * 1.41421356;
    col *= 1.0 - u_vignette * smoothstep(0.35, 1.0, vd);
  }
  if (u_cursorPresence > 0.001 && u_cursorEffect > 3.5)
    col += (vec3(0.18) + col * 0.12) * cursorMask * u_cursorStrength;
  if (u_grain > 0.0001)
    col += (grainHash(
      gl_FragCoord.xy + vec2(u_seed * 17.0, u_seed * 31.0)) - 0.5) * u_grain;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

/* Paleta da marca, do escuro ao claro. O topo é verde REBAIXADO: o ácido
   #a6ff00 em tela cheia deixa de ser acento e vira superfície. */
const CORES = [
  [0.0, 0.0, 0.0],
  [0.012, 0.055, 0.016],
  [0.086, 0.267, 0.031],
  [0.435, 0.749, 0.102],
];

export default function Fundo() {
  const canvas = useRef(null);

  useEffect(() => {
    /* interruptor de diagnóstico: ver src/lib/modo.js */
    if (semFundo()) return;
    const cv = canvas.current;
    if (!cv) return;

    const gl = cv.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
    });
    if (!gl) return;

    const compilar = (tipo, fonte) => {
      const sh = gl.createShader(tipo);
      gl.shaderSource(sh, fonte);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compilar(gl.VERTEX_SHADER, VERT);
    const fs = compilar(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    /* Um TRIÂNGULO de tela cheia, não um quad: dois triângulos criam uma
       costura na diagonal onde o rasterizador processa os pixels duas
       vezes. Um só, maior que a tela, cobre tudo sem emenda. */
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n) => gl.getUniformLocation(prog, n);
    const uCores = u("u_colors[0]");
    const uScene = u("u_scene");
    const uShape = u("u_shape");
    const uSurface = u("u_surface");
    const uFinish = u("u_finish");
    const uTransform = u("u_transform");
    const uSpace = u("u_space");
    const uCursor = u("u_cursor");

    const plano = new Float32Array(8 * 3);
    CORES.forEach((c, i) => plano.set(c, i * 3));
    gl.uniform3fv(uCores, plano);
    gl.uniform4f(uShape, 1.26, 0.28, 0.5, 0.0);
    gl.uniform4f(uSurface, 2.4, 1.11, 0.0, 1.0);
    gl.uniform4f(uFinish, 0.0, 0.0, 0.0, 0.05);
    gl.uniform4f(uTransform, 1581.0, 0.0, 0.0, 0.0);
    gl.uniform4f(uSpace, 0.0, 0.0, 0.0, 0.0);
    /* cursor desligado: presença zero */
    gl.uniform4f(uCursor, 0.0, 2.0, 0.65, 0.46);

    const redimensionar = () => {
      /* O DESFOQUE VIRA RESOLUÇÃO BAIXA, e isto resolve dois problemas
         com uma linha.

         O herói pedia um fundo desfocado, e até agora isso era um
         `backdrop-filter` de tela inteira: o navegador re-borrava a
         janela toda a cada quadro, e como o fundo é animado ele nunca
         podia reaproveitar o resultado. Era o gasto mais caro da página,
         e caía justamente na rolagem entre a capa e a seção seguinte.

         Mas desfoque é, por definição, jogar detalhe fora. Renderizando
         a UM TERÇO da resolução e deixando o navegador esticar a imagem,
         a interpolação bilinear FAZ o desfoque de graça — e o shader
         passa a calcular um nono dos pixels.

         Um shader de formas suaves é o caso perfeito para isto: não há
         detalhe a perder porque nunca houve detalhe. */
      const ESCALA = 1 / 3;
      const dpr = Math.min(devicePixelRatio || 1, 2) * ESCALA;
      const w = Math.max(2, Math.floor(cv.clientWidth * dpr));
      const h = Math.max(2, Math.floor(cv.clientHeight * dpr));
      if (cv.width === w && cv.height === h) return;
      cv.width = w;
      cv.height = h;
      gl.viewport(0, 0, w, h);
    };
    redimensionar();
    const ro = new ResizeObserver(redimensionar);
    ro.observe(cv);

    let raf = 0;
    let inicio = performance.now();
    let vivo = true;

    /* ---------- 30 QUADROS POR SEGUNDO, E SÓ QUANDO APARECE ----------

       Esta era a única coisa da página que nunca parava. As cenas 3D já
       desligam fora da tela, mas o shader é FIXO e cobre a janela
       inteira: ele desenhava 60 vezes por segundo, para sempre, mesmo
       atrás das seções opacas, e concorria com a rolagem — que é o único
       movimento que a pessoa está fazendo.

       Duas medidas, e cada uma corta metade do problema:

       · METADE DOS QUADROS. Este fundo é uma mancha que leva segundos
         para mudar de forma; a 30 quadros ninguém distingue, e o custo
         por segundo cai pela metade. O `t` continua vindo do relógio
         real, então a animação mantém a mesma VELOCIDADE — só é
         amostrada com menos frequência.

       · SÓ ONDE ELE APARECE. Depois que as seções ficaram opacas, o
         shader só é visto na capa e no "onde encontrar". Fora dessas
         duas, desenhar é pintar atrás de uma parede. */
    const PASSO = 1000 / 30;
    let ultimo = 0;
    let aparece = true;

    const quadro = (agora) => {
      if (!vivo || !aparece) return;
      raf = requestAnimationFrame(quadro);
      if (agora - ultimo < PASSO) return;
      ultimo = agora;
      const t = ((agora - inicio) / 1000) * 0.76;
      gl.uniform4f(uScene, cv.width, cv.height, t, 4.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(quadro);

    /* as seções que deixam o shader passar. Se um dia outra seção ficar
       translúcida, o nome dela entra aqui — e o comentário do CSS de
       `.dt` e `.ln` avisa disso. */
    const janelas = ["#topo", "#onde"]
      .map((sel) => document.querySelector(sel))
      .filter(Boolean);

    const olho = new IntersectionObserver(
      (es) => {
        const vis = es.some((e) => e.isIntersecting);
        if (vis === aparece) return;
        aparece = vis;
        if (aparece && vivo) {
          ultimo = 0;
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(quadro);
        } else {
          cancelAnimationFrame(raf);
        }
      },
      { rootMargin: "120px" },
    );
    janelas.forEach((el) => olho.observe(el));

    /* aba escondida não desenha: um shader de tela cheia rodando em
       segundo plano é bateria queimada sem ninguém olhando */
    const visibilidade = () => {
      if (document.hidden) {
        vivo = false;
        cancelAnimationFrame(raf);
      } else if (!vivo) {
        vivo = true;
        /* o relógio recomeça de onde parou, senão a animação salta */
        inicio = performance.now() - (inicio ? performance.now() - inicio : 0);
        raf = requestAnimationFrame(quadro);
      }
    };
    document.addEventListener("visibilitychange", visibilidade);

    const perdeu = (e) => {
      e.preventDefault();
      vivo = false;
      cancelAnimationFrame(raf);
    };
    cv.addEventListener("webglcontextlost", perdeu);

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      olho.disconnect();
      document.removeEventListener("visibilitychange", visibilidade);
      cv.removeEventListener("webglcontextlost", perdeu);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas className="fundo" ref={canvas} aria-hidden="true" />;
}
