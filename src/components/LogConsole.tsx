import { useEffect, useMemo, useRef, useState } from 'react'
import type { LogLevel, LogLine } from '../lib/data'
import { clock } from '../lib/format'
import { Icon } from './Icon'

const LEVELS: LogLevel[] = ['info', 'warn', 'error', 'debug']

const LEVEL_LABEL: Record<LogLevel, string> = {
  info: 'INFO',
  warn: 'WARN',
  error: 'ERROR',
  debug: 'DEBUG',
}

interface LogConsoleProps {
  logs: LogLine[]
  live: boolean
  onToggleLive: () => void
  onClear: () => void
  title?: string
  height?: number
  showServiceFilter?: boolean
}

export function LogConsole({
  logs,
  live,
  onToggleLive,
  onClear,
  title = 'Live logs',
  height,
  showServiceFilter = true,
}: LogConsoleProps) {
  const [enabled, setEnabled] = useState<Record<LogLevel, boolean>>({
    info: true,
    warn: true,
    error: true,
    debug: true,
  })
  const [query, setQuery] = useState('')
  const [service, setService] = useState('all')
  const [follow, setFollow] = useState(true)
  const bodyRef = useRef<HTMLDivElement>(null)

  const services = useMemo(
    () => Array.from(new Set(logs.map((line) => line.service))).sort(),
    [logs],
  )

  const counts = useMemo(() => {
    const result: Record<LogLevel, number> = {
      info: 0,
      warn: 0,
      error: 0,
      debug: 0,
    }
    for (const line of logs) result[line.level] += 1
    return result
  }, [logs])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return logs.filter((line) => {
      if (!enabled[line.level]) return false
      if (service !== 'all' && line.service !== service) return false
      if (!needle) return true
      return (
        line.message.toLowerCase().includes(needle) ||
        line.service.toLowerCase().includes(needle)
      )
    })
  }, [logs, enabled, service, query])

  useEffect(() => {
    if (!follow) return
    const element = bodyRef.current
    if (element) element.scrollTop = element.scrollHeight
  }, [filtered.length, follow])

  function scrollToLatest() {
    setFollow(true)
    const element = bodyRef.current
    if (element) element.scrollTop = element.scrollHeight
  }

  return (
    <section className="panel log-panel" aria-labelledby="log-title">
      <div className="panel-head log-head">
        <div className="panel-title-group">
          <h2 id="log-title">
            {title}
            {live ? (
              <span className="live-badge">
                <i aria-hidden="true" />
                Live
              </span>
            ) : (
              <span className="paused-badge">Paused</span>
            )}
          </h2>
          <p>
            {filtered.length} of {logs.length} events
          </p>
        </div>
        <div className="panel-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
            Clear
          </button>
          <button
            type="button"
            className={`btn btn-sm ${live ? '' : 'btn-primary'}`}
            onClick={onToggleLive}
          >
            <Icon name={live ? 'pause' : 'play'} size={13} />
            {live ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>

      <div className="log-toolbar">
        <div className="level-chips" role="group" aria-label="Log level filters">
          {LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              className={`level-chip level-${level} ${
                enabled[level] ? 'is-on' : ''
              }`}
              aria-pressed={enabled[level]}
              onClick={() =>
                setEnabled((prev) => ({ ...prev, [level]: !prev[level] }))
              }
            >
              {LEVEL_LABEL[level]}
              <span>{counts[level]}</span>
            </button>
          ))}
        </div>
        <div className="log-tools">
          {showServiceFilter && (
            <label className="select-wrap">
              <span className="sr-only">Filter by service</span>
              <select
                value={service}
                onChange={(event) => setService(event.target.value)}
              >
                <option value="all">All services</option>
                {services.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <Icon name="chevronDown" size={12} />
            </label>
          )}
          <div className="input-wrap log-search">
            <Icon name="search" size={13} />
            <input
              type="search"
              placeholder="Filter logs…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Filter log lines"
            />
          </div>
        </div>
      </div>

      <div className="log-console">
        <div
          className="log-body"
          ref={bodyRef}
          style={height ? { height } : undefined}
          onScroll={(event) => {
            const element = event.currentTarget
            const atBottom =
              element.scrollHeight - element.scrollTop - element.clientHeight <
              40
            if (atBottom !== follow) setFollow(atBottom)
          }}
        >
          {filtered.length === 0 ? (
            <div className="log-empty">
              <Icon name="terminal" size={20} />
              <p>No log lines match the current filters.</p>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setQuery('')
                  setService('all')
                  setEnabled({
                    info: true,
                    warn: true,
                    error: true,
                    debug: true,
                  })
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            filtered.map((line) => (
              <div key={line.id} className={`log-line log-${line.level}`}>
                <time className="log-time" dateTime={new Date(line.ts).toISOString()}>
                  {clock(line.ts)}
                </time>
                <span className={`log-level level-${line.level}`}>
                  {LEVEL_LABEL[line.level]}
                </span>
                <span className="log-service">{line.service}</span>
                <span className="log-message">{line.message}</span>
              </div>
            ))
          )}
        </div>
        {!follow && filtered.length > 0 && (
          <button
            type="button"
            className="jump-latest"
            onClick={scrollToLatest}
          >
            <Icon name="arrowDownRight" size={13} />
            Jump to latest
          </button>
        )}
      </div>
    </section>
  )
}
