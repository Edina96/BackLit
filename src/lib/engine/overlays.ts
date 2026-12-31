import type { LogoState, StudioOptions, TextConfig } from '../types';

const seenGlyphs = new Map<string, boolean>();
let torchCanvases: [HTMLCanvasElement, HTMLCanvasElement] | null = null;

type SpacingCtx = CanvasRenderingContext2D & { letterSpacing?: string };

export function drawText(
  x: CanvasRenderingContext2D,
  w: number,
  h: number,
  T: TextConfig,
 ): void {
     if (!T.value.trim()) return;
     const L = T.value.split('\n');
     let z = (Math.min(w, h) * T.size) / 100;
     const sx = x as SpacingCtx;
     x.save();
     
     const can = 'letterSpacing' in sx;
     const ls = +T.ls || 0;
     const ws = +T.ws || 0;
     const Segmenter = (
                        globalThis as {
                            Intl?: { Segmenter?: new () => { segment(s: string): Iterable<{ segment: string }> } };
                        }
                        ).Intl?.Segmenter;
     const chars = (l: string) =>
     Segmenter ? Array.from(new Segmenter().segment(l), (g) => g.segment) : Array.from(l);
     
     const blank = (ch: string) => {
         if (!T.font.startsWith('Imported') || !ch.trim()) return false;
         const key = T.font + ch;
         const cached = seenGlyphs.get(key);
         if (cached !== undefined) return cached;
         const c = document.createElement('canvas');
         c.width = c.height = 64;
         const g = c.getContext('2d', { willReadFrequently: true });
         if (!g) return false;
         g.font = `32px ${T.font}`;
         g.fillText(ch, 16, 44);
         const empty = !g.getImageData(0, 0, 64, 64).data.some((v, i) => i % 4 === 3 && v);
         if (document.fonts.check(`32px ${T.font}`)) seenGlyphs.set(key, empty);
         return empty;
     };
     
     const use = (p: string) => {
         x.font = `700 ${z}px ${blank(p.trim()) ? 'system-ui, sans-serif' : T.font}`;
     };
     const size = (p: string) => {
         use(p);
         return x.measureText(p).width;
     };
     const parts = (l: string) =>
     (!can && ls) || chars(l).some(blank) ? chars(l) : ws ? l.match(/[^ ]* |[^ ]+/g) || [''] : [l];
     const gap = (p: string) => (z * ((p.endsWith(' ') ? ws : 0) + (can ? 0 : ls))) / 100;
     const width = (l: string) => parts(l).reduce((a, p) => a + size(p) + gap(p), 0);
     const f = () => {
         x.font = `700 ${z}px ${T.font}`;
         if (can) sx.letterSpacing = `${(z * ls) / 100}px`;
     };
     
     f();
     let wide = Math.max(...L.map(width));
     if (wide > w * 0.9) {
         z *= (w * 0.9) / wide;
         f();
         wide = Math.max(...L.map(width));
     }
     
     const pos = T.align || 'center';
     const ta = T.ta || pos;
     const left = pos === 'left' ? w * 0.06 : pos === 'right' ? w * 0.94 - wide : (w - wide) / 2;
     x.textAlign = 'left';
     x.textBaseline = 'middle';
     x.fillStyle = T.color;
     x.shadowColor = T.sc + Math.round(T.sa * 255).toString(16).padStart(2, '0');
     x.shadowBlur = z * T.blur;
     x.shadowOffsetX = x.shadowOffsetY = z * T.dist;
     
     const lh = (z * (+T.lh || 120)) / 100;
     const blockH = L.length * lh;
     const shadowPad = Math.max(0, x.shadowBlur + x.shadowOffsetY);
     const padY = Math.max(z * 0.65, h * 0.04) + shadowPad;
     
     const anchorY = h * T.y;
     let startY: number;
     if (T.y <= 0.25) {
         startY = anchorY;
     } else if (T.y >= 0.75) {
         startY = anchorY - blockH;
     } else {
         startY = anchorY - blockH / 2;
     }
     
     // Clamp so 4+ lines at top/bottom stay inside the frame
     startY = Math.max(padY, Math.min(h - padY - blockH, startY));
     
     // With textBaseline = 'middle', row i's center is startY + (i + 0.5) * lh
     L.forEach((l, i) => {
         const free = wide - width(l);
         let X = left + (ta === 'left' ? 0 : ta === 'right' ? free : free / 2);
         for (const p of parts(l)) {
             use(p);
             x.fillText(p, X, startY + (i + 0.5) * lh);
             X += x.measureText(p).width + gap(p);
         }
     });
     x.restore();
 }

export interface TextBounds {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
}

