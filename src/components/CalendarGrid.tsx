import { memo, useMemo, useRef } from 'react'
import { CalendarCheck2, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import type {
  LanguageMode,
  NumeralMode,
  OfficialEvent,
  PersonalEvent,
} from '../types/calendar'
import {
  BS_MONTHS,
  SUPPORTED_BS_YEAR,
  WEEKDAYS,
  buildMonthGrid,
  formatNum,
  getAdSpanForBsMonth,
} from '../lib/bsCalendar'
import { getPanchangaForBs } from '../lib/panchanga'
import { getShortEventLabel } from '../data/events2083'

interface CalendarGridProps {
  activeMonth: number // 1-12
  selectedBsKey: string
  todayAdKey: string
  todayIn2083: boolean
  language: LanguageMode
  numerals: NumeralMode
  officialByDate: Map<string, OfficialEvent[]>
  personalByDate: Map<string, PersonalEvent[]>
  onSelectMonth: (month: number) => void
  onPrevMonth: () => void
  onNextMonth: () => void
  onJumpToday: () => void
  onSelectDate: (bsKey: string) => void
}

const PERSONAL_DOT_COLORS: Record<PersonalEvent['category'], string> = {
  Personal: 'bg-sky-500 dark:bg-sky-400',
  Birthday: 'bg-violet-500 dark:bg-violet-400',
  'Work/School': 'bg-emerald-500 dark:bg-emerald-400',
  Reminder: 'bg-amber-500 dark:bg-amber-400',
}

export const CalendarGrid = memo(function CalendarGrid({
  activeMonth,
  selectedBsKey,
  todayAdKey,
  todayIn2083,
  language,
  numerals,
  officialByDate,
  personalByDate,
  onSelectMonth,
  onPrevMonth,
  onNextMonth,
  onJumpToday,
  onSelectDate,
}: CalendarGridProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const monthMeta = BS_MONTHS[activeMonth - 1]
  const adSpan = useMemo(() => getAdSpanForBsMonth(activeMonth), [activeMonth])
  const cells = useMemo(
    () => buildMonthGrid(activeMonth, todayAdKey),
    [activeMonth, todayAdKey],
  )

  const yearLabel = formatNum(SUPPORTED_BS_YEAR, numerals)

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0]
    if (!touch) return
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start) return
    const touch = e.changedTouches[0]
    if (!touch) return

    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    const SWIPE_THRESHOLD = 52

    if (Math.abs(dx) >= SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) onNextMonth()
      else onPrevMonth()
    }
  }

  return (
    <section
      aria-label="Monthly Bikram Sambat Calendar"
      className="flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03] dark:border-slate-800/90 dark:bg-slate-900/80"
    >
      {/* Month Toolbar */}
      <div className="flex flex-col gap-2.5 rounded-t-2xl border-b border-slate-200/80 px-3.5 py-3 dark:border-slate-800/80 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-xl">
            {language === 'bilingual' ? (
              <>
                <span className="font-ne">{monthMeta.ne}</span>{' '}
                <span className="font-normal text-slate-400 dark:text-slate-600">/</span>{' '}
                <span>{monthMeta.en}</span>
              </>
            ) : (
              monthMeta.en
            )}{' '}
            <span className="tabular-nums text-crimson-600 dark:text-crimson-300">
              {yearLabel}
            </span>
          </h2>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {adSpan} · {formatNum(monthMeta.days, numerals)} days
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <div className="inline-flex min-w-0 flex-1 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700/80 dark:bg-slate-950/70 sm:flex-none sm:justify-start">
            <button
              type="button"
              onClick={onPrevMonth}
              disabled={activeMonth === 1}
              aria-label="Previous month"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <label htmlFor="month-selector" className="sr-only">
              Select BS Month
            </label>
            <div className="relative flex min-w-0 items-center">
              <select
                id="month-selector"
                value={activeMonth}
                onChange={(e) => onSelectMonth(Number(e.target.value))}
                className="min-w-0 cursor-pointer appearance-none bg-transparent py-1 pl-2 pr-6 text-center text-xs font-semibold text-slate-800 focus:outline-none dark:text-slate-100 sm:pl-2.5 sm:pr-7"
              >
                {BS_MONTHS.map((m) => (
                  <option
                    key={m.index}
                    value={m.index}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {language === 'bilingual' ? `${m.en} (${m.ne})` : m.en}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-slate-600 dark:text-slate-200"
              />
            </div>

            <button
              type="button"
              onClick={onNextMonth}
              disabled={activeMonth === 12}
              aria-label="Next month"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onJumpToday}
            disabled={!todayIn2083}
            title={
              todayIn2083
                ? 'Jump to Today'
                : 'Today is outside the 2083 BS calendar range'
            }
            className="badge-today-btn inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CalendarCheck2 className="h-3.5 w-3.5" />
            <span>Today</span>
          </button>
        </div>
      </div>

      {/* Weekday Row */}
      <div className="grid grid-cols-7 border-b border-slate-200/80 bg-slate-50/80 dark:border-slate-800/80 dark:bg-slate-950/50">
        {WEEKDAYS.map((wd) => (
          <div
            key={wd.index}
            className={`px-0.5 py-2 text-center sm:px-2 ${
              wd.index === 6
                ? 'bg-crimson-50/60 text-crimson-700 dark:bg-crimson-950/35 dark:text-crimson-300'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <div className="text-[10px] font-semibold uppercase tracking-wider sm:text-[11px]">
              {wd.shortEn}
            </div>
            {language === 'bilingual' && (
              <div className="font-ne hidden text-[10px] font-medium opacity-85 sm:block">
                {wd.shortNe}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Days Grid (swipeable on touch devices) */}
      <div
        className="grid grid-cols-7 touch-pan-y select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {cells.map((cell, idx) => {
          const official = cell.inSupportedRange ? officialByDate.get(cell.bsKey) ?? [] : []
          const personal = cell.inSupportedRange ? personalByDate.get(cell.bsKey) ?? [] : []
          const panchanga = cell.inSupportedRange ? getPanchangaForBs(cell.bs) : null
          const hasPublicHoliday = official.some((ev) => ev.isPublicHoliday)
          const hasFestivalOrVrata =
            official.some((ev) => (ev.isFestival || ev.isFasting) && !ev.isPublicHoliday) ||
            Boolean(panchanga && (panchanga.isEkadashi || panchanga.isPurnima || panchanga.isAunshi))
          const isRedDay = cell.isSaturday || hasPublicHoliday
          const isSelected = cell.inSupportedRange && cell.bsKey === selectedBsKey
          const colIndex = idx % 7
          const isLastColumn = colIndex === 6
          const isLastRow = idx >= cells.length - 7

          const allTags = [
            ...official.map((ev) => ({
              id: ev.id,
              shortLabel: getShortEventLabel(ev, language),
              fullTitleEn: ev.titleEn,
              fullTitleNe: ev.titleNe,
              tone: ev.isPublicHoliday ? ('holiday' as const) : ('festival' as const),
            })),
            ...personal.map((pev) => ({
              id: pev.id,
              shortLabel: pev.title,
              fullTitleEn: `${pev.category}: ${pev.title}`,
              fullTitleNe: undefined,
              tone: 'personal' as const,
            })),
          ]

          const visibleDesktopTags = allTags.slice(0, 1)
          const extraTagCount = allTags.length - visibleDesktopTags.length

          const tooltipAlignClass =
            colIndex <= 1
              ? 'left-0'
              : colIndex >= 5
                ? 'right-0'
                : 'left-1/2 -translate-x-1/2'

          const cellClasses = [
            'group relative flex flex-col justify-between text-left transition-colors duration-150',
            'min-h-[66px] px-1 py-1.5 sm:min-h-[84px] sm:p-2 lg:min-h-[96px]',
            !isLastColumn ? 'border-r border-slate-100 dark:border-slate-800/75' : '',
            !isLastRow ? 'border-b border-slate-100 dark:border-slate-800/75' : '',
            cell.inSupportedRange
              ? 'cursor-pointer active:bg-crimson-50/70 dark:active:bg-crimson-950/40'
              : 'cursor-default opacity-35',
            cell.isToday
              ? 'today-cell-glow z-10'
              : isSelected
                ? 'z-10 bg-crimson-50/70 ring-2 ring-inset ring-crimson-500/80 dark:bg-crimson-950/35 dark:ring-crimson-400/80'
                : cell.isSaturday && cell.inCurrentMonth
                  ? 'bg-crimson-50/25 hover:bg-crimson-50/50 dark:bg-crimson-950/15 dark:hover:bg-crimson-950/30'
                  : cell.inCurrentMonth
                    ? 'hover:bg-slate-50/90 dark:hover:bg-slate-800/45'
                    : 'bg-slate-50/60 hover:bg-slate-100/70 dark:bg-slate-950/35 dark:hover:bg-slate-800/35',
          ]
            .filter(Boolean)
            .join(' ')

          const adCornerLabel =
            cell.ad.day === 1
              ? `${new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(
                  new Date(Date.UTC(cell.ad.year, cell.ad.month - 1, 1)),
                )} 1`
              : String(cell.ad.day)

          const isSpecialTithi =
            panchanga && (panchanga.isEkadashi || panchanga.isPurnima || panchanga.isAunshi)

          return (
            <button
              key={`${cell.bsKey}-${cell.adKey}`}
              type="button"
              disabled={!cell.inSupportedRange}
              onClick={() => cell.inSupportedRange && onSelectDate(cell.bsKey)}
              aria-label={`${BS_MONTHS[cell.bs.month - 1]?.en ?? ''} ${cell.bs.day}, ${cell.bs.year} BS (${cell.ad.year}-${cell.ad.month}-${cell.ad.day})${panchanga ? `, ${panchanga.tithiEn}` : ''}${hasPublicHoliday ? ', Public holiday' : ''}`}
              aria-pressed={isSelected}
              className={cellClasses}
            >
              {/* Top row: BS day + optional TODAY badge, AD date on right */}
              <div className="flex w-full items-start justify-between gap-0.5">
                <div className="flex flex-col items-start gap-0.5">
                  <span
                    className={`inline-flex h-6 min-w-[22px] items-center justify-center rounded-md px-0.5 text-[14px] font-bold leading-none tabular-nums sm:h-7 sm:min-w-[28px] sm:rounded-lg sm:px-1 sm:text-lg ${
                      cell.isToday
                        ? 'bg-crimson-600 text-white shadow-sm'
                        : !cell.inCurrentMonth
                          ? isRedDay
                            ? 'text-crimson-400/80 dark:text-crimson-300/45'
                            : 'text-slate-400 dark:text-slate-600'
                          : isRedDay
                            ? 'text-crimson-600 dark:text-crimson-300'
                            : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {formatNum(cell.bs.day, numerals)}
                  </span>
                  {cell.isToday && (
                    <span className="hidden rounded bg-crimson-600/15 px-1 py-[1px] text-[8px] font-bold uppercase tracking-wider text-crimson-700 dark:bg-crimson-500/25 dark:text-crimson-200 md:inline-block">
                      {language === 'bilingual' ? 'आज · TODAY' : 'TODAY'}
                    </span>
                  )}
                </div>

                <span
                  className={`whitespace-nowrap text-[8px] font-medium leading-none tracking-tight tabular-nums sm:text-[10px] sm:tracking-normal ${
                    !cell.inCurrentMonth
                      ? 'text-slate-400/75 dark:text-slate-600'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {adCornerLabel}
                </span>
              </div>

              {/* Middle: Tithi (always visible on BOTH mobile & desktop) */}
              {panchanga && (
                <span
                  className={`block w-full truncate py-0.5 text-[10px] font-medium leading-[1.45] sm:text-[10px] ${
                    isSpecialTithi
                      ? 'font-semibold text-amber-700 dark:text-[#FCD34D]'
                      : !cell.inCurrentMonth
                        ? 'text-slate-400/80 dark:text-slate-500'
                        : 'text-slate-600 dark:text-[#CBD5E1]'
                  } ${language === 'bilingual' ? 'font-ne' : ''}`}
                  title={`${panchanga.pakshaEn} ${panchanga.tithiEn} (${panchanga.pakshaNe} ${panchanga.tithiNe})`}
                >
                  {language === 'bilingual' ? panchanga.tithiNe : panchanga.tithiEn}
                </span>
              )}

              {/* Desktop Event Pill */}
              {visibleDesktopTags.length > 0 && (
                <div className="hidden w-full flex-col gap-0.5 md:flex">
                  {visibleDesktopTags.map((tag) => (
                    <div
                      key={tag.id}
                      title={
                        tag.fullTitleNe
                          ? `${tag.fullTitleEn} — ${tag.fullTitleNe}`
                          : tag.fullTitleEn
                      }
                      className={`group/tag relative w-full rounded-md px-1.5 py-[2px] text-[10px] font-semibold leading-[1.45] ${
                        tag.tone === 'holiday'
                          ? 'badge-holiday-soft'
                          : tag.tone === 'festival'
                            ? 'badge-festival-soft'
                            : 'badge-personal-soft'
                      }`}
                    >
                      <span
                        className={`block truncate py-[1px] ${language === 'bilingual' && tag.tone !== 'personal' ? 'font-ne' : ''}`}
                      >
                        {tag.shortLabel}
                      </span>

                      <span
                        role="tooltip"
                        className={`pointer-events-none invisible absolute bottom-full z-50 mb-1.5 w-max max-w-[220px] rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-left text-[11px] font-medium leading-snug text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/tag:visible group-hover/tag:opacity-100 dark:border-slate-600 dark:bg-slate-800 ${tooltipAlignClass}`}
                      >
                        <span className="block">{tag.fullTitleEn}</span>
                        {tag.fullTitleNe && (
                          <span className="font-ne mt-0.5 block text-[10px] font-normal text-slate-300">
                            {tag.fullTitleNe}
                          </span>
                        )}
                      </span>
                    </div>
                  ))}
                  {extraTagCount > 0 && (
                    <div className="px-0.5 text-[9px] font-semibold text-slate-500 dark:text-slate-400">
                      +{formatNum(extraTagCount, numerals)} more
                    </div>
                  )}
                </div>
              )}

              {/* Mobile (<768px) Clean Dot Indicators Only */}
              {(hasPublicHoliday || hasFestivalOrVrata || personal.length > 0) ? (
                <div className="mt-0.5 flex items-center justify-center gap-1 md:hidden">
                  {hasPublicHoliday && (
                    <span className="h-1.5 w-1.5 rounded-full bg-crimson-600 dark:bg-crimson-400" />
                  )}
                  {hasFestivalOrVrata && (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                  )}
                  {personal.slice(0, 2).map((pev) => (
                    <span
                      key={pev.id}
                      className={`h-1.5 w-1.5 rounded-full ${PERSONAL_DOT_COLORS[pev.category]}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="h-2 md:hidden" aria-hidden="true" />
              )}
            </button>
          )
        })}
      </div>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50/70 px-3.5 py-2 text-[10px] font-medium text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/40 dark:text-slate-400 sm:px-5 sm:text-[11px]">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-crimson-600 dark:bg-crimson-400" />
            Public Holiday / Sat
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500 dark:bg-amber-400" />
            Festival / Fasting
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-500 dark:bg-sky-400" />
            Personal Date
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-[#CBD5E1]" />
            Tithi (<span className="font-ne py-0.5 leading-[1.4]">तिथि</span>)
          </span>
        </div>
        <span className="hidden md:inline">
          Use{' '}
          <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            ←
          </kbd>{' '}
          <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            →
          </kbd>{' '}
          to switch months
        </span>
        <span className="text-slate-400 dark:text-slate-500 md:hidden">
          Swipe left/right for months
        </span>
      </div>
    </section>
  )
})
