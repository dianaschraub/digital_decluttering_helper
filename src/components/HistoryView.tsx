import { Check, Download, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { remainingChanges } from '../lib/sessionStock'
import { stockCountLabel } from '../lib/stock'
import { SessionEditor } from './SessionEditor'
import { useSettings } from '../lib/settingsContext'
import { coveredPeriod, formatDate, formatSpan, startPoint } from '../lib/dates'
import type { CoveredPeriod } from '../lib/dates'
import type { Area, CleaningSession, Progress, WeeklyCheck } from '../types'
import { AreaSign } from './ui'

export function HistoryView(props: {
  sessions: CleaningSession[]
  progress: Progress[]
  checks: WeeklyCheck[]
  weeklyDue: boolean
  weeklyNote: string
  busy: boolean
  onWeeklyNote: (value: string) => void
  onWeeklyDone: () => void
  onDelete: (session: CleaningSession) => Promise<void>
  onEdit: (session: CleaningSession) => Promise<void>
  onExport: () => void
}) {
  const { activeAreas, findArea } = useSettings()
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [editing, setEditing] = useState<CleaningSession | null>(null)
  const startedAreas = activeAreas.filter((area) => props.progress.some((item) => item.area_id === area.id)).length
  const totalMinutes = props.sessions.reduce((sum, session) => sum + session.duration_minutes, 0)
  const covered = coveredBySession(props.sessions, findArea)
  const totalDays = [...covered.values()].reduce((sum, item) => sum + item.days, 0)
  return (
    <section>
      <div className="page-heading">
        <div><p className="eyebrow">Rückblick & Sicherung</p><h1>Verlauf</h1><p>Deine gespeicherten Stände und erledigten Einheiten.</p></div>
        <button className="button secondary" onClick={props.onExport}><Download size={17} /> CSV-Sicherung</button>
      </div>
      <div className="stats-grid">
        <div><span>{props.sessions.length}</span><small>Einheiten</small></div>
        <div><span>{totalMinutes}</span><small>Minuten</small></div>
        <div><span>{totalDays > 0 ? formatSpan(totalDays) : '–'}</span><small>Zeitraum aufgeräumt</small></div>
        <div><span>{startedAreas}/{activeAreas.length}</span><small>Bereiche begonnen</small></div>
      </div>

      <section className={`weekly-card ${props.weeklyDue ? 'due' : ''}`}>
        <div><p className="eyebrow">Wöchentlicher Kontrollhinweis</p><h2>{props.weeklyDue ? 'Zeit für den kurzen Wochencheck' : 'Wochencheck ist aktuell'}</h2><p>Gibt es noch E-Mails, Dateien, Aufgaben oder Sicherungen, bei denen eine Entscheidung fehlt?</p></div>
        {props.weeklyDue
          ? <div className="weekly-action"><input value={props.weeklyNote} onChange={(event) => props.onWeeklyNote(event.target.value)} placeholder="Kurze Notiz (optional)" aria-label="Notiz zum Wochencheck" /><button className="button primary" onClick={props.onWeeklyDone} disabled={props.busy}><Check size={17} /> Check erledigt</button></div>
          : <span className="last-check">Zuletzt: {formatDate(props.checks[0]?.checked_at, true)}</span>}
      </section>

      {editing && <SessionEditor countLabel={findArea(editing.area_id) ? stockCountLabel(findArea(editing.area_id)!) : 'Objekte'} session={editing} onClose={() => setEditing(null)} onSave={props.onEdit} />}
      {deleteError && <p role="alert">{deleteError}</p>}
      <div className="history-list">
        <h2>Letzte Cleaning-Einheiten</h2>
        {props.sessions.length === 0 && <p className="muted">Noch keine Einheit gespeichert.</p>}
        {props.sessions.map((session) => {
          const area = findArea(session.area_id)
          const period = covered.get(session.id)
          const changes = remainingChanges(session, props.sessions)
          const changeText = (amount: number | null, unit: string) => amount === null ? 'Noch kein Vergleichswert aus einer früheren Sitzung' : Math.abs(amount) < 0.000001 ? 'Gleich geblieben' : `${Math.abs(amount).toLocaleString('de-DE', { maximumFractionDigits: 3 })} ${unit} ${amount > 0 ? 'mehr' : 'weniger'} als zuvor`
          return (
            <article key={session.id}>
              {area && <AreaSign area={area} size="small" />}
              <div>
                <strong>{area?.title ?? session.area_id} <small>{area?.subtitle}</small></strong>
                <p>{formatDate(session.finished_at, true)} · {session.duration_minutes} Min. · {period?.range}</p>
                {session.remaining_count != null && <p><strong>Noch {session.remaining_count.toLocaleString('de-DE')} {area ? stockCountLabel(area) : 'Objekte'}</strong> · {changeText(changes.count, area ? stockCountLabel(area) : 'Objekte')}</p>}
                {session.remaining_storage && <p><strong>Noch {session.remaining_storage.value.toLocaleString('de-DE')} {session.remaining_storage.unit} belegt</strong> · {changeText(changes.storageMB, 'MB')}</p>}
                {session.note && <p style={{ whiteSpace: 'pre-wrap' }}>{session.note}</p>}
              </div>
              <div className="history-counts">
                <button type="button" className="button ghost" disabled={props.busy || deleting} onClick={() => {
                  const latest = props.sessions.filter((item) => item.area_id === session.area_id).reduce((best, item) => item.finished_at > best.finished_at ? item : best)
                  const note = session.note ?? (latest.id === session.id ? props.progress.find((item) => item.area_id === session.area_id)?.note : '') ?? ''
                  setEditing({ ...session, note })
                }} aria-label={`Sitzung vom ${formatDate(session.finished_at, true)} bearbeiten`}><Pencil size={15} /> Bearbeiten</button>
                <button type="button" className="button ghost" disabled={props.busy || deleting} aria-label={`Sitzung vom ${formatDate(session.finished_at, true)} löschen`} onClick={async () => {
                  if (!window.confirm(`Diese Sitzung für ${area?.title ?? session.area_id} (${area?.subtitle ?? ''}) komplett löschen? Zugehörige Messwerte werden ebenfalls entfernt; der Bearbeitungsstand wird gegebenenfalls zurückgesetzt.`)) return
                  setDeleting(true); setDeleteError('')
                  try { await props.onDelete(session) }
                  catch (error) { setDeleteError(error instanceof Error ? error.message : 'Die Sitzung konnte nicht gelöscht werden.') }
                  finally { setDeleting(false) }
                }}><Trash2 size={15} /> Löschen</button>
                {period && period.days > 0 && <span className="covered">{period.amount}</span>}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

/**
 * Ordnet jeder Einheit den Zeitraum zu, den sie geschafft hat: vom Stand der
 * vorherigen Einheit desselben Bereichs bis zum eigenen Stand. Die erste
 * Einheit eines Bereichs zählt ab seinem Startmonat, falls einer eingetragen ist.
 */
function coveredBySession(sessions: CleaningSession[], findArea: (id: string) => Area | undefined) {
  const result = new Map<string, CoveredPeriod>()
  const chronological = [...sessions].sort((a, b) => a.finished_at.localeCompare(b.finished_at))
  const lastByArea = new Map<string, CleaningSession>()
  for (const session of chronological) {
    const previous = lastByArea.get(session.area_id)
    result.set(session.id, coveredPeriod(
      previous ? { type: previous.progress_type, value: previous.progress_value } : startPoint(findArea(session.area_id)?.startMonth),
      { type: session.progress_type, value: session.progress_value },
    ))
    lastByArea.set(session.area_id, session)
  }
  return result
}
