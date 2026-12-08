import { useEffect, useMemo, useState } from 'react'
import { CircleAlert, Cloud, History, LayoutGrid, ListChecks, LoaderCircle, Settings, Timer } from 'lucide-react'
import { TimerAlarm } from '../lib/timerAlarm'
import { MEMOS, suggestArea } from '../data'
import { createTask, completeTask, deleteAccount, deleteTask, fetchCalendarToken, finishCleaningSession, loadAppData, openAttachment, saveSettings, saveWeeklyCheck, updateCleaningSession, deleteCleaningSession, deleteStockEntry } from '../lib/api'
import { logout } from '../lib/auth'
import { openCleaningCalendar, openTaskCalendar } from '../lib/calendar'
import { areaPoint, convertProgressValue, coveredPeriod, formatProgress, progressBoundary, todayIso } from '../lib/dates'
import type { CoveredPeriod } from '../lib/dates'
import { exportCsv } from '../lib/export'
import { formatClock, useCleaningSession } from '../hooks/useCleaningSession'
import { SettingsProvider, useSettings } from '../lib/settingsContext'
import { shareTask } from '../lib/share'
import type { RemainingStock, AppData, AppView, Area, CleaningSession, CleaningTask, Progress, ProgressType, SyncState, TaskDraft, UserSettings, WeeklyCheck } from '../types'
import { Onboarding } from './Onboarding'
import { SettingsView } from './SettingsView'
import { AreasView } from './AreasView'
import { RemainingStockFields } from './RemainingStockFields'
import { stockCountLabel } from '../lib/stock'
import { HistoryView } from './HistoryView'
import { TasksView } from './TasksView'
import { TodayView } from './TodayView'
import { BrandMark, CenteredMessage, Modal, vibrate } from './ui'

const EMPTY_TASK: TaskDraft = { title: '', dueDate: '', areaId: '', file: null }
const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const BASE_TITLE = 'Digital Cleaning'

/** Lädt die Daten und entscheidet: Einrichtung beim ersten Start oder die App selbst. */
export function CleaningApp({ email }: { email: string }) {
  const [data, setData] = useState<AppData | null>(null)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    loadAppData().then(setData).catch((caught: Error) => setLoadError(caught.message))
  }, [])

  async function completeOnboarding(settings: UserSettings) {
    setSaving(true)
    setSaveError('')
    try {
      const saved = await saveSettings(settings)
      setData((current) => current && { ...current, settings: saved })
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught.message : 'Die Einrichtung konnte nicht gespeichert werden.')
    } finally {
      setSaving(false)
    }
  }

  if (loadError) return <CenteredMessage title="Das hat nicht geklappt" text={`${loadError} Lade die Seite neu, um es noch einmal zu versuchen.`} />
  if (!data) return <CenteredMessage title="Digital Cleaning" text="Deine Daten werden geladen …" />
  if (!data.settings) return <Onboarding onDone={completeOnboarding} busy={saving} error={saveError} />
  return (
    <SettingsProvider settings={data.settings}>
      <Workspace
        initial={data}
        email={email}
        settings={data.settings}
        onSettingsSaved={(settings) => setData((current) => current && { ...current, settings })}
      />
    </SettingsProvider>
  )
}

