import { useCallback, useState } from 'react';
import { Lightbox, type LightboxImage } from '@/components/ui/Lightbox';
import { motion } from 'framer-motion';
import { subsectionId, type Project, type TextBlock } from '@/data/portfolioData';
import { AnnotationOverlay } from '@/components/ui/AnnotationOverlay';
import { ChairMorph } from '@/components/ui/ChairMorph';

const MORPH_MODELS = { 'chair-morph': 'chair', 'lamp-morph': 'lamp', 'library-morph': 'library' } as const;
import { Highlight } from '@/components/ui/Highlight';
import { ImageMarquee } from '@/components/ui/ImageMarquee';
import { ImageSlot } from '@/components/ui/ImageSlot';
import { EASE, Reveal, RevealItem } from '@/components/ui/Reveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { resolveImage, resolveImageSeries } from '@/data/imageRegistry';
import { LABELS, STORY } from '@/data/story';
import { CompareSlider, StoryBrief, StoryPartner, StoryLogo, StoryMaterials, StoryPivot, StoryReflection, StorySteps, StoryValues } from '@/components/ui/Story';

function Copy({
  label,
  block,
  headingId,
  compact = false,
}: {
  label: string;
  block: TextBlock;
  headingId?: string;
  /** Smaller type, for slides that share the screen with images. */
  compact?: boolean;
}) {
  return (
    <RevealItem>
      <SectionLabel>{label}</SectionLabel>
      <h3
        id={headingId}
        className={`font-semibold leading-tight tracking-[-0.02em] text-ink ${compact ? 'text-xl md:text-2xl' : 'text-2xl md:text-3xl'}`}
      >
        {block.title}
      </h3>
      <p
        className={`max-w-xl text-espresso ${compact ? 'mt-3 text-[13.5px] leading-[1.7]' : 'mt-5 text-[15px] leading-[1.85]'}`}
      >
        <Highlight text={block.body} terms={block.highlights} />
      </p>
    </RevealItem>
  );
}

/**
 * One project, in four parts:
 *   1. Hero slide       — #<id>
 *   2. Concept/Ideation — #<id>-concept
 *   3. Design process   — #<id>-process
 *   4. Final product    — #<id>-final (sliding strip: project-XX-final, -final-2, -final-3, …)
 *
 * IMAGES: every <ImageSlot> reads a filename from portfolioData.ts
 * (project.images.*). To swap an image, drop the file into
 * src/assets/images/ with that name — no code changes needed.
 *
 * OVERLAYS: each ImageSlot has an overlay slot. Data-driven annotations
 * render through <AnnotationOverlay items={...} />; add any custom
 * arrows / sketch marks as absolutely positioned children inside it.
 */
