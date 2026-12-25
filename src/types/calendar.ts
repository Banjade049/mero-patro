export interface BsDate {
  year: number
  month: number // 1-12 (1 = Baisakh, 12 = Chaitra)
  day: number // 1-32
}

export interface AdDate {
  year: number
  month: number // 1-12 (1 = Jan, 12 = Dec)
  day: number // 1-31
}

export type OfficialEventKind = 'holiday' | 'festival'

export type HolidayScope = 'national' | 'valley' | 'women' | 'community'

export interface OfficialEvent {
  id: string
  bsDate: string // YYYY-MM-DD (e.g., "2083-01-01")
  titleEn: string
  titleNe: string
  shortEn?: string
  shortNe?: string
  kind: OfficialEventKind
  isPublicHoliday: boolean
  isFestival: boolean
  scope?: HolidayScope
  noteEn?: string
  noteNe?: string
}

export type PersonalCategory = 'Personal' | 'Birthday' | 'Work/School' | 'Reminder'

export interface PersonalEvent {
  id: string
  bsDate: string // YYYY-MM-DD
  title: string
  category: PersonalCategory
  notes?: string
  createdAt: string // ISO string
}

export type LanguageMode = 'bilingual' | 'en'
export type NumeralMode = 'ne' | 'en'
export type ThemeMode = 'light' | 'dark'
export type UpcomingFilter = 'all' | 'holidays' | 'festivals' | 'personal'

export interface UserPreferences {
  theme: ThemeMode
  language: LanguageMode
  numerals: NumeralMode
}

export interface CalendarCell {
  bs: BsDate
  ad: AdDate
  bsKey: string
  adKey: string
  weekday: number // 0 = Sun, 6 = Sat
  inCurrentMonth: boolean
  inSupportedRange: boolean
  isSaturday: boolean
  isToday: boolean
}

export interface BackupPayload {
  app: 'safa-patro'
  version: 1
  exportedAt: string
  events: PersonalEvent[]
}
