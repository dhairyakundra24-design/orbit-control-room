import { Icon } from './Icon'
import { NAV_GROUPS } from '../lib/navigation'
import type { View } from '../lib/navigation'

interface SidebarProps {
  view: View
  collapsed: boolean
  errorCount: number
  attentionCount: number
  modKey: string
  onNavigate: (view: View) => void
  onToggleCollapse: () => void
  onOpenPalette: () => void
}

export function Sidebar({
  view,
  collapsed,
  errorCount,
  attentionCount,
  modKey,
  onNavigate,
  onToggleCollapse,
  onOpenPalette,
}: SidebarProps) {
  return (
    <aside
      className={`sidebar ${collapsed ? 'is-collapsed' : ''}`}
      aria-label="Primary"
    >
      <div className="sidebar-brand">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="26" height="26">
            <rect width="64" height="64" rx="14" fill="var(--accent-weak)" />
            <ellipse
              cx="32"
              cy="32"
              rx="18"
              ry="8.5"
              transform="rotate(-30 32 32)"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3.6"
            />
            <circle cx="32" cy="32" r="5" fill="var(--accent)" />
            <circle cx="47.6" cy="23" r="3.4" fill="var(--accent)" />
          </svg>
        </span>
        <span className="brand-text">
          <span className="brand-name">Orbit</span>
          <span className="brand-version">v0.1</span>
        </span>
      </div>

      <button
        type="button"
        className="sidebar-collapse"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <Icon name="sidebar" size={15} />
      </button>

      <div className="workspace-card" aria-label="Current workspace">
        <span className="ws-avatar" aria-hidden="true">
          AC
        </span>
        <span className="ws-text">
          <span className="ws-name">Acme Cloud</span>
          <span className="ws-env">
            <i className="dot ok" aria-hidden="true" />
            production
          </span>
        </span>
      </div>

      <nav className="sidebar-nav">
        {NAV_GROUPS.map((group) => (
          <div className="nav-group" key={group.label}>
            <p className="nav-label">{group.label}</p>
            <ul>
              {group.items.map((item) => {
                const badge =
                  item.id === 'logs' && errorCount > 0
                    ? String(errorCount)
                    : item.badge
                const active = view === item.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`nav-item ${active ? 'is-active' : ''}`}
                      onClick={() => onNavigate(item.id)}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon name={item.icon} size={17} />
                      <span className="nav-text">{item.label}</span>
                      {badge && (
                        <span
                          className={`nav-badge ${
                            item.id === 'logs' ? 'is-warn' : ''
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="sidebar-spacer" />

      <button
        type="button"
        className="palette-hint"
        onClick={onOpenPalette}
        title="Open command palette"
      >
        <span className="palette-hint-left">
          <Icon name="search" size={15} />
          <span>Quick switch</span>
        </span>
        <kbd>
          {modKey}
          {modKey === 'Ctrl' ? '+' : ''}K
        </kbd>
      </button>

      <div className="sidebar-foot">
        <span className="status-line">
          <i
            className={`dot ${attentionCount > 0 ? 'warn' : 'ok'}`}
            aria-hidden="true"
          />
          {attentionCount > 0
            ? `${attentionCount} service${attentionCount > 1 ? 's' : ''} need attention`
            : 'All systems operational'}
        </span>
        <span className="version-line">Orbit v0.1.0 · MIT licensed</span>
      </div>
    </aside>
  )
}
