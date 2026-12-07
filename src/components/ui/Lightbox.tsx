import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

export interface LightboxImage {
  src: string;
  alt: string;
  caption?: string;
}

/**
 * Clean full-screen image pop-up in the same window.
 * Closes on a click or tap anywhere, or with Escape.
 */
export function Lightbox({ image, onClose }: { image: LightboxImage | null; onClose: () => void }) {
  useEffect(() => {
    if (!image) return;
    const onKey = (e: KeyboardEvent) => {
      // swallow keys so the slide navigation doesn't move the page underneath
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey, true);
    };
  }, [image, onClose]);

  return createPortal(
    <AnimatePresence>
      {image && (
        <motion.div
          key={image.src}
          role="dialog"
          aria-modal="true"
          aria-label={image.alt}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex cursor-zoom-out flex-col items-center justify-center gap-3 bg-ink/80 p-4 backdrop-blur-sm md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.img
            src={image.src}
            alt={image.alt}
            className="max-h-[86svh] max-w-full bg-white object-contain p-2 shadow-2xl md:p-4"
            initial={{ scale: 0.96 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.96 }}
            transition={{ duration: 0.2 }}
          />
          <p className="text-[11px] uppercase tracking-[0.18em] text-white/70">
            {image.caption ? `${image.caption} · ` : ''}Tap anywhere to close
          </p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
