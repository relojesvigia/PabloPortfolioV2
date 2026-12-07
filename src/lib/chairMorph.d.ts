export type MorphModel = 'chair' | 'lamp' | 'library';

export interface ChairMorphOptions {
  /** which piece to draw (default 'chair') */
  model?: MorphModel;
  /** scale of the model inside its box (default 1) */
  zoom?: number;
  /** ms between stages */
  period?: number;
  /** share of each period spent morphing (rest = hold) */
  morph?: number;
  motion?: 'sway' | 'none';
  yaw?: number;
  pitch?: number;
  /** camera range in degrees from the front */
  yawMin?: number;
  yawMax?: number;
  grid?: boolean;
  hud?: boolean;
  button?: boolean;
  /** 0 = hide back lines, 1 = full x-ray */
  hiddenAlpha?: number;
  /** accessible description of the canvas */
  label?: string;
  colors?: Partial<Record<'wood' | 'leather' | 'concrete' | 'steel' | 'grid' | 'ink' | 'dim', string>>;
}

export interface ChairMorphInstance {
  play(): void;
  pause(): void;
  /** morph to stage k (0-based) and hold there */
  goTo(k: number): void;
  /** emphasise one material: 0 wood, 1 leather, 2 concrete, 3 steel; null = all */
  setFocus(c: number | null): void;
  destroy(): void;
}

export function mount(host: HTMLElement, options?: ChairMorphOptions): ChairMorphInstance;
export const KEYFRAMES: Array<Record<string, number | string>>;
export const OPTIONS: Required<Omit<ChairMorphOptions, 'label' | 'model' | 'zoom'>>;
