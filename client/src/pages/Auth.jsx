import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Calculator, Bike, Armchair, Tag, Zap, Users, Mail, Lock, User, GraduationCap, Phone, Check, Clock, Info } from 'lucide-react';
import Logo from '../components/layout/Logo';
import Button from '../components/ui/Button';
import { Input, PasswordInput } from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../api/axios';
import { firstName } from '../utils/format';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- Left panel: the campus noticeboard ---------- */

// Illustration only: hand-pinned notes like the ones on a hostel noticeboard
const NOTES = [
  { icon: BookOpen, title: 'Engineering Mathematics', meta: 'Textbook, good condition', price: '₹280', tilt: '-4deg', pos: 'left-[1%] top-[6%]', delay: 120 },
  { icon: Calculator, title: 'Casio fx-991EX', meta: 'Like new, with cover', price: '₹950', tilt: '3deg', pos: 'right-[1%] top-[0%]', delay: 220 },
  { icon: Bike, title: 'Hero Sprint 21-speed', meta: 'New tyres, fresh chain', price: '₹3,800', tilt: '2deg', pos: 'left-[5%] top-[50%]', delay: 320 },
  { icon: Armchair, title: 'Foldable study table', meta: 'Hostel Block B pickup', price: '₹1,100', tilt: '-3deg', pos: 'right-[0%] top-[56%]', delay: 420 },
];

const FEATURES = [
  { icon: Tag, title: 'Buy smarter', text: 'Second-hand prices from students who used it last semester.' },
  { icon: Zap, title: 'Sell faster', text: 'List in two minutes. Buyers are a short walk away.' },
  { icon: Users, title: 'Connect with your campus', text: 'Every account belongs to a fellow student.' },
];

function Noticeboard() {
  return (
    <div className="relative mx-auto h-[300px] w-full max-w-[520px] xl:h-[340px]" aria-hidden="true">
      {NOTES.map(({ icon: Icon, title, meta, price, tilt, pos, delay }) => (
        <div
          key={title}
          className={`absolute w-[47%] max-w-[240px] animate-pin rounded-2xl bg-white p-3.5 shadow-pop ${pos}`}
          style={{ '--tilt': tilt, animationDelay: `${delay}ms` }}
        >
          <span className="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-brand-500 shadow-[0_2px_0_rgb(0_0_0/0.25)] ring-2 ring-white" />
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mint text-brand-700"><Icon className="h-5 w-5" /></span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-900">{title}</p>
              <p className="truncate text-xs text-ink-400">{meta}</p>
            </div>
          </div>
          <p className="mt-3 font-display text-lg font-semibold text-ink-900">{price}</p>
        </div>
      ))}
      <div className="absolute -bottom-[4%] left-[30%] z-10 animate-pin rounded-xl bg-pin px-3 py-2 text-xs font-bold text-amber-950 shadow-pop" style={{ '--tilt': '-6deg', animationDelay: '560ms' }}>
        Sold to a junior in 2 days
      </div>
    </div>
  );
}

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-ink-900 text-white lg:flex lg:flex-col">
      <div className="board-dots absolute inset-0" />
      <div className="absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-600/35 blur-3xl" />
      <div className="absolute -bottom-48 -left-32 h-[26rem] w-[26rem] rounded-full bg-brand-700/25 blur-3xl" />

      <div className="relative flex flex-1 flex-col px-10 py-10 xl:px-14">
        <Logo tone="light" />
        <div className="mt-12 max-w-lg">
          <h1 className="text-[2.75rem] font-semibold leading-[1.05] text-white xl:text-[3.25rem]">Your Campus. Your Marketplace.</h1>
          <p className="mt-4 max-w-md text-[1.05rem] leading-relaxed text-ink-200">Buy, sell and discover everything you need, right within your college community.</p>
        </div>
        <div className="my-auto py-10"><Noticeboard /></div>
        <ul className="grid gap-5 border-t border-white/10 pt-8 xl:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3 xl:flex-col">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-brand-300"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="mt-0.5 text-[0.8rem] leading-relaxed text-ink-300">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

