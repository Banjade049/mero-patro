import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { CalendarGrid } from './components/CalendarGrid'
import { DayInspector } from './components/DayInspector'
import { UpcomingEvents } from './components/UpcomingEvents'
import { EVENTS_2083, indexOfficialEvents } from './data/events2083'
import { getTodayNepal, parseDateKey } from './lib/bsCalendar'
import {
  exportPersonalEventsJson,
  loadPersonalEvents,
  loadPreferences,
  parseImportedEventsJson,
  savePersonalEvents,
  savePreferences,
} from './lib/storage'
import type { PersonalCategory, PersonalEvent, UserPreferences } from './types/calendar'

// Lazy-load non-critical modals so initial mobile load only parses calendar + today's inspector
const DateConverterModal = lazy(() =>
  import('./components/DateConverterModal').then((m) => ({ default: m.DateConverterModal })),
)
const AddEventModal = lazy(() =>
  import('./components/AddEventModal').then((m) => ({ default: m.AddEventModal })),
)

export function App() {
  const today = useMemo(() => getTodayNepal(), [])
  const initialBsKey = today.bsKey ?? '2083-01-01'
  const initialMonth = today.bs?.month ?? 1

  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences())
  const [personalEvents, setPersonalEvents] = useState<PersonalEvent[]>(() =>
    loadPersonalEvents(),
  )
  const [activeMonth, setActiveMonth] = useState<number>(initialMonth)
  const [selectedBsKey, setSelectedBsKey] = useState<string>(initialBsKey)
  const [inspectorPulseKey, setInspectorPulseKey] = useState(0)
  const [converterOpen, setConverterOpen] = useState(false)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const officialByDate = useMemo(() => indexOfficialEvents(), [])

  const personalByDate = useMemo(() => {
    const map = new Map<string, PersonalEvent[]>()
    for (const ev of personalEvents) {
      const list = map.get(ev.bsDate)
      if (list) list.push(ev)
      else map.set(ev.bsDate, [ev])
    }
    return map
  }, [personalEvents])

  // Sync dark/light class (matching critical inline CSS in index.html) and persist prefs
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', prefs.theme === 'dark')
    root.classList.toggle('light', prefs.theme === 'light')
    savePreferences(prefs)
  }, [prefs])

  // Persist personal events
  useEffect(() => {
    savePersonalEvents(personalEvents)
  }, [personalEvents])

  const handleSelectDate = useCallback((bsKey: string) => {
    setSelectedBsKey(bsKey)
    setInspectorPulseKey((k) => k + 1)
  }, [])

  const handleJumpToDate = useCallback((bsKey: string) => {
    const parsed = parseDateKey(bsKey)
    if (!parsed) return
    setActiveMonth(parsed.month)
    setSelectedBsKey(bsKey)
    setInspectorPulseKey((k) => k + 1)
  }, [])

  const handlePrevMonth = useCallback(() => {
    setActiveMonth((m) => (m > 1 ? m - 1 : m))
  }, [])

  const handleNextMonth = useCallback(() => {
    setActiveMonth((m) => (m < 12 ? m + 1 : m))
  }, [])

  const handleJumpToday = useCallback(() => {
    if (today.bsKey && today.bs) {
      setActiveMonth(today.bs.month)
      setSelectedBsKey(today.bsKey)
      setInspectorPulseKey((k) => k + 1)
    }
  }, [today])

  // Global keyboard shortcuts: Left/Right arrows for months, Escape closes modals/search
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (addModalOpen) {
          setAddModalOpen(false)
          return
        }
        if (converterOpen) {
          setConverterOpen(false)
          return
        }
        if (searchOpen) {
          setSearchOpen(false)
          return
        }
      }

      if (converterOpen || addModalOpen) return

      const target = e.target as HTMLElement | null
      const tag = target?.tagName?.toLowerCase()
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handlePrevMonth()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        handleNextMonth()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [converterOpen, addModalOpen, searchOpen, handlePrevMonth, handleNextMonth])

  const handleAddPersonalEvent = useCallback(
    (input: {
      bsDate: string
      title: string
      category: PersonalCategory
      notes?: string
      repeatYearly?: boolean
    }) => {
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
      const newEvent: PersonalEvent = {
        id,
        bsDate: input.bsDate,
        title: input.title,
        category: input.category,
        notes: input.notes,
        repeatYearly: input.repeatYearly || undefined,
        createdAt: new Date().toISOString(),
      }
      setPersonalEvents((prev) => [...prev, newEvent])
    },
    [],
  )

  const handleDeletePersonalEvent = useCallback((id: string) => {
    setPersonalEvents((prev) => prev.filter((ev) => ev.id !== id))
  }, [])

  const handleExportJson = useCallback(() => {
    exportPersonalEventsJson(personalEvents)
  }, [personalEvents])

  const handleImportJson = useCallback((rawText: string) => {
    const { imported, skipped } = parseImportedEventsJson(rawText)
    setPersonalEvents((prev) => {
      const byId = new Map<string, PersonalEvent>()
      for (const existing of prev) byId.set(existing.id, existing)
      for (const incoming of imported) byId.set(incoming.id, incoming)
      return Array.from(byId.values())
    })
    return { importedCount: imported.length, skippedCount: skipped }
  }, [])

  const selectedOfficialEvents = officialByDate.get(selectedBsKey) ?? []
  const selectedPersonalEvents = personalByDate.get(selectedBsKey) ?? []

  return (
    <div className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900 transition-colors dark:bg-[#0b1020] dark:text-slate-100">
      <Header
        theme={prefs.theme}
        language={prefs.language}
        numerals={prefs.numerals}
        officialEvents={EVENTS_2083}
        personalEvents={personalEvents}
        searchOpen={searchOpen}
        onSearchOpenChange={setSearchOpen}
        onToggleTheme={() =>
          setPrefs((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))
        }
        onToggleLanguage={() =>
          setPrefs((p) => ({
            ...p,
            language: p.language === 'bilingual' ? 'en' : 'bilingual',
          }))
        }
        onToggleNumerals={() =>
          setPrefs((p) => ({
            ...p,
            numerals: p.numerals === 'ne' ? 'en' : 'ne',
          }))
        }
        onOpenConverter={() => setConverterOpen(true)}
        onJumpToDate={handleJumpToDate}
      />

      <main className="mx-auto max-w-7xl px-3.5 py-4 sm:px-6 sm:py-5 lg:px-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
          {/* Primary Calendar Grid */}
          <div className="lg:col-span-8">
            <CalendarGrid
              activeMonth={activeMonth}
              selectedBsKey={selectedBsKey}
              todayAdKey={today.adKey}
              todayIn2083={today.bs !== null}
              language={prefs.language}
              numerals={prefs.numerals}
              officialByDate={officialByDate}
              personalByDate={personalByDate}
              onSelectMonth={setActiveMonth}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onJumpToday={handleJumpToday}
              onSelectDate={handleSelectDate}
            />
          </div>

          {/* Right Sidebar: Balanced exact height with Calendar on desktop, stacked on mobile */}
          <div className="lg:relative lg:col-span-4">
            <aside className="flex flex-col gap-4 lg:absolute lg:inset-0">
              <DayInspector
                selectedBsKey={selectedBsKey}
                todayAd={today.ad}
                pulseKey={inspectorPulseKey}
                language={prefs.language}
                numerals={prefs.numerals}
                officialEvents={selectedOfficialEvents}
                personalEvents={selectedPersonalEvents}
                onOpenAddModal={() => setAddModalOpen(true)}
                onDeletePersonalEvent={handleDeletePersonalEvent}
                onExportJson={handleExportJson}
                onImportJson={handleImportJson}
              />

              <UpcomingEvents
                todayAd={today.ad}
                language={prefs.language}
                numerals={prefs.numerals}
                officialEvents={EVENTS_2083}
                personalEvents={personalEvents}
                onJumpToDate={handleJumpToDate}
              />
            </aside>
          </div>
        </div>
      </main>

      <footer className="mt-4 border-t border-slate-200/70 py-4 dark:border-slate-800/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1.5 px-4 text-center text-[11px] text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>
            <span className="font-semibold text-slate-700 dark:text-slate-200">Safa Patro</span>{' '}
            {prefs.language === 'bilingual' && <span className="font-ne">(सफा पात्रो)</span>} —
            100% ad-free, offline-first, stored locally on your device.
          </p>
          <p className="tabular-nums">Bikram Sambat 2083 (Apr 14, 2026 – Apr 13, 2027)</p>
        </div>
      </footer>

      <Suspense fallback={null}>
        {converterOpen && (
          <DateConverterModal
            key={`open-${selectedBsKey}`}
            open={converterOpen}
            initialBsKey={selectedBsKey}
            language={prefs.language}
            numerals={prefs.numerals}
            officialByDate={officialByDate}
            onClose={() => setConverterOpen(false)}
            onJumpToDate={handleJumpToDate}
          />
        )}
        {addModalOpen && (
          <AddEventModal
            key={`add-${selectedBsKey}`}
            open={addModalOpen}
            bsKey={selectedBsKey}
            numerals={prefs.numerals}
            onClose={() => setAddModalOpen(false)}
            onSave={handleAddPersonalEvent}
          />
        )}
      </Suspense>
    </div>
  )
}

export default App
