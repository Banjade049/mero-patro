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

export type OfficialEventKind = 'holiday' | 'festival' | 'fasting'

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
  isFasting?: boolean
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
  repeatYearly?: boolean
  createdAt: string // ISO string
}

export type LanguageMode = 'bilingual' | 'en'
export type NumeralMode = 'ne' | 'en'
export type ThemeMode = 'light' | 'dark'
export type UpcomingFilter = 'all' | 'holidays' | 'festivals' | 'fasting' | 'personal'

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

export interface PanchangaInfo {
  tithiIndex: number // 0-29
  tithiNumber: number // 1-15
  tithiNe: string
  tithiEn: string
  pakshaNe: string // शुक्ल पक्ष | कृष्ण पक्ष
  pakshaEn: string // Shukla Paksha | Krishna Paksha
  isShukla: boolean
  nakshatraNe: string
  nakshatraEn: string
  yogaNe: string
  yogaEn: string
  karanaNe: string
  karanaEn: string
  moonSignNe: string
  moonSignEn: string
  sunrise: string // e.g. "05:38 AM"
  sunset: string // e.g. "06:34 PM"
  isEkadashi: boolean
  isPurnima: boolean
  isAunshi: boolean
  isSankranti: boolean
}