export function getTextBounds(
  x: CanvasRenderingContext2D,
  w: number,
  h: number,
  T: TextConfig,
): TextBounds | null {
  if (!T.value.trim()) return null;
  const L = T.value.split('\n');
  let z = (Math.min(w, h) * T.size) / 100;
  const sx = x as SpacingCtx;
  x.save();
  
  const can = 'letterSpacing' in sx;
  const ls = +T.ls || 0;
  const ws = +T.ws || 0;
  const Segmenter = (
                     globalThis as {
                         Intl?: { Segmenter?: new () => { segment(s: string): Iterable<{ segment: string }> } };
                     }
                     ).Intl?.Segmenter;
  const chars = (l: string) =>
  Segmenter ? Array.from(new Segmenter().segment(l), (g) => g.segment) : Array.from(l);
  const parts = (l: string) =>
  !can && ls ? chars(l) : ws ? l.match(/[^ ]* |[^ ]+/g) || [''] : [l];
  const gap = (p: string) => (z * ((p.endsWith(' ') ? ws : 0) + (can ? 0 : ls))) / 100;
  const f = () => {
      x.font = `700 ${z}px ${T.font}`;
      if (can) sx.letterSpacing = `${(z * ls) / 100}px`;
  };
  const width = (l: string) => {
      f();
      return parts(l).reduce((a, p) => a + x.measureText(p).width + gap(p), 0);
  };
  
  let wide = Math.max(...L.map(width));
  if (wide > w * 0.9) {
      z *= (w * 0.9) / wide;
      wide = Math.max(...L.map(width));
  }
  
  const pos = T.align || 'center';
  const left = pos === 'left' ? w * 0.06 : pos === 'right' ? w * 0.94 - wide : (w - wide) / 2;
  const lh = (z * (+T.lh || 120)) / 100;
  const blockH = L.length * lh;
  const shadowPad = Math.max(0, z * T.blur + z * T.dist);
  const padY = Math.max(z * 0.65, h * 0.04) + shadowPad;
  
  let startY: number;
  if (T.y <= 0.25) startY = h * T.y;
  else if (T.y >= 0.75) startY = h * T.y - blockH;
  else startY = h * T.y - blockH / 2;
  startY = Math.max(padY, Math.min(h - padY - blockH, startY));
  
  x.restore();
  return {
      left,
      top: startY,
      right: left + wide,
      bottom: startY + blockH,
      width: wide,
      height: blockH,
  };
}

export function drawLogo(
  x: CanvasRenderingContext2D,
  w: number,
  h: number,
  T: TextConfig | null,
  logoImg: HTMLImageElement | null,
  logoState: LogoState,
 ): void {
     if (!logoImg || !logoImg.naturalWidth) return;
     const m = Math.min(w, h);
     const lh = (m * logoState.size) / 100;
     const lw = lh * (logoImg.naturalWidth / logoImg.naturalHeight);
     const pad = m * 0.05;
     const bounds = T ? getTextBounds(x, w, h, T) : null;
     const gap = Math.max(8, lh * 0.35);
     
     let cx = w / 2;
     let cy = h / 2;
     
     if (logoState.pos === 'above') {
         if (bounds) {
             cx =
             T?.align === 'left'
             ? bounds.left + lw / 2
             : T?.align === 'right'
             ? bounds.right - lw / 2
             : (bounds.left + bounds.right) / 2;
             cy = bounds.top - gap - lh / 2;
         } else {
             cy = pad + lh / 2;
         }
     } else if (logoState.pos === 'below') {
         if (bounds) {
             cx =
             T?.align === 'left'
             ? bounds.left + lw / 2
             : T?.align === 'right'
             ? bounds.right - lw / 2
             : (bounds.left + bounds.right) / 2;
             cy = bounds.bottom + gap + lh / 2;
         } else {
             cy = h - pad - lh / 2;
         }
     } else if (logoState.pos === 'tl') {
         cx = pad + lw / 2;
         cy = pad + lh / 2;
     } else if (logoState.pos === 'tr') {
         cx = w - pad - lw / 2;
         cy = pad + lh / 2;
     } else if (logoState.pos === 'bl') {
         cx = pad + lw / 2;
         cy = h - pad - lh / 2;
     } else if (logoState.pos === 'br') {
         cx = w - pad - lw / 2;
         cy = h - pad - lh / 2;
     }
     
     // Keep inside canvas padding
     cx = Math.max(pad + lw / 2, Math.min(w - pad - lw / 2, cx));
     cy = Math.max(pad + lh / 2, Math.min(h - pad - lh / 2, cy));
     
     // If a fixed placement (tl/tr/bl/br/center) collides with text, nudge vertically if there's room
     if (bounds && !['above', 'below'].includes(logoState.pos)) {
         const lLeft = cx - lw / 2;
         const lRight = cx + lw / 2;
         const lTop = cy - lh / 2;
         const lBottom = cy + lh / 2;
         const overlaps =
         lRight > bounds.left &&
         lLeft < bounds.right &&
         lBottom > bounds.top &&
         lTop < bounds.bottom;
         if (overlaps) {
             const spaceAbove = bounds.top - pad;
             const spaceBelow = h - pad - bounds.bottom;
             if (spaceAbove >= lh + gap) cy = bounds.top - gap - lh / 2;
             else if (spaceBelow >= lh + gap) cy = bounds.bottom + gap + lh / 2;
         }
     }
     
     x.save();
     x.globalAlpha = logoState.opacity;
     x.drawImage(logoImg, cx - lw / 2, cy - lh / 2, lw, lh);
     x.restore();
 }

