import { useMemo, useState } from 'react'
import type { LogLine, Range, Service } from '../lib/data'
import { series, statusCounts } from '../lib/data'
import type { View } from '../lib/navigation'
import { MetricCard } from '../components/MetricCard'
import { ServiceTable } from '../components/ServiceTable'
import { ActivityFeed } from '../components/ActivityFeed'
import { LogConsole } from '../components/LogConsole'
import { Icon } from '../components/Icon'
import { useToast } from '../lib/toast'

interface OverviewProps {
  services: Service[]
  logs: LogLine[]
  live: boolean
  range: Range
  onRangeChange: (range: Range) => void
  onToggleLive: () => void
  onClearLogs: () => void
  onSelectService: (service: Service) => void
  onNavigate: (view: View) => void
}

const RANGE_COPY: Record<
  Range,
  {
    requests: string
    requestsDelta: string
    latency: string
    latencyDelta: string
    errors: string
    errorsDelta: string
    uptime: string
    uptimeDelta: string
  }
> = {
  '1h': {
    requests: '128.4K',
    requestsDelta: '4.2%',
    latency: '134ms',
    latencyDelta: '6.1%',
    errors: '0.25%',
    errorsDelta: '0.04pp',
    uptime: '99.99%',
    uptimeDelta: '0.00pp',
  },
  '24h': {
    requests: '3.1M',
    requestsDelta: '12.4%',
    latency: '142ms',
    latencyDelta: '8.2%',
    errors: '0.42%',
    errorsDelta: '0.11pp',
    uptime: '99.98%',
    uptimeDelta: '0.01pp',
  },
  '7d': {
    requests: '21.6M',
    requestsDelta: '9.8%',
    latency: '156ms',
    latencyDelta: '3.4%',
    errors: '0.38%',
    errorsDelta: '0.02pp',
    uptime: '99.97%',
    uptimeDelta: '0.02pp',
  },
}

export function Overview({
  services,
  logs,
  live,
  range,
  onRangeChange,
  onToggleLive,
  onClearLogs,
  onSelectService,
  onNavigate,
}: OverviewProps) {
  const toast = useToast()
  const [incidentDismissed, setIncidentDismissed] = useState(false)
  const counts = statusCounts(services)
  const downService = services.find((service) => service.status === 'down')
  const copy = RANGE_COPY[range]
  const offset = range === '1h' ? 0 : range === '24h' ? 10 : 20

  const chartData = useMemo(
    () => ({
      requests: series(101 + offset, 40, 58, 24),
      latency: series(201 + offset, 40, 44, 14),
      errors: series(301 + offset, 40, 22, 12),
      uptime: series(401 + offset, 40, 88, 4),
    }),
    [offset],
  )

  return (
    <div className="page">
      <header className="page-head">
        <div className="page-heading">
          <div className="page-title-row">
            <h1>Overview</h1>
            <span className="env-chip">
              <i className="dot ok" aria-hidden="true" />
              production
            </span>
          </div>
          <p className="page-sub">
            <span className="mono">us-east-1</span> · Updated just now ·{' '}
            <span className="text-ok">
              {counts.healthy} healthy
              {counts.degraded > 0 && `, ${counts.degraded} degraded`}
              {counts.down > 0 && `, ${counts.down} down`}
            </span>
          </p>
        </div>
        <div className="page-actions">
          <div className="segmented" role="group" aria-label="Time range">
            {(['1h', '24h', '7d'] as Range[]).map((option) => (
              <button
                key={option}
                type="button"
                className={range === option ? 'is-active' : ''}
                aria-pressed={range === option}
                onClick={() => onRangeChange(option)}
              >
                {option}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => onNavigate('logs')}
          >
            <Icon name="terminal" size={14} />
            Logs
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onNavigate('deployments')
              toast({
                title: 'Deployment console opened',
                description: 'Pick a service to ship to production.',
                tone: 'info',
              })
            }}
          >
            <Icon name="rocket" size={14} />
            Deploy
          </button>
        </div>
      </header>

      {downService && !incidentDismissed && (
        <div className="incident-banner" role="status">
          <span className="incident-icon" aria-hidden="true">
            <Icon name="alert" size={16} />
          </span>
          <div className="incident-copy">
            <strong>1 active incident</strong>
            <p>
              <span className="mono">{downService.name}</span> in{' '}
              {downService.region} is failing health checks —{' '}
              {downService.errorRate.toFixed(1)}% of requests are erroring.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onSelectService(downService)}
          >
            Investigate
          </button>
          <button
            type="button"
            className="icon-btn incident-dismiss"
            onClick={() => setIncidentDismissed(true)}
            aria-label="Dismiss incident banner"
          >
            <Icon name="x" size={14} />
          </button>
        </div>
      )}

      <section className="metrics-grid" aria-label="Key metrics">
        <MetricCard
          label="Requests"
          value={copy.requests}
          delta={copy.requestsDelta}
          direction="up"
          positive
          data={chartData.requests}
          icon="zap"
          color="var(--accent)"
          footnote={`last ${range}`}
        />
        <MetricCard
          label="p95 latency"
          value={copy.latency}
          delta={copy.latencyDelta}
          direction="down"
          positive
          data={chartData.latency}
          icon="clock"
          color="var(--info)"
          footnote={`last ${range}`}
        />
        <MetricCard
          label="Error rate"
          value={copy.errors}
          delta={copy.errorsDelta}
          direction="up"
          positive={false}
          data={chartData.errors}
          icon="alert"
          color="var(--err)"
          footnote={`last ${range}`}
        />
        <MetricCard
          label="Uptime"
          value={copy.uptime}
          delta={copy.uptimeDelta}
          direction="up"
          positive
          data={chartData.uptime}
          icon="shield"
          color="var(--ok)"
          footnote={`last ${range}`}
        />
      </section>

      <div className="overview-grid">
        <section className="panel services-panel" aria-labelledby="services-title">
          <div className="panel-head">
            <div className="panel-title-group">
              <h2 id="services-title">Services</h2>
              <p>
                {services.length} total · {counts.healthy} healthy ·{' '}
                {counts.degraded} degraded · {counts.down} down
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('services')}
            >
              View all
              <Icon name="chevronRight" size={13} />
            </button>
          </div>
          <ServiceTable
            services={services}
            onSelect={onSelectService}
            limit={5}
          />
        </section>

        <ActivityFeed onViewAll={() => onNavigate('deployments')} />
      </div>

      <LogConsole
        logs={logs}
        live={live}
        onToggleLive={onToggleLive}
        onClear={onClearLogs}
        title="Live logs"
        height={300}
        showServiceFilter={false}
      />
    </div>
  )
}
