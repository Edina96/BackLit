import { useEffect, useRef } from 'react';
import { STYLES } from '../lib/engine/styles';
import type { StudioOptions, StyleName } from '../lib/types';

interface Props {
    styleName?: StyleName;
    colors?: [string, string, string, string];
    density?: number;
}

// kept outside the component so the animation doesn't restart on every render
const DEFAULT_COLORS: [string, string, string, string] = ['#030306', '#ffa65c', '#9b5cf6', '#35c8f5'];

export function AmbientCanvas({
  styleName = 'Aurora',
  colors = DEFAULT_COLORS,
  density = 0.75,
}: Props) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        let raf = 0;
        const start = performance.now();
        
        let cw = 1;
        let ch = 1;
        
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            cw = Math.max(1, Math.round(rect.width || window.innerWidth));
            ch = Math.max(1, Math.round(rect.height || window.innerHeight));
            const dpr = Math.max(1, window.devicePixelRatio || 1);
            
            canvas.width = Math.round(cw * dpr);
            canvas.height = Math.round(ch * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        
        resize();
        window.addEventListener('resize', resize);
        const redraw = () => {
            if (!still) return;
            last = -1000;
            raf = requestAnimationFrame(render);
        };
        
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let last = 0;
        
        const render = (now: number) => {
            if (!still) raf = requestAnimationFrame(render);
            // 30 frames a second on the first screen, 12 once the cards cover it
            const gap = window.scrollY > window.innerHeight * 0.6 ? 1000 / 12 : 1000 / 30;
            if (now - last < gap - 2) return;
            last = now;
            const t = ((now - start) / 10000) % 1;
            let seed = 1337;
            const rng = () => {
                seed = (seed * 16807) % 2147483647;
                return (seed - 1) / 2147483646;
            };
            // repaint the base first, or translucent layers pile up and the motion disappears
            ctx.fillStyle = colors[0];
            ctx.fillRect(0, 0, cw, ch);
            const opts = {
              style: styleName,
              colors,
              density,
              seed,
              from: 'top',
              reveal: 'light',
              ptr: null,
              shape: 'dot',
              flip: 'none',
              still: true,
              mode: 'flow',
              amount: 0,
              at: 0,
              vignette: 0,
              grain: 0,
              opacity: 1,
              loopSeconds: 6,
              text: {
                  // match TextConfig fields from src/lib/types.ts
              },
            } as StudioOptions;
            STYLES[styleName](ctx, cw, ch, t, colors, density, rng, opts);
        };
        
        window.addEventListener('resize', redraw);
        raf = requestAnimationFrame(render);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            window.removeEventListener('resize', redraw);
        };
    }, [styleName, colors, density]);
    
    return (
            <div className="ambient">
            <canvas ref={canvasRef} aria-hidden="true" className="ambient-canvas" />
            <div className="ambient-shade" />
            </div>
            );
}
