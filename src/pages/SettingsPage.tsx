import { useState } from 'react'
import type { Theme } from '../lib/theme'
import { copyText } from '../lib/format'
import { Icon } from '../components/Icon'
import { useToast } from '../lib/toast'

interface SettingsPageProps {
  theme: Theme
  modKey: string
  onThemeChange: (theme: Theme) => void
}

interface Preferences {
  liveTail: boolean
  desktopAlerts: boolean
  errorAlerts: boolean
  weeklyDigest: boolean
  compactLogs: boolean
}

function Toggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean
  label: string
  onChange: (next: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch-knob" aria-hidden="true" />
    </button>
  )
}

const WORKSPACE_FIELDS = [
  { label: 'Workspace name', value: 'Acme Cloud', mono: false },
  { label: 'Workspace ID', value: 'ws_acme_prod_9f2c', mono: true },
  { label: 'Primary region', value: 'us-east-1', mono: true },
  { label: 'Plan', value: 'Scale · 25 seats', mono: false },
]

export function SettingsPage({
  theme,
  modKey,
  onThemeChange,
}: SettingsPageProps) {
  const toast = useToast()
  const [prefs, setPrefs] = useState<Preferences>({
    liveTail: true,
    desktopAlerts: false,
    errorAlerts: true,
    weeklyDigest: false,
    compactLogs: true,
  })

  function update<K extends keyof Preferences>(key: K, value: boolean) {
    setPrefs((prev) => ({ ...prev, [key]: value }))
  }

  async function copyField(label: string, value: string) {
    const copied = await copyText(value)
    toast({
      title: copied ? `Copied ${label.toLowerCase()}` : 'Could not copy',
      description: value,
      tone: copied ? 'success' : 'error',
    })
  }

  return (
    <div className="page">
      <header className="page-head">
        <div className="page-heading">
          <div className="page-title-row">
            <h1>Settings</h1>
          </div>
          <p className="page-sub">
            Appearance, notifications, and workspace details for{' '}
            <span className="mono">Acme Cloud</span>.
          </p>
        </div>
      </header>

      <div className="settings-grid">
        <section className="panel settings-panel" aria-labelledby="appearance-title">
          <div className="panel-head">
            <div className="panel-title-group">
              <h2 id="appearance-title">Appearance</h2>
              <p>Relay follows your system theme by default.</p>
            </div>
          </div>
          <div className="settings-body">
            <div className="theme-options">
              {(['dark', 'light'] as Theme[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`theme-option ${theme === option ? 'is-active' : ''}`}
                  aria-pressed={theme === option}
                  onClick={() => onThemeChange(option)}
                >
                  <span className={`theme-preview preview-${option}`} aria-hidden="true">
                    <span className="preview-side" />
                    <span className="preview-main">
                      <span className="preview-bar" />
                      <span className="preview-bar short" />
                      <span className="preview-block" />
                    </span>
                  </span>
                  <span className="theme-option-label">
                    {option === 'dark' ? 'Dark' : 'Light'}
                    {theme === option && <Icon name="check" size={14} />}
                  </span>
                </button>
              ))}
            </div>
            <p className="settings-hint">
              The theme is stored locally in your browser, never on our servers.
            </p>
          </div>
        </section>

        <section className="panel settings-panel" aria-labelledby="prefs-title">
          <div className="panel-head">
            <div className="panel-title-group">
              <h2 id="prefs-title">Preferences</h2>
              <p>Fine-tune what the control room shows you.</p>
            </div>
          </div>
          <div className="settings-body settings-rows">
            <div className="setting-row">
              <div>
                <p>Live log tail</p>
                <span>Stream new events automatically while the page is open.</span>
              </div>
              <Toggle
                checked={prefs.liveTail}
                label="Live log tail"
                onChange={(next) => update('liveTail', next)}
              />
            </div>
            <div className="setting-row">
              <div>
                <p>Compact log rows</p>
                <span>Use tighter line height in the log viewer.</span>
              </div>
              <Toggle
                checked={prefs.compactLogs}
                label="Compact log rows"
                onChange={(next) => update('compactLogs', next)}
              />
            </div>
            <div className="setting-row">
              <div>
                <p>Error alerts</p>
                <span>Notify when an error rate crosses its threshold.</span>
              </div>
              <Toggle
                checked={prefs.errorAlerts}
                label="Error alerts"
                onChange={(next) => update('errorAlerts', next)}
              />
            </div>
            <div className="setting-row">
              <div>
                <p>Desktop notifications</p>
                <span>Show native notifications for deploys and incidents.</span>
              </div>
              <Toggle
                checked={prefs.desktopAlerts}
                label="Desktop notifications"
                onChange={(next) => {
                  update('desktopAlerts', next)
                  toast({
                    title: next
                      ? 'Desktop notifications enabled'
                      : 'Desktop notifications muted',
                    tone: 'info',
                  })
                }}
              />
            </div>
            <div className="setting-row">
              <div>
                <p>Weekly digest</p>
                <span>Email a summary of uptime, deploys, and incidents.</span>
              </div>
              <Toggle
                checked={prefs.weeklyDigest}
                label="Weekly digest"
                onChange={(next) => update('weeklyDigest', next)}
              />
            </div>
          </div>
        </section>

        <section className="panel settings-panel" aria-labelledby="workspace-title">
          <div className="panel-head">
            <div className="panel-title-group">
              <h2 id="workspace-title">Workspace</h2>
              <p>Read-only in this open-source demo.</p>
            </div>
          </div>
          <div className="settings-body settings-rows">
            {WORKSPACE_FIELDS.map((field) => (
              <div className="field-row" key={field.label}>
                <div>
                  <span className="field-label">{field.label}</span>
                  <span className={`field-value ${field.mono ? 'mono' : ''}`}>
                    {field.value}
                  </span>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => copyField(field.label, field.value)}
                  aria-label={`Copy ${field.label}`}
                >
                  <Icon name="copy" size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="panel settings-panel" aria-labelledby="shortcuts-title">
          <div className="panel-head">
            <div className="panel-title-group">
              <h2 id="shortcuts-title">Keyboard shortcuts</h2>
              <p>Built for people who would rather not touch the mouse.</p>
            </div>
          </div>
          <div className="settings-body settings-rows">
            {[
              { label: 'Open command palette', keys: [modKey, 'K'] },
              { label: 'Close palette or panel', keys: ['Esc'] },
              { label: 'Move through results', keys: ['↑', '↓'] },
              { label: 'Run selected command', keys: ['↵'] },
              { label: 'Focus palette quick-search', keys: ['/'] },
            ].map((shortcut) => (
              <div className="shortcut-row" key={shortcut.label}>
                <span>{shortcut.label}</span>
                <span className="kbd-group">
                  {shortcut.keys.map((key) => (
                    <kbd key={key}>{key}</kbd>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section
          className="panel settings-panel danger-panel"
          aria-labelledby="danger-title"
        >
          <div className="panel-head">
            <div className="panel-title-group">
              <h2 id="danger-title">Danger zone</h2>
              <p>These actions affect the whole workspace.</p>
            </div>
          </div>
          <div className="settings-body danger-rows">
            <div className="setting-row">
              <div>
                <p>Reset demo data</p>
                <span>Restore the sample services, deploys, and logs.</span>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  toast({
                    title: 'Demo data reset',
                    description: 'Sample services and logs were restored.',
                    tone: 'success',
                  })
                }
              >
                Reset
              </button>
            </div>
            <div className="setting-row">
              <div>
                <p>Delete workspace</p>
                <span>Permanently remove Acme Cloud and all of its history.</span>
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() =>
                  toast({
                    title: 'Deletion is disabled',
                    description: 'This is a demo workspace — nothing was removed.',
                    tone: 'error',
                  })
                }
              >
                <Icon name="trash" size={13} />
                Delete
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
