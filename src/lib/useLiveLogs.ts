import { useCallback, useEffect, useState } from 'react'
import type { LogLine } from './data'
import { makeLogLine, seedLogs } from './data'

export function useLiveLogs(initialCount = 44) {
  const [logs, setLogs] = useState<LogLine[]>(() => seedLogs(initialCount))
  const [live, setLive] = useState(true)

  useEffect(() => {
    if (!live) return
    const timer = window.setInterval(() => {
      setLogs((prev) => [...prev.slice(-239), makeLogLine()])
    }, 1400)
    return () => window.clearInterval(timer)
  }, [live])

  const clear = useCallback(() => setLogs([]), [])
  const toggleLive = useCallback(() => setLive((prev) => !prev), [])

  return { logs, live, setLive, toggleLive, clear }
}