export function ProjectDetail({ project }: { project: Project }) {
  const { images, specs, story } = project;
  // Story layer (src/data/story.ts): each switch off = the slide as it was before.
  const sections = { ...project.sections, ...(STORY.copy ? story?.copy : undefined) } as typeof project.sections;
  const [matFocus, setMatFocus] = useState<number | null>(null);
  const drawingUrl = resolveImage(story?.drawing?.src);
  const [zoom, setZoom] = useState<LightboxImage | null>(null);
  const closeZoom = useCallback(() => setZoom(null), []);
  const show = {
    brief: STORY.brief && story?.brief,
    values: STORY.values && story?.values,
    steps: STORY.steps && story?.steps,
    pivot: STORY.pivot && story?.pivot,
    materials: STORY.materials ? story?.materials : undefined,
    compare: STORY.compare ? story?.compare : undefined,
    partner: STORY.partner ? story?.partner : undefined,
    drawing: STORY.drawing ? story?.drawing : undefined,
    reflection: STORY.reflection && story?.reflection,
  };
  if (STORY.copy && story?.copy?.process) sections.process = { ...project.sections.process, ...story.copy.process };
  const cadShots = resolveImageSeries(`project-${project.number}-cad`);
  const ids = {
    concept: subsectionId(project.id, 'concept'),
    process: subsectionId(project.id, 'process'),
    final: subsectionId(project.id, 'final'),
  };

  return (
    <article
      id={project.id}
      aria-labelledby={`${project.id}-title`}
      className={project.theme === 'dark' ? 'theme-dark bg-canvas text-espresso' : undefined}
    >
      {/* ── 1. HERO SLIDE ───────────────────────────────────── */}
      <div className="slide">
        <header className="px-gutter">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-16">
            <RevealItem>
              <p className="text-[clamp(3rem,min(8vw,12svh),6.5rem)] font-extralight leading-none tracking-[-0.06em] text-taupe">
                {project.number}
              </p>
              <h2
                id={`${project.id}-title`}
                className="mt-3 max-w-3xl text-[clamp(1.75rem,min(4.5vw,7svh),3.5rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-ink"
              >
                {project.title}
              </h2>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-label text-taupe">{project.subtitle}</p>
            </RevealItem>
            <RevealItem as="p" className="max-w-sm text-[15px] leading-relaxed text-espresso md:pb-2 md:text-right">
              {show.brief ? null : project.tagline}
            </RevealItem>
          </Reveal>
        </header>

        {/* Full width of the content column — the image bleeds edge to edge. */}
        <motion.div
          className="mt-8 md:mt-10"
          initial={{ opacity: 0, scale: 1.03 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 1.2, ease: EASE }}
        >
          {/* IMAGE: hero — `project-XX-hero.*` (wide, ideally 16:9 or wider) */}
          <ImageSlot image={images.hero} aspect="" frameClassName={show.brief ? 'h-[30svh] md:h-[36svh]' : 'h-[38svh] md:h-[44svh]'}>
            <AnnotationOverlay items={images.hero.annotations}>
              {/* OVERLAY SLOT (hero) — arrows, sketch marks, notes. Example:
                  <img src={arrowSvg} alt="" className="absolute left-[12%] top-[30%] w-28" /> */}
            </AnnotationOverlay>
            {show.brief && <StoryLogo brief={show.brief} />}
          </ImageSlot>
        </motion.div>

        {/* STORY: the brief — problem, role, outcome */}
        {show.brief && (
          <Reveal className="mt-6 px-gutter md:mt-8">
            <StoryBrief brief={show.brief} />
          </Reveal>
        )}
      </div>

      {/* ── 2. CONCEPT & IDEATION ─────────────────────────────── */}
      {STORY.modelStage && project.conceptModel ? (
        /* MODEL STAGE: the live wireframe fills the slide; the text sits in its corners. */
        <section
          id={ids.concept}
          aria-labelledby={`${ids.concept}-title`}
          className="slide relative px-gutter"
        >
          <div className="relative flex flex-col gap-8 lg:block lg:h-[86svh]">
            <Reveal className="order-2 lg:absolute lg:inset-x-[6%] lg:inset-y-0">
              <RevealItem className="h-[52svh] lg:h-full">
                <ChairMorph
                  label={images.concept.alt}
                  model={MORPH_MODELS[project.conceptModel]}
                  dark={project.theme === 'dark'}
                  zoom={0.9}
                  focus={matFocus}
                  className="h-full"
                />
              </RevealItem>
            </Reveal>

            {/* Top-left: the brief */}
            <Reveal className="order-1 lg:pointer-events-none lg:absolute lg:left-0 lg:top-[3%] lg:max-w-[16.5rem] xl:max-w-[20rem]">
              <Copy label={LABELS.concept} block={sections.concept} headingId={`${ids.concept}-title`} compact />
            </Reveal>

            {/* Bottom-right: the idea + design values */}
            <Reveal className="order-3 space-y-6 lg:pointer-events-none lg:absolute lg:bottom-[2%] lg:right-0 lg:max-w-[16.5rem] xl:max-w-[20rem]">
              <Copy label={LABELS.ideation} block={sections.ideation} compact />
              {show.materials ? (
                <StoryMaterials materials={show.materials} onFocus={setMatFocus} />
              ) : (
                show.values && <StoryValues values={show.values} />
              )}
            </Reveal>
          </div>
        </section>
      ) : (
      <section
        id={ids.concept}
        aria-labelledby={`${ids.concept}-title`}
        className="slide grid items-center gap-10 px-gutter lg:grid-cols-2 lg:gap-20"
      >
        <Reveal className={show.values ? 'space-y-7' : 'space-y-10'}>
          <Copy label={LABELS.concept} block={sections.concept} headingId={`${ids.concept}-title`} />
          <Copy label={LABELS.ideation} block={sections.ideation} />
          {show.values && <StoryValues values={show.values} />}
        </Reveal>

        <Reveal className="lg:-mr-gutter">
          <RevealItem>
            {project.conceptModel ? (
              /* LIVE MODEL: wireframe chair morphing through the design stages */
              <ChairMorph
                label={images.concept.alt}
                model={MORPH_MODELS[project.conceptModel]}
                dark={project.theme === 'dark'}
                className="h-[40svh] lg:h-[62svh]"
              />
            ) : (
              /* IMAGE: concept — `project-XX-concept.*` (portrait or square) */
              <ImageSlot image={images.concept} aspect="" frameClassName="h-[34svh] lg:h-[62svh]">
                <AnnotationOverlay items={images.concept.annotations}>
                  {/* OVERLAY SLOT (concept) */}
                </AnnotationOverlay>
              </ImageSlot>
            )}
          </RevealItem>
        </Reveal>
      </section>
      )}

      {/* ── 3. DESIGN PROCESS — one screen: compact text left, two images right ─ */}
      <section
        id={ids.process}
        aria-labelledby={`${ids.process}-title`}
        className="slide grid items-center gap-10 px-gutter lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-12 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,2fr)] xl:gap-14"
      >
        <Reveal className="space-y-8">
          <Copy label={LABELS.process} block={sections.process} headingId={`${ids.process}-title`} compact />

          {show.pivot && <StoryPivot pivot={show.pivot} />}

          {!show.steps && sections.process.materials && (
            <RevealItem>
              <h4 className="eyebrow">{sections.process.materials.title}</h4>
              <p className="mt-3 max-w-md text-[13.5px] leading-[1.7] text-espresso">
                {sections.process.materials.body}
              </p>
              <dl className="mt-5 space-y-3.5">
                {sections.process.materials.callouts.map((callout) => (
                  <div key={callout.label}>
                    <dt className="font-hand text-base leading-none text-ink">{callout.label}</dt>
                    <dd className="mt-1 text-[12.5px] leading-snug text-taupe">{callout.text}</dd>
                  </div>
                ))}
              </dl>
            </RevealItem>
          )}

          {/* TECHNICAL DRAWING — dimensioned views; click opens full size */}
          {show.drawing && drawingUrl && (
            <RevealItem>
              <h4 className="eyebrow">{show.drawing.caption}</h4>
              <button
                type="button"
                onClick={() => setZoom({ src: drawingUrl, alt: show.drawing!.alt, caption: show.drawing!.caption })}
                className="group mt-3 block w-full max-w-[22rem] cursor-zoom-in text-left border border-sand bg-white p-2 transition hover:border-taupe"
              >
                <img src={drawingUrl} alt={show.drawing.alt} loading="lazy" className="h-[17svh] w-full object-contain" />
                <span className="mt-1 block text-right text-[10px] uppercase tracking-[0.18em] text-taupe group-hover:text-ink">
                  View full screen
                </span>
              </button>
            </RevealItem>
          )}
          {/* CAD ITERATIONS — tiny thumbnails from `project-XX-cad*`; click opens full size */}
          {cadShots.length > 0 && (
            <RevealItem>
              <h4 className="eyebrow">CAD iterations · SolidWorks</h4>
              <ul className="mt-3 flex gap-1.5">
                {cadShots.map((url, i) => (
                  <li key={url}>
                    <button
                      type="button"
                      onClick={() => setZoom({ src: url, alt: `SolidWorks model, iteration ${i + 1}`, caption: `SolidWorks · ${i + 1} / ${cadShots.length}` })}
                      className="block h-10 cursor-zoom-in w-[52px] overflow-hidden border border-sand bg-white opacity-80 transition hover:-translate-y-0.5 hover:opacity-100 focus-visible:opacity-100"
                    >
                      <img
                        src={url}
                        alt={`SolidWorks model, iteration ${i + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </RevealItem>
          )}
        </Reveal>

        <Reveal className="grid gap-6 md:grid-cols-2 md:gap-8">
          {/* STORY: the workflow, under both images */}
          {show.steps && (
            <div className="order-last md:col-span-2">
              <StorySteps steps={show.steps} />
            </div>
          )}
          <RevealItem>
            {/* IMAGE: sketch — `project-XX-sketch.*` (sketches / ideation boards);
                replaced by the model-vs-build slider when the story has one */}
            {show.compare ? (
              <CompareSlider compare={show.compare} className={show.steps ? 'h-[26svh] md:h-[44svh]' : 'h-[30svh] md:h-[58svh]'} />
            ) : (
            <ImageSlot image={images.sketch} aspect="" frameClassName={show.steps ? 'h-[26svh] md:h-[44svh]' : 'h-[30svh] md:h-[58svh]'}>
              <AnnotationOverlay items={images.sketch.annotations}>
                {/* OVERLAY SLOT (sketch) — e.g. circled details, hand-drawn arrows */}
              </AnnotationOverlay>
            </ImageSlot>
            )}
          </RevealItem>
          <RevealItem className={show.steps ? 'md:mt-8' : 'md:mt-12'}>
            {/* IMAGE: process — `project-XX-process.*` (prototype / materials diagram) */}
            <ImageSlot image={images.process} aspect="" frameClassName={show.steps ? 'h-[26svh] md:h-[44svh]' : 'h-[30svh] md:h-[58svh]'}>
              <AnnotationOverlay items={images.process.annotations}>
                {/* OVERLAY SLOT (process) */}
              </AnnotationOverlay>
            </ImageSlot>
          </RevealItem>
        </Reveal>
      </section>

      {/* ── 4. FINAL PRODUCT — image, description, specs ────── */}
      <section id={ids.final} aria-labelledby={`${ids.final}-title`} className="slide">
        <Reveal>
          <RevealItem>
            {/* IMAGES: final — a slow sliding strip of `project-XX-final.*`,
                `project-XX-final-2.*`, `project-XX-final-3.*`, … Add or delete
                numbered files to change the photos; no code changes needed. */}
            <ImageMarquee image={images.final} className={show.reflection ? 'h-[36svh] md:h-[46svh]' : 'h-[46svh] md:h-[60svh]'} />
          </RevealItem>
        </Reveal>

        {/* Short caption row: title + one line on the left, key specs in a single row on the right. */}
        <Reveal className="grid gap-6 px-gutter pt-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-end lg:gap-16">
          <RevealItem>
            <SectionLabel>{LABELS.final}</SectionLabel>
            <h3
              id={`${ids.final}-title`}
              className="text-xl font-semibold leading-tight tracking-[-0.02em] text-ink md:text-2xl"
            >
              {sections.final.title}
            </h3>
            <p className="mt-2 max-w-md text-[14px] leading-relaxed text-espresso">
              <Highlight text={sections.final.body} terms={sections.final.highlights} />
            </p>
            {show.partner && <StoryPartner partner={show.partner} />}
          </RevealItem>

          <RevealItem>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-4 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
              {specs.map((spec) => (
                <div key={spec.label}>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-taupe">{spec.label}</dt>
                  <dd className="mt-1.5 text-[14px] font-medium leading-snug text-ink">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </RevealItem>
        </Reveal>

        {/* STORY: reflection — what the project taught */}
        {show.reflection && (
          <Reveal className="px-gutter pt-6">
            <StoryReflection reflection={show.reflection} />
          </Reveal>
        )}
      </section>
      <Lightbox image={zoom} onClose={closeZoom} />
    </article>
  );
}
