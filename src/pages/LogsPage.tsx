import { useMemo } from 'react'
import type { LogLevel, LogLine, Service } from '../lib/data'
import { LogConsole } from '../components/LogConsole'
import { Icon } from '../components/Icon'
import { useToast } from '../lib/toast'

interface LogsPageProps {
  logs: LogLine[]
  live: boolean
  services: Service[]
  onToggleLive: () => void
  onClear: () => void
}

const LEVELS: LogLevel[] = ['info', 'warn', 'error', 'debug']

const LEVEL_LABEL: Record<LogLevel, string> = {
  info: 'Info',
  warn: 'Warn',
  error: 'Error',
  debug: 'Debug',
}

export function LogsPage({
  logs,
  live,
  services,
  onToggleLive,
  onClear,
}: LogsPageProps) {
  const toast = useToast()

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

  const sources = useMemo(() => {
    const map = new Map<string, number>()
    for (const line of logs) {
      map.set(line.service, (map.get(line.service) ?? 0) + 1)
    }
    return [...map.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [logs])

  const maxCount = Math.max(1, ...sources.map((source) => source.count))
  const errorRate = logs.length
    ? ((counts.error / logs.length) * 100).toFixed(1)
    : '0.0'

  return (
    <div className="page">
      <header className="page-head">
        <div className="page-heading">
          <div className="page-title-row">
            <h1>Live logs</h1>
            <span className="chip">
              <Icon name="terminal" size={12} />
              streaming
            </span>
          </div>
          <p className="page-sub">
            A single tail across {services.length} services in{' '}
            <span className="mono">production</span>. Pause anytime to inspect.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn"
            onClick={() =>
              toast({
                title: 'Log snapshot exported',
                description: `${logs.length} lines copied to your downloads.`,
                tone: 'success',
              })
            }
          >
            <Icon name="copy" size={14} />
            Export snapshot
          </button>
        </div>
      </header>

      <div className="logs-layout">
        <LogConsole
          logs={logs}
          live={live}
          onToggleLive={onToggleLive}
          onClear={onClear}
          title="Production tail"
          height={540}
        />

        <aside className="logs-aside">
          <section className="panel" aria-labelledby="signal-title">
            <div className="panel-head">
              <div className="panel-title-group">
                <h2 id="signal-title">Signal</h2>
                <p>This session · {logs.length} events</p>
              </div>
              <span
                className={`signal-chip ${Number(errorRate) > 2 ? 'is-bad' : ''}`}
              >
                {errorRate}% errors
              </span>
            </div>
            <div className="signal-body">
              {LEVELS.map((level) => {
                const percent = logs.length
                  ? (counts[level] / logs.length) * 100
                  : 0
                return (
                  <div className="signal-row" key={level}>
                    <span className={`signal-label level-${level}`}>
                      {LEVEL_LABEL[level]}
                    </span>
                    <span className="signal-track" aria-hidden="true">
                      <span
                        className={`signal-fill level-${level}`}
                        style={{ width: `${percent}%` }}
                      />
                    </span>
                    <span className="signal-count mono">{counts[level]}</span>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="panel" aria-labelledby="sources-title">
            <div className="panel-head">
              <div className="panel-title-group">
                <h2 id="sources-title">Top sources</h2>
                <p>Log volume by service</p>
              </div>
            </div>
            <div className="sources-body">
              {sources.length === 0 ? (
                <p className="drawer-empty">No traffic captured yet.</p>
              ) : (
                sources.map((source) => (
                  <div className="source-row" key={source.name}>
                    <div className="source-head">
                      <span className="mono">{source.name}</span>
                      <span className="muted mono">{source.count}</span>
                    </div>
                    <span className="source-track" aria-hidden="true">
                      <span
                        className="source-fill"
                        style={{ width: `${(source.count / maxCount) * 100}%` }}
                      />
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="panel log-tip">
            <div className="log-tip-head">
              <Icon name="sparkles" size={15} />
              <h2>Pro tip</h2>
            </div>
            <p>
              Press <kbd>/</kbd> to jump into the palette, then type a service
              name to open its health panel without losing the tail.
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
