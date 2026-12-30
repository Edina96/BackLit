import { STYLES } from '@/lib/engine/styles';
import { OVERLAY_SOURCE } from './overlaySource';
import type { StudioAssets, StudioOptions } from '@/lib/types';

export const HTML_EMBED =
  '<canvas id="bg" style="position:fixed;inset:0;width:100%;height:100%;z-index:-1"></canvas>\n<script src="backlit-bg.js"></script>';

export const REACT_USAGE = `import Background from './Background';

export default function App() {
  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <Background />
      {/* Your content */}
    </div>
  );
}`;

// Self-contained copy of lib/engine/shader.ts, so snippets run outside the app
const SHADER_SOURCE = String.raw`let shaderCache = null;
function shade(ctx, w, h, t, colors, density, main, lib = '') {
  if (!shaderCache) {
    const cv = document.createElement('canvas');
    const g = cv.getContext('webgl', { preserveDrawingBuffer: true });
    if (!g) return;
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    shaderCache = { cv, g, programs: new Map() };
  }
  const { cv, g, programs } = shaderCache;
  let program = programs.get(main + lib);
  if (!program) {
    program = g.createProgram();
    const add = (type, source) => {
      const s = g.createShader(type);
      g.shaderSource(s, source);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error('Shader: ' + g.getShaderInfoLog(s));
      g.attachShader(program, s);
    };
    add(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}');
    add(g.FRAGMENT_SHADER, 'precision highp float;uniform vec2 R;uniform float T,D;uniform vec3 C0,C1,C2,C3;float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}' + lib + 'void main(){vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;float asp=R.x/R.y;vec2 p=uv*vec2(asp,1.),L=vec2(cos(T),sin(T));vec3 col=C0;' + main + 'gl_FragColor=vec4(col,1.);}');
    g.linkProgram(program);
    programs.set(main + lib, program);
  }
  const dpr = 1; // the canvas below is already sized in screen pixels
  const pw = Math.max(1, Math.round(w * dpr));
  const ph = Math.max(1, Math.round(h * dpr));
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  g.viewport(0, 0, pw, ph);
  g.useProgram(program);
  const attr = g.getAttribLocation(program, 'a');
  g.enableVertexAttribArray(attr);
  g.vertexAttribPointer(attr, 2, g.FLOAT, false, 0, 0);
  const u = (name) => g.getUniformLocation(program, name);
  g.uniform2f(u('R'), pw, ph);
  g.uniform1f(u('T'), t * 6.2831853);
  g.uniform1f(u('D'), density);
  colors.forEach((hex, i) => g.uniform3f(u('C' + i),
    parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255));
  g.drawArrays(g.TRIANGLES, 0, 3);
  ctx.drawImage(cv, 0, 0, w, h);
}`;

