import { useMemo, useState } from 'react'
import { ArrowLeftRight, CalendarArrowUp, X } from 'lucide-react'
import type {
  AdDate,
  BsDate,
  LanguageMode,
  NumeralMode,
  OfficialEvent,
} from '../types/calendar'
import {
  BS_MONTHS,
  SUPPORTED_BS_YEAR,
  WEEKDAYS,
  adToBs,
  bsToAd,
  formatAdDateFull,
  formatBsDateFull,
  formatBsDateNepali,
  formatBsKey,
  formatNum,
  getBsMonthDays,
  getWeekdayForAd,
  isValidAdDate,
} from '../lib/bsCalendar'

interface DateConverterModalProps {
  open: boolean
  initialBsKey: string
  language: LanguageMode
  numerals: NumeralMode
  officialByDate: Map<string, OfficialEvent[]>
  onClose: () => void
  onJumpToDate: (bsKey: string) => void
}

type Direction = 'bs-to-ad' | 'ad-to-bs'

function parseInitialBs(key: string): BsDate {
  const [y, m, d] = key.split('-').map(Number)
  if (
    y === SUPPORTED_BS_YEAR &&
    m >= 1 &&
    m <= 12 &&
    d >= 1 &&
    d <= getBsMonthDays(SUPPORTED_BS_YEAR, m)
  ) {
    return { year: y, month: m, day: d }
  }
  return { year: SUPPORTED_BS_YEAR, month: 1, day: 1 }
}

function toIsoInputValue(ad: AdDate): string {
  const mm = String(ad.month).padStart(2, '0')
  const dd = String(ad.day).padStart(2, '0')
  return `${ad.year}-${mm}-${dd}`
}

