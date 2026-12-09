import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CornerDownLeft, Package } from 'lucide-react';
import useDebounce from '../../hooks/useDebounce';
import { productApi } from '../../api/services';
import { CATEGORIES } from '../../constants';

const iconFor = (category) => CATEGORIES.find((c) => c.name === category)?.icon || Package;

// Search input with debounced backend suggestions (keyboard accessible: arrows, enter, escape)
export default function SearchBox({ initial = '', size = 'md', placeholder = 'Search textbooks, calculators, cycles…', autoFocus = false, onNavigate }) {
  const navigate = useNavigate();
  const listId = useId();
  const [q, setQ] = useState(initial);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef(null);
  const debounced = useDebounce(q, 250);

  useEffect(() => { setQ(initial); }, [initial]);

  useEffect(() => {
    let live = true;
    if (debounced.trim().length < 2) { setSuggestions([]); return undefined; }
    productApi.suggestions(debounced.trim()).then((d) => live && setSuggestions(d.suggestions)).catch(() => {});
    return () => { live = false; };
  }, [debounced]);

  useEffect(() => {
    const close = (e) => wrapRef.current && !wrapRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const search = (text) => {
    setOpen(false);
    setActive(-1);
    navigate(text.trim() ? `/browse?q=${encodeURIComponent(text.trim())}` : '/browse');
    onNavigate?.();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((i) => Math.min(i + 1, suggestions.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, -1)); }
    if (e.key === 'Escape') setOpen(false);
  };

  const lg = size === 'lg';
  const showList = open && suggestions.length > 0;
  return (
    <div ref={wrapRef} className="relative w-full">
      <form role="search" onSubmit={(e) => { e.preventDefault(); search(active >= 0 && suggestions[active] ? suggestions[active].title : q); }}>
        <Search className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-400 ${lg ? 'left-5 h-5 w-5' : 'left-3.5 h-4 w-4'}`} aria-hidden="true" />
        <input
          type="search" value={q} autoFocus={autoFocus} placeholder={placeholder} aria-label="Search listings"
          role="combobox" aria-expanded={showList} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
          className={`w-full border bg-white text-ink-900 placeholder:text-ink-300 transition focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/12 ${lg ? 'h-14 rounded-2xl border-transparent pl-13 pr-28 text-base shadow-pop' : 'h-10 rounded-xl border-ink-100 bg-ink-50/70 pl-10 pr-4 text-sm hover:border-ink-200 focus:bg-white'}`}
        />
        {lg && (
          <button type="submit" className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white transition hover:bg-brand-800 active:scale-[0.98]">Search</button>
        )}
      </form>
      {showList && (
        <ul id={listId} role="listbox" className="absolute z-40 mt-2 w-full animate-sheet overflow-hidden rounded-2xl border border-ink-100 bg-white p-1.5 shadow-pop">
          {suggestions.map((s, i) => {
            const Icon = iconFor(s.category);
            return (
              <li key={s._id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => search(s.title)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${i === active ? 'bg-mint' : ''}`}>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink-50 text-brand-700"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-ink-800">{s.title}</span>
                    <span className="block text-xs text-ink-400">{s.category}</span>
                  </span>
                  {i === active && <CornerDownLeft className="h-4 w-4 shrink-0 text-ink-300" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
