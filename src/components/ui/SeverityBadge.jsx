// Alert severity pill (CRITICAL / WARNING / INFO). Pass `children` to replace the label
// (e.g. "1 CRITICAL").

const SEVERITY_TINT = {
  CRITICAL: 'bg-critical text-on-critical',
  WARNING: 'bg-warning-soft text-warning',
  INFO: 'bg-info-soft text-info',
}

export default function SeverityBadge({ severity, children }) {
  return (
    <span
      className={`inline-flex h-5.5 flex-none items-center rounded-md px-2 text-[11px] font-[650] tracking-[0.05em] whitespace-nowrap ${SEVERITY_TINT[severity]}`}
    >
      {children ?? severity}
    </span>
  )
}
