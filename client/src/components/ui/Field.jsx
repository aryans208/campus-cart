import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff, ChevronDown } from 'lucide-react';

const base =
  'block w-full rounded-xl border bg-white px-3.5 text-[0.95rem] text-ink-900 placeholder:text-ink-300 transition duration-150 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/12 disabled:bg-ink-50 disabled:text-ink-500';
const border = (error) => (error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/12' : 'border-ink-200 hover:border-ink-300');

function Wrapper({ label, error, hint, id, optional, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink-800">
          {label} {optional && <span className="font-normal text-ink-400">(optional)</span>}
        </label>
      )}
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 animate-fade-in text-xs font-semibold text-rose-600" role="alert">{error}</p>}
    </div>
  );
}

const describedBy = (id, error, hint) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

// `icon` renders a leading icon inside the field
export const Input = forwardRef(function Input({ label, error, hint, optional, icon: Icon, className = '', ...props }, ref) {
  const id = useId();
  return (
    <Wrapper label={label} error={error} hint={hint} id={id} optional={optional}>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-300" aria-hidden="true" />}
        <input ref={ref} id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, hint)} className={`${base} h-12 ${Icon ? 'pl-10' : ''} ${border(error)} ${className}`} {...props} />
      </div>
    </Wrapper>
  );
});

// Password field with a show/hide toggle
export const PasswordInput = forwardRef(function PasswordInput({ label, error, hint, icon: Icon, ...props }, ref) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <Wrapper label={label} error={error} hint={hint} id={id}>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-300" aria-hidden="true" />}
        <input ref={ref} id={id} type={visible ? 'text' : 'password'} aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, hint)} className={`${base} h-12 pr-12 ${Icon ? 'pl-10' : ''} ${border(error)}`} {...props} />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-ink-400 transition hover:bg-ink-50 hover:text-ink-700"
        >
          {visible ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
        </button>
      </div>
    </Wrapper>
  );
});

export const Textarea = forwardRef(function Textarea({ label, error, hint, optional, ...props }, ref) {
  const id = useId();
  return (
    <Wrapper label={label} error={error} hint={hint} id={id} optional={optional}>
      <textarea ref={ref} id={id} rows={5} aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, hint)} className={`${base} resize-y py-3 leading-relaxed ${border(error)}`} {...props} />
    </Wrapper>
  );
});

export const Select = forwardRef(function Select({ label, error, hint, optional, children, ...props }, ref) {
  const id = useId();
  return (
    <Wrapper label={label} error={error} hint={hint} id={id} optional={optional}>
      <div className="relative">
        <select ref={ref} id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, hint)} className={`${base} h-12 appearance-none pr-10 ${border(error)}`} {...props}>
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
      </div>
    </Wrapper>
  );
});
