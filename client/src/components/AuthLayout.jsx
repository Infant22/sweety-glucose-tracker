function GlucoseRhythmIllustration() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-hairline bg-cream-soft/80 p-5 sm:p-6">
      <div className="mb-3 flex items-center justify-between text-xs tracking-wide text-muted uppercase">
        <span>Daily Rhythm</span>
        <span className="font-medium text-forest">70 – 140 mg/dl</span>
      </div>

      <svg
        viewBox="0 0 360 130"
        className="w-full h-auto"
        role="img"
        aria-label="Illustration of a calm daily blood glucose curve across morning, breakfast, lunch, and dinner"
      >
        <defs>
          <linearGradient id="sweetyCurveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b4332" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#1b4332" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Gentle target range band */}
        <rect
          x="12"
          y="34"
          width="336"
          height="56"
          rx="8"
          fill="#e9f0ec"
          opacity="0.7"
        />

        {/* Subtle horizontal reference lines */}
        <line
          x1="12"
          y1="34"
          x2="348"
          y2="34"
          stroke="#c8d6cd"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <line
          x1="12"
          y1="90"
          x2="348"
          y2="90"
          stroke="#c8d6cd"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        {/* Area under curve */}
        <path
          d="M 24 80 C 62 80, 76 46, 118 48 C 158 50, 174 72, 214 54 C 254 36, 282 64, 336 62 L 336 108 L 24 108 Z"
          fill="url(#sweetyCurveFill)"
        />

        {/* Main glucose curve */}
        <path
          d="M 24 80 C 62 80, 76 46, 118 48 C 158 50, 174 72, 214 54 C 254 36, 282 64, 336 62"
          fill="none"
          stroke="#1b4332"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Four daily reading markers */}
        <circle cx="24" cy="80" r="4.5" fill="#fbf8f3" stroke="#1b4332" strokeWidth="2.5" />
        <circle cx="118" cy="48" r="4.5" fill="#fbf8f3" stroke="#d97757" strokeWidth="2.5" />
        <circle cx="214" cy="54" r="4.5" fill="#fbf8f3" stroke="#1b4332" strokeWidth="2.5" />
        <circle cx="336" cy="62" r="4.5" fill="#fbf8f3" stroke="#d97757" strokeWidth="2.5" />

        {/* Slot labels */}
        <text x="24" y="122" textAnchor="start" fill="#55635b" fontSize="10" fontFamily="DM Sans, sans-serif">
          Morning
        </text>
        <text x="118" y="122" textAnchor="middle" fill="#55635b" fontSize="10" fontFamily="DM Sans, sans-serif">
          Breakfast
        </text>
        <text x="214" y="122" textAnchor="middle" fill="#55635b" fontSize="10" fontFamily="DM Sans, sans-serif">
          Lunch
        </text>
        <text x="336" y="122" textAnchor="end" fill="#55635b" fontSize="10" fontFamily="DM Sans, sans-serif">
          Dinner
        </text>
      </svg>
    </div>
  );
}

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-svh bg-cream text-ink flex flex-col justify-between px-4 py-8 sm:px-8 lg:px-12">
      <header className="mx-auto w-full max-w-5xl flex items-center justify-between pb-6 border-b border-hairline">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-cream"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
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
            <span className="ml-2.5 hidden sm:inline-block text-xs tracking-wide uppercase text-muted">
              Blood Glucose Journal
            </span>
          </div>
        </div>
        <span className="text-xs font-medium text-forest bg-forest-tint px-3 py-1 rounded-full">
          Private &amp; Personal
        </span>
      </header>

      <main className="mx-auto w-full max-w-5xl my-auto py-8 lg:py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-center">
          <section className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-widest uppercase text-coral">
                Daily Care, Simplified
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.15] font-normal tracking-tight text-ink">
                {title}
              </h1>
              <p className="text-base leading-relaxed text-muted max-w-md">
                {subtitle}
              </p>
            </div>

            <GlucoseRhythmIllustration />

            <p className="text-sm text-muted leading-relaxed max-w-md">
              Record up to four daily readings—fasting and after meals—and review clear daily and monthly trends at your own pace.
            </p>
          </section>

          <section className="lg:col-span-6">
            <div className="rounded-2xl border border-hairline bg-white p-6 sm:p-8 shadow-sm">
              {children}
            </div>
          </section>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-5xl pt-6 border-t border-hairline flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between text-xs text-muted">
        <span>Sweety — Calm daily blood glucose tracking</span>
        <span>Your readings stay private to your account.</span>
      </footer>
    </div>
  );
}

