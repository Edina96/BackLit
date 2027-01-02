export type StyleName =
    | 'Aurora'
    | 'Cybercore'
    | 'Y2K'
    | 'Renaissance'
    | 'SunsetClouds'
    | 'DiamondClouds'
    | 'NavyWave'
    | 'DitherPlanet'
    | 'LightRays'
    | 'GlassOrb'
    | 'Waves'
    | 'PixelArt'
    | 'Stars'
    | 'Rain'
    | 'Beams'
    | 'Silk'
    | 'Painterly'
    | 'Orbits'
    | 'Globe'
    | 'Glass'
    | 'Torch'
    | 'LiquidMetal'
    | 'GlitchArt'
    | 'SparkleWave'
    | 'SpectrumRibbon'
    | 'AzureFlow'
    | 'DotGrid';

export type MotionMode = 'flow' | 'reverse' | 'breathe';
export type TorchSource = 'cursor' | 'left' | 'right' | 'top';
export type TorchReveal = 'light' | 'invert';
export type DotShape = 'dot' | 'square' | 'cross';
export type LogoPlacement = 'above' | 'below' | 'tl' | 'tr' | 'bl' | 'br' | 'center';
export type InspectorTab = 'style' | 'text' | 'export' | 'code';

export interface TextConfig {
    value: string;
    size: number;
    font: string;
    ls: number;
    ws: number;
    lh: number;
    align: 'left' | 'center' | 'right';
    ta: '' | 'left' | 'center' | 'right';
    y: number;
    color: string;
    sc: string;
    sa: number;
    blur: number;
    dist: number;
}

export interface LogoState {
    pos: LogoPlacement;
    size: number;
    opacity: number;
}

export type FlipMode = 'none' | 'horizontal' | 'vertical' | 'mirror';

export interface StudioOptions {
    style: StyleName;
    colors: [string, string, string, string];
    density: number;
    seed: number;
    from: TorchSource;
    reveal: TorchReveal;
    ptr: [number, number] | null;
    shape: DotShape;
    flip?: FlipMode;
    still: boolean;
    mode: MotionMode;
    amount: number;
    at: number;
    vignette: number;
    grain: number;
    opacity: number;
    loopSeconds: number;
    text: TextConfig;
}

export interface StudioAssets {
    logoImg: HTMLImageElement | null;
    logoState: LogoState;
    fonts: Record<string, string>;
}

export type StyleRenderer = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number,
    colors: [string, string, string, string],
    density: number,
    rand: () => number,
    opts: StudioOptions,
) => void;
