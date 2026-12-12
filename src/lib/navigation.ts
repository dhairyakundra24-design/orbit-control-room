import type { IconName } from '../components/Icon'

export type View = 'overview' | 'services' | 'deployments' | 'logs' | 'settings'

export interface NavItem {
  id: View
  label: string
  icon: IconName
  badge?: string
}

export const VIEW_TITLES: Record<View, string> = {
  overview: 'Overview',
  services: 'Services',
  deployments: 'Deployments',
  logs: 'Logs',
  settings: 'Settings',
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Monitor',
    items: [
      { id: 'overview', label: 'Overview', icon: 'grid' },
      { id: 'services', label: 'Services', icon: 'box' },
      { id: 'deployments', label: 'Deployments', icon: 'rocket' },
      { id: 'logs', label: 'Live logs', icon: 'terminal', badge: '3' },
    ],
  },
  {
    label: 'Workspace',
    items: [{ id: 'settings', label: 'Settings', icon: 'sliders' }],
  },
]
