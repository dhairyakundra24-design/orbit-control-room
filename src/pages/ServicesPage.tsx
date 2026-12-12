import { useMemo, useState } from 'react'
import type { Service, ServiceStatus } from '../lib/data'
import { statusCounts } from '../lib/data'
import { ServiceTable } from '../components/ServiceTable'
import { Icon } from '../components/Icon'
import { useToast } from '../lib/toast'

type Filter = 'all' | ServiceStatus

interface ServicesPageProps {
  services: Service[]
  onSelectService: (service: Service) => void
}

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'healthy', label: 'Healthy' },
  { id: 'degraded', label: 'Degraded' },
  { id: 'down', label: 'Down' },
]

export function ServicesPage({
  services,
  onSelectService,
}: ServicesPageProps) {
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const counts = statusCounts(services)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return services.filter((service) => {
      if (filter !== 'all' && service.status !== filter) return false
      if (!needle) return true
      return `${service.name} ${service.description} ${service.owner} ${service.region}`
        .toLowerCase()
        .includes(needle)
    })
  }, [services, query, filter])

  const totalRequests = services
    .map((service) => Number.parseFloat(service.requests))
    .reduce((sum, value) => sum + value, 0)

  return (
    <div className="page">
      <header className="page-head">
        <div className="page-heading">
          <div className="page-title-row">
            <h1>Services</h1>
            <span className="chip">{services.length} total</span>
          </div>
          <p className="page-sub">
            Health, latency, and saturation across every service in{' '}
            <span className="mono">production</span>.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn"
            onClick={() =>
              toast({
                title: 'Service catalog is read-only',
                description: 'Connect a repository to register a new service.',
                tone: 'info',
              })
            }
          >
            <Icon name="plus" size={14} />
            New service
          </button>
        </div>
      </header>

      <section className="summary-strip" aria-label="Service summary">
        <div>
          <span>Total services</span>
          <strong>{services.length}</strong>
        </div>
        <div>
          <span>Healthy</span>
          <strong className="text-ok">{counts.healthy}</strong>
        </div>
        <div>
          <span>Needs attention</span>
          <strong className="text-warn">
            {counts.degraded + counts.down}
          </strong>
        </div>
        <div>
          <span>Requests / 30d</span>
          <strong className="mono">{totalRequests.toFixed(1)}M</strong>
        </div>
      </section>

      <section className="panel" aria-labelledby="services-table-title">
        <div className="panel-head panel-head-wrap">
          <div className="panel-title-group">
            <h2 id="services-table-title">All services</h2>
            <p>Click a row to inspect health, traffic, and recent deploys.</p>
          </div>
          <div className="table-tools">
            <div className="input-wrap">
              <Icon name="search" size={14} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter services…"
                aria-label="Filter services"
              />
            </div>
            <div className="segmented" role="group" aria-label="Filter by health">
              {FILTERS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={filter === option.id ? 'is-active' : ''}
                  aria-pressed={filter === option.id}
                  onClick={() => setFilter(option.id)}
                >
                  {option.label}
                  {option.id === 'all'
                    ? services.length
                    : counts[option.id]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <Icon name="search" size={22} />
            <h3>No services match</h3>
            <p>Try a different name, region, or health filter.</p>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setQuery('')
                setFilter('all')
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <ServiceTable services={filtered} onSelect={onSelectService} />
        )}
      </section>
    </div>
  )
}
