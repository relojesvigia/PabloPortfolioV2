/* ============================================================
   STORY LAYER — design-process storytelling across the site.
   Everything here is additive. To REVERT any part, set its switch
   to false: the slide goes back to exactly how it was before.
   Per-project text lives in `story` on each project (portfolioData.ts).
   ============================================================ */

export const STORY = {
  /** Hero: "The problem · My role · Outcome" row under the hero image. */
  brief: true,
  /** Rewritten concept / ideation / process / final copy (story.copy). Off = original text. */
  copy: true,
  /** Concept slide: row of design values. */
  values: true,
  /** Process slide: numbered workflow steps (replaces the Materials block). */
  steps: true,
  /** Process slide: "What changed" note. */
  pivot: true,
  /** Final slide: reflection — quote, lesson, what's next. */
  reflection: true,
  /** Section labels read as a story: the brief → the idea → the process → the result. */
  labels: true,
  /** Concept slide: the wireframe model takes centre stage, text placed around it. Off = text left, model right. */
  modelStage: true,
  /** About slide: portrait photo on the right (src/assets/images/about-portrait.*). Off = text only. */
  portrait: true,
  /** About slide: "How I work" row. */
  approach: true,
  /** Furniture: material chips that highlight parts of the live model */
  materials: true,
  /** Furniture: drag-to-compare SolidWorks model vs. the build */
  compare: true,
  /** Final slide: collaboration credit (EPBS concrete on Furniture) */
  partner: true,
  /** Furniture process slide: dimensioned technical drawing */
  drawing: true,
};

/** Handwritten section labels, original → story version. */
export const LABELS = STORY.labels
  ? { concept: 'the brief', ideation: 'the idea', process: 'the process', final: 'the result' }
  : { concept: 'concept', ideation: 'ideation', process: 'design process', final: 'final product' };

/** About slide: the workflow every project follows. */
export const APPROACH = {
  title: 'How I work',
  steps: [
    { title: 'Problem', text: 'Start from who it is for and what it must say.' },
    { title: 'Proportion', text: 'Resolve form and dimensions in parametric 3D.' },
    { title: 'Planning', text: 'Plan templates, cuts and joints before making.' },
    { title: 'Making', text: 'Build by hand, then refine the details.' },
  ],
};
