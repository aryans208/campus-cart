import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductImage from './ProductImage';

export default function ImageGallery({ images = [], title, sold, category }) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const go = (d) => setIndex((i) => (i + d + count) % count);
  useEffect(() => { setIndex(0); }, [images]);

  const onKeyDown = (e) => {
    if (count < 2) return;
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  };

  return (
    <div>
      <div className="group relative" tabIndex={count > 1 ? 0 : undefined} onKeyDown={onKeyDown} aria-roledescription="carousel" aria-label={`${title} photos`}>
        <ProductImage
          src={images[index]?.url}
          alt={`${title}, photo ${index + 1} of ${Math.max(count, 1)}`}
          category={category}
          width={1400}
          loading="eager"
          className="aspect-[4/3] rounded-card border border-ink-100"
          imgClassName={`object-cover ${sold ? 'grayscale opacity-70' : ''}`}
        />
        {count > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink-800 shadow-card-hover transition hover:scale-105 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink-800 shadow-card-hover transition hover:scale-105 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"><ChevronRight className="h-5 w-5" /></button>
            <span className="absolute bottom-3 right-3 rounded-full bg-ink-950/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">{index + 1} / {count}</span>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.url}
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={`shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-paper transition ${i === index ? 'ring-brand-600' : 'ring-transparent opacity-65 hover:opacity-100'}`}
            >
              <ProductImage src={img.url} alt="" category={category} width={220} compact className="h-16 w-20 sm:h-[4.5rem] sm:w-24" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
