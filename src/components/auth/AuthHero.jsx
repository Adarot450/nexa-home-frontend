// Dark brand panel shown beside the auth forms (Login, Register).
// The "now" card is an illustrative preview of the product, not live data.

const PREVIEW_STATS = [
  { value: '1,455 W', label: 'live load' },
  { value: '24.6°', label: 'living room' },
  { value: 'EGP 14', label: 'today' },
]

function LogoMark() {
  return (
    <div className="grid size-7.5 flex-none place-items-center rounded-lg bg-hero-ink text-hero">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 11l9-7 9 7" />
        <path d="M6 15h3l2-4 2 7 2-3h3" />
      </svg>
    </div>
  )
}

function LiveDot() {
  return (
    <span className="relative size-2 flex-none rounded-full bg-current" aria-hidden="true">
      <span className="absolute -inset-1 animate-live-ping rounded-full border-2 border-current opacity-0" />
    </span>
  )
}

export default function AuthHero() {
  return (
    <aside className="flex max-w-130 flex-[1_1_420px] flex-col gap-8 bg-hero p-12 text-hero-ink">
      <div className="flex items-center gap-2.5 text-[17px] font-bold">
        <LogoMark />
        Nexa Home
      </div>

      <div className="mt-10 flex flex-col gap-3.5">
        <p className="text-[40px] leading-[1.1] font-semibold tracking-[-0.03em] text-white">
          Your home, live and calm.
        </p>
        <p className="text-base leading-[1.55] text-hero-muted">
          See every light, plug and AC as it changes, catch faults the second they happen, and
          keep the bill in check.
        </p>
      </div>

      <div className="mt-auto flex flex-col gap-3 rounded-2xl border border-hero-line bg-hero-card p-4.5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-caption font-semibold tracking-[0.08em] text-hero-muted">
            MAADI APARTMENT · NOW
          </span>
          <span className="flex items-center gap-1.5 text-caption text-hero-live">
            <LiveDot />
            live
          </span>
        </div>
        <dl className="flex gap-5">
          {PREVIEW_STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="text-caption whitespace-nowrap text-hero-muted">{stat.label}</dt>
              <dd className="font-num text-2xl font-semibold tracking-[-0.01em] whitespace-nowrap text-white tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  )
}
