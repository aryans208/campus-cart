import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { MapPin, GraduationCap, Eye, CalendarDays, Flag, MessageCircle, Pencil, Trash2, CheckCircle2, RotateCcw, Ban, ChevronRight, ShieldCheck } from 'lucide-react';
import ImageGallery from '../components/product/ImageGallery';
import ProductGrid, { GRID_COLS_4 } from '../components/product/ProductGrid';
import WishlistButton from '../components/product/WishlistButton';
import ContactSellerModal from '../components/product/ContactSellerModal';
import ReportModal from '../components/product/ReportModal';
import Button from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/Modal';
import Section from '../components/ui/Section';
import { Avatar, Badge, ConditionBadge, ErrorState, Skeleton } from '../components/ui/Feedback';
import { productApi } from '../api/services';
import { getErrorMessage } from '../api/axios';
import useAsync from '../hooks/useAsync';
import useRecentlyViewed from '../hooks/useRecentlyViewed';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, formatDate, timeAgo } from '../utils/format';

function DetailsSkeleton() {
  return (
    <div className="container-page py-8" aria-busy="true">
      <Skeleton className="h-4 w-56" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <Skeleton className="aspect-[4/3] w-full rounded-card" />
        <div className="space-y-4"><Skeleton className="h-5 w-40" /><Skeleton className="h-10 w-3/4" /><Skeleton className="h-12 w-40" /><Skeleton className="h-28 w-full" /><Skeleton className="h-12 w-full" /><Skeleton className="h-24 w-full" /></div>
      </div>
    </div>
  );
}

