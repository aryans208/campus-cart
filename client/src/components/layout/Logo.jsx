import { Link } from 'react-router-dom';

// Campus Cart mark: a price tag, the thing every second-hand listing starts with
export function LogoMark({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0F766E" />
      <path d="M13.2 7.5h9.3a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5h-9.3L6.8 16z" fill="#E6F7F3" />
      <circle cx="12.6" cy="16" r="1.9" fill="#0F766E" />
      <path d="M17 12.5h4.5M17 16h5.5M17 19.5h3.5" stroke="#0F766E" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({ tone = 'dark', to = '/' }) {
  return (
    <Link to={to} className="group flex shrink-0 items-center gap-2.5 rounded-lg" aria-label="Campus Cart home">
      <LogoMark className="h-9 w-9 transition-transform duration-300 group-hover:-rotate-6" />
      <span className={`font-display text-[1.3rem] font-semibold tracking-tight ${tone === 'light' ? 'text-white' : 'text-ink-900'}`}>Campus Cart</span>
    </Link>
  );
}
