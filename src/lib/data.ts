export type ServiceStatus = 'healthy' | 'degraded' | 'down'

export interface Service {
  id: string
  name: string
  description: string
  status: ServiceStatus
  region: string
  version: string
  latency: number
  errorRate: number
  cpu: number
  owner: string
  uptime: number
  requests: string
  endpoints: number
  trend: number[]
}

export type Range = '1h' | '24h' | '7d'

/** Small deterministic PRNG so the demo charts look identical on every reload. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a += 0x6d2b79f5
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function series(
  seed: number,
  length: number,
  base: number,
  spread: number,
): number[] {
  const random = mulberry32(seed)
  const out: number[] = []
  let value = base
  for (let i = 0; i < length; i += 1) {
    value += (random() - 0.5) * spread
    value = Math.max(base * 0.22, value)
    out.push(Math.round(value * 10) / 10)
  }
  return out
}

export const SERVICES: Service[] = [
  {
    id: 'svc_api_gateway',
    name: 'api-gateway',
    description: 'Public REST + GraphQL edge',
    status: 'healthy',
    region: 'us-east-1',
    version: 'v2.14.3',
    latency: 42,
    errorRate: 0.01,
    cpu: 38,
    owner: 'Platform',
    uptime: 99.99,
    requests: '48.2M',
    endpoints: 34,
    trend: series(11, 28, 46, 16),
  },
  {
    id: 'svc_auth',
    name: 'auth-service',
    description: 'Sessions, tokens & SSO',
    status: 'healthy',
    region: 'eu-west-1',
    version: 'v5.0.1',
    latency: 61,
    errorRate: 0.03,
    cpu: 22,
    owner: 'Identity',
    uptime: 99.98,
    requests: '12.7M',
    endpoints: 18,
    trend: series(12, 28, 40, 12),
  },
  {
    id: 'svc_payments',
    name: 'payments',
    description: 'Charges, refunds & webhooks',
    status: 'degraded',
    region: 'us-east-1',
    version: 'v3.8.0',
    latency: 312,
    errorRate: 1.2,
    cpu: 71,
    owner: 'Billing',
    uptime: 99.71,
    requests: '2.4M',
    endpoints: 21,
    trend: series(13, 28, 70, 30),
  },
  {
    id: 'svc_web',
    name: 'web-app',
    description: 'Customer dashboard (SSR)',
    status: 'healthy',
    region: 'global',
    version: 'v9.2.0',
    latency: 18,
    errorRate: 0,
    cpu: 12,
    owner: 'Growth',
    uptime: 100,
    requests: '31.9M',
    endpoints: 9,
    trend: series(14, 28, 32, 10),
  },
  {
    id: 'svc_worker',
    name: 'worker-queue',
    description: 'Background jobs & cron',
    status: 'healthy',
    region: 'us-west-2',
    version: 'v1.6.4',
    latency: 88,
    errorRate: 0.08,
    cpu: 54,
    owner: 'Platform',
    uptime: 99.95,
    requests: '8.1M',
    endpoints: 6,
    trend: series(15, 28, 54, 20),
  },
  {
    id: 'svc_search',
    name: 'search-index',
    description: 'Full-text index & query API',
    status: 'down',
    region: 'ap-south-1',
    version: 'v0.9.2',
    latency: 1204,
    errorRate: 8.4,
    cpu: 96,
    owner: 'Data',
    uptime: 96.4,
    requests: '670K',
    endpoints: 4,
    trend: series(16, 28, 82, 40),
  },
  {
    id: 'svc_notifications',
    name: 'notifications',
    description: 'Email, push & in-app delivery',
    status: 'healthy',
    region: 'us-east-1',
    version: 'v4.1.7',
    latency: 73,
    errorRate: 0.04,
    cpu: 29,
    owner: 'Growth',
    uptime: 99.97,
    requests: '5.3M',
    endpoints: 11,
    trend: series(17, 28, 44, 15),
  },
]

export const STATUS_ORDER: Record<ServiceStatus, number> = {
  down: 0,
  degraded: 1,
  healthy: 2,
}

export function statusCounts(services: Service[]): Record<ServiceStatus, number> {
  return services.reduce(
    (acc, service) => {
      acc[service.status] += 1
      return acc
    },
    { healthy: 0, degraded: 0, down: 0 } as Record<ServiceStatus, number>,
  )
}

export type DeployStatus = 'live' | 'building' | 'failed' | 'rolled-back'

export interface Deployment {
  id: string
  service: string
  env: string
  status: DeployStatus
  commit: string
  message: string
  author: string
  duration: string
  time: string
}

export const DEPLOYMENTS: Deployment[] = [
  {
    id: 'dep_9f2c1a',
    service: 'api-gateway',
    env: 'production',
    status: 'live',
    commit: 'a41f9c2',
    message: 'feat: cache upstream health probes for 5s',
    author: 'AK',
    duration: '1m 42s',
    time: '4m ago',
  },
  {
    id: 'dep_7b3d8e',
    service: 'payments',
    env: 'production',
    status: 'failed',
    commit: 'c902d17',
    message: 'fix: retry webhook delivery on 409',
    author: 'MR',
    duration: '58s',
    time: '19m ago',
  },
  {
    id: 'dep_2e8f40',
    service: 'web-app',
    env: 'production',
    status: 'live',
    commit: 'f13b8aa',
    message: 'chore: bump dashboard charts to v3',
    author: 'JL',
    duration: '2m 06s',
    time: '38m ago',
  },
  {
    id: 'dep_6a1c92',
    service: 'worker-queue',
    env: 'staging',
    status: 'building',
    commit: '0dd27b4',
    message: 'perf: batch email job payloads',
    author: 'TS',
    duration: '—',
    time: '2m ago',
  },
  {
    id: 'dep_4c7a15',
    service: 'auth-service',
    env: 'production',
    status: 'live',
    commit: '9be0f61',
    message: 'feat: rotate refresh tokens on reuse',
    author: 'AK',
    duration: '1m 11s',
    time: '1h ago',
  },
  {
    id: 'dep_0b5e73',
    service: 'search-index',
    env: 'production',
    status: 'rolled-back',
    commit: '77c1a9d',
    message: 'revert: new segment merge strategy',
    author: 'DW',
    duration: '3m 24s',
    time: '2h ago',
  },
  {
    id: 'dep_8d6f21',
    service: 'notifications',
    env: 'production',
    status: 'live',
    commit: '3aa71e0',
    message: 'fix: prune invalid push tokens nightly',
    author: 'MR',
    duration: '49s',
    time: '3h ago',
  },
  {
    id: 'dep_1f9c88',
    service: 'web-app',
    env: 'staging',
    status: 'live',
    commit: 'e5812bc',
    message: 'feat: keyboard shortcuts modal',
    author: 'JL',
    duration: '1m 38s',
    time: '4h ago',
  },
]

export type ActivityKind = 'deploy' | 'incident' | 'config' | 'member' | 'alert'

export interface ActivityItem {
  id: string
  kind: ActivityKind
  title: string
  detail: string
  time: string
}

export const ACTIVITY: ActivityItem[] = [
  {
    id: 'act_1',
    kind: 'incident',
    title: 'search-index is failing health checks',
    detail: 'ap-south-1 · 3 consecutive failures',
    time: '6m ago',
  },
  {
    id: 'act_2',
    kind: 'deploy',
    title: 'api-gateway deployed to production',
    detail: 'v2.14.3 · a41f9c2 · by Ada Kern',
    time: '12m ago',
  },
  {
    id: 'act_3',
    kind: 'alert',
    title: 'payments p95 latency crossed 300ms',
    detail: 'Alert rule: p95 > 250ms for 5m',
    time: '24m ago',
  },
  {
    id: 'act_4',
    kind: 'config',
    title: 'Feature flag enabled',
    detail: 'checkout-v2 → 25% of traffic',
    time: '41m ago',
  },
  {
    id: 'act_5',
    kind: 'deploy',
    title: 'web-app deployed to production',
    detail: 'v9.2.0 · f13b8aa · by Jules Lee',
    time: '1h ago',
  },
  {
    id: 'act_6',
    kind: 'member',
    title: 'Maya Ruiz joined the workspace',
    detail: 'Role: Responder · invited by Ada Kern',
    time: '2h ago',
  },
  {
    id: 'act_7',
    kind: 'config',
    title: 'Rate limit updated',
    detail: 'api-gateway · 10k req/min per key',
    time: '3h ago',
  },
]

export type LogLevel = 'info' | 'warn' | 'error' | 'debug'

export interface LogLine {
  id: string
  ts: number
  level: LogLevel
  service: string
  message: string
}

const SERVICE_WEIGHTS: [string, number][] = [
  ['api-gateway', 22],
  ['web-app', 18],
  ['auth-service', 15],
  ['payments', 13],
  ['worker-queue', 12],
  ['notifications', 11],
  ['search-index', 9],
]

const LOG_POOLS: Record<string, [LogLevel, string][]> = {
  'api-gateway': [
    ['info', 'GET /v1/projects 200 12ms'],
    ['info', 'POST /v1/deployments 201 84ms'],
    ['info', 'GET /v1/services?env=prod 200 19ms'],
    ['info', 'rate-limit bucket refilled key=ip:84.22.19.4'],
    ['debug', 'upstream pool selected zone=us-east-1a'],
    ['warn', 'upstream connect timeout, retrying (attempt 2)'],
    ['error', '502 upstream reset before headers path=/v1/search'],
  ],
  'web-app': [
    ['info', 'GET /dashboard 200 18ms'],
    ['info', 'GET /projects/acme/overview 200 24ms'],
    ['info', 'asset chunk dashboard.4f2a.js served from edge cache'],
    ['debug', 'hydration completed in 42ms'],
    ['debug', 'edge cache HIT region=fra1'],
    ['warn', 'slow render: /settings took 380ms'],
  ],
  'auth-service': [
    ['info', 'token introspection ok sub=usr_8f21a'],
    ['info', 'refresh token rotated sub=usr_2c90d'],
    ['info', 'session cache hit ratio 0.94'],
    ['debug', 'jwks cache refreshed keys=4'],
    ['warn', 'invalid signature rejected ip=45.12.8.90'],
    ['error', 'SSO callback failed provider=okta code=invalid_state'],
  ],
  payments: [
    ['info', 'charge.succeeded id=ch_3Nf9 amount=4900 currency=usd'],
    ['info', 'refund.created id=re_8Kd2 amount=1200'],
    ['info', 'webhook delivered endpoint=acme.io/hooks/stripe 200'],
    ['debug', 'idempotency key replayed key=ik_91ba'],
    ['warn', 'webhook retry scheduled attempt=2 endpoint=acme.io/hooks'],
    ['error', 'card_declined code=insufficient_funds id=ch_2Lm7'],
  ],
  'worker-queue': [
    ['info', 'job processed queue=emails id=job_82f1 duration=120ms'],
    ['info', 'worker heartbeat ok workers=12'],
    ['info', 'cron schedule tick queue=reports'],
    ['debug', 'job batch drained size=250'],
    ['warn', 'job retry scheduled attempt=3 queue=webhooks'],
    ['error', 'dead letter queue depth=12 queue=webhooks'],
  ],
  notifications: [
    ['info', 'email delivered provider=ses message=msg_71c2'],
    ['info', 'push notification sent devices=3 campaign=digest'],
    ['info', 'in-app notification read user=usr_1a2b'],
    ['debug', 'template compiled name=weekly-digest'],
    ['warn', 'push token invalid, pruning token=pt_90df'],
  ],
  'search-index': [
    ['info', 'query executed q="deploy" took=38ms hits=12'],
    ['debug', 'segment refresh scheduled shard=3'],
    ['warn', 'query executed q="billing" took=1204ms hits=0'],
    ['warn', 'shard allocation delayed shard=2 reason=disk_pressure'],
    ['error', 'segment merge failed shard=3 err=corrupt_index'],
    ['error', 'health check timeout endpoint=/health shard=3'],
    ['error', 'circuit breaker open upstream=search-index'],
  ],
}

function pickWeighted(random: () => number): string {
  const total = SERVICE_WEIGHTS.reduce((sum, [, weight]) => sum + weight, 0)
  let roll = random() * total
  for (const [service, weight] of SERVICE_WEIGHTS) {
    roll -= weight
    if (roll <= 0) return service
  }
  return SERVICE_WEIGHTS[0][0]
}

let logSequence = 0

export function makeLogLine(at = Date.now()): LogLine {
  const service = pickWeighted(Math.random)
  const pool = LOG_POOLS[service]
  const [level, message] = pool[Math.floor(Math.random() * pool.length)]
  logSequence += 1
  return {
    id: `log_${at.toString(36)}_${logSequence}`,
    ts: at,
    level,
    service,
    message,
  }
}

export function seedLogs(count = 44): LogLine[] {
  const now = Date.now()
  const spacing = 1800
  const start = now - count * spacing
  const lines: LogLine[] = []
  let cursor = start
  for (let i = 0; i < count; i += 1) {
    cursor += spacing * (0.35 + Math.random() * 1.4)
    lines.push(makeLogLine(Math.min(cursor, now)))
  }
  return lines
}

export function randomCommit(): string {
  return Math.random().toString(16).slice(2, 9)
}
