import type { AdDate, BsDate, CalendarCell, NumeralMode } from '../types/calendar'

export const SUPPORTED_BS_YEAR = 2083

export const BS_2083_MONTH_LENGTHS = [
  31, // Baisakh
  31, // Jestha
  32, // Ashadh
  31, // Shrawan
  31, // Bhadra
  31, // Ashwin
  30, // Kartik
  29, // Mangsir
  30, // Poush
  29, // Magh
  30, // Falgun
  30, // Chaitra
] as const // Sum = 365 days

export const BS_2083_TOTAL_DAYS = 365

// Verified anchor: Baisakh 1, 2083 BS === April 14, 2026 AD (UTC midnight)
const BS_2083_START_UTC = Date.UTC(2026, 3, 14) // Month is 0-indexed: 3 = April
const BS_2083_END_UTC = Date.UTC(2027, 3, 13) // Chaitra 30, 2083 BS === April 13, 2027 AD
const MS_PER_DAY = 86_400_000

export interface MonthMeta {
  index: number // 1-12
  en: string
  ne: string
  shortEn: string
  days: number
}

export const BS_MONTHS: readonly MonthMeta[] = [
  { index: 1, en: 'Baisakh', ne: 'बैशाख', shortEn: 'Bai', days: 31 },
  { index: 2, en: 'Jestha', ne: 'जेठ', shortEn: 'Jes', days: 31 },
  { index: 3, en: 'Ashadh', ne: 'असार', shortEn: 'Ash', days: 32 },
  { index: 4, en: 'Shrawan', ne: 'साउन', shortEn: 'Shr', days: 31 },
  { index: 5, en: 'Bhadra', ne: 'भदौ', shortEn: 'Bha', days: 31 },
  { index: 6, en: 'Ashwin', ne: 'असोज', shortEn: 'Asw', days: 31 },
  { index: 7, en: 'Kartik', ne: 'कार्तिक', shortEn: 'Kar', days: 30 },
  { index: 8, en: 'Mangsir', ne: 'मंसिर', shortEn: 'Man', days: 29 },
  { index: 9, en: 'Poush', ne: 'पुस', shortEn: 'Pou', days: 30 },
  { index: 10, en: 'Magh', ne: 'माघ', shortEn: 'Mag', days: 29 },
  { index: 11, en: 'Falgun', ne: 'फागुन', shortEn: 'Fal', days: 30 },
  { index: 12, en: 'Chaitra', ne: 'चैत', shortEn: 'Cha', days: 30 },
] as const

export const AD_MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

export const AD_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

export interface WeekdayMeta {
  index: number
  en: string
  shortEn: string
  ne: string
  shortNe: string
}

export const WEEKDAYS: readonly WeekdayMeta[] = [
  { index: 0, en: 'Sunday', shortEn: 'Sun', ne: 'आइतबार', shortNe: 'आइत' },
  { index: 1, en: 'Monday', shortEn: 'Mon', ne: 'सोमबार', shortNe: 'सोम' },
  { index: 2, en: 'Tuesday', shortEn: 'Tue', ne: 'मंगलबार', shortNe: 'मंगल' },
  { index: 3, en: 'Wednesday', shortEn: 'Wed', ne: 'बुधबार', shortNe: 'बुध' },
  { index: 4, en: 'Thursday', shortEn: 'Thu', ne: 'बिहिबार', shortNe: 'बिहि' },
  { index: 5, en: 'Friday', shortEn: 'Fri', ne: 'शुक्रबार', shortNe: 'शुक्र' },
  { index: 6, en: 'Saturday', shortEn: 'Sat', ne: 'शनिबार', shortNe: 'शनि' },
] as const

const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'] as const

export function toNepaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => NEPALI_DIGITS[Number(digit)])
}

export function formatNum(value: string | number, mode: NumeralMode): string {
  return mode === 'ne' ? toNepaliDigits(value) : String(value)
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

export function formatBsKey(bs: BsDate): string {
  return `${bs.year}-${pad2(bs.month)}-${pad2(bs.day)}`
}

export function formatAdKey(ad: AdDate): string {
  return `${ad.year}-${pad2(ad.month)}-${pad2(ad.day)}`
}

export function parseDateKey(key: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!match) return null
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  }
}

export function getBsMonthDays(year: number, month: number): number {
  if (year !== SUPPORTED_BS_YEAR) {
    throw new RangeError(`Year ${year} BS is outside the supported 2083 BS range.`)
  }
  if (month < 1 || month > 12 || !Number.isInteger(month)) {
    throw new RangeError(`Invalid BS month: ${month}`)
  }
  return BS_2083_MONTH_LENGTHS[month - 1]
}

