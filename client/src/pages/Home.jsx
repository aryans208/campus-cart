import { Link } from 'react-router-dom';
import { ShieldCheck, MessageCircle, Tag, Plus, Compass, Footprints } from 'lucide-react';
import SearchBox from '../components/product/SearchBox';
import ProductGrid, { RAIL } from '../components/product/ProductGrid';
import ProductImage from '../components/product/ProductImage';
import Section from '../components/ui/Section';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { CATEGORIES } from '../constants';
import { productApi } from '../api/services';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { getRecentIds } from '../hooks/useRecentlyViewed';
import { firstName, formatPrice } from '../utils/format';

const REASONS = [
  { icon: Tag, title: 'Prices that make sense for students', text: 'Textbooks, calculators and cycles for a fraction of the shop price, from people who used them last semester.' },
  { icon: Footprints, title: 'Sellers a short walk away', text: 'Everyone is from a college near you, so you can meet between lectures and check the item before you pay.' },
  { icon: MessageCircle, title: 'Talk directly, no middleman', text: 'Reach the seller on WhatsApp or email from the listing. No fees, no commission, no shipping.' },
  { icon: ShieldCheck, title: 'Your details stay private', text: 'Contact details are only revealed to logged-in students who ask, and every listing can be reported.' },
];

// The home page's "popular categories": what students actually come here for
const POPULAR = [
  { name: 'Textbooks', text: 'Semester books and reference guides' },
  { name: 'Electronics', text: 'Headphones, boards and accessories' },
  { name: 'Cycles', text: 'Get to class without the auto fare' },
  { name: 'Hostel Essentials', text: 'Kettles, fans and mattresses' },
  { name: 'Laptops & Computers', text: 'Machines that survived one owner' },
];
const iconOf = (name) => CATEGORIES.find((c) => c.name === name)?.icon;

// Real listings pinned to the hero noticeboard
const PIN_LAYOUT = [
  { tilt: '-3deg', cls: 'left-0 top-10 w-[52%] z-10' },
  { tilt: '4deg', cls: 'right-0 top-0 w-[46%] z-20' },
  { tilt: '-1.5deg', cls: 'right-[16%] -bottom-4 w-[48%] z-30' },
];

