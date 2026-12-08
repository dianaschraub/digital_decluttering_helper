import { useId, useState } from 'react'
import type { Area } from '../types'
import { stockSeries } from '../lib/stockHistory'
import { stockCountLabel } from '../lib/stock'

const number = (value: number) => value.toLocaleString('de-DE', { maximumSignificantDigits: 10 })
const date = (timestamp: number) => new Date(timestamp).toLocaleDateString('de-DE')

export function StockHistoryDetails({ area }: { area: Area }) {
  const [open, setOpen] = useState(false)
  return <details className="stock-details stock-history" onToggle={(event) => setOpen(event.currentTarget.open)}><summary>Verlauf ansehen · Anzahl & GB</summary>{open && <StockHistoryChart area={area} />}</details>
}

export function StockHistoryChart({ area }: { area: Area }) {
  const id = useId()
  const [kind, setKind] = useState<'count' | 'storage'>(area.stock?.some((item) => item.unit === 'count') ? 'count' : 'storage')
  const [months, setMonths] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const points = stockSeries(area, kind, months)
  const unit = kind === 'count' ? stockCountLabel(area) : 'GB'
  const first = points[0], last = points.at(-1)
  const active = points.find((point) => point.key === selected) ?? last
  const maxY = Math.max(1, ...points.map((point) => point.value))
  const minTime = first?.timestamp ?? 0, span = (last?.timestamp ?? 0) - minTime
  const x = (time: number) => span ? 72 + (time - minTime) / span * 530 : 337
  const y = (value: number) => 205 - value / maxY * 160
  return <section className="stock-history-chart" aria-label={`Bestandsverlauf ${area.title} ${area.subtitle}`}>
    <h3>{area.title} · {area.subtitle}</h3>
    <div className="stock-chart-controls">
      <label>Messgröße<select aria-label={`Messgröße ${area.id}`} value={kind} onChange={(event) => { setKind(event.target.value as 'count' | 'storage'); setSelected(null) }}><option value="count">Anzahl</option><option value="storage">Speicher in GB</option></select></label>
      <label>Zeitraum<select aria-label={`Zeitraum ${area.id}`} value={months} onChange={(event) => { setMonths(Number(event.target.value)); setSelected(null) }}><option value="3">Letzte 3 Monate</option><option value="12">Letztes Jahr</option><option value="0">Gesamter Verlauf</option></select></label>
    </div>
    {!points.length ? <p className="muted">Für diese Messgröße und diesen Zeitraum sind noch keine Werte gespeichert.</p> : <>
      <p className="stock-chart-summary"><strong>{number(last!.value)} {unit}</strong> zuletzt{points.length > 1 && <> · {last!.value - first.value > 0 ? '+' : ''}{number(last!.value - first.value)} {unit} seit {date(first.timestamp)}</>}</p>
      <svg viewBox="0 0 640 260" className="stock-chart-svg" role="group" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}>
        <title id={`${id}-title`}>{unit} über die Zeit · {area.title} · {area.subtitle}</title>
        <desc id={`${id}-description`}>{points.length} gespeicherte Messpunkte von {date(first.timestamp)} bis {date(last!.timestamp)}. Punkte antippen oder per Tastatur auswählen. Alle Werte stehen auch in der Tabelle darunter.</desc>
        {[0, 0.5, 1].map((fraction) => <g key={fraction}><line x1="72" x2="602" y1={y(maxY * fraction)} y2={y(maxY * fraction)} className="stock-chart-grid" /><text x="64" y={y(maxY * fraction) + 4} textAnchor="end">{(maxY * fraction).toLocaleString('de-DE', { notation: 'compact', maximumSignificantDigits: 3 })}</text></g>)}
        <text x="72" y="22">{unit}</text>
        {points.length > 1 && <polyline fill="none" className="stock-chart-line" points={points.map((point) => `${x(point.timestamp)},${y(point.value)}`).join(' ')} />}
        {points.map((point, index) => <circle key={`${point.key}-${index}`} cx={x(point.timestamp)} cy={y(point.value)} r={active?.key === point.key ? 7 : 5} className="stock-chart-point" tabIndex={0} role="button" aria-label={`${date(point.timestamp)}: ${number(point.value)} ${unit}`} onClick={() => setSelected(point.key)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(point.key) } }}><title>{date(point.timestamp)}: {number(point.value)} {unit}</title></circle>)}
        <text x="72" y="234">{date(first.timestamp)}</text>
        {span > 0 && <text x="602" y="234" textAnchor="end">{date(last!.timestamp)}</text>}
      </svg>
      <p role="status" className="stock-chart-selection">{active && <>{date(active.timestamp)}: <strong>{number(active.value)} {unit}</strong></>}</p>
      <p className="small muted">Es werden nur eingetragene Messwerte gezeigt. Verbindungen zwischen den Punkten sind keine zusätzlichen Messungen. {points.length === 1 ? 'Für eine Entwicklung fehlt noch ein zweiter Messwert.' : 'MB werden für den Vergleich in GB umgerechnet.'}</p>
      <details><summary>Werte als Tabelle ({points.length})</summary><div className="stock-chart-table"><table><caption>{area.title} · {area.subtitle} · {unit}</caption><thead><tr><th>Messdatum</th><th>{unit}</th></tr></thead><tbody>{points.map((point, index) => <tr key={`${point.key}-${index}`}><td>{new Date(point.timestamp).toLocaleString('de-DE', { dateStyle: 'medium', ...(point.item.recordedAt ? { timeStyle: 'short' } : {}) })}</td><td>{number(point.value)}</td></tr>)}</tbody></table></div></details>
    </>}
  </section>
}
