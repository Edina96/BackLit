'use client';

import { useEffect, useRef } from 'react';
import { paint } from '@/lib/engine/paint';
import type { StudioAssets, StudioOptions } from '@/lib/types';

interface UseCanvasLoopParams {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  options: StudioOptions;
  assets: StudioAssets;
  playing: boolean;
  onError?: (message: string) => void;
}

export function useCanvasLoop({
  canvasRef,
  options,
  assets,
  playing,
  onError,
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
          paint(ctx, canvas.width, canvas.height, tRef.current, opts, assetsRef.current);
        } catch (err) {
          onError?.(err instanceof Error ? err.message : 'Render error');
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [canvasRef, onError]);

  return tRef;
}
