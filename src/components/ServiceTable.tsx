import { useMemo, useState } from 'react'
import type { Service } from '../lib/data'
import { STATUS_ORDER } from '../lib/data'
import { Icon } from './Icon'
import { Sparkline } from './Sparkline'
import { StatusPill } from './StatusPill'

type SortKey = 'name' | 'status' | 'latency' | 'errorRate' | 'cpu'

interface ServiceTableProps {
  services: Service[]
  onSelect: (service: Service) => void
  limit?: number
}

const COLUMNS: { label: string; sort?: SortKey; className?: string }[] = [
  { label: 'Service', sort: 'name' },
  { label: 'Status', sort: 'status' },
  { label: 'Region' },
  { label: 'Version' },
  { label: 'p95', sort: 'latency', className: 'num' },
  { label: 'Errors', sort: 'errorRate', className: 'num' },
  { label: 'CPU', sort: 'cpu', className: 'num' },
  { label: 'Trend', className: 'trend-col' },
]

function cpuTone(cpu: number): string {
  if (cpu >= 85) return 'is-critical'
  if (cpu >= 65) return 'is-warn'
  return ''
}

export function ServiceTable({ services, onSelect, limit }: ServiceTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('status')
  const [direction, setDirection] = useState<1 | -1>(1)

  const rows = useMemo(() => {
    const sorted = [...services].sort((a, b) => {
      let result = 0
      if (sortKey === 'name') result = a.name.localeCompare(b.name)
      else if (sortKey === 'status')
        result = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
      else result = a[sortKey] - b[sortKey]
      return result * direction
    })
    return typeof limit === 'number' ? sorted.slice(0, limit) : sorted
  }, [services, sortKey, direction, limit])

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setDirection((prev) => (prev === 1 ? -1 : 1))
    } else {
      setSortKey(key)
      setDirection(key === 'name' || key === 'status' ? 1 : -1)
    }
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            {COLUMNS.map((column) => {
              const active = column.sort === sortKey
              return (
                <th
                  key={column.label}
                  scope="col"
                  className={column.className}
                  aria-sort={
                    active
                      ? direction === 1
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  {column.sort ? (
                    <button
                      type="button"
                      className={`th-sort ${active ? 'is-active' : ''}`}
                      onClick={() => toggleSort(column.sort as SortKey)}
                    >
                      {column.label}
                      {active && (
                        <Icon
                          name="chevronDown"
                          size={12}
                          className={direction === 1 ? 'sort-asc' : 'sort-desc'}
                        />
                      )}
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((service) => (
            <tr
              key={service.id}
              tabIndex={0}
              className="service-row"
              onClick={() => onSelect(service)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelect(service)
                }
              }}
              aria-label={`Open details for ${service.name}`}
            >
              <td>
                <div className="service-name">
                  <strong>{service.name}</strong>
                  <span>
                    {service.owner} · {service.endpoints} endpoints
                  </span>
                </div>
              </td>
              <td>
                <StatusPill status={service.status} />
              </td>
              <td className="mono muted-cell">{service.region}</td>
              <td className="mono muted-cell">{service.version}</td>
              <td className="num mono">{service.latency}ms</td>
              <td
                className={`num mono ${
                  service.errorRate >= 1
                    ? 'text-err'
                    : service.errorRate >= 0.2
                      ? 'text-warn'
                      : 'muted-cell'
                }`}
              >
                {service.errorRate.toFixed(2)}%
              </td>
              <td className="num">
                <div className="cpu-cell">
                  <span className="cpu-track" aria-hidden="true">
                    <span
                      className={`cpu-fill ${cpuTone(service.cpu)}`}
                      style={{ width: `${service.cpu}%` }}
                    />
                  </span>
                  <span className="mono">{service.cpu}%</span>
                </div>
              </td>
              <td className="trend-col">
                <Sparkline
                  data={service.trend}
                  width={78}
                  height={26}
                  stroke={
                    service.status === 'down'
                      ? 'var(--err)'
                      : service.status === 'degraded'
                        ? 'var(--warn)'
                        : 'var(--ok)'
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
