import type { AppData } from '../types'
import { stockKey } from './stockHistory'

export function deleteSession(data: AppData, sessionId: string) {
  const session = data.sessions.find((item) => item.id === sessionId)
  if (!session) throw new Error('Diese Sitzung wurde nicht gefunden.')
  const sameArea = data.sessions.filter((item) => item.area_id === session.area_id)
  const latest = sameArea.reduce((best, item) => item.finished_at >= best.finished_at ? item : best)
  data.sessions = data.sessions.filter((item) => item.id !== sessionId)
  for (const area of data.settings?.areas ?? []) area.stock = (area.stock ?? []).filter((item) => item.sessionId !== sessionId)
  if (latest.id === sessionId) {
    const remaining = sameArea.filter((item) => item.id !== sessionId)
    const previous = remaining.length ? remaining.reduce((best, item) => item.finished_at >= best.finished_at ? item : best) : null
    const old = data.progress.find((item) => item.area_id === session.area_id)
    data.progress = data.progress.filter((item) => item.area_id !== session.area_id)
    if (previous) data.progress.push({
      id: old?.id ?? `${previous.id}-progress`, user_id: previous.user_id, area_id: previous.area_id,
      progress_type: previous.progress_type, progress_value: previous.progress_value,
      note: previous.note ?? null, updated_at: previous.finished_at,
    })
  }
  return { sessionId, progress: data.progress, settings: data.settings }
}

export function deleteStockMeasurement(data: AppData, areaId: string, key: string) {
  const area = data.settings?.areas.find((item) => item.id === areaId)
  const index = area?.stock?.findIndex((item) => stockKey(item) === key) ?? -1
  if (!area?.stock || index < 0) throw new Error('Dieser Messwert wurde geändert oder bereits gelöscht. Bitte lade die Ansicht neu.')
  const [removed] = area.stock.splice(index, 1)
  const session = removed.sessionId ? data.sessions.find((item) => item.id === removed.sessionId && item.area_id === areaId) : undefined
  // Auch die Quelle korrigieren, damit Bearbeiten den gelöschten Wert nicht wiederherstellt.
  if (session) {
    if (removed.unit === 'count') session.remaining_count = null
    else session.remaining_storage = null
  }
  return { settings: data.settings, session: session ?? null }
}
