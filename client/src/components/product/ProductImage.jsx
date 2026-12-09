import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { CATEGORIES } from '../../constants';
import { thumb } from '../../utils/format';

// Product photo with a designed fallback: if the URL is missing or fails to load,
// the listing shows its category icon instead of a broken-image icon.
export default function ProductImage({ src, alt, width = 600, category, className = '', imgClassName = 'object-cover', loading = 'lazy', fit, compact = false }) {
  // Track which URL finished or failed, so switching photos never shows a stale state
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);
  const state = !src || failedSrc === src ? 'error' : loadedSrc === src ? 'loaded' : 'loading';

  const Icon = CATEGORIES.find((c) => c.name === category)?.icon || ImageOff;

  return (
    <div className={`relative overflow-hidden bg-ink-50 ${className}`}>
      {state !== 'error' && (
        <img
          key={src}
          src={thumb(src, width)}
          alt={alt}
          loading={loading}
          decoding="async"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`h-full w-full transition-opacity duration-500 ${state === 'loaded' ? 'opacity-100' : 'opacity-0'} ${fit === 'contain' ? 'object-contain' : imgClassName}`}
        />
      )}
      {state === 'loading' && <div className="skeleton absolute inset-0" aria-hidden="true" />}
      {state === 'error' && (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-mint to-ink-50" role="img" aria-label={alt ? `${alt} (photo unavailable)` : 'Photo unavailable'}>
          <div className="flex flex-col items-center gap-2 text-brand-700/70">
            <Icon className={compact ? 'h-6 w-6' : 'h-9 w-9'} strokeWidth={1.5} aria-hidden="true" />
            {!compact && <span className="text-xs font-medium text-ink-400">Photo unavailable</span>}
          </div>
        </div>
      )}
    </div>
  );
}
