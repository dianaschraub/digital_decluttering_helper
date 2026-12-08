import type { Area, StockMeasurement } from '../types'

export const MAX_STOCK_MEASUREMENTS = 4000

/** Der vollständige Messpunkt dient als Versionsprüfung, damit eine veraltete Ansicht keine Korrektur löscht. */
export function stockKey(item: StockMeasurement) {
  return JSON.stringify([item.sessionId ?? null, item.recordedAt ?? item.date, item.unit, item.value])
}

export function stockSeries(area: Area, kind: 'count' | 'storage', months = 0, now = Date.now()) {
  const cutoff = new Date(now)
  cutoff.setUTCMonth(cutoff.getUTCMonth() - months)
  return (area.stock ?? []).filter((item) => (item.unit === 'count') === (kind === 'count'))
    .map((item) => ({
      item,
      timestamp: Date.parse(item.recordedAt ?? `${item.date}T12:00:00Z`),
      value: item.unit === 'MB' ? item.value / 1000 : item.value,
      key: stockKey(item),
    }))
    .filter((point) => Number.isFinite(point.timestamp) && Number.isFinite(point.value) && point.value >= 0 && (!months || point.timestamp >= cutoff.getTime()))
    .sort((a, b) => a.timestamp - b.timestamp)
}
