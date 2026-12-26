import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Range, Service } from './lib/data'
import { SERVICES } from './lib/data'
import type { View } from './lib/navigation'
import { VIEW_TITLES } from './lib/navigation'
import type { Theme } from './lib/theme'
import { applyTheme, getInitialTheme } from './lib/theme'
import { useLiveLogs } from './lib/useLiveLogs'
import { useInstallPrompt } from './lib/useInstallPrompt'
import { copyText } from './lib/format'
import { Sidebar } from './components/Sidebar'
import { Topbar } from './components/Topbar'
import { CommandPalette } from './components/CommandPalette'
import { ServiceDrawer } from './components/ServiceDrawer'
import { useToast } from './lib/toast'
import { Overview } from './pages/Overview'
import { ServicesPage } from './pages/ServicesPage'
import { DeploymentsPage } from './pages/DeploymentsPage'
import { LogsPage } from './pages/LogsPage'
import { SettingsPage } from './pages/SettingsPage'

export default function App() {
  const toast = useToast()
  const [view, setView] = useState<View>('overview')
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [range, setRange] = useState<Range>('24h')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [modKey] = useState(() =>
    /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl',
  )
  const { logs, live, toggleLive, clear } = useLiveLogs()
  const { installed, install } = useInstallPrompt()
  const errorCount = logs.filter((line) => line.level === 'error').length
  const attentionCount = SERVICES.filter(
    (service) => service.status !== 'healthy',
  ).length

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    document.title = `Orbit · ${VIEW_TITLES[view]}`
  }, [view])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((prev) => !prev)
        return
      }
      if (event.key === '/' && !typing) {
        event.preventDefault()
        setPaletteOpen(true)
        return
      }
      if (event.key === 'Escape') {
        setPaletteOpen(false)
        setSelectedService(null)
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const navigate = useCallback((next: View) => {
    setView(next)
    setSelectedService(null)
    setPaletteOpen(false)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const toggleSidebar = useCallback(() => {
    if (window.matchMedia('(max-width: 960px)').matches) {
      setMobileOpen((prev) => !prev)
    } else {
      setCollapsed((prev) => !prev)
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const handleCopy = useCallback(
    async (label: string, value: string) => {
      const copied = await copyText(value)
      toast({
        title: copied ? 'Copied to clipboard' : 'Could not copy',
        description: label,
        tone: copied ? 'success' : 'error',
      })
    },
    [toast],
  )

  const notify = useCallback(() => {
    toast({
      title: 'You’re all caught up',
      description: 'No new incidents or mentions since your last visit.',
      tone: 'info',
    })
  }, [toast])

  const showProfile = useCallback(() => {
    toast({
      title: 'Signed in as ada@acme.dev',
      description: 'Workspace admin · Acme Cloud',
      tone: 'info',
    })
  }, [toast])

  const handleInstall = useCallback(async () => {
    const result = await install()
    if (result === 'accepted') {
      toast({
        title: 'Orbit installed',
        description: 'Launch it from your home screen.',
        tone: 'success',
      })
    } else if (result === 'manual') {
      const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent)
      toast({
        title: 'Install Orbit on your phone',
        description: ios
          ? 'In Safari: tap Share, then Add to Home Screen.'
          : 'In Chrome: tap the menu, then Install app or Add to Home Screen.',
        tone: 'info',
      })
    }
  }, [install, toast])

  let content: ReactNode
  switch (view) {
    case 'services':
      content = (
        <ServicesPage services={SERVICES} onSelectService={setSelectedService} />
      )
      break
    case 'deployments':
      content = <DeploymentsPage />
      break
    case 'logs':
      content = (
        <LogsPage
          logs={logs}
          live={live}
          services={SERVICES}
          onToggleLive={toggleLive}
          onClear={clear}
        />
      )
      break
    case 'settings':
      content = (
        <SettingsPage
          theme={theme}
          modKey={modKey}
          onThemeChange={setTheme}
        />
      )
      break
    default:
      content = (
        <Overview
          services={SERVICES}
          logs={logs}
          live={live}
          range={range}
          onRangeChange={setRange}
          onToggleLive={toggleLive}
          onClearLogs={clear}
          onSelectService={setSelectedService}
          onNavigate={navigate}
        />
      )
  }

  return (
    <div
      className={`app ${collapsed ? 'is-collapsed' : ''} ${
        mobileOpen ? 'sidebar-open' : ''
      }`}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Sidebar
        view={view}
        collapsed={collapsed}
        errorCount={errorCount}
        attentionCount={attentionCount}
        modKey={modKey}
        onNavigate={navigate}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      {mobileOpen && (
        <button
          type="button"
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="main">
        <Topbar
          view={view}
          modKey={modKey}
          theme={theme}
          attentionCount={attentionCount}
          installed={installed}
          onToggleSidebar={toggleSidebar}
          onOpenPalette={() => setPaletteOpen(true)}
          onToggleTheme={toggleTheme}
          onInstall={handleInstall}
          onNotify={notify}
          onProfile={showProfile}
        />
        <main className="content" id="main">
          {content}
        </main>
      </div>

      <ServiceDrawer
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onViewLogs={() => navigate('logs')}
      />

      <CommandPalette
        open={paletteOpen}
        theme={theme}
        services={SERVICES}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
        onOpenService={setSelectedService}
        onToggleTheme={toggleTheme}
        onCopy={handleCopy}
      />
    </div>
  )
}