export function generateCode(options: StudioOptions, assets: StudioAssets): string {
  const st = options.style;
  const torchy = st === 'Torch';
  const hasText = torchy || Boolean(options.text.value.trim());
  const hasLogo = Boolean(assets.logoImg);
  const hasFx = Boolean(options.vignette || options.grain);
  // Build tools rename imports (e.g. __TURBOPACK__...["shade"]); point those calls back at plain `shade`
  let scene = STYLES[st]
    .toString()
    .replace(/\(\s*0\s*,\s*[\w$]+(?:\.shade|\[\s*["']shade["']\s*\])\s*\)/g, 'shade')
    .replace(/__TURBOPACK__[\w$]+(?:\.shade|\[\s*["']shade["']\s*\])/g, 'shade');
  // Arrow functions need a key inside the object; method shorthand already has its name
  if (!new RegExp(`^${st}\\s*\\(`).test(scene)) scene = `${st}: ${scene}`;

  const cfg: Record<string, unknown> = {
    style: st,
    loopSeconds: options.loopSeconds,
    density: options.density,
    colors: options.colors,
    seed: options.seed,
    mode: options.mode,
    amount: options.amount,
    at: options.at,
    still: options.still,
    opacity: options.opacity,
  };
  if (options.flip && options.flip !== 'none' && !torchy) cfg.flip = options.flip;
  if (hasFx) Object.assign(cfg, { vignette: options.vignette, grain: options.grain });
  if (hasText || hasLogo) cfg.text = options.text;
  if (torchy) Object.assign(cfg, { from: options.from, reveal: options.reveal });
  if (st === 'DotGrid') cfg.shape = options.shape;
  if (hasLogo) cfg.logo = assets.logoState;

  const parts = [
    '// Settings: change these first\nconst CONFIG = ' +
      JSON.stringify(cfg, null, 2).replace(/</g, '\\u003c') +
      ';',
    '// Scene\nconst STYLES = {\n' + scene + '\n};',
    '// Engine',
  ];

  if (scene.includes('rgba(')) {
    parts.push(
      "function rgba(hex, alpha) {\n  const v = parseInt(hex.slice(1), 16);\n  return `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},${alpha})`;\n}",
    );
  }
  if (scene.includes('shade(')) {
    parts.push(SHADER_SOURCE);
  }
  if (hasLogo) {
    parts.push('const logoState = CONFIG.logo;\nconst logoImg = new Image();\nlogoImg.src = __LOGO__;');
  }
  if (hasText && assets.fonts[options.text.font]) {
    parts.push(
      "// Imported font\nif (![...document.fonts].some(f => f.family === CONFIG.text.font))\n  new FontFace(CONFIG.text.font, 'url(' + __FONT__ + ')', { weight: '100 900' }).load().then(f => document.fonts.add(f));",
    );
  }

  parts.push(OVERLAY_SOURCE);

  parts.push(`function start(canvas) {
  const ctx = canvas.getContext('2d');
  let rafId = 0;
  const onMove = (e) => { CONFIG.ptr = [e.clientX / innerWidth, e.clientY / innerHeight]; };
  addEventListener('pointermove', onMove);
  const loop = (now = 0) => {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    let t = (now / (CONFIG.loopSeconds * 1000)) % 1;
    if (CONFIG.still) t = CONFIG.at;
    else if (CONFIG.mode === 'reverse') t = (CONFIG.at + 1 - t) % 1;
    else if (CONFIG.mode === 'breathe') t = (CONFIG.at + Math.sin(t * 6.2832) * CONFIG.amount * 0.2 + 1) % 1;
    else t = (CONFIG.at + t) % 1;
    // same seeded random numbers every frame, so particles don't jitter
    let seed = CONFIG.seed;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    ctx.fillStyle = CONFIG.colors[0];
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    if (CONFIG.flip === 'horizontal') { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    if (CONFIG.flip === 'vertical') { ctx.translate(0, canvas.height); ctx.scale(1, -1); }
    STYLES[CONFIG.style](ctx, canvas.width, canvas.height, t, CONFIG.colors, CONFIG.density, rand, CONFIG);
    if (CONFIG.style === 'Torch') torch(ctx, canvas.width, canvas.height, t, CONFIG);
    ctx.restore();
    if (CONFIG.flip === 'mirror') {
      ctx.save();
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(canvas, 0, 0, canvas.width / 2, canvas.height, 0, 0, canvas.width / 2, canvas.height);
      ctx.restore();
    }
    if (CONFIG.opacity < 1) {
      ctx.globalAlpha = 1 - CONFIG.opacity;
      ctx.fillStyle = CONFIG.colors[0];
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
    finish(ctx, canvas.width, canvas.height, CONFIG, rand);
    if (CONFIG.text && CONFIG.style !== 'Torch') drawText(ctx, canvas.width, canvas.height, CONFIG.text);
    ${hasLogo ? 'drawLogo(ctx, canvas.width, canvas.height, CONFIG.text, logoImg, logoState);' : ''}
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(rafId); removeEventListener('pointermove', onMove); };
}`);

  return parts.join('\n\n');
}

export function injectAssets(source: string, options: StudioOptions, assets: StudioAssets): string {
  const fontUrl = JSON.stringify(assets.fonts[options.text.font] || '');
  const logoUrl = JSON.stringify(assets.logoImg ? assets.logoImg.src : '');
  return source.replace('__FONT__', () => fontUrl).replace('__LOGO__', () => logoUrl);
}
