// Shared header band for inner pages so every page starts the same way
export default function PageHeader({ title, subtitle, icon: Icon, actions, children }) {
  return (
    <div className="border-b border-ink-100 bg-white">
      <div className="container-page py-8 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-0 items-center gap-4">
            {Icon && <span className="hidden h-14 w-14 shrink-0 place-items-center rounded-2xl bg-mint text-brand-700 sm:grid"><Icon className="h-6 w-6" aria-hidden="true" /></span>}
            <div className="min-w-0">
              <h1 className="text-[1.9rem] font-semibold leading-tight sm:text-[2.25rem]">{title}</h1>
              {subtitle && <p className="mt-1 text-[0.95rem] text-muted">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {children}
      </div>
    </div>
  );
}
