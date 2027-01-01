import { useEffect, useState } from 'react';
import { AmbientCanvas } from '../components/AmbientCanvas';
import { StyleCard } from '../components/StyleCard';
import { STYLE_PRESETS, type StylePreset } from '../lib/presets';
import { LABELS } from '../lib/constants';
import './home.css';
import './homeSearch.css';
import Showcase from './Showcase';
import Footer from './Footer';

interface Props {
    onOpenStyle: (preset: StylePreset) => void;
}

// Glide to the scenes: starts gently, speeds up, then settles
function glideTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;

  const computedMarginTop = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const targetY = Math.max(0, target.getBoundingClientRect().top + window.scrollY - computedMarginTop);
  const from = window.scrollY;
  const distance = targetY - from;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, targetY);
    return;
  }

  let cancelled = false;
  const cancel = () => {
    cancelled = true;
  };
  window.addEventListener('wheel', cancel, { once: true, passive: true });
  window.addEventListener('touchstart', cancel, { once: true, passive: true });

  const start = performance.now();
  const step = (now: number) => {
    if (cancelled) return;
    const p = Math.min(1, (now - start) / 1100);
    const eased = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
    window.scrollTo(0, from + distance * eased);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// A style can belong to more than one category
const CATEGORIES: Record<string, string[]> = {
    Waves: ['LiquidMetal', 'SparkleWave', 'AzureFlow', 'Aurora', 'SpectrumRibbon', 'Silk', 'NavyWave', 'Waves'],
    Nature: ['Aurora', 'Waves', 'Rain', 'SunsetClouds', 'DiamondClouds'],
    Space: ['Stars', 'Orbits', 'Globe', 'DitherPlanet'],
    Light: ['LightRays', 'Beams', 'Torch'],
    Glass: ['GlassOrb', 'Glass', 'Y2K', 'LiquidMetal'],
    Digital: ['Cybercore', 'GlitchArt', 'DotGrid', 'PixelArt'],
    Art: ['Painterly', 'PixelArt', 'Renaissance', 'DitherPlanet'],
};

export function HomePage({ onOpenStyle }: Props) {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('All');
    // match the name or description, ignoring spaces so "liquidmetal" and "liquid metal" both work
    const simplify = (text: string) => text.toLowerCase().replace(/\s+/g, '');
    const matches = STYLE_PRESETS.filter(
                                         (p) =>
                                         (category === 'All' || CATEGORIES[category].includes(p.name)) &&
                                         simplify(`${p.name} ${LABELS[p.name] ?? ''} ${p.tagline}`).includes(simplify(query)),
                                         );
    
    // Coming back from the studio: start at the scene cards instead of the top
    useEffect(() => {
        if (!sessionStorage.getItem('backlit:toScenes')) return;
        sessionStorage.removeItem('backlit:toScenes');
        document.getElementById('scenes')?.scrollIntoView({ behavior: 'instant' });
    }, []);
    
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
    
    return (
            <div className="page">
            <AmbientCanvas styleName="Aurora" />
            
            <main className="home">
            <header className="hero">
            <div className="brand-corner">
            <img src={`${basePath}/favicon.svg`} alt="" width={32} height={32} />
            <span>BackLit</span>
            </div>
            <a className="gh-corner" href="https://github.com/Edina96/BackLit" target="_blank" rel="noreferrer">
            <span className="gh-star" aria-hidden="true">★</span> Star on GitHub
            </a>
            <h1 className="title">
            Scenes that breathe.
            </h1>
            <p className="lead">
            Pick a preset, then tune light, motion, type, marks, and grain.
            </p>
            <div className="hero-actions">
            <button type="button" className="cta" onClick={() => glideTo('showcase')}>
            Explore →
            </button>
            </div>
            </header>
            
            <Showcase onOpen={onOpenStyle} />
            
            <section className="gallery" id="scenes" aria-labelledby="scenes-title">
            <div className="gallery-head">
            <h2 id="scenes-title">Preset library</h2>
            <p>{STYLE_PRESETS.length} animated scenes. Open one and make it yours.</p>
            <div className="gallery-tools">
            <div className="chips" role="group" aria-label="Categories">
            {
                ['All', ...Object.keys(CATEGORIES)].map((name) => (
                                                                   <button
                                                                   key={name}
                                                                   type="button"
                                                                   className="chip"
                                                                   aria-pressed={category === name}
                                                                   onClick={() => setCategory(name)}
                                                                   >
                                                                   {name}
                                                                   </button>
                                                                   ))
            }
            </div>
            <input
            type="search"
            className="scene-search"
            placeholder="Search scenes"
            aria-label="Search scenes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            />
            </div>
            </div>
            {
                matches.map((preset) => (
                                         <StyleCard key={preset.name} preset={preset} onSelect={onOpenStyle} />
                                         ))
            }
            {
                matches.length === 0 && (
                                         <p className="no-scenes" role="status">
                                         No scenes match your search{category === 'All' ? '' : ` in ${category}`}.
                                         </p>
                                         )
            }
            </section>
            </main>
            <Footer />
            </div>
            );
}
