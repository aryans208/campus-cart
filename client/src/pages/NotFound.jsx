import { Compass, Home } from 'lucide-react';
import Button from '../components/ui/Button';
import SearchBox from '../components/product/SearchBox';

export default function NotFound() {
  return (
    <section className="container-page grid place-items-center py-20 sm:py-28">
      <div className="w-full max-w-lg text-center">
        <div className="relative mx-auto h-28 w-44" aria-hidden="true">
          <div className="absolute left-2 top-3 h-20 w-28 -rotate-6 rounded-2xl border border-ink-100 bg-white shadow-card" />
          <div className="absolute right-2 top-0 grid h-24 w-32 rotate-3 place-items-center rounded-2xl bg-ink-900 font-display text-4xl font-semibold text-white shadow-pop">404</div>
        </div>
        <h1 className="mt-8 text-[2rem] font-semibold">Page not found</h1>
        <p className="mx-auto mt-2 max-w-sm text-muted">This page doesn’t exist or was moved. Search for what you need, or head back to the marketplace.</p>
        <div className="mx-auto mt-7 max-w-md text-left"><SearchBox /></div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button to="/"><Home className="h-4 w-4" aria-hidden="true" /> Back to marketplace</Button>
          <Button to="/browse" variant="secondary"><Compass className="h-4 w-4" aria-hidden="true" /> Explore listings</Button>
        </div>
      </div>
    </section>
  );
}
