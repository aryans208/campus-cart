import { useSearchParams } from 'react-router-dom';
import { Package, CheckCircle2, ShoppingBag, Eye, LayoutDashboard, Heart, Settings, Plus, GraduationCap, UserRound } from 'lucide-react';
import MyListings from '../components/dashboard/MyListings';
import ProfileSettings from '../components/dashboard/ProfileSettings';
import { WishlistList } from './Wishlist';
import Button from '../components/ui/Button';
import { Avatar, Skeleton } from '../components/ui/Feedback';
import { productApi } from '../api/services';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { firstName } from '../utils/format';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'listings', label: 'My listings', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'profile', label: 'Profile settings', icon: Settings },
];

function StatCard({ icon: Icon, label, value, loading, tone = 'light' }) {
  const dark = tone === 'dark';
  return (
    <div className={`rounded-card p-5 ${dark ? 'bg-ink-900 text-white' : 'border border-ink-100 bg-white shadow-card'}`}>
      <div className="flex items-center justify-between">
        <p className={`text-sm font-medium ${dark ? 'text-ink-200' : 'text-muted'}`}>{label}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${dark ? 'bg-white/10 text-brand-300' : 'bg-mint text-brand-700'}`}><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
      </div>
      {loading ? <Skeleton className="mt-3 h-9 w-14" /> : <p className={`mt-2 font-display text-[2.2rem] font-semibold leading-none ${dark ? 'text-white' : 'text-ink-900'}`}>{value ?? 0}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { count } = useWishlist();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'overview';
  const stats = useAsync(() => productApi.mine({ limit: 1 }), []);
  const s = stats.data?.stats;

  return (
    <>
      <div className="border-b border-ink-100 bg-white">
        <div className="container-page pt-8 sm:pt-10">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <Avatar name={user.name} size="xl" />
              <div>
                <h1 className="text-[1.9rem] font-semibold leading-tight sm:text-[2.25rem]">Hi, {firstName(user.name)}</h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><GraduationCap className="h-4 w-4" aria-hidden="true" /> {user.college}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button to={`/sellers/${user._id}`} variant="secondary"><UserRound className="h-4 w-4" aria-hidden="true" /> Public profile</Button>
              <Button to="/sell"><Plus className="h-4 w-4" aria-hidden="true" /> Sell an item</Button>
            </div>
          </div>

          <div className="-mb-px mt-8 overflow-x-auto [scrollbar-width:none]" role="tablist" aria-label="Dashboard sections">
            <div className="flex min-w-max gap-1">
              {TABS.map((t) => (
                <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setParams(t.id === 'overview' ? {} : { tab: t.id })} className={`flex items-center gap-2 border-b-2 px-4 pb-3.5 pt-2 text-sm font-semibold transition-colors ${tab === t.id ? 'border-brand-700 text-ink-900' : 'border-transparent text-ink-400 hover:text-ink-800'}`}>
                  <t.icon className="h-4 w-4" aria-hidden="true" />{t.label}
                  {t.id === 'wishlist' && count > 0 && <span className="rounded-full bg-ink-100 px-1.5 text-[11px] text-ink-700">{count}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div key={tab} className="container-page animate-fade-in py-8">
        {tab === 'overview' && (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard icon={Package} label="Total listings" value={s?.total} loading={stats.loading} tone="dark" />
              <StatCard icon={ShoppingBag} label="Active listings" value={s?.active} loading={stats.loading} />
              <StatCard icon={CheckCircle2} label="Sold products" value={s?.sold} loading={stats.loading} />
              <StatCard icon={Eye} label="Total views" value={s?.views} loading={stats.loading} />
            </div>
            <div className="mt-10">
              <h2 className="mb-5 text-xl font-semibold">Your latest listings</h2>
              <MyListings onChanged={stats.reload} />
            </div>
          </>
        )}
        {tab === 'listings' && <MyListings onChanged={stats.reload} />}
        {tab === 'wishlist' && (<><p className="mb-5 text-sm text-muted">{count} saved item{count === 1 ? '' : 's'}</p><WishlistList /></>)}
        {tab === 'profile' && <ProfileSettings />}
      </div>
    </>
  );
}
