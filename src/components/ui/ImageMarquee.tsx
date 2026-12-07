import type { CSSProperties } from 'react';
import type { ImageAsset } from '@/data/portfolioData';
import { resolveImageSeries } from '@/data/imageRegistry';
import { ImageSlot } from '@/components/ui/ImageSlot';

interface ImageMarqueeProps {
  /** The series' first image, e.g. `project-01-final.jpg`. Its `layout` sets the collage. */
  image: ImageAsset;
  /** Height classes for the strip (a full-height photo uses this height). */
  className?: string;
  /** Scroll speed: seconds each column (one photo or a stacked pair) takes to pass. Higher = slower. */
  secondsPerImage?: number;
}

/** Split the series into columns: [1, 2, 1] → [[a], [b, c], [d]]; leftovers become single columns. */
function toColumns(urls: string[], layout: number[] = []) {
  const cols: { url: string; n: number }[][] = [];
  let i = 0;
  for (const size of layout) {
    if (i >= urls.length) break;
    cols.push(urls.slice(i, i + Math.max(1, Math.min(2, size))).map((url, k) => ({ url, n: i + k })));
    i += cols[cols.length - 1].length;
  }
  for (; i < urls.length; i++) cols.push([{ url: urls[i], n: i }]);
  return cols;
}

/**
 * A slow, endless strip of photos. Each column is either one full-height photo
 * or two photos stacked (set by `image.layout`); every photo keeps its own
 * proportions. ADD / REMOVE PHOTOS by adding or deleting numbered files next to
 * the first one — `project-01-final.jpg`, `project-01-final-2.jpg`, … It never pauses.
 */
export function ImageMarquee({ image, className = '', secondsPerImage = 10 }: ImageMarqueeProps) {
  const urls = resolveImageSeries(image.src);

  // Nothing added yet: show the usual placeholder naming the file to add.
  if (urls.length === 0) return <ImageSlot image={image} aspect="" frameClassName={className} />;

  const cols = toColumns(urls, image.layout);
  // One "lap" holds at least 4 columns so the strip never runs short on wide screens.
  const lap = Array.from({ length: Math.ceil(4 / cols.length) }, () => cols).flat();
  const style = { '--marquee-duration': `${lap.length * secondsPerImage}s` } as CSSProperties;
  const first = (k: number) => k < cols.length; // only the first copy is read by screen readers

  return (
    <div className={`marquee relative overflow-hidden ${className}`} role="group" aria-label={image.alt}>
      {/* Two identical laps: the track slides by exactly one lap, then loops seamlessly. */}
      <ul className="marquee-track flex h-full w-max" style={style}>
        {[...lap, ...lap].map((col, k) => (
          <li
            key={k}
            className="flex h-full shrink-0 flex-col items-start gap-4 pr-4 md:gap-6 md:pr-6"
            aria-hidden={!first(k) || undefined}
          >
            {col.map(({ url, n }) => (
              <img
                key={n}
                src={url}
                alt={first(k) ? `${image.alt} (${n + 1} of ${urls.length})` : ''}
                decoding="async"
                className={`w-auto max-w-none mix-blend-multiply ${
                  col.length === 2 ? 'h-[calc(50%-0.5rem)] md:h-[calc(50%-0.75rem)]' : 'h-full'
                }`}
              />
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}
