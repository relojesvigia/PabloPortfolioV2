import { motion } from 'framer-motion';
import { profile, sectionCopy, SECTION_IDS } from '@/data/portfolioData';
import { CVButton } from '@/components/layout/CVOverlay';
import { Highlight } from '@/components/ui/Highlight';
import { Reveal, RevealItem, revealContainer, revealItem } from '@/components/ui/Reveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { APPROACH, STORY } from '@/data/story';
import { resolveImage } from '@/data/imageRegistry';

const portrait = STORY.portrait ? resolveImage('about-portrait.jpg') : undefined;

/** Opening slide: name, title, statement and focus areas, with the "View CV" button. */
export function About() {
  const [firstName, ...rest] = profile.name.split(' ');

  return (
    <section
      id={SECTION_IDS.about}
      aria-label="About"
      className={`slide relative px-gutter ${portrait ? 'theme-dark overflow-hidden bg-canvas' : ''}`}
    >
      <div className={portrait ? 'relative z-10 lg:max-w-[60%]' : undefined}>
        <Reveal className="max-w-5xl">
          <RevealItem>
            <SectionLabel>{sectionCopy.about.label}</SectionLabel>
          </RevealItem>

          <RevealItem
            as="h1"
            className="text-[clamp(3rem,min(7vw,11svh),7.5rem)] font-light leading-[0.9] tracking-[-0.045em] text-ink"
          >
            {firstName}
            <br />
            <span className="font-semibold">{rest.join(' ')}</span>
          </RevealItem>

          <RevealItem as="p" className="mt-6 text-[11px] font-semibold uppercase tracking-label text-taupe">
            {profile.title} · {profile.location}
          </RevealItem>

          <RevealItem
            as="p"
            className="mt-5 max-w-3xl text-[clamp(1.05rem,min(1.6vw,2.9svh),1.65rem)] font-light leading-[1.35] tracking-[-0.01em] text-ink"
          >
            <Highlight text={profile.statement} terms={profile.statementHighlights} className="font-medium text-ink" />
          </RevealItem>
        </Reveal>

        <Reveal as="ul" className="mt-5 grid max-w-5xl gap-8 sm:grid-cols-3 sm:gap-12">
          {profile.pillars.map((pillar) => (
            <RevealItem as="li" key={pillar.category}>
              <h2 className="eyebrow">{pillar.category}</h2>
              <p className="mt-3 text-[13px] leading-relaxed text-taupe">{pillar.items}</p>
            </RevealItem>
          ))}
        </Reveal>

        {/* STORY: how every project is approached (switch: STORY.approach) */}
        {STORY.approach && (
          <Reveal className="mt-5 max-w-5xl">
            <RevealItem>
              <h2 className="eyebrow">{APPROACH.title}</h2>
            </RevealItem>
            <ol className="mt-3 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
              {APPROACH.steps.map((step, i) => (
                <RevealItem as="li" key={step.title} className="border-t border-sand pt-2">
                  <span className="text-[13px] font-semibold text-ink">
                    <span className="mr-1.5 text-[10px] tracking-[0.18em] text-taupe">{String(i + 1).padStart(2, '0')}</span>
                    {step.title}
                  </span>
                  <p className="mt-0.5 text-[12px] leading-snug text-taupe">{step.text}</p>
                </RevealItem>
              ))}
            </ol>
          </Reveal>
        )}

        <Reveal className="mt-5">
          <RevealItem>
            <CVButton variant="pill" />
          </RevealItem>
        </Reveal>
      </div>

      {/* PORTRAIT — src/assets/images/about-portrait.*; bleeds to the right edge (switch: STORY.portrait) */}
      {portrait && (
        <motion.figure
          className="relative mt-10 h-[60svh] overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:w-[68%]"
          initial={{ opacity: 0, scale: 1.03 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            src={portrait}
            alt={`${profile.name} at a desk with a leather watch box and a steel watch`}
            className="h-full w-full object-cover object-[40%_50%] brightness-[1.35] contrast-[1.05]"
          />
          {/* fade the photo's left edge (and a touch of top/bottom) into the dark slide */}
          <div
            aria-hidden
            className="absolute inset-0 hidden lg:block"
            style={{
              background:
                'linear-gradient(90deg, rgb(var(--color-canvas)) 0%, rgb(var(--color-canvas) / 0.85) 18%, rgb(var(--color-canvas) / 0) 55%), linear-gradient(0deg, rgb(var(--color-canvas) / 0.6) 0%, transparent 25%)',
            }}
          />
        </motion.figure>
      )}
    </section>
  );
}

/** Top of the CV: name, title line, statement and the three focus areas. */
export function CVAbout() {
  const [firstName, ...rest] = profile.name.split(' ');

  return (
    <motion.header variants={revealContainer}>
      <motion.div variants={revealItem}>
        <SectionLabel>{sectionCopy.cv.label}</SectionLabel>
      </motion.div>
      <motion.h2
        variants={revealItem}
        id="cv-title"
        className="text-[clamp(2.25rem,5vw,3.75rem)] font-light leading-[0.95] tracking-[-0.04em] text-ink"
      >
        {firstName} <span className="font-semibold">{rest.join(' ')}</span>
      </motion.h2>
      <motion.p variants={revealItem} className="mt-4 text-[11px] font-semibold uppercase tracking-label text-taupe">
        {profile.title} · {profile.location} · {profile.workMode}
      </motion.p>
      <motion.p
        variants={revealItem}
        className="mt-6 max-w-2xl text-[clamp(1.05rem,1.6vw,1.35rem)] font-light leading-[1.45] text-ink"
      >
        <Highlight text={profile.statement} terms={profile.statementHighlights} className="font-medium text-ink" />
      </motion.p>

      <motion.ul variants={revealContainer} className="mt-8 grid gap-6 sm:grid-cols-3 sm:gap-8">
        {profile.pillars.map((pillar) => (
          <motion.li variants={revealItem} key={pillar.category}>
            <h3 className="eyebrow">{pillar.category}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-taupe">{pillar.items}</p>
          </motion.li>
        ))}
      </motion.ul>
    </motion.header>
  );
}
