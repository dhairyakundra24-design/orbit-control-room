import { useEffect, useMemo, useRef, useState } from 'react'
import type { DeployStatus, Deployment } from '../lib/data'
import { DEPLOYMENTS, randomCommit } from '../lib/data'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/Icon'
import { useToast } from '../lib/toast'

type Filter = 'all' | DeployStatus

const STATUS_META: Record<
  DeployStatus,
  { icon: IconName; label: string }
> = {
  live: { icon: 'check', label: 'Live' },
  building: { icon: 'refresh', label: 'Building' },
  failed: { icon: 'x', label: 'Failed' },
  'rolled-back': { icon: 'arrowLeft', label: 'Rolled back' },
}

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live' },
  { id: 'building', label: 'Building' },
  { id: 'failed', label: 'Failed' },
  { id: 'rolled-back', label: 'Rolled back' },
]

export function DeploymentsPage() {
  const toast = useToast()
  const [deployments, setDeployments] = useState<Deployment[]>(DEPLOYMENTS)
  const [filter, setFilter] = useState<Filter>('all')
  const timersRef = useRef<number[]>([])

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
    },
    [],
  )

  const counts = useMemo(() => {
    const result: Record<DeployStatus, number> = {
      live: 0,
      building: 0,
      failed: 0,
      'rolled-back': 0,
    }
    for (const deploy of deployments) result[deploy.status] += 1
    return result
  }, [deployments])

  const visible = useMemo(
    () =>
      filter === 'all'
        ? deployments
        : deployments.filter((deploy) => deploy.status === filter),
    [deployments, filter],
  )

  function startDeployment() {
    const id = `dep_${randomCommit()}`
    const draft: Deployment = {
      id,
      service: 'api-gateway',
      env: 'production',
      status: 'building',
      commit: randomCommit(),
      message: 'chore: trigger deployment from Relay dashboard',
      author: 'AK',
      duration: '—',
      time: 'just now',
    }
    setDeployments((prev) => [draft, ...prev])
    toast({
      title: 'Deployment queued',
      description: 'api-gateway · production',
      tone: 'info',
    })

    const timer = window.setTimeout(() => {
      setDeployments((prev) =>
        prev.map((deploy) =>
          deploy.id === id
            ? { ...deploy, status: 'live', duration: '1m 08s' }
            : deploy,
        ),
      )
      toast({
        title: 'Deployment is live',
        description: `api-gateway · ${draft.commit}`,
        tone: 'success',
      })
    }, 4200)
    timersRef.current.push(timer)
  }

  function rollback(deploy: Deployment) {
    setDeployments((prev) =>
      prev.map((item) =>
        item.id === deploy.id ? { ...item, status: 'rolled-back' } : item,
      ),
    )
    toast({
      title: 'Rollback started',
      description: `${deploy.service} · ${deploy.commit}`,
      tone: 'info',
    })
  }

  return (
    <div className="page">
      <header className="page-head">
        <div className="page-heading">
          <div className="page-title-row">
            <h1>Deployments</h1>
            {counts.building > 0 && (
              <span className="live-badge">
                <i aria-hidden="true" />
                {counts.building} in flight
              </span>
            )}
          </div>
          <p className="page-sub">
            Every build, who shipped it, and how long it took.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn"
            onClick={() =>
              toast({
                title: 'Release notes copied',
                description: 'Latest tagged release: v2.14.3',
                tone: 'success',
              })
            }
          >
            <Icon name="copy" size={14} />
            Release notes
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={startDeployment}
          >
            <Icon name="rocket" size={14} />
            Deploy api-gateway
          </button>
        </div>
      </header>

      <section className="summary-strip" aria-label="Deployment summary">
        <div>
          <span>Deploys today</span>
          <strong>14</strong>
        </div>
        <div>
          <span>Success rate</span>
          <strong className="text-ok">96.4%</strong>
        </div>
        <div>
          <span>Median build</span>
          <strong className="mono">2m 41s</strong>
        </div>
        <div>
          <span>Active now</span>
          <strong className="text-info">{counts.building}</strong>
        </div>
      </section>

      <section className="panel" aria-labelledby="deploy-list-title">
        <div className="panel-head panel-head-wrap">
          <div className="panel-title-group">
            <h2 id="deploy-list-title">Recent deployments</h2>
            <p>Production and staging · last 24 hours</p>
          </div>
          <div className="segmented" role="group" aria-label="Filter deployments">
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
                  ? deployments.length
                  : counts[option.id]}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="empty-state">
            <Icon name="rocket" size={22} />
            <h3>No {filter} deployments</h3>
            <p>Everything in this state has been cleaned up.</p>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setFilter('all')}
            >
              Show all deployments
            </button>
          </div>
        ) : (
          <ul className="deploy-list">
            {visible.map((deploy) => {
              const meta = STATUS_META[deploy.status]
              return (
                <li key={deploy.id} className="deploy-row">
                  <span
                    className={`deploy-status-icon deploy-${deploy.status}`}
                    aria-hidden="true"
                  >
                    <Icon
                      name={meta.icon}
                      size={14}
                      className={deploy.status === 'building' ? 'spin' : ''}
                    />
                  </span>

                  <div className="deploy-main">
                    <p>
                      <strong>{deploy.service}</strong>
                      <span className="deploy-message">{deploy.message}</span>
                    </p>
                    <div className="deploy-meta">
                      <span
                        className={`env-chip small ${
                          deploy.env === 'production' ? 'is-prod' : ''
                        }`}
                      >
                        {deploy.env}
                      </span>
                      <code>{deploy.commit}</code>
                      <span>{deploy.time}</span>
                    </div>
                  </div>

                  <span className={`deploy-state deploy-${deploy.status}`}>
                    {meta.label}
                  </span>

                  <span className="deploy-avatar" title={`Shipped by ${deploy.author}`}>
                    {deploy.author}
                  </span>

                  <span className="deploy-duration mono">{deploy.duration}</span>

                  <span className="deploy-action">
                    {deploy.status === 'failed' && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => rollback(deploy)}
                      >
                        Roll back
                      </button>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
