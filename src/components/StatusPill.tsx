import type { ServiceStatus } from '../lib/data'

const LABELS: Record<ServiceStatus, string> = {
  healthy: 'Healthy',
  degraded: 'Degraded',
  down: 'Down',
}

export function StatusPill({ status }: { status: ServiceStatus }) {
  return (
    <span className={`status-pill status-${status}`}>
      <i className="dot" aria-hidden="true" />
      {LABELS[status]}
    </span>
  )
}
