import { useEffect, useRef } from 'react'
import type { Service } from '../lib/data'
import { DEPLOYMENTS } from '../lib/data'
import { copyText } from '../lib/format'
import { Sparkline } from './Sparkline'
import { StatusPill } from './StatusPill'
import { Icon } from './Icon'
import { useToast } from '../lib/toast'

interface ServiceDrawerProps {
  service: Service | null
  onClose: () => void
  onViewLogs: (service: Service) => void
}

export function ServiceDrawer({
  service,
  onClose,
  onViewLogs,
}: ServiceDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const toast = useToast()

  useEffect(() => {
    if (!service) return
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [service, onClose])

  if (!service) return null

  const deploys = DEPLOYMENTS.filter(
    (deploy) => deploy.service === service.name,
  ).slice(0, 3)

  const url = `https://${service.name}.acme.internal`

  async function copyUrl() {
    const copied = await copyText(url)
    toast({
      title: copied ? 'Copied service URL' : 'Could not copy URL',
      description: url,
      tone: copied ? 'success' : 'error',
    })
  }

  return (
    <>
      <div className="drawer-scrim" onClick={onClose} aria-hidden="true" />
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <header className="drawer-head">
          <div className="drawer-title">
            <span className="drawer-glyph" aria-hidden="true">
              <Icon name="box" size={18} />
            </span>
            <div>
              <h2 id="drawer-title">{service.name}</h2>
              <p>{service.description}</p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close service details"
            ref={closeRef}
          >
            <Icon name="x" size={16} />
          </button>
        </header>

        <div className="drawer-badges">
          <StatusPill status={service.status} />
          <span className="chip">{service.version}</span>
          <span className="chip">
            <Icon name="globe" size={12} />
            {service.region}
          </span>
          <span className="chip">
            <Icon name="users" size={12} />
            {service.owner}
          </span>
        </div>

        <div className="drawer-stats">
          <div>
            <span>Uptime (30d)</span>
            <strong>{service.uptime.toFixed(2)}%</strong>
          </div>
          <div>
            <span>p95 latency</span>
            <strong>{service.latency}ms</strong>
          </div>
          <div>
            <span>Error rate</span>
            <strong>{service.errorRate.toFixed(2)}%</strong>
          </div>
          <div>
            <span>CPU</span>
            <strong>{service.cpu}%</strong>
          </div>
        </div>

        <section className="drawer-section">
          <div className="drawer-section-head">
            <h3>Traffic · last hour</h3>
            <span className="mono muted">{service.requests} req</span>
          </div>
          <div className="drawer-chart">
            <Sparkline
              data={service.trend}
              width={380}
              height={88}
              stroke={
                service.status === 'down'
                  ? 'var(--err)'
                  : service.status === 'degraded'
                    ? 'var(--warn)'
                    : 'var(--accent)'
              }
              strokeWidth={2}
              ariaLabel={`Traffic trend for ${service.name}`}
            />
          </div>
        </section>

        <section className="drawer-section">
          <div className="drawer-section-head">
            <h3>Endpoint</h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={copyUrl}
            >
              <Icon name="copy" size={12} />
              Copy
            </button>
          </div>
          <code className="endpoint-row">{url}</code>
        </section>

        <section className="drawer-section">
          <div className="drawer-section-head">
            <h3>Recent deployments</h3>
            <span className="mono muted">{service.endpoints} endpoints</span>
          </div>
          {deploys.length === 0 ? (
            <p className="drawer-empty">No deployments recorded this week.</p>
          ) : (
            <ul className="drawer-deploys">
              {deploys.map((deploy) => (
                <li key={deploy.id}>
                  <span
                    className={`deploy-dot deploy-${deploy.status}`}
                    aria-hidden="true"
                  />
                  <div>
                    <p>{deploy.message}</p>
                    <span className="mono">
                      {deploy.commit} · {deploy.time}
                    </span>
                  </div>
                  <span className={`deploy-state deploy-${deploy.status}`}>
                    {deploy.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="drawer-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              toast({
                title: 'Rolling restart queued',
                description: `${service.name} · ${service.region}`,
                tone: 'info',
              })
            }
          >
            <Icon name="refresh" size={14} />
            Restart
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onViewLogs(service)}
          >
            <Icon name="terminal" size={14} />
            View logs
          </button>
        </footer>
      </aside>
    </>
  )
}