function HeroBoard({ items, loading }) {
  if (loading) {
    return (
      <div className="relative h-[380px]" aria-hidden="true">
        {PIN_LAYOUT.map((p, i) => <div key={i} className={`absolute ${p.cls} h-56 rounded-2xl bg-white/10`} style={{ transform: `rotate(${p.tilt})` }} />)}
      </div>
    );
  }
  if (!items?.length) return null;
  return (
    <div className="relative h-[380px]">
      {items.slice(0, 3).map((p, i) => (
        <Link
          key={p._id}
          to={`/products/${p._id}`}
          className={`group absolute ${PIN_LAYOUT[i].cls} animate-pin rounded-2xl bg-white p-2.5 shadow-pop transition-[translate,box-shadow] duration-300 hover:-translate-y-1.5 hover:z-40`}
          style={{ '--tilt': PIN_LAYOUT[i].tilt, animationDelay: `${150 + i * 120}ms` }}
        >
          <span className="absolute -top-1.5 left-1/2 z-10 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-brand-500 shadow-[0_2px_0_rgb(0_0_0/0.25)] ring-2 ring-white" aria-hidden="true" />
          <ProductImage src={p.images?.[0]?.url} alt={p.title} category={p.category} width={500} loading="eager" className="aspect-[4/3] rounded-xl" />
          <div className="flex items-end justify-between gap-2 px-1.5 pb-1 pt-2.5">
            <p className="line-clamp-1 text-sm font-semibold text-ink-800">{p.title}</p>
            <p className="shrink-0 font-display text-base font-semibold text-ink-900">{formatPrice(p.price)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const featured = useAsync(() => productApi.list({ featured: true, limit: 4 }), []);
  const latest = useAsync(() => productApi.list({ limit: 8, sort: 'newest' }), []);
  const recommended = useAsync(() => productApi.recommended(), [user?._id]);
  const recentIds = getRecentIds();
  const recent = useAsync(() => (recentIds.length ? productApi.byIds(recentIds.slice(0, 4)) : Promise.resolve({ items: [] })), []);

  const boardItems = featured.data?.items?.length ? featured.data.items : latest.data?.items;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="board-dots absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-32 top-10 h-[30rem] w-[30rem] rounded-full bg-brand-600/30 blur-3xl" aria-hidden="true" />
        <div className="container-page relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
          <div className="animate-rise">
            <p className="text-sm font-medium text-brand-300">Hi {firstName(user?.name)}, here’s what’s on sale near you</p>
            <h1 className="mt-4 text-[2.5rem] font-semibold leading-[1.04] text-white sm:text-[3.25rem] lg:text-[3.6rem]">Everything Your Campus Needs, All in One Place.</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-200 sm:text-lg">Discover affordable textbooks, gadgets, furniture and everyday essentials from students around your campus.</p>
            <div className="mt-8 max-w-xl"><SearchBox size="lg" placeholder="Try ‘engineering mathematics’ or ‘cycle’" /></div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button to="/browse" variant="light" size="lg"><Compass className="h-[18px] w-[18px]" aria-hidden="true" /> Explore Marketplace</Button>
              <Button to="/sell" variant="outlineLight" size="lg"><Plus className="h-[18px] w-[18px]" aria-hidden="true" /> Start Selling</Button>
            </div>
          </div>
          <div className="hidden px-4 sm:block lg:px-0">
            <HeroBoard items={boardItems} loading={featured.loading || (!featured.data?.items?.length && latest.loading)} />
          </div>
        </div>
      </section>

      {/* Category navigation */}
      <nav aria-label="Categories" className="border-b border-ink-100 bg-white">
        <div className="container-page flex gap-2 overflow-x-auto py-3.5 [scrollbar-width:none]">
          {CATEGORIES.map(({ name, icon: Icon }) => (
            <Link key={name} to={`/browse?category=${encodeURIComponent(name)}`} className="flex shrink-0 items-center gap-2 rounded-full bg-ink-50 px-4 py-2 text-sm font-medium text-ink-700 ring-1 ring-inset ring-transparent transition hover:bg-mint hover:text-brand-800 hover:ring-brand-200">
              <Icon className="h-4 w-4 text-brand-700" aria-hidden="true" />{name}
            </Link>
          ))}
        </div>
      </nav>

      <div className="container-page">
        {(featured.loading || featured.data?.items.length > 0) && (
          <Section title="Featured listings" subtitle="Picked by the Campus Cart team this week" to="/browse">
            <ProductGrid items={featured.data?.items} loading={featured.loading} error={featured.error} onRetry={featured.reload} skeletons={4} className={RAIL} />
          </Section>
        )}

        <Section title="Recently listed" subtitle="Fresh from students across campus" to="/browse">
          <ProductGrid
            items={latest.data?.items} loading={latest.loading} error={latest.error} onRetry={latest.reload} className={RAIL}
            empty={<EmptyState title="No listings yet" message="Be the first to list something. It takes about two minutes." action={<Button to="/sell">Start selling</Button>} />}
          />
        </Section>

        {(recommended.loading || recommended.data?.items.length > 0) && (
          <Section title="Recommended for you" subtitle="Based on what you’ve saved and what students are viewing">
            <ProductGrid items={recommended.data?.items.slice(0, 4)} loading={recommended.loading} error={recommended.error} onRetry={recommended.reload} skeletons={4} className={RAIL} />
          </Section>
        )}

        {recent.data?.items.length > 0 && (
          <Section title="Recently viewed" subtitle="Pick up where you left off">
            <ProductGrid items={recent.data.items} loading={recent.loading} skeletons={4} className={RAIL} />
          </Section>
        )}

        <Section title="Popular categories" subtitle="What students come here for" to="/browse" linkLabel="All categories">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
            {POPULAR.map(({ name, text }, i) => {
              const Icon = iconOf(name);
              const big = i === 0;
              return (
                <Link
                  key={name}
                  to={`/browse?category=${encodeURIComponent(name)}`}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-card p-5 transition duration-300 hover:-translate-y-1 hover:shadow-card-hover ${big ? 'col-span-2 min-h-[220px] bg-brand-700 text-white lg:row-span-2' : 'min-h-[150px] border border-ink-100 bg-white lg:col-span-2'}`}
                >
                  <span className={`grid h-11 w-11 place-items-center rounded-xl transition ${big ? 'bg-white/15 text-white' : 'bg-mint text-brand-700 group-hover:bg-brand-700 group-hover:text-white'}`}>
                    {Icon && <Icon className="h-5 w-5" aria-hidden="true" />}
                  </span>
                  {big && Icon && <Icon className="absolute -bottom-6 -right-6 h-40 w-40 text-white/10" strokeWidth={1.2} aria-hidden="true" />}
                  <div className="relative mt-6">
                    <h3 className={`font-semibold ${big ? 'text-2xl text-white' : 'text-lg'}`}>{name}</h3>
                    <p className={`mt-1 text-sm ${big ? 'text-brand-100' : 'text-muted'}`}>{text}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Section>

        {/* Why Campus Cart */}
        <section className="mt-20 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="text-[2rem] font-semibold leading-tight sm:text-[2.4rem]">Why students buy and sell on Campus Cart</h2>
            <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted">Every year, seniors leave behind books, calculators and furniture that juniors go out and buy new. Campus Cart connects the two.</p>
            <Button to="/sell" className="mt-7"><Plus className="h-4 w-4" aria-hidden="true" /> List something you don’t use</Button>
          </div>
          <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {REASONS.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <h3 className="mt-4 font-sans text-base font-semibold tracking-normal text-ink-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

