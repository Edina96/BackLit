import { DEFAULT_LOGO } from '../constants';
import type { StudioAssets, StudioOptions } from '../types';
import { finish, torch, drawLogo, drawText } from './overlays';
import { STYLES } from './styles';

export function paint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  opts: StudioOptions,
  assets?: Partial<StudioAssets>,
): void {
  let s = opts.seed;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const at = opts.at || 0;

  const u = opts.still
    ? at
    : opts.mode === 'reverse'
      ? (at + 1 - t) % 1
      : opts.mode === 'breathe'
        ? (at + Math.sin(t * 6.2832) * opts.amount * 0.2 + 1) % 1
        : (at + t) % 1;

  ctx.save();
  ctx.fillStyle = opts.colors[0];
  ctx.fillRect(0, 0, w, h);
  // flips apply to the scene only, so overlay text and logo stay readable (Torch draws its own text)
  const flip = opts.style === 'Torch' ? 'none' : (opts.flip ?? 'none');
  if (flip === 'horizontal') {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  } else if (flip === 'vertical') {
    ctx.translate(0, h);
    ctx.scale(1, -1);
  }
  // optional call: a listed style without drawing code shows its background color instead of crashing
  STYLES[opts.style]?.(ctx, w, h, u, opts.colors, opts.density, rand, opts);
  if (opts.style === 'Torch') torch(ctx, w, h, u, opts);
  ctx.restore();

  // mirror: reflect the left half onto the right
  if (flip === 'mirror') {
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(ctx.canvas, 0, 0, w / 2, h, 0, 0, w / 2, h);
    ctx.restore();
  }

  if (opts.opacity < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - opts.opacity;
    ctx.fillStyle = opts.colors[0];
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  finish(ctx, w, h, opts, rand);

  if (opts.text && opts.style !== 'Torch') {
    drawText(ctx, w, h, opts.text);
  }
    const logoImg = assets?.logoImg ?? null;
      if (opts.text && logoImg) {
        drawLogo(ctx, w, h, opts.text, logoImg, assets?.logoState ?? DEFAULT_LOGO);
      }
}
