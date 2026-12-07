import { useRef, useState } from 'react';
import type { ProjectStory } from '@/data/portfolioData';
import { resolveImage } from '@/data/imageRegistry';
import { RevealItem } from '@/components/ui/Reveal';

/* Small building blocks for the story layer (switches in src/data/story.ts).
   They reuse the site's existing type scale and palette. */

const LABEL = 'text-[10px] font-semibold uppercase tracking-[0.18em] text-taupe';

/** Hero: The problem · My role · Outcome, with an optional brand mark. */
export function StoryBrief({ brief }: { brief: ProjectStory['brief'] }) {
  const items = [
    { label: 'The problem', text: brief.problem },
    { label: 'My role', text: brief.role },
    { label: 'Outcome', text: brief.outcome },
  ];
  return (
    <div className="flex items-start gap-6 md:gap-10">
      <dl className="grid flex-1 gap-5 sm:grid-cols-3 sm:gap-10">
        {items.map((item) => (
          <RevealItem key={item.label}>
            <dt className={LABEL}>{item.label}</dt>
            <dd className="mt-1.5 max-w-sm text-[13.5px] leading-[1.6] text-espresso">{item.text}</dd>
          </RevealItem>
        ))}
      </dl>

    </div>
  );
}

/** Hero: the brand mark, pinned in a corner of the hero image. */
export function StoryLogo({ brief }: { brief?: ProjectStory['brief'] }) {
  const logo = resolveImage(brief?.logo?.src);
  if (!logo) return null;
  return (
    <img
      src={logo}
      alt={brief?.logo?.alt}
      className="pointer-events-none absolute bottom-4 right-4 z-10 h-24 w-[4.8rem] object-cover shadow-lg md:bottom-6 md:right-6 md:h-32 md:w-[6.4rem]"
    />
  );
}

/** Concept slide: a quiet row of design values. */
export function StoryValues({ values }: { values: string[] }) {
  return (
    <RevealItem>
      <h4 className={LABEL}>Design values</h4>
      <ul className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1.5 text-[13px] font-medium text-ink">
        {values.map((value, i) => (
          <li key={value} className="flex items-center gap-2.5">
            {i > 0 && <span aria-hidden className="text-taupe">·</span>}
            {value}
          </li>
        ))}
      </ul>
    </RevealItem>
  );
}

/** Process slide: numbered workflow, one short line per step. */
export function StorySteps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
      {steps.map((step, i) => (
        <RevealItem as="li" key={step.title} className="border-t border-sand pt-2.5">
          <span className="text-[10px] font-semibold tracking-[0.18em] text-taupe">{String(i + 1).padStart(2, '0')}</span>
          <h4 className="mt-1 text-[13px] font-semibold leading-snug text-ink">{step.title}</h4>
          <p className="mt-1 text-[12px] leading-snug text-taupe">{step.text}</p>
        </RevealItem>
      ))}
    </ol>
  );
}

/** Process slide: the one design decision that changed during making. */
export function StoryPivot({ pivot }: { pivot: { label: string; text: string } }) {
  return (
    <RevealItem className="border-l border-sand pl-4">
      <h4 className="font-hand text-base leading-none text-ink">{pivot.label}</h4>
      <p className="mt-1.5 max-w-md text-[12.5px] leading-snug text-taupe">{pivot.text}</p>
    </RevealItem>
  );
}

/** Final slide: what the project taught, and what comes next. */
export function StoryReflection({ reflection }: { reflection: NonNullable<ProjectStory['reflection']> }) {
  return (
    <div className="grid gap-5 border-t border-sand pt-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
      {reflection.quote && (
        <RevealItem as="p" className="text-lg font-semibold leading-snug tracking-[-0.01em] text-ink md:text-xl">
          “{reflection.quote}”
        </RevealItem>
      )}
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-10">
        <RevealItem>
          <h4 className={LABEL}>Lesson</h4>
          <p className="mt-1.5 text-[13px] leading-snug text-espresso">{reflection.lesson}</p>
        </RevealItem>
        {reflection.next && (
          <RevealItem>
            <h4 className={LABEL}>Looking ahead</h4>
            <p className="mt-1.5 text-[13px] leading-snug text-espresso">{reflection.next}</p>
          </RevealItem>
        )}
      </div>
    </div>
  );
}

/** Concept slide: material chips; hovering one highlights that material in the live model. */
export function StoryMaterials({
  materials,
  onFocus,
}: {
  materials: NonNullable<ProjectStory['materials']>;
  onFocus: (part: number | null) => void;
}) {
  const [active, setActive] = useState<number | null>(null);
  const set = (i: number | null) => {
    setActive(i);
    onFocus(i === null ? null : materials[i].part);
  };
  return (
    <RevealItem className="pointer-events-auto">
      <h4 className={LABEL}>Materials</h4>
      <ul className="mt-2.5 flex flex-wrap gap-2" onMouseLeave={() => set(null)}>
        {materials.map((m, i) => (
          <li key={m.name}>
            <button
              type="button"
              onMouseEnter={() => set(i)}
              onFocus={() => set(i)}
              onBlur={() => set(null)}
              onClick={() => set(active === i ? null : i)}
              aria-pressed={active === i}
              className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-[12px] font-medium text-ink transition ${
                active === i ? 'border-ink' : 'border-sand hover:border-taupe'
              }`}
            >
              <span aria-hidden className="h-4 w-4 rounded-full" style={{ background: m.color }} />
              {m.name}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 min-h-4 text-[12px] leading-snug text-taupe" aria-live="polite">
        {active !== null ? materials[active].note : 'Hover a material to find it in the model.'}
      </p>
    </RevealItem>
  );
}

/** Process slide: drag (or use arrow keys) to compare two aligned images. */
export function CompareSlider({
  compare,
  className = '',
}: {
  compare: NonNullable<ProjectStory['compare']>;
  className?: string;
}) {
  const before = resolveImage(compare.before.src);
  const after = resolveImage(compare.after.src);
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const fromPointer = (x: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setPos(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100)));
  };
  return (
    <figure>
      <div
        ref={box}
        className={`relative cursor-ew-resize touch-pan-y select-none overflow-hidden bg-white ${className}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons) fromPointer(e.clientX);
        }}
      >
        <img src={after} alt={compare.after.alt} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
        <img
          src={before}
          alt={compare.before.alt}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        />
        <div className="pointer-events-none absolute inset-y-0 w-px bg-ink/60" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ink/20 bg-white text-[13px] text-ink shadow">
            {'↔'}
          </span>
        </div>
        <span className={`absolute left-2 top-2 bg-white/80 px-1.5 py-0.5 ${LABEL}`}>{compare.before.caption}</span>
        <span className={`absolute right-2 top-2 bg-white/80 px-1.5 py-0.5 ${LABEL}`}>{compare.after.caption}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`Compare ${compare.before.caption} and ${compare.after.caption}`}
          className="sr-only"
        />
      </div>
      <figcaption className="mt-2 text-[11px] text-taupe">Drag to compare the model with the build</figcaption>
    </figure>
  );
}

/** Final slide: a quiet collaboration credit with the partner's logo. */
export function StoryPartner({ partner }: { partner: NonNullable<ProjectStory['partner']> }) {
  const logo = resolveImage(partner.logo.src);
  return (
    <div className="mt-4 flex items-center gap-3">
      {logo && <img src={logo} alt={partner.logo.alt} className="h-6 w-auto" />}
      <p className="text-[11px] leading-snug text-taupe">
        <span className="block font-semibold uppercase tracking-[0.18em]">{partner.label}</span>
        {partner.name}
      </p>
    </div>
  );
}