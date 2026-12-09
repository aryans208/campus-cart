import { useEffect, useState } from 'react';
import { Check, LayoutGrid } from 'lucide-react';
import { CATEGORIES, CONDITIONS } from '../../constants';
import Button from '../ui/Button';

const PRICE_PRESETS = [
  { label: 'Under ₹500', min: '', max: '500' },
  { label: '₹500 to ₹2,000', min: '500', max: '2000' },
  { label: '₹2,000 to ₹10,000', min: '2000', max: '10000' },
  { label: 'Over ₹10,000', min: '10000', max: '' },
];

function Group({ title, children }) {
  return (
    <fieldset>
      <legend className="mb-3 font-display text-[0.95rem] font-semibold text-ink-900">{title}</legend>
      {children}
    </fieldset>
  );
}

// Filters live in the URL (see Browse page); this component only edits them
export default function FilterPanel({ filters, onChange, onClear }) {
  const [min, setMin] = useState(filters.minPrice || '');
  const [max, setMax] = useState(filters.maxPrice || '');
  useEffect(() => { setMin(filters.minPrice || ''); setMax(filters.maxPrice || ''); }, [filters.minPrice, filters.maxPrice]);

  const conditions = filters.condition ? filters.condition.split(',') : [];
  const toggleCondition = (c) => {
    const next = conditions.includes(c) ? conditions.filter((x) => x !== c) : [...conditions, c];
    onChange({ condition: next.join(',') });
  };
  const applyPrice = (e) => {
    e.preventDefault();
    onChange({ minPrice: min, maxPrice: max });
  };
  const priceInvalid = min !== '' && max !== '' && Number(min) > Number(max);
  const priceInput = 'h-11 w-full rounded-xl border border-ink-200 bg-white pl-7 pr-3 text-sm text-ink-900 placeholder:text-ink-300 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/12';

  return (
    <div className="space-y-8">
      <Group title="Category">
        <div className="space-y-0.5">
          {[{ name: '', icon: LayoutGrid }, ...CATEGORIES].map(({ name, icon: Icon }) => {
            const checked = (filters.category || '') === name;
            return (
              <label key={name || 'all'} className={`flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600 ${checked ? 'bg-mint font-semibold text-brand-800' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'}`}>
                <input type="radio" name="category" className="sr-only" checked={checked} onChange={() => onChange({ category: name })} />
                <Icon className={`h-4 w-4 shrink-0 ${checked ? 'text-brand-700' : 'text-ink-300'}`} aria-hidden="true" />
                {name || 'All categories'}
              </label>
            );
          })}
        </div>
      </Group>

      <Group title="Condition">
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => {
            const checked = conditions.includes(c);
            return (
              <label key={c} className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ring-inset transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600 ${checked ? 'bg-ink-900 text-white ring-ink-900' : 'bg-white text-ink-700 ring-ink-200 hover:ring-ink-300'}`}>
                <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggleCondition(c)} />
                {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                {c}
              </label>
            );
          })}
        </div>
      </Group>

      <Group title="Price">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((p) => {
            const on = (filters.minPrice || '') === p.min && (filters.maxPrice || '') === p.max;
            return (
              <button key={p.label} type="button" aria-pressed={on} onClick={() => onChange(on ? { minPrice: '', maxPrice: '' } : { minPrice: p.min, maxPrice: p.max })} className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${on ? 'bg-brand-700 text-white' : 'bg-ink-50 text-ink-600 hover:bg-ink-100'}`}>
                {p.label}
              </button>
            );
          })}
        </div>
        <form onSubmit={applyPrice} className="space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="relative w-full">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-400">₹</span>
              <input aria-label="Minimum price" type="number" min="0" inputMode="numeric" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} className={priceInput} />
            </div>
            <span className="text-ink-300" aria-hidden="true">to</span>
            <div className="relative w-full">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-400">₹</span>
              <input aria-label="Maximum price" type="number" min="0" inputMode="numeric" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} className={priceInput} />
            </div>
          </div>
          {priceInvalid && <p className="text-xs font-semibold text-rose-600" role="alert">Minimum price can’t be higher than the maximum.</p>}
          <Button type="submit" variant="secondary" size="sm" className="w-full" disabled={priceInvalid}>Apply price</Button>
        </form>
      </Group>

      <Button variant="ghost" size="sm" className="w-full" onClick={onClear}>Clear all filters</Button>
    </div>
  );
}
