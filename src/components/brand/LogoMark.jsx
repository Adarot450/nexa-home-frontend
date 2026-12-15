// Nexa Home logo mark. `className` sets its colours (default: for the dark auth hero).

export default function LogoMark({ className = 'bg-hero-ink text-hero' }) {
  return (
    <div className={`grid size-7.5 flex-none place-items-center rounded-lg ${className}`}>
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