function Workspace({ initial, email, settings, onSettingsSaved }: {
  initial: AppData
  email: string
  settings: UserSettings
  onSettingsSaved: (settings: UserSettings) => void
}) {
  const { activeAreas, findArea } = useSettings()
  const [view, setView] = useState<AppView>('today')
  const [progress, setProgress] = useState<Progress[]>(initial.progress)
  const [sessions, setSessions] = useState<CleaningSession[]>(initial.sessions)
  const [tasks, setTasks] = useState<CleaningTask[]>(initial.tasks)
  const [checks, setChecks] = useState<WeeklyCheck[]>(initial.checks)
  const [calendarToken, setCalendarToken] = useState<string | null>(initial.calendarToken)
  const [sync, setSync] = useState<SyncState>('saved')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [finishOpen, setFinishOpen] = useState(false)
  const [finishRequested, setFinishRequested] = useState(false)
  const [timeUp, setTimeUp] = useState(false)
  const [taskOpen, setTaskOpen] = useState(false)
  const [memo, setMemo] = useState<{ text: string; covered: CoveredPeriod } | null>(null)
  const [progressType, setProgressType] = useState<ProgressType>('month')
  const [progressValue, setProgressValue] = useState('')
  const [progressNote, setProgressNote] = useState('')
  // Freiwilliger Gesamtbestand nach dieser Sitzung; leer ist nicht gleich null.
  const [remaining, setRemaining] = useState<RemainingStock>({})
  const [taskDraft, setTaskDraft] = useState<TaskDraft>(EMPTY_TASK)
  const [busy, setBusy] = useState(false)
  const [weeklyNote, setWeeklyNote] = useState('')
  const [alarm] = useState(() => new TimerAlarm())
  const [alarmMessage, setAlarmMessage] = useState('')
  useEffect(() => () => alarm.dispose(), [alarm])
  const reportAlarm = (ok: boolean) => setAlarmMessage(ok ? '' : 'Alarmton nicht verfügbar. Prüfe Lautstärke und Browserfreigabe über „Alarm testen“.')

  const isActiveArea = (id: string) => activeAreas.some((area) => area.id === id)
  const session = useCleaningSession(activeAreas[0].id, isActiveArea, () => {
    void alarm.ring().then(reportAlarm)
    vibrate([200, 100, 200, 100, 400])
    setTimeUp(true)
    setNotice('Die 20 Minuten sind geschafft. Speichere jetzt deinen Stand.')
    setFinishRequested(true)
  })

  const selectedArea = activeAreas.find((area) => area.id === session.areaId) ?? activeAreas[0]
  const selectedProgress = progress.find((item) => item.area_id === selectedArea.id)
  const openTasks = tasks.filter((task) => task.status === 'open')
  const doneTasks = tasks.filter((task) => task.status === 'done')
  const today = todayIso()
  const dueTasks = openTasks.filter((task) => task.due_date && task.due_date <= today)
  const weeklyDue = !checks[0] || Date.now() - new Date(checks[0].checked_at).getTime() > WEEK_MS
  const focusArea = useMemo(() => suggestArea(activeAreas, progress) ?? activeAreas[0], [activeAreas, progress])

  // Wurde der laufende Bereich in den Einstellungen pausiert oder entfernt, zum ersten aktiven wechseln.
  useEffect(() => {
    if (!isActiveArea(session.areaId)) session.switchArea(activeAreas[0].id)
  })

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const clock = formatClock(session.remainingMs)
  useEffect(() => {
    document.title = session.running ? `${clock} · ${BASE_TITLE}` : timeUp ? `✓ Zeit um · ${BASE_TITLE}` : BASE_TITLE
  }, [clock, session.running, timeUp])

  // Von alt nach neu: vorgeschlagen wird der bisherige Stand – oder beim ersten
  // Mal der Startmonat –, nie „heute“. Sonst wäre mit einem Tipp alles erledigt.
  function fillProgressForm(stored: Progress | undefined, area: Area | undefined) {
    setProgressType(stored?.progress_type ?? 'month')
    setProgressValue(stored?.progress_value ?? area?.startMonth ?? '')
  }

  function switchProgressType(type: ProgressType) {
    setProgressType(type)
    setProgressValue((value) => convertProgressValue(value, type))
  }

  function openFinish() {
    fillProgressForm(selectedProgress, selectedArea)
    setFinishOpen(true)
  }

  // Ist die Zeit abgelaufen, während die App geschlossen war, öffnet sich der
  // Abschlussdialog, sobald die Daten geladen sind.
  useEffect(() => {
    if (!finishRequested) return
    setFinishRequested(false)
    openFinish()
  })

  async function withSync<T>(action: () => Promise<T>, fallback: string): Promise<T | undefined> {
    setSync('saving')
    setError('')
    try {
      const result = await action()
      setSync('saved')
      return result
    } catch (caught) {
      setSync('error')
      setError(caught instanceof Error ? caught.message : fallback)
      return undefined
    }
  }

  function chooseArea(areaId: string) {
    setView('today')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    if (areaId === session.areaId) return
    if (session.progress > 0 && !window.confirm('Die laufende Einheit ist noch nicht gespeichert. Trotzdem den Bereich wechseln?')) return
    session.switchArea(areaId)
    setRemaining({})
    setTimeUp(false)
    fillProgressForm(progress.find((item) => item.area_id === areaId), findArea(areaId))
  }

  const previousPoint = areaPoint(selectedProgress, selectedArea.startMonth)
  const covered = progressValue ? coveredPeriod(previousPoint, { type: progressType, value: progressValue }) : null

  async function saveSession(event: React.FormEvent) {
    event.preventDefault()
    if (!progressValue) return
    if (selectedProgress && progressBoundary(progressType, progressValue) < progressBoundary(selectedProgress.progress_type, selectedProgress.progress_value)) {
      if (!window.confirm('Der neue Stand liegt vor dem bisher gespeicherten Stand. Möchtest du ihn wirklich rückwärts korrigieren?')) return
    } else if (!selectedProgress && previousPoint && progressBoundary(progressType, progressValue) <= progressBoundary(previousPoint.type, previousPoint.value)) {
      if (!window.confirm(`Der Stand liegt vor dem Beginn deiner Daten (${formatProgress('month', selectedArea.startMonth ?? '')}). Trotzdem speichern?`)) return
    }
    setBusy(true)
    const result = await withSync(() => finishCleaningSession({
      areaId: selectedArea.id,
      durationMinutes: session.elapsedMinutes,
      counts: { deleted: 0, sorted: 0, quickDone: 0 },
      ...remaining,
      progressType,
      progressValue,
      note: progressNote,
    }), 'Der Stand konnte nicht gespeichert werden.')
    setBusy(false)
    if (!result) return
    setProgress((items) => [result.progress, ...items.filter((item) => item.area_id !== selectedArea.id)])
    setSessions((items) => [result.session, ...items])
    if (result.settings) onSettingsSaved(result.settings)
    setFinishOpen(false)
    setProgressNote('')
    setRemaining({})
    setTimeUp(false)
    session.clear()
    const options = MEMOS[selectedArea.kind]
    setMemo({ text: options[Math.floor(Math.random() * options.length)], covered: coveredPeriod(previousPoint, { type: progressType, value: progressValue }) })
  }

  function openNewTask(areaId = selectedArea.id) {
    setTaskDraft({ ...EMPTY_TASK, areaId })
    setTaskOpen(true)
  }

  async function saveTask(event: React.FormEvent) {
    event.preventDefault()
    if (!taskDraft.title.trim()) return
    if (taskDraft.file && taskDraft.file.size > 4 * 1024 * 1024) {
      setError('Der Anhang darf höchstens 4 MB groß sein.')
      return
    }
    setBusy(true)
    const saved = await withSync(() => createTask(taskDraft), 'Die Aufgabe konnte nicht gespeichert werden.')
    setBusy(false)
    if (!saved) return
    setTasks((items) => [saved, ...items])
    setTaskOpen(false)
    setTaskDraft(EMPTY_TASK)
    setNotice('Die nächste Handlung ist gespeichert.')
  }

  async function toggleTask(task: CleaningTask) {
    const updated = await withSync(() => completeTask(task), 'Die Aufgabe konnte nicht geändert werden.')
    if (updated) setTasks((items) => items.map((item) => item.id === updated.id ? updated : item))
  }

  async function removeTask(task: CleaningTask) {
    if (!window.confirm(`„${task.title}“ wirklich löschen?`)) return
    const done = await withSync(async () => { await deleteTask(task); return true }, 'Die Aufgabe konnte nicht gelöscht werden.')
    if (done) setTasks((items) => items.filter((item) => item.id !== task.id))
  }

  async function finishWeeklyCheck() {
    setBusy(true)
    const saved = await withSync(() => saveWeeklyCheck(weeklyNote), 'Der Wochencheck konnte nicht gespeichert werden.')
    setBusy(false)
    if (!saved) return
    setChecks((items) => [saved, ...items])
    setWeeklyNote('')
    setNotice('Wochencheck erledigt.')
  }

  async function saveSettingsDraft(next: UserSettings) {
    setBusy(true)
    const saved = await withSync(() => saveSettings(next), 'Die Einstellungen konnten nicht gespeichert werden.')
    setBusy(false)
    if (!saved) return false
    onSettingsSaved(saved)
    setNotice('Einstellungen gespeichert.')
    return true
  }

  async function requestCalendarToken(reset: boolean) {
    setBusy(true)
    const token = await withSync(() => fetchCalendarToken(reset), 'Der Abo-Link konnte nicht erstellt werden.')
    setBusy(false)
    if (!token) return
    setCalendarToken(token)
    setNotice(reset ? 'Neuer Abo-Link erstellt. Bitte abonniere den Kalender neu.' : 'Abo-Link erstellt.')
  }

  async function removeAccount() {
    const answer = window.prompt('Damit werden dein Konto, alle Bereiche, Stände, Aufgaben und Anhänge endgültig gelöscht. Tippe LÖSCHEN zur Bestätigung.')
    if (answer?.trim().toUpperCase() !== 'LÖSCHEN') return
    setBusy(true)
    const done = await withSync(async () => { await deleteAccount(); return true }, 'Das Konto konnte nicht gelöscht werden.')
    setBusy(false)
    if (!done) return
    try { localStorage.clear() } catch { /* egal */ }
    await logout().catch(() => undefined)
    window.location.reload()
  }

  async function share(task: CleaningTask) {
    const result = await shareTask(task, findArea(task.area_id))
    if (result === 'copied') setNotice('Text kopiert – füge ihn in Google Notizen oder eine andere App ein.')
    if (result === 'failed') setError('Teilen ist auf diesem Gerät nicht möglich.')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand-button" onClick={() => setView('today')}><BrandMark size="small" /><span>Digital Cleaning</span></button>
        <div className="top-actions">
          <SyncBadge state={sync} />
          <button className={`icon-button ${view === 'settings' ? 'active' : ''}`} title="Einstellungen" aria-label="Einstellungen" onClick={() => setView('settings')}><Settings size={17} /></button>
        </div>
      </header>

      <main className="content">
        {error && <div className="error-banner" role="alert"><CircleAlert size={18} /><span>{error}</span><button onClick={() => setError('')} aria-label="Meldung schließen">×</button></div>}
        {notice && <div className="notice-banner" role="status">{notice}</div>}

        {view === 'today' && <TodayView
          focusArea={focusArea}
          selectedArea={selectedArea}
          selectedProgress={selectedProgress}
          clock={clock}
          timerProgress={session.progress}
          running={session.running}
          started={session.progress > 0}
          dueTasks={dueTasks}
          weeklyDue={weeklyDue}
          onChooseArea={chooseArea}
          onToggleTimer={() => {
            if (session.running) session.pause()
            else { void alarm.prepare().then(reportAlarm); setTimeUp(false); if (session.remainingMs <= 0) session.resetTimer(); session.start() }
          }}
          onTestAlarm={() => { void alarm.ring().then((ok) => setAlarmMessage(ok ? 'Testton abgespielt. Prüfe, ob du ihn hören kannst.' : 'Alarmton nicht verfügbar. Bitte Browserfreigabe und Gerätelautstärke prüfen.')) }}
          alarmMessage={alarmMessage}
          onResetTimer={() => { alarm.stop(); session.resetTimer(); setTimeUp(false) }}
          onNewTask={() => openNewTask()}
          onFinish={openFinish}
          onCalendar={() => openCleaningCalendar(`${selectedArea.title} (${selectedArea.subtitle})`)}
          onAttention={() => setView(dueTasks.length > 0 ? 'tasks' : 'history')}
        />}

        {view === 'areas' && <AreasView progress={progress} selectedAreaId={selectedArea.id} onChoose={chooseArea} onSettings={() => setView('settings')} onStockSaved={onSettingsSaved} onStockDeleted={async (areaId, key) => {
          const result = await deleteStockEntry(areaId, key)
          if (result.settings) onSettingsSaved(result.settings)
          if (result.session) setSessions((items) => items.map((item) => item.id === result.session!.id ? result.session! : item))
        }} />}

        {view === 'tasks' && <TasksView
          openTasks={openTasks}
          doneTasks={doneTasks}
          onNew={() => openNewTask('')}
          onToggle={toggleTask}
          onDelete={removeTask}
          onAttachment={openAttachment}
          onCalendar={openTaskCalendar}
          onShare={share}
        />}

        {view === 'history' && <HistoryView
          sessions={sessions}
          progress={progress}
          checks={checks}
          weeklyDue={weeklyDue}
          weeklyNote={weeklyNote}
          busy={busy}
          onWeeklyNote={setWeeklyNote}
          onWeeklyDone={finishWeeklyCheck}
          onDelete={async (item) => {
            const result = await deleteCleaningSession(item.id)
            setSessions((items) => items.filter((entry) => entry.id !== result.sessionId))
            setProgress(result.progress)
            if (result.settings) onSettingsSaved(result.settings)
            setNotice('Sitzung und zugehörige Messwerte gelöscht.')
          }}
          onEdit={async (edited) => {
            const result = await updateCleaningSession(edited)
            setSessions((items) => items.map((item) => item.id === result.session.id ? result.session : item))
            if (result.progress) setProgress((items) => items.map((item) => item.area_id === result.progress!.area_id ? result.progress! : item))
            if (result.settings) onSettingsSaved(result.settings)
            setNotice('Sitzung aktualisiert.')
          }}
          onExport={() => exportCsv({ progress, sessions, tasks, checks }, findArea)}
        />}

        {view === 'settings' && <SettingsView
          settings={settings}
          progress={progress}
          email={email}
          calendarToken={calendarToken}
          busy={busy}
          onSave={saveSettingsDraft}
          onCalendarToken={requestCalendarToken}
          onNotice={setNotice}
          onLogout={() => { logout().catch(() => undefined) }}
          onDeleteAccount={removeAccount}
        />}
      </main>

      <nav className="bottom-nav" aria-label="Hauptnavigation">
        <NavButton active={view === 'today'} icon={<Timer size={20} />} label="Heute" onClick={() => setView('today')} />
        <NavButton active={view === 'areas'} icon={<LayoutGrid size={20} />} label="Bereiche" onClick={() => setView('areas')} />
        <NavButton active={view === 'tasks'} icon={<ListChecks size={20} />} label="Aufgaben" badge={dueTasks.length} onClick={() => setView('tasks')} />
        <NavButton active={view === 'history'} icon={<History size={20} />} label="Verlauf" onClick={() => setView('history')} />
      </nav>

      {finishOpen && <Modal title="Einheit abschließen" onClose={() => setFinishOpen(false)}>
        <form onSubmit={saveSession} className="stack-form">
          <p className="modal-lead">Bis wohin hast du <strong>{selectedArea.title} · {selectedArea.subtitle}</strong> vollständig bearbeitet?</p>
          <div className="segment-control">
            <button type="button" className={progressType === 'month' ? 'active' : ''} onClick={() => switchProgressType('month')}>Monat</button>
            <button type="button" className={progressType === 'date' ? 'active' : ''} onClick={() => switchProgressType('date')}>Genaues Datum</button>
          </div>
          <label>{progressType === 'month' ? 'Vollständig geprüft bis Monat' : 'Vollständig geprüft bis Datum'}
            <input type={progressType === 'month' ? 'month' : 'date'} value={progressValue} max={progressType === 'month' ? todayIso().slice(0, 7) : todayIso()} onChange={(event) => setProgressValue(event.target.value)} required />
          </label>
          {!selectedProgress && !selectedArea.startMonth && <p className="small muted">Trag ein, bis wohin du – von den ältesten Daten an – alles geprüft hast. Tipp: In den Einstellungen kannst du beim Bereich eintragen, ab wann es Daten gibt; dann zeigt die App auch den geschafften Zeitraum.</p>}
          <label>Notiz <span className="optional">optional</span><textarea value={progressNote} onChange={(event) => setProgressNote(event.target.value)} placeholder="Was ist beim nächsten Mal wichtig?" rows={2} /></label>
          {covered && <div className={`covered-preview ${covered.days > 0 ? '' : 'neutral'}`}>
            <span>Diese Einheit · {session.elapsedMinutes} Min.</span>
            <strong>{covered.days > 0 ? `${covered.amount} aufgeräumt` : covered.range}</strong>
            {covered.days > 0 && <small>{covered.range}</small>}
          </div>}
          <RemainingStockFields value={remaining} label={stockCountLabel(selectedArea)} onChange={(patch) => setRemaining((current) => ({ ...current, ...patch }))} />
          <button className="button primary full" disabled={busy}>{busy ? 'Wird gespeichert …' : 'Stand speichern'}</button>
        </form>
      </Modal>}

      {taskOpen && <Modal title="Nächste Handlung notieren" onClose={() => setTaskOpen(false)}>
        <form onSubmit={saveTask} className="stack-form">
          <label>Was ist die nächste konkrete Handlung?<input value={taskDraft.title} onChange={(event) => setTaskDraft((draft) => ({ ...draft, title: event.target.value }))} placeholder="z. B. Vertrag prüfen und antworten" required autoFocus /></label>
          <label>Wiedervorlage <span className="optional">optional</span><input type="date" value={taskDraft.dueDate} onChange={(event) => setTaskDraft((draft) => ({ ...draft, dueDate: event.target.value }))} /></label>
          <label>Gehört zu <select value={taskDraft.areaId} onChange={(event) => setTaskDraft((draft) => ({ ...draft, areaId: event.target.value }))}><option value="">Kein bestimmter Bereich</option>{activeAreas.map((area) => <option key={area.id} value={area.id}>{area.title} · {area.subtitle}</option>)}</select></label>
          <label className="file-field">Bild oder Datei <span className="optional">optional, maximal 4 MB</span><input type="file" onChange={(event) => setTaskDraft((draft) => ({ ...draft, file: event.target.files?.[0] ?? null }))} /></label>
          <button className="button primary full" disabled={busy}>{busy ? 'Wird gespeichert …' : 'Handlung speichern'}</button>
        </form>
      </Modal>}

      {memo && <Modal title="Gut gemacht" onClose={() => setMemo(null)} compact>
        {memo.covered.days > 0 && <p className="memo-covered"><strong>{memo.covered.amount} aufgeräumt</strong><span>{memo.covered.range}</span></p>}
        <blockquote>{memo.text}</blockquote>
        <button className="button primary full" onClick={() => setMemo(null)}>Verstanden</button>
      </Modal>}
    </div>
  )
}

function SyncBadge({ state }: { state: SyncState }) {
  if (state === 'saving') return <span className="sync-state saving"><LoaderCircle size={14} className="spin" /> wird gespeichert</span>
  if (state === 'error') return <span className="sync-state error"><CircleAlert size={14} /> nicht gespeichert</span>
  return <span className="sync-state"><Cloud size={14} /> gespeichert</span>
}

function NavButton({ active, icon, label, badge, onClick }: { active: boolean; icon: React.ReactNode; label: string; badge?: number; onClick: () => void }) {
  return (
    <button className={active ? 'active' : ''} onClick={onClick} aria-current={active ? 'page' : undefined}>
      <span className="nav-icon">{icon}{Boolean(badge) && <i aria-label={`${badge} fällig`}>{badge}</i>}</span>
      <small>{label}</small>
    </button>
  )
}
