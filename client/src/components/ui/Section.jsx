import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Section({ title, subtitle, to, linkLabel = 'See all', children, className = '' }) {
  return (
    <section className={`mt-14 sm:mt-20 ${className}`}>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold sm:text-[1.75rem]">{title}</h2>
          {subtitle && <p className="mt-1 text-[0.95rem] text-muted">{subtitle}</p>}
        </div>
        {to && (
          <Link to={to} className="group flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-brand-700 hover:text-brand-800">
            {linkLabel}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
