import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarDays, GraduationCap, Package } from 'lucide-react';
import ProductGrid from '../components/product/ProductGrid';
import Pagination from '../components/ui/Pagination';
import Button from '../components/ui/Button';
import { Avatar, EmptyState, ErrorState } from '../components/ui/Feedback';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api/services';
import useAsync from '../hooks/useAsync';
import { formatDate } from '../utils/format';

export default function SellerProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const profile = useAsync(() => userApi.profile(id), [id]);
  const listings = useAsync(() => userApi.products(id, { page, limit: 12, status: status || undefined }), [id, page, status]);

  if (profile.error) return <div className="container-page py-12"><ErrorState title="Seller not found" message={profile.error} /><div className="mt-5 text-center"><Button to="/browse" variant="secondary">Browse items</Button></div></div>;
  const s = profile.data?.seller;
  const isMe = user?._id === id;
  const tab = (value, label) => (
    <button onClick={() => { setStatus(value); setPage(1); }} aria-pressed={status === value} className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${status === value ? 'bg-ink-900 text-white' : 'bg-white text-ink-600 ring-1 ring-inset ring-ink-200 hover:ring-ink-300'}`}>{label}</button>
  );

  return (
    <>
      <div className="relative overflow-hidden bg-ink-900 text-white">
        <div className="board-dots absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-600/30 blur-3xl" aria-hidden="true" />
        <div className="container-page relative py-10 sm:py-12">
          {s ? (
            <div className="flex animate-rise flex-col gap-6 sm:flex-row sm:items-center">
              <Avatar name={s.name} size="xl" className="ring-4 ring-white/10" />
              <div className="flex-1">
                <h1 className="text-[2rem] font-semibold leading-tight text-white">{s.name}{isMe && <span className="ml-3 align-middle text-sm font-medium text-brand-300">(you)</span>}</h1>
                <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink-200">
                  <span className="flex items-center gap-1.5"><GraduationCap className="h-4 w-4" aria-hidden="true" />{s.college}</span>
                  <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" aria-hidden="true" />Member since {formatDate(s.memberSince)}</span>
                </p>
              </div>
              <dl className="flex gap-3">
                <div className="min-w-24 rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-inset ring-white/10"><dd className="font-display text-3xl font-semibold">{s.stats.active}</dd><dt className="text-xs text-ink-300">For sale</dt></div>
                <div className="min-w-24 rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-inset ring-white/10"><dd className="font-display text-3xl font-semibold">{s.stats.sold}</dd><dt className="text-xs text-ink-300">Sold</dt></div>
              </dl>
            </div>
          ) : (
            <div className="flex items-center gap-6" aria-busy="true"><div className="h-20 w-20 rounded-full bg-white/10" /><div className="space-y-3"><div className="h-7 w-56 rounded-lg bg-white/10" /><div className="h-4 w-72 rounded-lg bg-white/10" /></div></div>
          )}
        </div>
      </div>

      <div className="container-page py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">Listings</h2>
          <div className="flex gap-2">{tab('', 'All')}{tab('active', 'For sale')}{tab('sold', 'Sold')}</div>
        </div>
        <div className="mt-6">
          <ProductGrid items={listings.data?.items} loading={listings.loading} error={listings.error} onRetry={listings.reload} skeletons={4} empty={<EmptyState icon={Package} title={status === 'sold' ? 'Nothing sold yet' : status === 'active' ? 'Nothing for sale right now' : 'No listings yet'} message={isMe ? 'Your listings will appear here for other students to see.' : 'Check back later, or explore what others are selling.'} action={isMe ? <Button to="/sell">Sell an item</Button> : <Button to="/browse" variant="secondary">Explore the marketplace</Button>} />} />
          <Pagination pagination={listings.data?.pagination} onChange={setPage} />
        </div>
      </div>
    </>
  );
}
