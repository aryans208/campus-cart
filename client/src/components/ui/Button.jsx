import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-brand-700 text-white shadow-[0_1px_0_rgb(255_255_255/0.15)_inset,0_6px_16px_-8px_rgb(15_118_110/0.7)] hover:bg-brand-800',
  dark: 'bg-ink-900 text-white hover:bg-ink-800',
  secondary: 'border border-ink-200 bg-white text-ink-800 hover:border-ink-300 hover:bg-ink-50',
  ghost: 'text-ink-600 hover:bg-ink-50 hover:text-ink-900',
  light: 'bg-white text-ink-900 hover:bg-mint',
  outlineLight: 'border border-white/30 text-white hover:bg-white/10',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  dangerOutline: 'border border-rose-200 bg-white text-rose-600 hover:bg-rose-50',
  whatsapp: 'bg-[#25D366] text-ink-950 hover:bg-[#1fc25c]',
};
const sizes = {
  sm: 'h-9 px-3.5 text-sm rounded-lg',
  md: 'h-11 px-5 text-sm rounded-xl',
  lg: 'h-12 px-6 text-[0.95rem] rounded-xl',
};

export default function Button({ variant = 'primary', size = 'md', loading = false, to, href, className = '', children, disabled, ...props }) {
  const cls = `inline-flex select-none items-center justify-center gap-2 font-semibold transition duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 ${variants[variant]} ${sizes[size]} ${className}`;
  if (to) return <Link to={to} className={cls} {...props}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...props}>{children}</a>;
  return (
    <button className={cls} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
