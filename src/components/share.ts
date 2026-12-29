import type { StudioOptions } from '@/lib/types';

export interface SharedDesign {
  options: StudioOptions;
  sizeValue: string;
  customWidth: number;
  customHeight: number;
}

// Anyone can edit a link, so numbers are kept within the ranges of the controls
const LIMITS: Record<string, [number, number]> = {
  density: [0.3, 2], loopSeconds: [4, 30], amount: [0.1, 1], at: [0, 0.995], opacity: [0.1, 1],
  vignette: [0, 0.8], grain: [0, 0.5], seed: [1, 2147483646],
  size: [2, 40], y: [0.15, 0.85], ls: [-5, 50], ws: [-20, 200], lh: [70, 300], sa: [0, 1], blur: [0, 1], dist: [0, 0.3],
};

const isHex = (v: unknown) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

// Take a value from the link only if it has the same type as the default
function merge<T extends object>(base: T, incoming: unknown): T {
  const out = { ...base } as Record<string, unknown>;
  if (!incoming || typeof incoming !== 'object') return out as T;
  for (const [key, value] of Object.entries(incoming)) {
    if (!Object.prototype.hasOwnProperty.call(out, key) || typeof out[key] !== typeof value) continue;
    if (typeof value === 'number') {
      const range = LIMITS[key];
      if (Number.isFinite(value) && range) out[key] = Math.min(range[1], Math.max(range[0], value));
    } else if (typeof value === 'string') out[key] = value.slice(0, 500);
    else if (typeof value === 'boolean') out[key] = value;
  }
  return out as T;
}

export function readShared(base: StudioOptions): SharedDesign {
  const design: SharedDesign = { options: base, sizeValue: '1920x1080', customWidth: 1200, customHeight: 630 };
  const match = window.location.hash.match(/^#d=([\w-]+)$/);
  if (!match) return design;
  try {
    const bytes = Uint8Array.from(atob(match[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    const o = data.options;
    if (o?.style !== base.style) return design;
    const options = merge(base, o);
    options.text = merge(base.text, o.text);
    if (Array.isArray(o.colors) && o.colors.length === 4 && o.colors.every(isHex)) options.colors = o.colors;
    if (['none', 'horizontal', 'vertical', 'mirror'].includes(o.flip)) options.flip = o.flip;
    const side = (v: unknown, fallback: number) =>
      typeof v === 'number' && Number.isFinite(v) ? Math.min(4096, Math.max(200, v)) : fallback;
    return {
      options,
      sizeValue: /^(custom|\d{3,4}x\d{3,4})$/.test(data.sizeValue) ? data.sizeValue : design.sizeValue,
      customWidth: side(data.customWidth, design.customWidth),
      customHeight: side(data.customHeight, design.customHeight),
    };
  } catch {
    return design; // a damaged link opens the style with its defaults
  }
}

export function shareUrl(design: SharedDesign): string {
  const json = JSON.stringify({ ...design, options: { ...design.options, ptr: undefined } });
  let binary = '';
  new TextEncoder().encode(json).forEach((b) => (binary += String.fromCharCode(b)));
  const url = new URL(window.location.href);
  url.searchParams.set('style', design.options.style);
  url.hash = 'd=' + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return url.toString();
}