export function DateConverterModal({
  open,
  initialBsKey,
  language,
  numerals,
  officialByDate,
  onClose,
  onJumpToDate,
}: DateConverterModalProps) {
  const initialBs = parseInitialBs(initialBsKey)
  const initialAd = bsToAd(initialBs)

  const [direction, setDirection] = useState<Direction>('bs-to-ad')
  const [bsMonth, setBsMonth] = useState(initialBs.month)
  const [bsDay, setBsDay] = useState(initialBs.day)
  const [adInput, setAdInput] = useState(toIsoInputValue(initialAd))

  const maxBsDay = getBsMonthDays(SUPPORTED_BS_YEAR, bsMonth)
  const clampedBsDay = Math.min(bsDay, maxBsDay)

  const result = useMemo(() => {
    if (direction === 'bs-to-ad') {
      const bs: BsDate = { year: SUPPORTED_BS_YEAR, month: bsMonth, day: clampedBsDay }
      const ad = bsToAd(bs)
      const bsKey = formatBsKey(bs)
      const weekday = WEEKDAYS[getWeekdayForAd(ad)]
      const events = officialByDate.get(bsKey) ?? []
      return {
        valid: true as const,
        bs,
        ad,
        bsKey,
        weekday,
        events,
      }
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(adInput)
    if (!match) {
      return {
        valid: false as const,
        message: 'Please select or enter a valid Gregorian (AD) date.',
      }
    }

    const ad: AdDate = {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
    }

    if (!isValidAdDate(ad)) {
      return {
        valid: false as const,
        message: 'That calendar date does not exist.',
      }
    }

    const bs = adToBs(ad)
    if (!bs) {
      return {
        valid: false as const,
        message: '2083 BS supports AD dates from April 14, 2026 to April 13, 2027.',
      }
    }

    const bsKey = formatBsKey(bs)
    const weekday = WEEKDAYS[getWeekdayForAd(ad)]
    const events = officialByDate.get(bsKey) ?? []
    return {
      valid: true as const,
      bs,
      ad,
      bsKey,
      weekday,
      events,
    }
  }, [direction, bsMonth, clampedBsDay, adInput, officialByDate])

  if (!open) return null

  const handleSwap = () => {
    if (direction === 'bs-to-ad') {
      if (result.valid) {
        setAdInput(toIsoInputValue(result.ad))
      }
      setDirection('ad-to-bs')
    } else {
      if (result.valid) {
        setBsMonth(result.bs.month)
        setBsDay(result.bs.day)
      }
      setDirection('bs-to-ad')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="converter-title"
    >
      <div className="w-[92%] max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/25 dark:border-slate-700/80 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="badge-holiday-soft flex h-8 w-8 items-center justify-center rounded-lg">
              <ArrowLeftRight className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="converter-title"
                className="text-sm font-bold text-slate-900 dark:text-slate-50"
              >
                BS ↔ AD Date Converter
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Exact UTC-safe 2083 BS mapping
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close date converter"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          {/* Mode Toggle */}
          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setDirection('bs-to-ad')}
              className={`min-h-[40px] flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
                direction === 'bs-to-ad'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              BS → AD
            </button>
            <button
              type="button"
              onClick={handleSwap}
              title="Swap direction"
              aria-label="Swap conversion direction"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-crimson-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-crimson-300"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDirection('ad-to-bs')}
              className={`min-h-[40px] flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
                direction === 'ad-to-bs'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              AD → BS
            </button>
          </div>

          {/* Inputs */}
          {direction === 'bs-to-ad' ? (
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Year (BS)
                </label>
                <div className="mt-1 flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold tabular-nums text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
                  {formatNum(SUPPORTED_BS_YEAR, numerals)}
                </div>
              </div>
              <div>
                <label
                  htmlFor="conv-bs-month"
                  className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  Month
                </label>
                <select
                  id="conv-bs-month"
                  value={bsMonth}
                  onChange={(e) => {
                    const nextMonth = Number(e.target.value)
                    setBsMonth(nextMonth)
                    const nextMax = getBsMonthDays(SUPPORTED_BS_YEAR, nextMonth)
                    if (bsDay > nextMax) setBsDay(nextMax)
                  }}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-base font-medium text-slate-900 focus:border-crimson-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-sm"
                >
                  {BS_MONTHS.map((m) => (
                    <option key={m.index} value={m.index}>
                      {language === 'bilingual' ? `${m.en} (${m.ne})` : m.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="conv-bs-day"
                  className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  Day
                </label>
                <select
                  id="conv-bs-day"
                  value={clampedBsDay}
                  onChange={(e) => setBsDay(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-base font-medium tabular-nums text-slate-900 focus:border-crimson-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-sm"
                >
                  {Array.from({ length: maxBsDay }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {formatNum(d, numerals)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label
                htmlFor="conv-ad-date"
                className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
              >
                Gregorian Date (2026-04-14 to 2027-04-13)
              </label>
              <input
                id="conv-ad-date"
                type="date"
                min="2026-04-14"
                max="2027-04-13"
                value={adInput}
                onChange={(e) => setAdInput(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base font-medium text-slate-900 focus:border-crimson-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-sm"
              />
            </div>
          )}

          {/* Output Card */}
          {result.valid ? (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/70">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {direction === 'bs-to-ad' ? 'Converted AD Date' : 'Converted BS Date'}
              </p>
              <p className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {direction === 'bs-to-ad'
                  ? formatAdDateFull(result.ad)
                  : formatBsDateFull(result.bs, numerals)}
              </p>
              {direction === 'ad-to-bs' && language === 'bilingual' && (
                <p className="font-ne mt-0.5 text-sm font-semibold text-crimson-600 dark:text-crimson-300">
                  {formatBsDateNepali(result.bs)}
                </p>
              )}
              <p
                className={`mt-1 text-xs font-medium ${
                  result.weekday.index === 6
                    ? 'text-crimson-600 dark:text-crimson-300'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {result.weekday.en}
                {language === 'bilingual' && (
                  <span className="font-ne ml-1.5">· {result.weekday.ne}</span>
                )}
              </p>

              {result.events.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                  {result.events.map((ev) => (
                    <div key={ev.id} className="flex items-start gap-2">
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          ev.isPublicHoliday
                            ? 'bg-crimson-600 dark:bg-crimson-400'
                            : 'bg-amber-500 dark:bg-amber-400'
                        }`}
                      />
                      <div className="text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          {ev.titleEn}
                        </span>
                        {language === 'bilingual' && (
                          <span className="font-ne ml-1.5 text-slate-500 dark:text-slate-400">
                            ({ev.titleNe})
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  onJumpToDate(result.bsKey)
                  onClose()
                }}
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-crimson-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-crimson-700 active:bg-crimson-800"
              >
                <CalendarArrowUp className="h-4 w-4" />
                <span>Jump to Date on Calendar</span>
              </button>
            </div>
          ) : (
            <div className="badge-festival-soft rounded-2xl p-4 text-xs font-medium">
              {result.message}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
