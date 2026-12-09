import { AlertCircle, SearchX } from 'lucide-react';
import Button from './Button';

export const Skeleton = ({ className = '' }) => <div aria-hidden="true" className={`skeleton rounded-lg ${className}`} />;

export function EmptyState({ icon: Icon = SearchX, title, message, action }) {
  return (
    <div className="flex animate-fade-in flex-col items-center rounded-card border border-dashed border-ink-200 bg-white px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-mint text-brand-700">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      {message && <p className="mt-1.5 max-w-sm text-sm text-muted">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry, title = 'This didn’t load' }) {
  return (
    <div className="flex animate-fade-in flex-col items-center rounded-card border border-rose-100 bg-rose-50/60 px-6 py-12 text-center" role="alert">
      <AlertCircle className="h-8 w-8 text-rose-500" aria-hidden="true" />
      <h3 className="mt-3 text-base font-semibold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink-600">{message}</p>
      {onRetry && <Button variant="secondary" className="mt-5" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

// Initials on a colour picked from the name, so the same student always gets the same avatar
const AVATAR_TONES = ['bg-brand-100 text-brand-800', 'bg-ink-100 text-ink-800', 'bg-amber-100 text-amber-900', 'bg-sky-100 text-sky-900', 'bg-rose-100 text-rose-900', 'bg-violet-100 text-violet-900'];
export const Avatar = ({ name, size = 'md', className = '' }) => {
  const s = size === 'xl' ? 'h-20 w-20 text-2xl' : size === 'lg' ? 'h-14 w-14 text-lg' : size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';
  const letters = (name || '?').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
  const tone = AVATAR_TONES[[...(name || '')].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_TONES.length];
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-display font-semibold ${tone} ${s} ${className}`}>{letters}</span>;
};

const tones = {
  slate: 'bg-ink-50 text-ink-700 ring-ink-100',
  brand: 'bg-mint text-brand-800 ring-brand-100',
  amber: 'bg-amber-50 text-amber-800 ring-amber-100',
  rose: 'bg-rose-50 text-rose-700 ring-rose-100',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  dark: 'bg-ink-900 text-white ring-ink-900',
};
export const Badge = ({ tone = 'slate', children, className = '' }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tones[tone]} ${className}`}>{children}</span>
);

// Condition is shown with the same colour everywhere so it can be scanned quickly
export const CONDITION_TONE = { New: 'emerald', 'Like New': 'brand', Good: 'slate', Used: 'amber' };
export const ConditionBadge = ({ condition }) => <Badge tone={CONDITION_TONE[condition] || 'slate'}>{condition}</Badge>;

// Full-screen placeholder while the stored session is being verified
export function SessionSplash() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper" role="status" aria-label="Loading Campus Cart">
      <div className="flex flex-col items-center gap-4">
        <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand-700" />
        <p className="text-sm font-medium text-muted">Opening your marketplace</p>
      </div>
    </div>
  );
}
