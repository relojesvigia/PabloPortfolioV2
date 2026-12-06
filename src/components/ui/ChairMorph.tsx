import { useEffect, useRef } from 'react';
import { mount } from '@/lib/chairMorph';

/** Line colours tuned for the light canvas; the dark theme gets lighter ones. */
const LIGHT = {
  wood: '#a06c3c',
  leather: '#7c3f22',
  concrete: '#6f8793',
  grid: '#221b16',
  ink: '#221b16',
  dim: '#8c8276',
};
const DARK = {
  wood: '#e3ad6c',
  leather: '#d97c46',
  concrete: '#8fa6b2',
  grid: '#ffffff',
  ink: '#f3ede4',
  dim: '#b5aa9c',
};

interface ChairMorphProps {
  /** Accessible description of the animation. */
  label: string;
  className?: string;
  dark?: boolean;
}

/**
 * Live wireframe of the lounge chair, morphing through the design
 * stages (see KEYFRAMES in src/lib/chairMorph.js). Drag to orbit.
 */
export function ChairMorph({ label, className = '', dark = false }: ChairMorphProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!host.current) return;
    const chair = mount(host.current, {
      label,
      colors: dark ? DARK : LIGHT,
      hiddenAlpha: dark ? 0.13 : 0.16,
    });
    return () => chair.destroy();
  }, [label, dark]);

  return <div ref={host} className={`chair-morph relative w-full ${className}`} />;
}
