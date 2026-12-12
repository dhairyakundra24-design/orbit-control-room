import { Icon } from './Icon'
import type { IconName } from './Icon'
import { Sparkline } from './Sparkline'

interface MetricCardProps {
  label: string
  value: string
  delta: string
  direction: 'up' | 'down'
  positive: boolean
  data: number[]
  icon: IconName
  color: string
  footnote?: string
}

export function MetricCard({
  label,
  value,
  delta,
  direction,
  positive,
  data,
  icon,
  color,
  footnote,
}: MetricCardProps) {
  return (
    <article className="metric-card">
      <header className="metric-head">
        <span className="metric-label">{label}</span>
        <span className="metric-icon" style={{ color }} aria-hidden="true">
          <Icon name={icon} size={15} />
        </span>
      </header>
      <div className="metric-value">{value}</div>
      <footer className="metric-foot">
        <span className={`delta ${positive ? 'positive' : 'negative'}`}>
          <Icon
            name={direction === 'up' ? 'arrowUpRight' : 'arrowDownRight'}
            size={12}
          />
          {delta}
        </span>
        {footnote && <span className="metric-footnote">{footnote}</span>}
        <Sparkline
          className="metric-spark"
          data={data}
          width={92}
          height={34}
          stroke={color}
        />
      </footer>
    </article>
  )
}