function Fact({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink-50 text-ink-500"><Icon className="h-4 w-4" aria-hidden="true" /></span>
      <div className="min-w-0">
        <dt className="text-xs text-ink-400">{label}</dt>
        <dd className="truncate text-sm font-semibold text-ink-800">{value}</dd>
      </div>
    </div>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { add: addRecent } = useRecentlyViewed();
  const [contactOpen, setContactOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // 'delete' | 'sold' | 'relist'
  const [busy, setBusy] = useState(false);

  const { data, loading, error, status, reload } = useAsync(() => productApi.get(id), [id, user?._id]);
  const related = useAsync(() => productApi.related(id), [id]);
  const product = data?.product;

  useEffect(() => { if (product) { addRecent(product._id); document.title = `${product.title} | Campus Cart`; } return () => { document.title = 'Campus Cart | Your campus marketplace'; }; }, [product, addRecent]);

  const requireLogin = (action) => {
    if (user) return action();
    toast.info('Please log in first');
    navigate('/login', { state: { from: location.pathname } });
    return undefined;
  };

  const runAction = async () => {
    setBusy(true);
    try {
      if (confirm === 'delete') { await productApi.remove(id); toast.success('Listing deleted'); navigate('/dashboard?tab=listings', { replace: true }); return; }
      await productApi.setStatus(id, confirm === 'sold' ? 'sold' : 'active');
      toast.success(confirm === 'sold' ? 'Marked as sold' : 'Listing is active again');
      setConfirm(null);
      reload();
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setBusy(false); }
  };

  if (loading && !product) return <DetailsSkeleton />;
  if (error) {
    const missing = status === 404 || status === 400;
    return (
      <div className="container-page py-16">
        <ErrorState title={missing ? 'Listing not found' : undefined} message={missing ? 'This listing does not exist or was removed by the seller.' : error} onRetry={missing ? undefined : reload} />
        <div className="mt-6 text-center"><Button to="/browse" variant="secondary">Browse other items</Button></div>
      </div>
    );
  }

  const sold = product.status === 'sold';
  const seller = product.seller;

  return (
    <div className="container-page py-6 sm:py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-ink-400" aria-label="Breadcrumb">
        <Link to="/browse" className="hover:text-brand-700">Marketplace</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to={`/browse?category=${encodeURIComponent(product.category)}`} className="hover:text-brand-700">{product.category}</Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="max-w-[16rem] truncate text-ink-600">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
        <div className="space-y-8">
          <ImageGallery images={product.images} title={product.title} sold={sold} category={product.category} />
          <section className="hidden lg:block">
            <h2 className="text-xl font-semibold">About this item</h2>
            <p className="mt-3 whitespace-pre-line text-[0.95rem] leading-relaxed text-ink-600">{product.description}</p>
          </section>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          {sold && <div className="mb-4 flex items-center gap-2.5 rounded-xl bg-ink-900 px-4 py-3 text-sm font-medium text-white"><Ban className="h-4 w-4" aria-hidden="true" /> This item has been sold and is no longer available.</div>}
          <div className="flex flex-wrap gap-2">
            <Badge tone="brand">{product.category}</Badge>
            <ConditionBadge condition={product.condition} />
            {product.isFeatured && <Badge className="bg-pin text-amber-950 ring-amber-200">Featured</Badge>}
          </div>
          <h1 className="mt-3 text-[1.85rem] font-semibold leading-tight sm:text-[2.2rem]">{product.title}</h1>
          <p className="mt-3 font-display text-[2.4rem] font-semibold leading-none tracking-tight text-brand-700">{formatPrice(product.price)}</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {product.isOwner ? (
              <>
                <Button to={`/sell/${product._id}/edit`} size="lg" className="sm:flex-1"><Pencil className="h-4 w-4" aria-hidden="true" /> Edit listing</Button>
                {sold ? (
                  <Button variant="secondary" size="lg" onClick={() => setConfirm('relist')}><RotateCcw className="h-4 w-4" aria-hidden="true" /> Relist</Button>
                ) : (
                  <Button variant="secondary" size="lg" onClick={() => setConfirm('sold')}><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Mark as sold</Button>
                )}
                <Button variant="dangerOutline" size="lg" onClick={() => setConfirm('delete')} aria-label="Delete listing"><Trash2 className="h-4 w-4" /></Button>
              </>
            ) : (
              <>
                <Button size="lg" className="sm:flex-1" disabled={sold} onClick={() => requireLogin(() => setContactOpen(true))}><MessageCircle className="h-5 w-5" aria-hidden="true" /> Contact seller</Button>
                <WishlistButton productId={product._id} variant="full" />
              </>
            )}
          </div>
          {product.isOwner && <p className="mt-3 rounded-xl bg-mint px-4 py-2.5 text-sm text-brand-900">This is your listing. Buyers see a Contact seller button here.</p>}

          <dl className="mt-7 grid grid-cols-2 gap-x-4 gap-y-5 rounded-card border border-ink-100 bg-white p-5">
            <Fact icon={GraduationCap} label="College" value={product.college} />
            <Fact icon={MapPin} label="Pickup" value={product.location || 'Discuss with seller'} />
            <Fact icon={CalendarDays} label="Listed" value={`${timeAgo(product.createdAt)}`} />
            <Fact icon={Eye} label="Views" value={`${product.views} view${product.views === 1 ? '' : 's'}`} />
          </dl>

          <section className="mt-7 lg:hidden">
            <h2 className="text-lg font-semibold">About this item</h2>
            <p className="mt-2 whitespace-pre-line text-[0.95rem] leading-relaxed text-ink-600">{product.description}</p>
          </section>

          <div className="mt-7 rounded-card border border-ink-100 bg-white p-5">
            <p className="text-xs font-medium text-ink-400">Sold by</p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <Link to={`/sellers/${seller._id}`} className="flex min-w-0 items-center gap-3 rounded-lg transition hover:opacity-80">
                <Avatar name={seller.name} size="lg" />
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-semibold text-ink-900">{seller.name}</p>
                  <p className="truncate text-sm text-muted">{seller.college}</p>
                  <p className="text-xs text-ink-400">Member since {formatDate(seller.createdAt)}</p>
                </div>
              </Link>
              <Button to={`/sellers/${seller._id}`} variant="secondary" size="sm" className="shrink-0">View profile</Button>
            </div>
          </div>

          <p className="mt-4 flex gap-2.5 rounded-xl bg-ink-50 p-3.5 text-xs leading-relaxed text-ink-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
            Meet in a public place on campus and check the item before paying. Never pay in advance.
          </p>

          {!product.isOwner && (
            <button onClick={() => requireLogin(() => setReportOpen(true))} className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-ink-400 transition hover:text-rose-600"><Flag className="h-3.5 w-3.5" aria-hidden="true" /> Report this listing</button>
          )}
        </div>
      </div>

      {(related.loading || related.data?.items.length > 0) && (
        <Section title="Similar items" subtitle={`More in ${product.category} and from ${product.college}`}>
          <ProductGrid items={related.data?.items} loading={related.loading} skeletons={4} className={GRID_COLS_4} />
        </Section>
      )}

      <ContactSellerModal open={contactOpen} onClose={() => setContactOpen(false)} productId={product._id} />
      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} productId={product._id} />
      <ConfirmDialog
        open={Boolean(confirm)} onClose={() => setConfirm(null)} onConfirm={runAction} loading={busy} danger={confirm === 'delete'}
        title={confirm === 'delete' ? 'Delete this listing?' : confirm === 'sold' ? 'Mark as sold?' : 'Relist this item?'}
        message={confirm === 'delete' ? 'This permanently removes the listing and its photos. This cannot be undone.' : confirm === 'sold' ? 'The listing will be hidden from the marketplace and buyers will see it as sold.' : 'The listing will appear in the marketplace again.'}
        confirmLabel={confirm === 'delete' ? 'Delete' : confirm === 'sold' ? 'Mark as sold' : 'Relist'}
      />
    </div>
  );
}
