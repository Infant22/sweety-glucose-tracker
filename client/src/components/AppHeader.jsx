export default function AppHeader({ activeTab, onSelectTab, onLogout }) {
  const navItems = [
    { id: "dashboard", label: "Dashboard" },
    { id: "reports", label: "Reports" },
  ];

  return (
    <header className="border-b border-hairline bg-cream/90 backdrop-blur-xs">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-cream"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M3 13h3.5l2.5-5 4 9 2.5-4H21"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div>
            <span className="font-serif text-2xl font-medium tracking-tight text-ink">
              Sweety
            </span>
            <span className="ml-2.5 hidden md:inline-block text-xs tracking-wide uppercase text-muted">
              Blood Glucose Journal
            </span>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex items-center gap-1.5 sm:gap-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-forest/30 ${
                  isActive
                    ? "bg-forest-tint text-forest"
                    : "text-muted hover:text-ink hover:bg-cream-soft"
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <span className="mx-1 h-5 w-px bg-hairline" aria-hidden="true" />

          <button
            type="button"
            onClick={onLogout}
            className="rounded-xl border border-hairline bg-white px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-forest hover:text-forest focus:outline-none focus:ring-2 focus:ring-forest/30"
          >
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}