/* ---------- Right panel: login and sign-up ---------- */

function ModeSwitch({ mode }) {
  const location = useLocation();
  const item = (to, label, active) => (
    <Link
      to={to}
      state={location.state}
      replace
      aria-current={active ? 'page' : undefined}
      className={`relative z-10 flex h-10 flex-1 items-center justify-center rounded-[0.65rem] text-sm font-semibold transition-colors ${active ? 'text-ink-900' : 'text-ink-400 hover:text-ink-700'}`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Account" className="relative flex rounded-xl bg-ink-50 p-1 ring-1 ring-inset ring-ink-100">
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-[0.65rem] bg-white shadow-card transition-transform duration-300 ease-out ${mode === 'register' ? 'translate-x-full' : ''}`}
      />
      {item('/login', 'Sign in', mode === 'login')}
      {item('/register', 'Sign up', mode === 'register')}
    </nav>
  );
}

function Notice({ icon: Icon, children, tone = 'info' }) {
  const cls = tone === 'warn' ? 'bg-amber-50 text-amber-900 ring-amber-100' : 'bg-mint text-brand-900 ring-brand-100';
  return (
    <p className={`flex animate-fade-in items-start gap-2.5 rounded-xl px-3.5 py-3 text-sm ring-1 ring-inset ${cls}`} role="status">
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function FormError({ children }) {
  return <p className="animate-fade-in rounded-xl bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-100" role="alert">{children}</p>;
}

function useAfterAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  return () => navigate(location.state?.from || '/', { replace: true });
}

function LoginForm() {
  const { login } = useAuth();
  const toast = useToast();
  const goNext = useAfterAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!EMAIL_RE.test(form.email.trim())) v.email = 'Enter a valid email address';
    if (!form.password) v.password = 'Enter your password';
    setErrors(v); setFormError('');
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const user = await login({ ...form, email: form.email.trim() });
      toast.success(`Welcome back, ${firstName(user.name)}!`);
      goNext();
    } catch (err) {
      setFormError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input label="Email" type="email" icon={Mail} autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="you@college.edu" autoFocus />
      <PasswordInput label="Password" icon={Lock} autoComplete="current-password" value={form.password} onChange={set('password')} error={errors.password} placeholder="Your password" />
      {formError && <FormError>{formError}</FormError>}
      <Button type="submit" size="lg" className="mt-2 w-full" loading={loading}>{loading ? 'Logging in' : 'Log in'}</Button>
    </form>
  );
}

const PASSWORD_RULES = [
  { label: '8 or more characters', test: (p) => p.length >= 8 },
  { label: 'A letter', test: (p) => /[A-Za-z]/.test(p) },
  { label: 'A number', test: (p) => /[0-9]/.test(p) },
];

function RegisterForm() {
  const { register } = useAuth();
  const toast = useToast();
  const goNext = useAfterAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (form.name.trim().length < 2) v.name = 'Enter your full name';
    if (!EMAIL_RE.test(form.email.trim())) v.email = 'Enter a valid email address';
    if (form.password.length < 8) v.password = 'Use at least 8 characters';
    else if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) v.password = 'Include at least one letter and one number';
    if (form.college.trim().length < 2) v.college = 'Enter your college name';
    if (form.phone && !/^\+?[0-9]{10,13}$/.test(form.phone.trim())) v.phone = 'Phone must be 10 to 13 digits';
    setErrors(v); setFormError('');
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        college: form.college.trim(),
        phone: form.phone.trim() || undefined,
      });
      toast.success(`Welcome to Campus Cart, ${firstName(user.name)}!`);
      goNext();
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input label="Full name" icon={User} autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} placeholder="Aarav Mehta" autoFocus />
      <Input label="Email" type="email" icon={Mail} autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="you@college.edu" />
      <div>
        <PasswordInput label="Password" icon={Lock} autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} placeholder="Create a password" />
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1" aria-label="Password requirements">
          {PASSWORD_RULES.map((r) => {
            const ok = r.test(form.password);
            return (
              <li key={r.label} className={`flex items-center gap-1.5 text-xs transition-colors ${ok ? 'font-semibold text-brand-700' : 'text-ink-400'}`}>
                <span className={`grid h-4 w-4 place-items-center rounded-full transition ${ok ? 'bg-brand-600 text-white' : 'bg-ink-100'}`}>{ok && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}</span>
                {r.label}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="College name" icon={GraduationCap} value={form.college} onChange={set('college')} error={errors.college} placeholder="e.g. TCET Mumbai" />
        <Input label="Phone number" optional icon={Phone} type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="9876543210" />
      </div>
      <p className="text-xs leading-relaxed text-muted">Your phone number is only used for the WhatsApp button, and only logged-in buyers who ask to contact you can see it.</p>
      {formError && !Object.keys(errors).length && <FormError>{formError}</FormError>}
      <Button type="submit" size="lg" className="mt-1 w-full" loading={loading}>{loading ? 'Creating account' : 'Create account'}</Button>
    </form>
  );
}

export default function AuthPage({ mode = 'login' }) {
  const location = useLocation();
  const { sessionExpired } = useAuth();
  const isLogin = mode === 'login';
  const from = location.state?.from;

  useEffect(() => {
    document.title = isLogin ? 'Log in | Campus Cart' : 'Create account | Campus Cart';
    return () => { document.title = 'Campus Cart | Your campus marketplace'; };
  }, [isLogin]);

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1.08fr_1fr]">
      <BrandPanel />

      <main className="flex flex-col">
        {/* Compact brand header for phones and tablets, where the noticeboard panel is hidden */}
        <div className="relative overflow-hidden bg-ink-900 px-5 pb-8 pt-6 text-white lg:hidden">
          <div className="board-dots absolute inset-0" />
          <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand-600/40 blur-3xl" />
          <div className="relative">
            <Logo tone="light" />
            <p className="mt-6 font-display text-[1.75rem] font-semibold leading-tight">Your Campus. Your Marketplace.</p>
            <p className="mt-2 max-w-md text-sm text-ink-200">Buy, sell and discover everything you need, right within your college community.</p>
          </div>
        </div>

        <div className="flex flex-1 items-start justify-center px-5 py-8 sm:px-8 lg:items-center lg:py-12">
          <div className="w-full max-w-[440px]">
            <ModeSwitch mode={mode} />

            <div key={mode} className="animate-rise">
              <h2 className="mt-8 text-[1.9rem] font-semibold leading-tight">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
              <p className="mt-1.5 text-[0.95rem] text-muted">
                {isLogin ? 'Log in with your college email to see what’s for sale on campus.' : 'Join your campus marketplace. It takes under a minute.'}
              </p>

              <div className="mt-6 space-y-3">
                {sessionExpired && <Notice icon={Clock} tone="warn">Your session has ended. Log in again to continue.</Notice>}
                {from && !sessionExpired && <Notice icon={Info}>{isLogin ? 'Log in' : 'Create an account'} to continue to the page you opened.</Notice>}
              </div>

              <div className="mt-6">{isLogin ? <LoginForm /> : <RegisterForm />}</div>

              <p className="mt-8 text-center text-sm text-muted">
                {isLogin ? 'New to Campus Cart? ' : 'Already have an account? '}
                <Link to={isLogin ? '/register' : '/login'} state={location.state} replace className="font-semibold text-brand-700 underline-offset-4 hover:underline">
                  {isLogin ? 'Create an account' : 'Log in instead'}
                </Link>
              </p>
            </div>
          </div>
        </div>

        <p className="px-5 pb-6 text-center text-xs text-ink-400">Meet in public places on campus and check items before you pay.</p>
      </main>
    </div>
  );
}

export const Login = () => <AuthPage mode="login" />;
export const Register = () => <AuthPage mode="register" />;