export function isValidBsDate(bs: BsDate): boolean {
  if (bs.year !== SUPPORTED_BS_YEAR) return false
  if (!Number.isInteger(bs.month) || bs.month < 1 || bs.month > 12) return false
  if (!Number.isInteger(bs.day)) return false
  const maxDay = BS_2083_MONTH_LENGTHS[bs.month - 1]
  return bs.day >= 1 && bs.day <= maxDay
}

export function isValidAdDate(ad: AdDate): boolean {
  if (!Number.isInteger(ad.year) || !Number.isInteger(ad.month) || !Number.isInteger(ad.day)) {
    return false
  }
  if (ad.month < 1 || ad.month > 12 || ad.day < 1 || ad.day > 31) return false
  const check = new Date(Date.UTC(ad.year, ad.month - 1, ad.day))
  return (
    check.getUTCFullYear() === ad.year &&
    check.getUTCMonth() === ad.month - 1 &&
    check.getUTCDate() === ad.day
  )
}

export function adToUtcMs(ad: AdDate): number {
  return Date.UTC(ad.year, ad.month - 1, ad.day)
}

export function utcMsToAd(utcMs: number): AdDate {
  const d = new Date(utcMs)
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  }
}

export function getWeekdayFromUtc(utcMs: number): number {
  return new Date(utcMs).getUTCDay()
}

export function getWeekdayForAd(ad: AdDate): number {
  return getWeekdayFromUtc(adToUtcMs(ad))
}

export function bsToDayOffset(bs: BsDate): number {
  if (!isValidBsDate(bs)) {
    throw new RangeError(`BS date out of range (2083 BS): ${formatBsKey(bs)}`)
  }
  let offset = 0
  for (let m = 0; m < bs.month - 1; m++) {
    offset += BS_2083_MONTH_LENGTHS[m]
  }
  return offset + (bs.day - 1)
}

export function dayOffsetToBs(offset: number): BsDate {
  if (!Number.isInteger(offset) || offset < 0 || offset >= BS_2083_TOTAL_DAYS) {
    throw new RangeError(`Offset out of 2083 BS range: ${offset}`)
  }
  let remaining = offset
  for (let m = 0; m < 12; m++) {
    const len = BS_2083_MONTH_LENGTHS[m]
    if (remaining < len) {
      return {
        year: SUPPORTED_BS_YEAR,
        month: m + 1,
        day: remaining + 1,
      }
    }
    remaining -= len
  }
  throw new RangeError(`Failed to resolve BS date for offset: ${offset}`)
}

export function bsToAd(bs: BsDate): AdDate {
  const offset = bsToDayOffset(bs)
  return utcMsToAd(BS_2083_START_UTC + offset * MS_PER_DAY)
}

export function adToBs(ad: AdDate): BsDate | null {
  if (!isValidAdDate(ad)) return null
  const utcMs = adToUtcMs(ad)
  if (utcMs < BS_2083_START_UTC || utcMs > BS_2083_END_UTC) return null
  const offset = Math.round((utcMs - BS_2083_START_UTC) / MS_PER_DAY)
  return dayOffsetToBs(offset)
}

export function isAdIn2083Range(ad: AdDate): boolean {
  if (!isValidAdDate(ad)) return false
  const ms = adToUtcMs(ad)
  return ms >= BS_2083_START_UTC && ms <= BS_2083_END_UTC
}

export function getBs2083RangeLabel(): string {
  return 'Apr 14, 2026 – Apr 13, 2027'
}

/**
 * Returns today's AD date using Nepal Time (UTC+5:45) so users always get
 * the accurate local Nepali calendar date regardless of browser timezone.
 */
export function getTodayNepal(): { ad: AdDate; bs: BsDate | null; adKey: string; bsKey: string | null } {
  const now = new Date()
  const nepalOffsetMs = (5 * 60 + 45) * 60_000
  const nepalDate = new Date(now.getTime() + nepalOffsetMs)
  const ad: AdDate = {
    year: nepalDate.getUTCFullYear(),
    month: nepalDate.getUTCMonth() + 1,
    day: nepalDate.getUTCDate(),
  }
  const bs = adToBs(ad)
  return {
    ad,
    bs,
    adKey: formatAdKey(ad),
    bsKey: bs ? formatBsKey(bs) : null,
  }
}

export function getTodayUtcMs(): number {
  const { ad } = getTodayNepal()
  return adToUtcMs(ad)
}

/**
 * Returns formatted current Nepal Standard Time (UTC+5:45), e.g. "9:48 PM" or "९:४८ PM".
 */
export function formatCurrentNepalTime(numerals: NumeralMode, date: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
  return numerals === 'ne' ? toNepaliDigits(formatted) : formatted
}

export function getDaysDifferenceFromToday(targetBs: BsDate, todayAd?: AdDate): number {
  const targetAd = bsToAd(targetBs)
  const baseAd = todayAd ?? getTodayNepal().ad
  return Math.round((adToUtcMs(targetAd) - adToUtcMs(baseAd)) / MS_PER_DAY)
}

