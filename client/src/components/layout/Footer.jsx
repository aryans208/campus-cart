import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Logo from './Logo';
import { CATEGORIES } from '../../constants';

const linkCls = 'text-ink-300 transition-colors hover:text-white';

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink-900 text-ink-200">
      <div className="board-dots absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="container-page relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-300">The marketplace for college students. Pass on what you no longer need to someone a short walk away.</p>
          <p className="mt-6 flex max-w-xs gap-2.5 rounded-xl bg-white/5 p-3 text-xs leading-relaxed text-ink-200 ring-1 ring-inset ring-white/10">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
            Meet in public places on campus and check the item before you pay.
          </p>
        </div>
        <div>
          <h4 className="font-display text-sm font-semibold text-white">Shop</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.slice(0, 5).map((c) => <li key={c.name}><Link className={linkCls} to={`/browse?category=${encodeURIComponent(c.name)}`}>{c.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4 className="font-display text-sm font-semibold text-white">More categories</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.slice(5).map((c) => <li key={c.name}><Link className={linkCls} to={`/browse?category=${encodeURIComponent(c.name)}`}>{c.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4 className="font-display text-sm font-semibold text-white">Your account</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className={linkCls} to="/browse">Explore marketplace</Link></li>
            <li><Link className={linkCls} to="/sell">Sell an item</Link></li>
            <li><Link className={linkCls} to="/wishlist">Wishlist</Link></li>
            <li><Link className={linkCls} to="/dashboard">Dashboard</Link></li>
            <li><Link className={linkCls} to="/dashboard?tab=profile">Profile settings</Link></li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-400 sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Campus Cart</p>
          <p>Built for students, by students.</p>
        </div>
      </div>
    </footer>
  );
}