export function torch(
  x: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  o: StudioOptions,
): void {
  const c = o.colors;
  const m = Math.min(w, h);
  const a = t * 6.2832;
  const inv = o.reveal === 'invert';
  
  if (!torchCanvases) {
      torchCanvases = [document.createElement('canvas'), document.createElement('canvas')];
  }
    
  for (const k of torchCanvases) {
      if (k.width !== w || k.height !== h) {
          k.width = w;
          k.height = h;
      }
  }
  const L = torchCanvases[0].getContext('2d');
  const M = torchCanvases[1].getContext('2d');
  if (!L || !M) return;
  
  L.globalCompositeOperation = 'source-over';
  L.fillStyle = inv ? c[1] : c[2];
  L.fillRect(0, 0, w, h);
  const textCfg: TextConfig = Object.assign({
                                                size: 16,
                                                y: 0.5,
                                                font: 'system-ui, sans-serif',
                                                ls: 0,
                                                ws: 0,
                                                lh: 120,
                                                align: 'center',
                                                ta: '',
                                                sc: '#000000',
                                                sa: 0.5,
                                                blur: 0.2,
                                                dist: 0,
                                                color: c[3],
                                                value: 'Look closer',
                                            },
                                            o.text,
                                            { value: (o.text && o.text.value) || 'Look closer' },
                                            );
  if (inv) {
      textCfg.color = c[0];
      textCfg.sa = 0;
  }
  drawText(L, w, h, textCfg);
  
  M.clearRect(0, 0, w, h);
  const from = o.from || 'cursor';
  const ptr = o.ptr;
  const P: [number, number] | null = ptr ? [ptr[0] * w, ptr[1] * h] : null;
  const spot = (px: number, py: number, R: number, al: number) => {
      const g = M.createRadialGradient(px, py, 0, px, py, R);
      g.addColorStop(0, `rgba(0,0,0,${al})`);
      g.addColorStop(0.55, `rgba(0,0,0,${al * 0.75})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      M.fillStyle = g;
      M.fillRect(0, 0, w, h);
  };
  
  if (from === 'cursor') {
      const q: [number, number] = P || [w * (0.5 + 0.34 * Math.sin(a)), h * (0.5 + 0.1 * Math.sin(a * 2))];
      spot(q[0], q[1], m * 0.42 * o.density, 1);
  } else {
      const S: [number, number] =
      from === 'left' ? [-w * 0.03, h * 0.5] : from === 'right' ? [w * 1.03, h * 0.5] : [w * 0.5, -h * 0.05];
      const q: [number, number] = P || [
          w * 0.5 + (from === 'top' ? Math.sin(a) * w * 0.3 : 0),
          h * 0.5 + (from === 'top' ? 0 : Math.sin(a) * h * 0.3),
      ];
      const ang = Math.atan2(q[1] - S[1], q[0] - S[0]);
      const len = Math.hypot(w, h) * 1.2;
      const g = M.createRadialGradient(S[0], S[1], 0, S[0], S[1], len);
      g.addColorStop(0, '#000');
      g.addColorStop(1, 'rgba(0,0,0,0.01)');
      M.fillStyle = g;
      M.globalAlpha = 0.16;
      for (let i = 0; i < 14; i++) {
          const s = (0.3 - i * 0.017) * o.density;
          M.beginPath();
          M.moveTo(S[0], S[1]);
          M.arc(S[0], S[1], len, ang - s, ang + s);
          M.fill();
      }
      M.globalAlpha = 1;
  }
  
  L.globalCompositeOperation = 'destination-in';
  L.drawImage(M.canvas, 0, 0);
  x.drawImage(L.canvas, 0, 0);
}

export function finish(
  x: CanvasRenderingContext2D,
  w: number,
  h: number,
  o: StudioOptions,
  r: () => number,
): void {
   if (o.vignette) {
       const g = x.createRadialGradient(
                                        w / 2,
                                        h / 2,
                                        Math.min(w, h) * 0.3,
                                        w / 2,
                                        h / 2,
                                        Math.hypot(w, h) / 2,
                                        );
       g.addColorStop(0, 'rgba(0,0,0,0)');
       g.addColorStop(1, `rgba(0,0,0,${o.vignette})`);
       x.fillStyle = g;
       x.fillRect(0, 0, w, h);
   }
   if (o.grain) {
       const z = Math.max(1, Math.min(w, h) / 700);
       const n = (w * h) / (z * z * 14);
       for (let i = 0; i < n; i++) {
           x.globalAlpha = r() * o.grain;
           x.fillStyle = i % 2 ? '#fff' : '#000';
           x.fillRect(r() * w, r() * h, z, z);
       }
       x.globalAlpha = 1;
   }
}