export function formatRelativeDay(diff: number, numerals: NumeralMode): { text: string; compact: string; isPast: boolean; isToday: boolean } {
  if (diff === 0) {
    return { text: 'Today', compact: 'Today', isPast: false, isToday: true }
  }
  if (diff === 1) {
    return { text: 'Tomorrow', compact: 'Tomorrow', isPast: false, isToday: false }
  }
  if (diff === -1) {
    return { text: 'Yesterday', compact: `${formatNum(1, numerals)}d ago`, isPast: true, isToday: false }
  }
  if (diff > 1) {
    const n = formatNum(diff, numerals)
    return { text: `In ${n} days`, compact: `In ${n}d`, isPast: false, isToday: false }
  }
  const abs = Math.abs(diff)
  const n = formatNum(abs, numerals)
  return { text: `${n} days ago`, compact: `${n}d ago`, isPast: true, isToday: false }
}

export function formatBsDateFull(bs: BsDate, numerals: NumeralMode): string {
  const m = BS_MONTHS[bs.month - 1]
  return `${m.en} ${formatNum(bs.day, numerals)}, ${formatNum(bs.year, numerals)}`
}

export function formatBsDateNepali(bs: BsDate): string {
  const m = BS_MONTHS[bs.month - 1]
  return `${toNepaliDigits(bs.day)} ${m.ne} ${toNepaliDigits(bs.year)}`
}

export function formatAdDateFull(ad: AdDate): string {
  return `${AD_MONTHS_EN[ad.month - 1]} ${ad.day}, ${ad.year}`
}

export function formatAdDateCompact(ad: AdDate): string {
  return `${AD_MONTHS_SHORT[ad.month - 1]} ${ad.day}`
}

export function getAdSpanForBsMonth(month: number): string {
  const days = BS_2083_MONTH_LENGTHS[month - 1]
  const startAd = bsToAd({ year: SUPPORTED_BS_YEAR, month, day: 1 })
  const endAd = bsToAd({ year: SUPPORTED_BS_YEAR, month, day: days })
  const startLabel = AD_MONTHS_SHORT[startAd.month - 1]
  const endLabel = AD_MONTHS_SHORT[endAd.month - 1]
  if (startAd.year === endAd.year) {
    return `${startLabel} – ${endLabel} ${endAd.year}`
  }
  return `${startLabel} ${startAd.year} – ${endLabel} ${endAd.year}`
}

/**
 * Generates the 7-column calendar grid (Sunday to Saturday) for a 2083 BS month.
 * Leading/trailing cells outside the 2083 BS boundary gracefully compute their exact
 * AD dates and neighboring BS placeholders (marked inSupportedRange: false).
 */
export function buildMonthGrid(month: number, todayAdKey: string): CalendarCell[] {
  const daysInMonth = getBsMonthDays(SUPPORTED_BS_YEAR, month)
  const firstDayOffset = bsToDayOffset({ year: SUPPORTED_BS_YEAR, month, day: 1 })
  const firstDayUtc = BS_2083_START_UTC + firstDayOffset * MS_PER_DAY
  const startWeekday = getWeekdayFromUtc(firstDayUtc)

  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7
  const cells: CalendarCell[] = []

  for (let i = 0; i < totalCells; i++) {
    const offsetFromMonthStart = i - startWeekday
    const globalOffset = firstDayOffset + offsetFromMonthStart
    const utcMs = BS_2083_START_UTC + globalOffset * MS_PER_DAY
    const ad = utcMsToAd(utcMs)
    const adKey = formatAdKey(ad)
    const weekday = i % 7
    const inCurrentMonth = offsetFromMonthStart >= 0 && offsetFromMonthStart < daysInMonth

    let bs: BsDate
    let inSupportedRange = false
    let bsKey: string

    if (globalOffset >= 0 && globalOffset < BS_2083_TOTAL_DAYS) {
      bs = dayOffsetToBs(globalOffset)
      inSupportedRange = true
      bsKey = formatBsKey(bs)
    } else if (globalOffset < 0) {
      // Trailing days of Chaitra 2082 BS (Chaitra 2082 had 30 days)
      const prevDay = 30 + globalOffset + 1
      bs = { year: 2082, month: 12, day: prevDay }
      bsKey = formatBsKey(bs)
    } else {
      // Leading days of Baisakh 2084 BS
      const nextDay = globalOffset - BS_2083_TOTAL_DAYS + 1
      bs = { year: 2084, month: 1, day: nextDay }
      bsKey = formatBsKey(bs)
    }

    cells.push({
      bs,
      ad,
      bsKey,
      adKey,
      weekday,
      inCurrentMonth,
      inSupportedRange,
      isSaturday: weekday === 6,
      isToday: adKey === todayAdKey,
    })
  }

  return cells
}
