import ProductCard, { ProductCardSkeleton } from './ProductCard';
import { EmptyState, ErrorState } from '../ui/Feedback';

const grid = 'grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6';

// One component handles loading, error, empty and success so every page behaves consistently
export default function ProductGrid({ items, loading, error, onRetry, skeletons = 8, empty, className = grid }) {
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (loading) return <div className={className} aria-busy="true">{Array.from({ length: skeletons }, (_, i) => <ProductCardSkeleton key={i} />)}</div>;
  if (!items?.length) return empty || <EmptyState title="Nothing here yet" />;
  return (
    <div className={className}>
      {items.map((p, i) => (
        // A short stagger when results arrive, capped so long lists don't wait
        <div key={p._id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}

export const GRID_COLS_4 = 'grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4 sm:gap-6';
// On phones: a swipeable row (keeps the home page short); from tablet up: a normal 2/4-column grid
export const RAIL = '-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [&>*]:w-[78%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-auto';
export const GRID_COLS_3 = 'grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3 sm:gap-6';
