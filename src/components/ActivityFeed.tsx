import type { ActivityItem, ActivityKind } from '../lib/data'
import { ACTIVITY } from '../lib/data'
import { Icon } from './Icon'
import type { IconName } from './Icon'

const KIND_META: Record<ActivityKind, { icon: IconName; tone: string }> = {
  deploy: { icon: 'rocket', tone: 'accent' },
  incident: { icon: 'alert', tone: 'err' },
  alert: { icon: 'zap', tone: 'warn' },
  config: { icon: 'sliders', tone: 'info' },
  member: { icon: 'users', tone: 'violet' },
}

interface ActivityFeedProps {
  items?: ActivityItem[]
  onViewAll?: () => void
}

export function ActivityFeed({ items = ACTIVITY, onViewAll }: ActivityFeedProps) {
  return (
    <section className="panel activity-panel" aria-labelledby="activity-title">
      <div className="panel-head">
        <div className="panel-title-group">
          <h2 id="activity-title">Activity</h2>
          <p>Workspace events · last 3 hours</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onViewAll}
        >
          View all
          <Icon name="chevronRight" size={13} />
        </button>
      </div>
      <ol className="activity-list">
        {items.slice(0, 7).map((item) => {
          const meta = KIND_META[item.kind]
          return (
            <li key={item.id} className="activity-item">
              <span
                className={`activity-icon tone-${meta.tone}`}
                aria-hidden="true"
              >
                <Icon name={meta.icon} size={13} />
              </span>
              <div className="activity-copy">
                <p>{item.title}</p>
                <span>{item.detail}</span>
              </div>
              <time className="activity-time">{item.time}</time>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
