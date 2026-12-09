import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import WishlistButton from './WishlistButton';
import ProductImage from './ProductImage';
import { Avatar, ConditionBadge, Skeleton } from '../ui/Feedback';
import { formatPrice, timeAgo } from '../../utils/format';

export default function ProductCard({ product }) {
  const sold = product.status === 'sold';
  const seller = product.seller;
  return (
    <Link
      to={`/products/${product._id}`}
      className="group relative flex flex-col overflow-hidden rounded-card border border-ink-100 bg-white shadow-card transition duration-300 ease-out hover:-translate-y-1 hover:border-ink-200 hover:shadow-card-hover focus-visible:-translate-y-1"
    >
      <div className="relative">
        <ProductImage
          src={product.images?.[0]?.url}
          alt={product.title}
          category={product.category}
          width={600}
          className="aspect-[4/3]"
          imgClassName={`object-cover transition duration-500 ease-out group-hover:scale-[1.04] ${sold ? 'grayscale opacity-60' : ''}`}
        />
        <div className="absolute right-3 top-3"><WishlistButton productId={product._id} /></div>
        {product.isFeatured && !sold && (
          <span className="absolute left-3 top-3 -rotate-2 rounded-md bg-pin px-2 py-0.5 text-[11px] font-bold text-amber-950 shadow-sm">Featured</span>
        )}
        {sold && <span className="absolute left-3 top-3 rounded-md bg-ink-900 px-2 py-0.5 text-[11px] font-bold text-white">Sold</span>}
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="font-display text-xl font-semibold tracking-tight text-ink-900">{formatPrice(product.price)}</p>
          <ConditionBadge condition={product.condition} />
        </div>
        <h3 className="mt-1 line-clamp-2 min-h-[2.6rem] font-sans text-[0.925rem] font-medium leading-snug tracking-normal text-ink-700">{product.title}</h3>
        <p className="mb-4 mt-1.5 text-xs font-medium text-brand-700">{product.category}</p>

        <div className="mt-auto flex items-center gap-2.5 border-t border-ink-50 pt-3">
          {seller?.name && <Avatar name={seller.name} size="sm" />}
          <div className="min-w-0 flex-1 text-xs leading-tight">
            <p className="truncate font-semibold text-ink-800">{seller?.name || 'Campus seller'}</p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-ink-400">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{product.location || product.college}, {timeAgo(product.createdAt)}</span>
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-0.5 text-xs font-semibold text-ink-400 transition-colors group-hover:text-brand-700">
            <span className="hidden sm:inline">View details</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export const ProductCardSkeleton = () => (
  <div className="overflow-hidden rounded-card border border-ink-100 bg-white" aria-hidden="true">
    <Skeleton className="aspect-[4/3] rounded-none" />
    <div className="space-y-3 p-4">
      <div className="flex justify-between"><Skeleton className="h-6 w-20" /><Skeleton className="h-5 w-14 rounded-full" /></div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="flex items-center gap-2 pt-2"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-3 w-1/2" /></div>
    </div>
  </div>
);
