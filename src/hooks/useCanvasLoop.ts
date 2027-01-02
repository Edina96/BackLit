'use client';

import { useEffect, useRef } from 'react';
import { paint } from '@/lib/engine/paint';
import type { StudioAssets, StudioOptions } from '@/lib/types';

export interface ColorSlide {
  from: StudioOptions['colors']; // the colors being replaced
  start?: number;
}

const SLIDE_MS = 700;

interface UseCanvasLoopParams {
  // set this to slide new colors in from the left
  slideRef?: React.RefObject<ColorSlide | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  options: StudioOptions;
  assets: StudioAssets;
  playing: boolean;
  onError?: (message: string) => void;
  // pointer position lives in a ref, so moving the mouse doesn't re-render the studio
  ptrRef?: React.RefObject<[number, number] | null>;
}

export function useCanvasLoop({
  canvasRef,
  options,
  assets,
  playing,
  onError,
  ptrRef,
  slideRef,
}: UseCanvasLoopParams) {
  const optsRef = useRef(options);
  const assetsRef = useRef(assets);
  const playingRef = useRef(playing);
  const tRef = useRef(0);
  const lastRef = useRef(0);

  optsRef.current = options;
  assetsRef.current = assets;
  playingRef.current = playing;

  useEffect(() => {
    let rafId = 0;

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const opts = optsRef.current;

      if (playingRef.current) {
        const dt = (now - (lastRef.current || now)) / 1000;
        const secs = Math.max(1, Math.round(opts.loopSeconds || 12));
        tRef.current = (tRef.current + dt / secs) % 1;
      }
      lastRef.current = now;

      if (canvas && ctx) {
        try {
          const frame = ptrRef ? { ...opts, ptr: ptrRef.current } : opts;
          paint(ctx, canvas.width, canvas.height, tRef.current, frame, assetsRef.current);

          // during a slide, the old colors keep moving on the part not yet reached
          const slide = slideRef?.current;
          if (slide) {
            slide.start ??= now;
            const p = (now - slide.start) / SLIDE_MS;
            if (p >= 1) slideRef.current = null;
            else {
              const eased = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
              const edge = canvas.width * eased;
              ctx.save();
              ctx.beginPath();
              ctx.rect(edge, 0, canvas.width - edge, canvas.height);
              ctx.clip();
              paint(ctx, canvas.width, canvas.height, tRef.current, { ...frame, colors: slide.from }, assetsRef.current);
              ctx.restore();
            }
          }
        } catch (err) {
          onError?.(err instanceof Error ? err.message : 'Render error');
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [canvasRef, onError, ptrRef, slideRef]);

  return tRef;
}
