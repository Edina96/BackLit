import type { LogoState, StudioOptions, StyleName, TextConfig } from './types';

export const DEF: Record<StyleName, [string, string, string, string]> = {
  LiquidMetal: ['#08090c', '#3b4252', '#9aa5b8', '#f4f7fb'],
  SparkleWave: ['#04050a', '#dc2626', '#f59e0b', '#fef08a'],
  AzureFlow: ['#000000', '#1c4fd8', '#5aa9ff', '#eaf6ff'],
  Aurora: ['#030306', '#ffa65c', '#9b5cf6', '#35c8f5'],
  SpectrumRibbon: ['#000000', '#06b6d4', '#facc15', '#ec4899'],
  Silk: ['#2b0610', '#8a1230', '#c9385a', '#ffd9d2'],
  NavyWave: ['#080b22', '#3b52e0', '#95a3ee', '#f9f9ff'],
  Waves: ['#06283d', '#1363df', '#47b5ff', '#dff6ff'],
  Rain: ['#060a14', '#7fb4ff', '#d6ecff', '#16243f'],
  SunsetClouds: ['#263f4b', '#f6c78c', '#e8753f', '#b5333b'],
  DiamondClouds: ['#7392e3', '#f1c4e6', '#d5d9ff', '#ffffff'],
  Renaissance: ['#f1eadb', '#8fa3b5', '#c48a66', '#4a3426'],
  Stars: ['#05060f', '#ffffff', '#9bb8ff', '#ffd9a0'],
  Orbits: ['#03040c', '#7df9ff', '#b388ff', '#ffcf70'],
  Globe: ['#050914', '#1d4e89', '#7ee0c3', '#dbe7ff'],
  LightRays: ['#03040f', '#2231c9', '#86dcff', '#8a5cff'],
  Beams: ['#020817', '#38bdf8', '#818cf8', '#f0abfc'],
  Torch: ['#000000', '#fff4da', '#5a4d3a', '#ffffff'],
  GlassOrb: ['#05040e', '#2b1fe8', '#46d6ff', '#ee5fc9'],
  Glass: ['#141422', '#ff7a59', '#7b61ff', '#22c1c3'],
  Y2K: ['#bfe3ff', '#ff7ed4', '#b9a4ff', '#ffffff'],
  Cybercore: ['#02060a', '#00e5ff', '#7cff6b', '#ff2bd6'],
  GlitchArt: ['#09070f', '#ff2a6d', '#05d9e8', '#d1f7ff'],
  DotGrid: ['#09090b', '#3f3f46', '#34d399', '#ffffff'],
  Painterly: ['#0b1f4d', '#1f5aa6', '#5fa8d3', '#ffd23f'],
  PixelArt: ['#140f35', '#5b2a75', '#e8607a', '#ffd27a'],
  DitherPlanet: ['#0f0f10', '#77777c', '#f2f2f4', '#6a6a72'],
};

export const LABELS: Partial<Record<StyleName, string>> = {
  LiquidMetal: 'Liquid Metal',
  SparkleWave: 'Sparkle Wave',
  AzureFlow: 'Azure Flow',
  SpectrumRibbon: 'Spectrum Ribbon',
  NavyWave: 'Navy Wave',
  SunsetClouds: 'Sunset Clouds',
  DiamondClouds: 'Diamond Clouds',
  Orbits: 'Orbits',
  LightRays: 'Light Rays',
  GlassOrb: 'Glass Orb',
  GlitchArt: 'Glitch Art',
  DotGrid: 'Dot Pattern',
  Painterly: 'Van Gogh Swirls',
  PixelArt: 'Pixel Art',
  DitherPlanet: 'Dither Planet',
};

export const PAL: Record<string, [string, string, string, string]> = {
  Midnight: ['#070b1a', '#3b4cca', '#7c8cff', '#e4e8ff'],
  Sunset: ['#2a0f2e', '#d9486e', '#ff9a5a', '#ffe3b0'],
  Ocean: ['#03222b', '#0e7c86', '#35c3b5', '#d8fff6'],
  Emerald: ['#04170f', '#146b4a', '#46b283', '#e6f7c8'],
  'Champagne gold': ['#19130b', '#8a6a2f', '#cfae6a', '#fff1cf'],
  Monochrome: ['#0b0b0d', '#4a4a52', '#9a9aa4', '#f4f4f6'],
  Blush: ['#f7e9e6', '#d98c96', '#b85c74', '#5e2a3b'],
  Caramel: ['#782505', '#8b3b18', '#b57a36', '#fae689'],
  Courtyard: ['#a83c32', '#d8bfa3', '#4a7062', '#b4945c'],
};

export const SIZE_PRESETS = [
  { value: '1920x1080', label: 'Desktop — 1920 × 1080', chip: '16:9' },
  { value: '1080x1080', label: 'Square — 1080 × 1080', chip: '1:1' },
  { value: '1080x1920', label: 'Instagram Story — 1080 × 1920', chip: '9:16' },
  { value: '1584x396', label: 'LinkedIn Banner — 1584 × 396', chip: '4:1' },
  { value: '2560x1440', label: 'QHD Large — 2560 × 1440' },
  { value: '1280x720', label: 'YouTube Thumbnail — 1280 × 720' },
  { value: 'custom', label: 'Custom dimensions…' },
] as const;

export const DEFAULT_TEXT: TextConfig = {
  lh: 120,
  ta: '',
  ls: 0,
  ws: 0,
  align: 'center',
  sc: '#000000',
  sa: 0.5,
  blur: 0.25,
  dist: 0,
  value: '',
  size: 10,
  color: '#ffffff',
  y: 0.5,
  font: 'system-ui, sans-serif',
};

export const DEFAULT_LOGO: LogoState = {
  pos: 'above',
  size: 14,
  opacity: 1,
};

export function createDefaultOptions(reducedMotion = false): StudioOptions {
  return {
    style: 'Aurora',
    colors: [...DEF.Aurora],
    density: 1,
    seed: 7,
    from: 'cursor',
    reveal: 'light',
    ptr: null,
    shape: 'dot',
    still: reducedMotion,
    mode: 'flow',
    amount: 0.5,
    at: 0,
    vignette: 0.3,
    grain: 0,
    opacity: 1,
    loopSeconds: 12,
    text: { ...DEFAULT_TEXT },
  };
}

Object.assign(DEF, {
  LiquidMetal: ['#08090c', '#3b4252', '#9aa5b8', '#f4f7fb'],
  GlitchArt: ['#09070f', '#ff2a6d', '#05d9e8', '#d1f7ff'],
  SparkleWave: ['#04050a', '#dc2626', '#f59e0b', '#fef08a'],
  SpectrumRibbon: ['#000000', '#06b6d4', '#facc15', '#ec4899'],
  AzureFlow: ['#000000', '#1c4fd8', '#5aa9ff', '#eaf6ff'],
});
Object.assign(LABELS, {
  LiquidMetal: 'Liquid Metal',
  GlitchArt: 'Glitch Art',
  SparkleWave: 'Sparkle Wave',
  SpectrumRibbon: 'Spectrum Ribbon',
  AzureFlow: 'Azure Flow',
});
