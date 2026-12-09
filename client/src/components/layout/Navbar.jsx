import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, LogOut, Menu, Plus, X, ChevronDown, Compass, Package, Settings, ShieldCheck } from 'lucide-react';
import Logo from './Logo';
import SearchBox from '../product/SearchBox';
import Button from '../ui/Button';
import { Avatar } from '../ui/Feedback';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { CATEGORIES } from '../../constants';
import { firstName } from '../../utils/format';

const navLink = ({ isActive }) =>
  `flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-colors ${isActive ? 'bg-mint text-brand-800' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'}`;

// Closes a popover when clicking outside it or pressing Escape
function useDismiss(ref, open, setOpen) {
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [ref, open, setOpen]);
}

function CategoriesMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const location = useLocation();
  useDismiss(ref, open, setOpen);
  useEffect(() => { setOpen(false); }, [location.pathname, location.search]);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="true" className={`flex h-10 items-center gap-1 rounded-xl px-3 text-sm font-semibold transition-colors ${open ? 'bg-ink-50 text-ink-900' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'}`}>
        Categories <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-[440px] animate-sheet rounded-2xl border border-ink-100 bg-white p-2 shadow-pop">
          <div className="grid grid-cols-2 gap-1">
            {CATEGORIES.map(({ name, icon: Icon }) => (
              <Link key={name} to={`/browse?category=${encodeURIComponent(name)}`} className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-mint hover:text-brand-800">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink-50 text-brand-700 transition group-hover:bg-white"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                {name}
              </Link>
            ))}
          </div>
          <Link to="/browse" className="mt-1 flex items-center justify-center rounded-xl bg-ink-50 py-2.5 text-sm font-semibold text-ink-800 transition hover:bg-ink-100">Browse every listing</Link>
        </div>
      )}
    </div>
  );
}

function AccountMenu({ user, count, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const location = useLocation();
  useDismiss(ref, open, setOpen);
  useEffect(() => { setOpen(false); }, [location.pathname, location.search]);
  const item = 'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-ink-50 hover:text-ink-900';
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} aria-label="Account menu" aria-expanded={open} aria-haspopup="menu" className={`flex items-center gap-1.5 rounded-full p-1 pr-2 transition ${open ? 'bg-ink-50' : 'hover:bg-ink-50'}`}>
        <Avatar name={user.name} size="sm" /><ChevronDown className={`h-4 w-4 text-ink-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-2 w-64 animate-sheet rounded-2xl border border-ink-100 bg-white p-1.5 shadow-pop">
          <div className="flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-3">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-900">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          </div>
          <div className="mt-1.5 space-y-0.5">
            <Link role="menuitem" to="/dashboard" className={item}><LayoutDashboard className="h-4 w-4 text-ink-400" aria-hidden="true" /> Dashboard</Link>
            <Link role="menuitem" to="/dashboard?tab=listings" className={item}><Package className="h-4 w-4 text-ink-400" aria-hidden="true" /> My listings</Link>
            <Link role="menuitem" to="/wishlist" className={item}><Heart className="h-4 w-4 text-ink-400" aria-hidden="true" /> Wishlist{count > 0 && <span className="ml-auto text-xs font-semibold text-ink-400">{count}</span>}</Link>
            <Link role="menuitem" to="/dashboard?tab=profile" className={item}><Settings className="h-4 w-4 text-ink-400" aria-hidden="true" /> Profile settings</Link>
            {user.role === 'admin' && <p className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-brand-700"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> Admin account</p>}
          </div>
          <div className="mt-1.5 border-t border-ink-100 pt-1.5">
            <button role="menuitem" onClick={onLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"><LogOut className="h-4 w-4" aria-hidden="true" /> Log out</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useWishlist();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out');
    navigate('/login', { replace: true });
  };

  if (!user) return null;

  return (
    <header className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur-lg transition-shadow ${scrolled ? 'border-ink-100 shadow-[0_4px_20px_-12px_rgb(20_33_61/0.25)]' : 'border-transparent'}`}>
      <div className="container-page flex h-16 items-center gap-3 lg:gap-5">
        <Logo />
        <div className="hidden max-w-md flex-1 md:block"><SearchBox /></div>

        <nav className="ml-auto hidden items-center gap-0.5 lg:flex" aria-label="Main">
          <NavLink to="/browse" className={navLink}><Compass className="h-4 w-4" aria-hidden="true" /> Explore</NavLink>
          <CategoriesMenu />
          <NavLink to="/wishlist" className={navLink} aria-label={`Wishlist, ${count} saved`}>
            <Heart className="h-4 w-4" aria-hidden="true" /> Wishlist
            {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-700 px-1 text-[11px] font-bold text-white">{count}</span>}
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-1">
          <span className="hidden sm:block"><Button to="/sell" size="sm" className="h-10"><Plus className="h-4 w-4" aria-hidden="true" /> Sell an item</Button></span>
          <div className="hidden lg:block"><AccountMenu user={user} count={count} onLogout={handleLogout} /></div>
          <button className="grid h-10 w-10 place-items-center rounded-xl text-ink-700 transition hover:bg-ink-50 lg:hidden" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen((v) => !v)}>
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Portalled: the header's backdrop blur would otherwise become the containing block for this fixed panel */}
      {mobileOpen && createPortal(
        <div className="fixed inset-x-0 bottom-0 top-16 z-30 animate-fade-in overflow-y-auto border-t border-ink-100 bg-white lg:hidden">
          <div className="container-page space-y-6 py-5">
            <div className="flex items-center gap-3 rounded-2xl bg-ink-50 p-3">
              <Avatar name={user.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink-900">Hi, {firstName(user.name)}</p>
                <p className="truncate text-xs text-muted">{user.college}</p>
              </div>
            </div>
            <div className="md:hidden"><SearchBox onNavigate={() => setMobileOpen(false)} /></div>
            <nav className="grid gap-1" aria-label="Mobile">
              <NavLink to="/browse" className={navLink}><Compass className="h-4 w-4" aria-hidden="true" /> Explore marketplace</NavLink>
              <NavLink to="/sell" className={navLink}><Plus className="h-4 w-4" aria-hidden="true" /> Sell an item</NavLink>
              <NavLink to="/wishlist" className={navLink}><Heart className="h-4 w-4" aria-hidden="true" /> Wishlist{count > 0 ? ` (${count})` : ''}</NavLink>
              <NavLink to="/dashboard" end className={navLink}><LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Dashboard</NavLink>
            </nav>
            <div>
              <p className="mb-2 px-3 text-sm font-semibold text-ink-900">Categories</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CATEGORIES.map(({ name, icon: Icon }) => (
                  <Link key={name} to={`/browse?category=${encodeURIComponent(name)}`} className="flex items-center gap-2.5 rounded-xl border border-ink-100 px-3 py-2.5 text-sm font-medium text-ink-700 transition hover:border-brand-200 hover:bg-mint">
                    <Icon className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" /><span className="truncate">{name}</span>
                  </Link>
                ))}
              </div>
            </div>
            <button onClick={handleLogout} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-100 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"><LogOut className="h-4 w-4" aria-hidden="true" /> Log out</button>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
}
