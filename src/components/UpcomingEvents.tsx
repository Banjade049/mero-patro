import { memo, useMemo, useState } from 'react'
import { CalendarClock, ChevronDown, ChevronRight, ChevronUp } from 'lucide-react'
import type {
  AdDate,
  LanguageMode,
  NumeralMode,
  OfficialEvent,
  PersonalEvent,
  UpcomingFilter,
} from '../types/calendar'
import {
  BS_MONTHS,
  bsToAd,
  formatAdDateCompact,
  formatNum,
  getDaysDifferenceFromToday,
  parseDateKey,
} from '../lib/bsCalendar'

interface UpcomingEventsProps {
  todayAd: AdDate
  language: LanguageMode
  numerals: NumeralMode
  officialEvents: readonly OfficialEvent[]
  personalEvents: readonly PersonalEvent[]
  onJumpToDate: (bsKey: string) => void
}

interface UpcomingItem {
  id: string
  bsKey: string
  titleEn: string
  titleNe?: string
  dateLabel: string
  diff: number
  isPublicHoliday: boolean
  isFestival: boolean
  isFasting: boolean
  isPersonal: boolean
}

const FILTER_PILLS: readonly { id: UpcomingFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'holidays', label: 'Holidays' },
  { id: 'festivals', label: 'Festivals' },
  { id: 'fasting', label: 'Fasting/Vrata' },
  { id: 'personal', label: 'My Dates' },
]

function formatCountdown(diff: number, numerals: NumeralMode): { text: string; isToday: boolean } {
  if (diff === 0) return { text: 'Today', isToday: true }
  if (diff === 1) return { text: 'Tomorrow', isToday: false }
  if (diff < 30) return { text: `In ${formatNum(diff, numerals)} days`, isToday: false }
  const months = Math.floor(diff / 30)
  if (months === 1) return { text: `In ${formatNum(1, numerals)} month`, isToday: false }
  return { text: `In ${formatNum(months, numerals)} months`, isToday: false }
}

const INITIAL_VISIBLE = 5

