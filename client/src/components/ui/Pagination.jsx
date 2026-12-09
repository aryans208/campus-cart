import { ChevronLeft, ChevronRight } from 'lucide-react';

// Shows first, last and a window around the current page: 1 ... 4 5 [6] 7 8 ... 20
const pageList = (page, pages) => {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const sorted = [...set].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push('gap-' + p);
    out.push(p);
  });
  return out;
};

export default function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages } = pagination;
  const btn = 'grid h-10 min-w-10 place-items-center rounded-xl px-3 text-sm font-semibold transition';
  const idle = 'bg-white text-ink-700 ring-1 ring-inset ring-ink-100 hover:ring-ink-300';
  return (
    <nav className="mt-12 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button className={`${btn} ${idle} disabled:opacity-40`} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pageList(page, pages).map((p) =>
        typeof p === 'string' ? (
          <span key={p} className="px-1 text-ink-300" aria-hidden="true">…</span>
        ) : (
          <button key={p} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined} className={`${btn} ${p === page ? 'bg-ink-900 text-white' : idle}`}>
            {p}
          </button>
        )
      )}
      <button className={`${btn} ${idle} disabled:opacity-40`} disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
