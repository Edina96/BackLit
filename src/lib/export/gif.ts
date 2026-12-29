import { paint } from '@/lib/engine/paint';
import type { StudioAssets, StudioOptions } from '@/lib/types';
import { downloadBlob } from './download';

interface GifExportParams {
  sourceWidth: number;
  sourceHeight: number;
  outputWidth: number;
  fps: number;
  options: StudioOptions;
  assets: StudioAssets;
  onProgress: (pct: number | null, message: string) => void;
}

const rgbKey = (r: number, g: number, b: number) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);

function buildPalette(frames: Uint8ClampedArray[]): number[][] {
  const counts = new Map<number, number>();
  for (const frame of frames) {
    for (let i = 0; i < frame.length; i += 12) {
      const k = rgbKey(frame[i], frame[i + 1], frame[i + 2]);
      counts.set(k, (counts.get(k) || 0) + 1);
    }
  }

  const boxes: number[][] = [[...counts.keys()]];
  const channel = (k: number, shift: number) => (k >> shift) & 31;

  while (boxes.length < 255) {
    let best = -1;
    let bestScore = 0;
    let bestShift = 0;

    boxes.forEach((box, idx) => {
      if (box.length < 2) return;
      for (const shift of [10, 5, 0]) {
        let lo = 31;
        let hi = 0;
        for (const k of box) {
          lo = Math.min(lo, channel(k, shift));
          hi = Math.max(hi, channel(k, shift));
        }
        const score = (hi - lo) * Math.sqrt(box.length);
        if (score > bestScore) {
          bestScore = score;
          best = idx;
          bestShift = shift;
        }
      }
    });

    if (best < 0) break;
    const box = boxes[best].sort((a, b) => channel(a, bestShift) - channel(b, bestShift));
    boxes.push(box.splice(box.length >> 1));
  }

  return boxes.map((box) => {
    const sum = [0, 0, 0];
    let total = 0;
    for (const k of box) {
      const c = counts.get(k) || 0;
      total += c;
      sum[0] += channel(k, 10) * c;
      sum[1] += channel(k, 5) * c;
      sum[2] += channel(k, 0) * c;
    }
    return sum.map((v) => Math.round((v / Math.max(1, total)) * (255 / 31)));
  });
}

function encodeLzw(indices: Uint8Array, out: number[]): void {
  const bytes: number[] = [];
  let cur = 0;
  let bits = 0;
  let codeSize = 9;
  let nextCode = 258;
  let dict = new Map<number, number>();

  const emit = (code: number) => {
    cur |= code << bits;
    bits += codeSize;
    while (bits >= 8) {
      bytes.push(cur & 255);
      cur >>= 8;
      bits -= 8;
    }
  };

  emit(256);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const key = (prefix << 8) | indices[i];
    const existing = dict.get(key);
    if (existing !== undefined) {
      prefix = existing;
      continue;
    }
    emit(prefix);
    if (nextCode === 4096) {
      emit(256);
      dict = new Map();
      nextCode = 258;
      codeSize = 9;
    } else {
      if (nextCode >= 1 << codeSize) codeSize++;
      dict.set(key, nextCode++);
    }
    prefix = indices[i];
  }
  emit(prefix);
  emit(257);
  if (bits) bytes.push(cur & 255);

  out.push(8);
  for (let i = 0; i < bytes.length; i += 255) {
    const slice = bytes.slice(i, i + 255);
    out.push(slice.length, ...slice);
  }
  out.push(0);
}

export async function exportGif({
  sourceWidth,
  sourceHeight,
  outputWidth,
  fps,
  options,
  assets,
  onProgress,
}: GifExportParams): Promise<string> {
  const w = outputWidth;
  const h = Math.round((w * sourceHeight) / sourceWidth);
  const secs = Math.max(1, Math.round(options.loopSeconds || 12));
  const frameCount = Math.min(secs * fps, 500);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Could not create 2D canvas context.');

  const renderFrame = (idx: number) => {
    paint(ctx, w, h, idx / frameCount, options, assets);
    return ctx.getImageData(0, 0, w, h).data;
  };

  const sampleFrames = Array.from({ length: 8 }, (_, i) =>
    renderFrame(Math.floor((i * frameCount) / 8)),
  );
  const palette = buildPalette(sampleFrames);
  const cache = new Int16Array(262144).fill(-1);

  const nearestColor = (k: number) => {
    if (cache[k] < 0) {
      const r = (k >> 12) * 4 + 2;
      const g = ((k >> 6) & 63) * 4 + 2;
      const b = (k & 63) * 4 + 2;
      let bestDist = 1e9;
      let bestIdx = 0;
      palette.forEach((c, i) => {
        const dist = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2;
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      cache[k] = bestIdx;
    }
    return cache[k];
  };

  const le = (v: number) => [v & 255, v >> 8];
  const parts: BlobPart[] = [];
  const header = [
    71, 73, 70, 56, 57, 97,
    ...le(w), ...le(h), 247, 0, 0,
  ];
  for (let i = 0; i < 256; i++) header.push(...(palette[i] || [0, 0, 0]));
  header.push(33, 255, 11, ...'NETSCAPE2.0'.split('').map((c) => c.charCodeAt(0)), 3, 1, 0, 0, 0);
  parts.push(new Uint8Array(header));

  const bayer = Array.from({ length: 64 }, (_, i) => {
    const x = i & 7;
    const y = i >> 3;
    let v = 0;
    for (let k = 0; k < 3; k++) {
      v = v * 4 + [[0, 2], [3, 1]][(y >> k) & 1][(x >> k) & 1];
    }
    return v;
  });
  const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

  let prev: Uint8Array | null = null;
  for (let f = 0; f < frameCount; f++) {
    const rgba = renderFrame(f);
    const indexed = new Uint8Array(w * h);
    for (let i = 0; i < indexed.length; i++) {
      const err = (bayer[(i % w & 7) + ((i / w & 7) << 3)] - 31.5) * 0.2;
      const j = i * 4;
      const key =
        (clamp(rgba[j] + err) >> 2) << 12 |
        (clamp(rgba[j + 1] + err) >> 2) << 6 |
        (clamp(rgba[j + 2] + err) >> 2);
      indexed[i] = nearestColor(key);
    }

    const diff = prev ? indexed.map((v, i) => (v === prev![i] ? 255 : v)) : indexed;
    prev = indexed;

    const delay = Math.round(((f + 1) * secs * 100) / frameCount) - Math.round((f * secs * 100) / frameCount);
    const frameBytes = [
      33, 249, 4, 5, ...le(delay), 255, 0,
      44, 0, 0, 0, 0, ...le(w), ...le(h), 0,
    ];
    encodeLzw(diff, frameBytes);
    parts.push(new Uint8Array(frameBytes));

    const pct = ((f + 1) / frameCount) * 100;
    onProgress(pct, `Rendering GIF: ${Math.round(pct)}%`);
    await new Promise((r) => setTimeout(r, 0));
  }

  parts.push(new Uint8Array([59]));
  const filename = `backlit-${options.style.toLowerCase()}.gif`;
  return downloadBlob(new Blob(parts, { type: 'image/gif' }), filename);
}
