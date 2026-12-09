import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';

export default function WishlistButton({ productId, variant = 'icon', className = '' }) {
  const { has, toggle } = useWishlist();
  const saved = has(productId);

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={() => toggle(productId)}
        aria-pressed={saved}
        className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-5 text-[0.95rem] font-semibold transition active:scale-[0.98] ${saved ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-ink-200 bg-white text-ink-800 hover:border-ink-300 hover:bg-ink-50'} ${className}`}
      >
        <Heart className={`h-5 w-5 transition-transform ${saved ? 'scale-110 fill-rose-500 text-rose-500' : ''}`} aria-hidden="true" />
        {saved ? 'Saved' : 'Add to wishlist'}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={saved}
      className={`grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-card ring-1 ring-ink-900/5 backdrop-blur transition hover:scale-110 active:scale-95 ${className}`}
    >
      <Heart className={`h-[18px] w-[18px] transition ${saved ? 'fill-rose-500 text-rose-500' : 'text-ink-600'}`} aria-hidden="true" />
    </button>
  );
}
