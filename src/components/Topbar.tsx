import { Icon } from './Icon'
import type { View } from '../lib/navigation'
import { VIEW_TITLES } from '../lib/navigation'
import type { Theme } from '../lib/theme'

interface TopbarProps {
  view: View
  modKey: string
  theme: Theme
  attentionCount: number
  installed: boolean
  onToggleSidebar: () => void
  onOpenPalette: () => void
  onToggleTheme: () => void
  onInstall: () => void
  onNotify: () => void
  onProfile: () => void
}

export function Topbar({
  view,
  modKey,
  theme,
  attentionCount,
  installed,
  onToggleSidebar,
  onOpenPalette,
  onToggleTheme,
  onInstall,
  onNotify,
  onProfile,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          <Icon name="sidebar" size={17} />
        </button>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <span className="crumb-muted">production</span>
          <Icon name="chevronRight" size={13} />
          <strong>{VIEW_TITLES[view]}</strong>
        </nav>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="search-trigger"
          onClick={onOpenPalette}
          aria-label="Search or jump to"
        >
          <Icon name="search" size={15} />
          <span className="search-trigger-text">Search or jump to…</span>
          <kbd>
            {modKey}
            {modKey === 'Ctrl' ? '+' : ''}K
          </kbd>
        </button>

        <button
          type="button"
          className="status-chip"
          onClick={onNotify}
          title="Open status page"
        >
          <i
            className={`dot ${attentionCount > 0 ? 'warn' : 'ok pulse'}`}
            aria-hidden="true"
          />
          <span>{attentionCount > 0 ? '1 incident' : 'Operational'}</span>
        </button>

        {!installed && (
          <button
            type="button"
            className="icon-btn"
            onClick={onInstall}
            aria-label="Install Orbit on your phone"
            title="Install Orbit on your phone"
          >
            <Icon name="download" size={17} />
          </button>
        )}

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
        </button>

        <button
          type="button"
          className="icon-btn has-dot"
          onClick={onNotify}
          aria-label="Notifications"
          title="Notifications"
        >
          <Icon name="bell" size={17} />
          <span className="unread-dot" aria-hidden="true" />
        </button>

        <button
          type="button"
          className="avatar"
          onClick={onProfile}
          aria-label="Account menu for Ada Kern"
          title="Ada Kern"
        >
          AK
        </button>
      </div>
    </header>
  )
}
