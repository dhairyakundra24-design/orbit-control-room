import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Service } from '../lib/data'
import type { View } from '../lib/navigation'
import { NAV_GROUPS } from '../lib/navigation'
import type { Theme } from '../lib/theme'
import { Icon } from './Icon'
import type { IconName } from './Icon'

interface Command {
  id: string
  label: string
  hint?: string
  group: 'Navigate' | 'Actions' | 'Services'
  icon: IconName
  keywords?: string
  run: () => void
}

interface CommandPaletteProps {
  open: boolean
  theme: Theme
  services: Service[]
  onClose: () => void
  onNavigate: (view: View) => void
  onOpenService: (service: Service) => void
  onToggleTheme: () => void
  onCopy: (label: string, value: string) => void
}

const GROUP_ORDER: Command['group'][] = ['Navigate', 'Actions', 'Services']

type PaletteDialogProps = Omit<CommandPaletteProps, 'open'>

export function CommandPalette(props: CommandPaletteProps) {
  if (!props.open) return null
  return <PaletteDialog {...props} />
}

function PaletteDialog({
  theme,
  services,
  onClose,
  onNavigate,
  onOpenService,
  onToggleTheme,
  onCopy,
}: PaletteDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const commands = useMemo<Command[]>(() => {
    const navigate = NAV_GROUPS.flatMap((group) =>
      group.items.map<Command>((item) => ({
        id: `nav-${item.id}`,
        label: item.label,
        hint: `Go to ${item.label.toLowerCase()}`,
        group: 'Navigate',
        icon: item.icon,
        keywords: 'page view jump',
        run: () => onNavigate(item.id),
      })),
    )

    const actions: Command[] = [
      {
        id: 'theme',
        label:
          theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
        hint: 'Appearance',
        group: 'Actions',
        icon: theme === 'dark' ? 'sun' : 'moon',
        keywords: 'appearance color mode dark light',
        run: onToggleTheme,
      },
      {
        id: 'copy-workspace',
        label: 'Copy workspace ID',
        hint: 'ws_acme_prod_9f2c',
        group: 'Actions',
        icon: 'copy',
        keywords: 'clipboard id acme',
        run: () => onCopy('Workspace ID', 'ws_acme_prod_9f2c'),
      },
      {
        id: 'copy-command',
        label: 'Copy clone command',
        hint: 'git clone orbit-control-room',
        group: 'Actions',
        icon: 'terminal',
        keywords: 'git clone repository download',
        run: () => onCopy('Clone command', 'git clone https://github.com/dhairyakundra24-design/orbit-control-room.git'),
      },
    ]

    const serviceCommands = services.map<Command>((service) => ({
      id: `svc-${service.id}`,
      label: service.name,
      hint: `${service.region} · ${service.status}`,
      group: 'Services',
      icon: 'box',
      keywords: `${service.description} ${service.region} ${service.status}`,
      run: () => onOpenService(service),
    }))

    return [...navigate, ...actions, ...serviceCommands]
  }, [onNavigate, onOpenService, onToggleTheme, onCopy, services, theme])

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return GROUP_ORDER.map((label) => ({
      label,
      commands: commands.filter((command) => {
        if (command.group !== label) return false
        if (!needle) return true
        return `${command.label} ${command.hint ?? ''} ${command.keywords ?? ''}`
          .toLowerCase()
          .includes(needle)
      }),
    })).filter((group) => group.commands.length > 0)
  }, [commands, query])

  const flat = useMemo(
    () => groups.flatMap((group) => group.commands),
    [groups],
  )

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus())
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    const element = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    )
    element?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function runCommand(command: Command | undefined) {
    if (!command) return
    command.run()
    onClose()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => (flat.length ? (index + 1) % flat.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) =>
        flat.length ? (index - 1 + flat.length) % flat.length : 0,
      )
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActive(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActive(Math.max(0, flat.length - 1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      runCommand(flat[active])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    }
  }

  return (
    <div
      className="palette-overlay"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="palette-input-row">
          <Icon name="search" size={17} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search pages, services, actions…"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-autocomplete="list"
            aria-activedescendant={
              flat[active] ? `palette-option-${flat[active].id}` : undefined
            }
            aria-label="Search commands"
            spellCheck={false}
          />
          <kbd>esc</kbd>
        </div>

        <div className="palette-list" id="palette-list" role="listbox" ref={listRef}>
          {flat.length === 0 ? (
            <div className="palette-empty">
              <Icon name="search" size={20} />
              <p>No results for “{query}”</p>
              <span>Try “logs”, “theme”, or a service name.</span>
            </div>
          ) : (
            groups.map((group) => (
              <div className="palette-group" key={group.label}>
                <p className="palette-group-label">{group.label}</p>
                {group.commands.map((command) => {
                  const index = flat.indexOf(command)
                  return (
                    <button
                      key={command.id}
                      type="button"
                      id={`palette-option-${command.id}`}
                      role="option"
                      aria-selected={index === active}
                      data-index={index}
                      className={`palette-item ${index === active ? 'is-active' : ''}`}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => runCommand(command)}
                    >
                      <span className="palette-icon" aria-hidden="true">
                        <Icon name={command.icon} size={15} />
                      </span>
                      <span className="palette-label">{command.label}</span>
                      {command.hint && (
                        <span className="palette-hint-text">{command.hint}</span>
                      )}
                      {index === active && (
                        <kbd className="palette-enter">↵</kbd>
                      )}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>

        <div className="palette-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> navigate
          </span>
          <span>
            <kbd>↵</kbd> select
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
          <span className="palette-brand">
            <Icon name="command" size={12} /> Orbit
          </span>
        </div>
      </div>
    </div>
  )
}
