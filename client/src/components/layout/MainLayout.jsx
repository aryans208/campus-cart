import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export default function MainLayout() {
  const { pathname } = useLocation();
  // Start each page at the top when navigating
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold text-ink-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <Navbar />
      {/* Keyed by path so each page fades in on navigation (filters/search params don't re-trigger it) */}
      <main id="main" key={pathname} className="flex-1 animate-fade-in"><Outlet /></main>
      <Footer />
    </div>
  );
}
