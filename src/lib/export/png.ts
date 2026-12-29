import { paint } from '@/lib/engine/paint';
import type { StudioAssets, StudioOptions } from '@/lib/types';
import { downloadBlob } from './download';

export async function exportPng(
  width: number,
  height: number,
  time: number,
  options: StudioOptions,
  assets: StudioAssets,
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Could not create 2D canvas context.');

  paint(ctx, width, height, time, options, assets);

  return new Promise<string>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('PNG export failed.'));
      const filename = `backlit-${options.style.toLowerCase()}.png`;
      resolve(downloadBlob(blob, filename));
    }, 'image/png');
  });
}
