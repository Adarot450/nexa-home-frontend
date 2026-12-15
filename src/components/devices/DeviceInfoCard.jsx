import { KIND_LABEL } from '../../lib/devices.js'
import { CARD } from '../ui/styles.js'

// Device detail › Details: what the device is and where it lives.
export default function DeviceInfoCard({ device, room, floor }) {
  const rows = [
    ['Vendor', device.vendorName],
    ['Kind', KIND_LABEL[device.kind]],
    ['Room', `${room.name} · ${floor.name}`],
    ['Device id', <code key="id" className="font-mono text-[12px]">{device.id}</code>],
  ]
  return (
    <section className={CARD} aria-labelledby="details-title">
      <div className="border-b border-border px-5 py-4">
        <h2 id="details-title" className="text-sm font-semibold">
          Details
        </h2>
      </div>
      <dl className="px-5 py-1">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center gap-3 border-b border-border py-3 last:border-b-0">
            <dt className="flex-auto text-small text-muted">{label}</dt>
            <dd className="text-small font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
