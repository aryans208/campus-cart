import { Heart, Compass } from 'lucide-react';
import ProductGrid from '../components/product/ProductGrid';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/Feedback';
import { wishlistApi } from '../api/services';
import useAsync from '../hooks/useAsync';
import { useWishlist } from '../context/WishlistContext';

// Reused by the /wishlist page and the dashboard tab
export function WishlistList() {
  const { ids } = useWishlist();
  // Re-fetch when the saved set changes so un-hearting removes the card straight away
  const { data, loading, error, reload } = useAsync(() => wishlistApi.list(), [ids.size]);
  return (
    <ProductGrid
      items={data?.items} loading={loading && !data} error={error} onRetry={reload} skeletons={4}
      className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6"
      empty={<EmptyState icon={Heart} title="Your wishlist is empty" message="Tap the heart on any listing to save it here and compare later." action={<Button to="/browse"><Compass className="h-4 w-4" aria-hidden="true" /> Explore the marketplace</Button>} />}
    />
  );
}

export default function Wishlist() {
  const { count } = useWishlist();
  return (
    <>
      <PageHeader icon={Heart} title="My wishlist" subtitle={count ? `${count} saved item${count === 1 ? '' : 's'}. Sold items stay here so you know they’re gone.` : 'Items you save show up here.'} />
      <div className="container-page py-8"><WishlistList /></div>
    </>
  );
}
