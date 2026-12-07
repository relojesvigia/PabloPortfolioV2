import { useEffect, useRef } from 'react';
import { mount, type ChairMorphInstance, type MorphModel } from '@/lib/chairMorph';

/** Line colours tuned for the light canvas; the dark theme gets lighter ones. */
const LIGHT = {
  wood: '#a06c3c',
  leather: '#7c3f22',
  concrete: '#6f8793',
  steel: '#4f5873',
  grid: '#221b16',
  ink: '#221b16',
  dim: '#8c8276',
};
const DARK = {
  wood: '#e3ad6c',
  leather: '#d97c46',
  concrete: '#8fa6b2',
  steel: '#b3b9d6',
  grid: '#ffffff',
  ink: '#f3ede4',
  dim: '#b5aa9c',
};

interface ChairMorphProps {
  /** Accessible description of the animation. */
  label: string;
  className?: string;
  dark?: boolean;
  /** Which piece: lounge chair, room lamp or library chair. */
  model?: MorphModel;
  /** Scale of the model inside its box (default 1). */
  zoom?: number;
  /** Material to emphasise: 0 wood, 1 leather, 2 concrete, 3 steel; null = all. */
  focus?: number | null;
}

/**
 * Live wireframe of the lounge chair, morphing through the design
 * stages (see KEYFRAMES in src/lib/chairMorph.js). Drag to orbit.
 */
export function ChairMorph({ label, className = '', dark = false, model = 'chair', zoom = 1, focus = null }: ChairMorphProps) {
  const host = useRef<HTMLDivElement>(null);
  const inst = useRef<ChairMorphInstance | null>(null);

  useEffect(() => {
    if (!host.current) return;
    const chair = mount(host.current, {
      label,
      model,
      zoom,
      colors: dark ? DARK : LIGHT,
      hiddenAlpha: dark ? 0.13 : 0.16,
    });
    inst.current = chair;
    return () => { chair.destroy(); inst.current = null; };
  }, [label, dark, model, zoom]);

  useEffect(() => { inst.current?.setFocus(focus); }, [focus]);

  return <div ref={host} className={`chair-morph relative w-full ${className}`} />;
}