export const UpcomingEvents = memo(function UpcomingEvents({
  todayAd,
  language,
  numerals,
  officialEvents,
  personalEvents,
  onJumpToDate,
}: UpcomingEventsProps) {
  const [filter, setFilter] = useState<UpcomingFilter>('all')
  const [expanded, setExpanded] = useState(false)

  const upcomingItems = useMemo<UpcomingItem[]>(() => {
    const items: UpcomingItem[] = []

    for (const ev of officialEvents) {
      const bs = parseDateKey(ev.bsDate)
      if (!bs) continue
      const diff = getDaysDifferenceFromToday(bs, todayAd)
      if (diff < 0) continue

      const ad = bsToAd(bs)
      const monthMeta = BS_MONTHS[bs.month - 1]

      items.push({
        id: `off-${ev.id}`,
        bsKey: ev.bsDate,
        titleEn: ev.titleEn,
        titleNe: ev.titleNe,
        dateLabel: `${monthMeta.shortEn} ${formatNum(bs.day, numerals)} · ${formatAdDateCompact(ad)}`,
        diff,
        isPublicHoliday: ev.isPublicHoliday,
        isFestival: ev.isFestival,
        isFasting: Boolean(ev.isFasting || ev.kind === 'fasting'),
        isPersonal: false,
      })
    }

    for (const pev of personalEvents) {
      const bs = parseDateKey(pev.bsDate)
      if (!bs) continue
      const diff = getDaysDifferenceFromToday(bs, todayAd)
      if (diff < 0) continue

      const ad = bsToAd(bs)
      const monthMeta = BS_MONTHS[bs.month - 1]

      items.push({
        id: `per-${pev.id}`,
        bsKey: pev.bsDate,
        titleEn: pev.title,
        dateLabel: `${monthMeta.shortEn} ${formatNum(bs.day, numerals)} · ${formatAdDateCompact(ad)}`,
        diff,
        isPublicHoliday: false,
        isFestival: false,
        isFasting: false,
        isPersonal: true,
      })
    }

    return items.sort((a, b) => a.diff - b.diff || a.titleEn.localeCompare(b.titleEn))
  }, [officialEvents, personalEvents, todayAd, numerals])

  const filtered = useMemo(() => {
    switch (filter) {
      case 'holidays':
        return upcomingItems.filter((i) => i.isPublicHoliday)
      case 'festivals':
        return upcomingItems.filter((i) => i.isFestival)
      case 'fasting':
        return upcomingItems.filter((i) => i.isFasting)
      case 'personal':
        return upcomingItems.filter((i) => i.isPersonal)
      default:
        return upcomingItems
    }
  }, [upcomingItems, filter])

  const visibleItems = expanded ? filtered : filtered.slice(0, INITIAL_VISIBLE)
  const hasMore = filtered.length > INITIAL_VISIBLE

  return (
    <section
      aria-label="Upcoming Events and Countdowns"
      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03] dark:border-slate-800/90 dark:bg-slate-900/80 lg:min-h-[160px] lg:flex-1"
    >
      <div className="shrink-0 border-b border-slate-100 px-4 py-2.5 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-crimson-600 dark:text-crimson-300" />
            <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Upcoming
            </h3>
          </div>
          <span className="text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
            {formatNum(filtered.length, numerals)} event{filtered.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Filter Tabs */}
        <div className="mt-2 flex flex-wrap gap-1">
          {FILTER_PILLS.map((pill) => {
            const active = filter === pill.id
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  setFilter(pill.id)
                  setExpanded(false)
                }}
                className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {pill.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* No nested scroll trap on mobile; smooth internal scroll on desktop */}
      <div className="custom-scroll lg:flex-1 lg:overflow-y-auto">
        {visibleItems.length === 0 ? (
          <div className="px-4 py-7 text-center text-xs text-slate-500 dark:text-slate-400">
            {filter === 'personal'
              ? 'No upcoming personal dates in 2083 BS.'
              : 'No upcoming events matching this filter.'}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/75">
            {visibleItems.map((item) => {
              const countdown = formatCountdown(item.diff, numerals)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onJumpToDate(item.bsKey)}
                    className="group flex w-full items-center justify-between gap-2.5 px-4 py-2 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            item.isPublicHoliday
                              ? 'bg-crimson-600 dark:bg-crimson-400'
                              : item.isPersonal
                                ? 'bg-sky-500 dark:bg-sky-400'
                                : 'bg-amber-500 dark:bg-amber-400'
                          }`}
                        />
                        <p className="break-words text-[14px] font-semibold leading-snug text-slate-900 dark:text-slate-100 sm:truncate sm:text-[13px]">
                          {item.titleEn}
                        </p>
                      </div>
                      {language === 'bilingual' && item.titleNe && (
                        <p className="font-ne mt-0.5 break-words py-0.5 pl-3 text-[12px] leading-[1.4] text-slate-600 dark:text-slate-400 sm:truncate sm:text-[11px]">
                          {item.titleNe}
                        </p>
                      )}
                      <p className="mt-0.5 pl-3 text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-[10px]">
                        {item.dateLabel}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <span
                        className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                          countdown.isToday
                            ? 'bg-crimson-600 text-white'
                            : item.diff <= 7
                              ? 'badge-holiday-soft'
                              : 'border border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700/80 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {countdown.text}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500 dark:text-slate-600 dark:group-hover:text-slate-400" />
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {hasMore && (
          <div className="border-t border-slate-100 px-4 py-2 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="flex w-full items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-semibold text-crimson-600 transition-colors hover:bg-crimson-50 dark:text-crimson-300 dark:hover:bg-crimson-950/40"
            >
              {expanded ? (
                <>
                  <span>Show less</span>
                  <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  <span>Show all ({formatNum(filtered.length, numerals)})</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  )
})
