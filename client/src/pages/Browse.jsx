import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronRight, ChevronDown, ArrowUpDown, RotateCcw, Compass } from 'lucide-react';
import FilterPanel from '../components/product/FilterPanel';
import ProductGrid, { GRID_COLS_3 } from '../components/product/ProductGrid';
import Pagination from '../components/ui/Pagination';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { CATEGORIES, SORT_OPTIONS } from '../constants';
import { productApi } from '../api/services';
import useAsync from '../hooks/useAsync';

const KEYS = ['q', 'category', 'condition', 'minPrice', 'maxPrice', 'sort', 'page'];

export default function Browse() {
  const [params, setParams] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const filters = Object.fromEntries(KEYS.map((k) => [k, params.get(k) || '']));
  const page = Number(filters.page) || 1;

  // The URL is the single source of truth: shareable, bookmarkable, and back/forward just work.
  // Every change goes to the backend; nothing is filtered in the browser.
  const apiParams = Object.fromEntries(Object.entries({ ...filters, page, limit: 12 }).filter(([, v]) => v !== '' && v !== undefined));
  const { data, loading, error, reload } = useAsync(() => productApi.list(apiParams), [params.toString()]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in patch)) next.delete('page'); // any filter change goes back to page 1
    setParams(next);
  };
  const clear = () => setParams(filters.q ? { q: filters.q } : {});

  // Lock page scroll and allow Escape while the mobile filter drawer is open
  useEffect(() => {
    if (!drawer) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [drawer]);

  const activeChips = [
    filters.category && { label: filters.category, clear: { category: '' } },
    ...(filters.condition ? filters.condition.split(',').map((c) => ({ label: c, clear: { condition: filters.condition.split(',').filter((x) => x !== c).join(',') } })) : []),
    (filters.minPrice || filters.maxPrice) && { label: filters.minPrice && filters.maxPrice ? `₹${filters.minPrice} to ₹${filters.maxPrice}` : filters.minPrice ? `Over ₹${filters.minPrice}` : `Under ₹${filters.maxPrice}`, clear: { minPrice: '', maxPrice: '' } },
  ].filter(Boolean);
  const hasFilters = activeChips.length > 0;
  const total = data?.pagination.total ?? 0;
  const CategoryIcon = CATEGORIES.find((c) => c.name === filters.category)?.icon || Compass;

  return (
    <>
      <div className="border-b border-ink-100 bg-white">
        <div className="container-page py-8 sm:py-10">
          <nav className="text-sm text-ink-400" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-brand-700">Home</Link>
            <ChevronRight className="mx-1 inline h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-ink-600">{filters.category ? <Link to="/browse" className="hover:text-brand-700">Marketplace</Link> : 'Marketplace'}</span>
            {filters.category && <><ChevronRight className="mx-1 inline h-3.5 w-3.5" aria-hidden="true" /><span className="text-ink-600">{filters.category}</span></>}
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="hidden h-14 w-14 place-items-center rounded-2xl bg-mint text-brand-700 sm:grid"><CategoryIcon className="h-6 w-6" aria-hidden="true" /></span>
              <div>
                <h1 className="text-[1.9rem] font-semibold leading-tight sm:text-[2.25rem]">{filters.q ? `Results for "${filters.q}"` : filters.category || 'Explore the marketplace'}</h1>
                <p className="mt-1 text-sm text-muted" aria-live="polite">
                  {loading ? 'Searching listings' : `${total} item${total === 1 ? '' : 's'} found`}
                  {filters.q && filters.category ? ` in ${filters.category}` : ''}
                </p>
              </div>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <Button variant="secondary" size="sm" className="h-11 flex-1 rounded-xl lg:hidden" onClick={() => setDrawer(true)}>
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filters{hasFilters ? ` (${activeChips.length})` : ''}
              </Button>
              <div className="relative flex-1 sm:flex-none">
                <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                <select aria-label="Sort by" value={filters.sort || 'newest'} onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })} className="h-11 w-full appearance-none rounded-xl border border-ink-200 bg-white pl-10 pr-10 text-sm font-semibold text-ink-800 transition hover:border-ink-300 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/12 sm:w-56">
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
              </div>
            </div>
          </div>

          {hasFilters && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {activeChips.map((c) => (
                <button key={c.label} onClick={() => update(c.clear)} aria-label={`Remove filter ${c.label}`} className="flex animate-fade-in items-center gap-1.5 rounded-full bg-ink-900 py-1.5 pl-3.5 pr-2.5 text-xs font-semibold text-white transition hover:bg-ink-700">
                  {c.label}<X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ))}
              <button onClick={clear} className="px-2 text-xs font-semibold text-ink-500 underline-offset-4 hover:text-ink-900 hover:underline">Clear all</button>
            </div>
          )}
        </div>
      </div>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[260px_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-card border border-ink-100 bg-white p-5 shadow-card"><FilterPanel filters={filters} onChange={update} onClear={clear} /></div>
        </aside>
        <div>
          <ProductGrid
            items={data?.items} loading={loading} error={error} onRetry={reload} skeletons={6}
            className={GRID_COLS_3}
            empty={
              <EmptyState
                title="No items match your search"
                message={hasFilters || filters.q ? 'Try a different keyword, or remove a filter or two.' : 'Nothing is listed yet. Be the first to sell something.'}
                action={hasFilters || filters.q ? <Button variant="secondary" onClick={() => setParams({})}><RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset search and filters</Button> : <Button to="/sell">Sell an item</Button>}
              />
            }
          />
          <Pagination pagination={data?.pagination} onChange={(p) => { update({ page: p === 1 ? '' : String(p) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </div>
      </div>

      {drawer && createPortal(
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 animate-fade-in bg-ink-950/55 backdrop-blur-[2px]" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[90%] max-w-sm animate-drawer flex-col bg-white shadow-pop">
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <h2 className="text-lg font-semibold">Filters</h2>
              <button onClick={() => setDrawer(false)} aria-label="Close filters" className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink-700"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5"><FilterPanel filters={filters} onChange={update} onClear={() => { clear(); setDrawer(false); }} /></div>
            <div className="border-t border-ink-100 p-4">
              <Button className="w-full" onClick={() => setDrawer(false)}>{loading ? 'Show results' : `Show ${total} result${total === 1 ? '' : 's'}`}</Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
