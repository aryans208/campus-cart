import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, CheckCircle2, RotateCcw, Package, Eye, Plus } from 'lucide-react';
import ProductImage from '../product/ProductImage';
import Button from '../ui/Button';
import Pagination from '../ui/Pagination';
import { ConfirmDialog } from '../ui/Modal';
import { Badge, EmptyState, ErrorState, Skeleton } from '../ui/Feedback';
import { productApi } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import useAsync from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { formatPrice, timeAgo } from '../../utils/format';

export default function MyListings({ onChanged }) {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState(null); // { type, product }
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useAsync(() => productApi.mine({ status: status || undefined, page, limit: 8 }), [status, page]);

  const act = async () => {
    const { type, product } = confirm;
    setBusy(true);
    try {
      if (type === 'delete') await productApi.remove(product._id);
      else await productApi.setStatus(product._id, type === 'sold' ? 'sold' : 'active');
      toast.success(type === 'delete' ? 'Listing deleted' : type === 'sold' ? 'Marked as sold' : 'Listing is active again');
      setConfirm(null);
      // if the page became empty after a delete, step back one page
      if (type === 'delete' && data.items.length === 1 && page > 1) setPage(page - 1); else reload();
      onChanged?.();
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setBusy(false); }
  };

  const tab = (value, label) => (
    <button onClick={() => { setStatus(value); setPage(1); }} aria-pressed={status === value} className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${status === value ? 'bg-ink-900 text-white' : 'bg-white text-ink-600 ring-1 ring-inset ring-ink-200 hover:ring-ink-300'}`}>{label}</button>
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{tab('', 'All')}{tab('active', 'Active')}{tab('sold', 'Sold')}</div>
        <Button to="/sell" size="sm"><Plus className="h-4 w-4" aria-hidden="true" /> New listing</Button>
      </div>

      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? (
        <div className="space-y-3" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full rounded-card" />)}</div>
      ) : !data.items.length ? (
        <EmptyState icon={Package} title={status ? `No ${status} listings` : 'You have no listings yet'} message="Selling takes about two minutes: add photos and a price, and you’re live." action={<Button to="/sell">Create your first listing</Button>} />
      ) : (
        <ul className="space-y-3">
          {data.items.map((p) => (
            <li key={p._id} className="flex animate-rise flex-col gap-4 rounded-card border border-ink-100 bg-white p-3.5 shadow-card transition hover:shadow-card-hover sm:flex-row sm:items-center sm:pr-5">
              <Link to={`/products/${p._id}`} className="flex min-w-0 flex-1 items-center gap-4">
                <ProductImage src={p.images[0]?.url} alt="" category={p.category} width={220} compact className="h-20 w-24 shrink-0 rounded-xl" imgClassName={`object-cover ${p.status === 'sold' ? 'opacity-60 grayscale' : ''}`} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink-900">{p.title}</p>
                  <p className="font-display text-lg font-semibold text-ink-900">{formatPrice(p.price)}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-ink-400">
                    <Badge tone={p.status === 'sold' ? 'dark' : 'emerald'}>{p.status === 'sold' ? 'Sold' : 'Active'}</Badge>
                    <span>Listed {timeAgo(p.createdAt)}</span><span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" aria-hidden="true" />{p.views} views</span>
                  </p>
                </div>
              </Link>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button to={`/sell/${p._id}/edit`} variant="secondary" size="sm"><Pencil className="h-4 w-4" /> Edit</Button>
                {p.status === 'sold' ? (
                  <Button variant="secondary" size="sm" onClick={() => setConfirm({ type: 'relist', product: p })}><RotateCcw className="h-4 w-4" /> Relist</Button>
                ) : (
                  <Button variant="secondary" size="sm" onClick={() => setConfirm({ type: 'sold', product: p })}><CheckCircle2 className="h-4 w-4" /> Mark sold</Button>
                )}
                <Button variant="dangerOutline" size="sm" aria-label={`Delete ${p.title}`} onClick={() => setConfirm({ type: 'delete', product: p })}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination pagination={data?.pagination} onChange={setPage} />

      <ConfirmDialog
        open={Boolean(confirm)} onClose={() => setConfirm(null)} onConfirm={act} loading={busy} danger={confirm?.type === 'delete'}
        title={confirm?.type === 'delete' ? 'Delete this listing?' : confirm?.type === 'sold' ? 'Mark as sold?' : 'Relist this item?'}
        message={confirm?.type === 'delete' ? `"${confirm?.product.title}" and its photos will be permanently removed.` : confirm?.type === 'sold' ? 'It will be hidden from the marketplace.' : 'It will appear in the marketplace again.'}
        confirmLabel={confirm?.type === 'delete' ? 'Delete' : confirm?.type === 'sold' ? 'Mark as sold' : 'Relist'}
      />
    </div>
  );
}
