import type { BackupPayload, PersonalCategory, PersonalEvent, UserPreferences } from '../types/calendar'
import { isValidBsDate, parseDateKey } from './bsCalendar'

const PREFS_KEY = 'safa-patro:prefs'
const EVENTS_KEY = 'safa-patro:personal-events'

export const DEFAULT_PREFS: UserPreferences = {
  theme: 'light',
  language: 'bilingual',
  numerals: 'en',
}

const VALID_CATEGORIES: readonly PersonalCategory[] = [
  'Personal',
  'Birthday',
  'Work/School',
  'Reminder',
]

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (!raw) {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches
      return {
        ...DEFAULT_PREFS,
        theme: prefersDark ? 'dark' : 'light',
      }
    }
    const parsed = JSON.parse(raw) as Partial<UserPreferences>
    return {
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : DEFAULT_PREFS.theme,
      language:
        parsed.language === 'bilingual' || parsed.language === 'en'
          ? parsed.language
          : DEFAULT_PREFS.language,
      numerals:
        parsed.numerals === 'ne' || parsed.numerals === 'en'
          ? parsed.numerals
          : DEFAULT_PREFS.numerals,
    }
  } catch {
    return DEFAULT_PREFS
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // ignore storage quota errors
  }
}

function isValidPersonalEvent(item: unknown): item is PersonalEvent {
  if (!item || typeof item !== 'object') return false
  const ev = item as Record<string, unknown>
  if (typeof ev.id !== 'string' || !ev.id.trim()) return false
  if (typeof ev.bsDate !== 'string') return false
  const parsed = parseDateKey(ev.bsDate)
  if (!parsed || !isValidBsDate(parsed)) return false
  if (typeof ev.title !== 'string' || !ev.title.trim()) return false
  if (!VALID_CATEGORIES.includes(ev.category as PersonalCategory)) return false
  if (ev.notes !== undefined && typeof ev.notes !== 'string') return false
  if (ev.repeatYearly !== undefined && typeof ev.repeatYearly !== 'boolean') return false
  return true
}

export function loadPersonalEvents(): PersonalEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValidPersonalEvent)
  } catch {
    return []
  }
}

export function savePersonalEvents(events: PersonalEvent[]): void {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events))
  } catch {
    // ignore storage quota errors
  }
}

export function exportPersonalEventsJson(events: PersonalEvent[]): void {
  const payload: BackupPayload = {
    app: 'safa-patro',
    version: 1,
    exportedAt: new Date().toISOString(),
    events,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const stamp = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `safa-patro-dates-${stamp}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export interface ImportResult {
  imported: PersonalEvent[]
  skipped: number
}

export function parseImportedEventsJson(rawText: string): ImportResult {
  const parsed = JSON.parse(rawText) as unknown
  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { events?: unknown }).events)
      ? (parsed as { events: unknown[] }).events
      : null

  if (!list) {
    throw new Error('Invalid JSON format. Expected an array of events or a Safa Patro backup file.')
  }

  const imported: PersonalEvent[] = []
  let skipped = 0

  for (const item of list) {
    if (isValidPersonalEvent(item)) {
      imported.push({
        id: item.id,
        bsDate: item.bsDate,
        title: item.title.trim(),
        category: item.category,
        notes: item.notes?.trim() || undefined,
        repeatYearly: item.repeatYearly || undefined,
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      })
    } else {
      skipped += 1
    }
  }

  return { imported, skipped }
}
