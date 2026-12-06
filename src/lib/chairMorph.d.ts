export interface ChairMorphOptions {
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
  colors?: Partial<Record<'wood' | 'leather' | 'concrete' | 'grid' | 'ink' | 'dim', string>>;
}

export interface ChairMorphInstance {
  play(): void;
  pause(): void;
  destroy(): void;
}

export function mount(host: HTMLElement, options?: ChairMorphOptions): ChairMorphInstance;
export const KEYFRAMES: Array<Record<string, number | string>>;
export const OPTIONS: Required<Omit<ChairMorphOptions, 'label'>>;
