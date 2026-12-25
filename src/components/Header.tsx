import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeftRight, Clock, Moon, Search, Sun, X } from 'lucide-react'
import type {
  LanguageMode,
  NumeralMode,
  OfficialEvent,
  PersonalEvent,
  ThemeMode,
} from '../types/calendar'
import {
  BS_MONTHS,
  bsToAd,
  formatAdDateCompact,
  formatNum,
  parseDateKey,
  toNepaliDigits,
} from '../lib/bsCalendar'
import { LiveNepalClock } from './LiveNepalClock'

interface SearchResult {
  id: string
  bsKey: string
  titleEn: string
  titleNe?: string
  subtitle: string
  badge: string
  badgeTone: 'holiday' | 'festival' | 'personal'
}

interface HeaderProps {
  theme: ThemeMode
  language: LanguageMode
  numerals: NumeralMode
  officialEvents: readonly OfficialEvent[]
  personalEvents: readonly PersonalEvent[]
  searchOpen: boolean
  onSearchOpenChange: (open: boolean) => void
  onToggleTheme: () => void
  onToggleLanguage: () => void
  onToggleNumerals: () => void
  onOpenConverter: () => void
  onJumpToDate: (bsKey: string) => void
}

export function Header({
  theme,
  language,
  numerals,
  officialEvents,
  personalEvents,
  searchOpen,
  onSearchOpenChange,
  onToggleTheme,
  onToggleLanguage,
  onToggleNumerals,
  onOpenConverter,
  onJumpToDate,
}: HeaderProps) {
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        onSearchOpenChange(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [onSearchOpenChange])

  useEffect(() => {
    if (!searchOpen) {
      inputRef.current?.blur()
    }
  }, [searchOpen])

  const results = useMemo<SearchResult[]>(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return []

    const matches: SearchResult[] = []

    for (const ev of officialEvents) {
      const parsed = parseDateKey(ev.bsDate)
      if (!parsed) continue
      const monthMeta = BS_MONTHS[parsed.month - 1]
      const ad = bsToAd(parsed)
      const haystack = [
        ev.titleEn,
        ev.titleNe,
        ev.noteEn ?? '',
        ev.noteNe ?? '',
        monthMeta.en,
        monthMeta.ne,
        ev.bsDate,
      ]
        .join(' ')
        .toLowerCase()

      if (haystack.includes(trimmed)) {
        const bsLabel =
          language === 'bilingual'
            ? `${monthMeta.en} ${formatNum(parsed.day, numerals)} · ${monthMeta.ne}`
            : `${monthMeta.en} ${formatNum(parsed.day, numerals)}`
        matches.push({
          id: `off-${ev.id}`,
          bsKey: ev.bsDate,
          titleEn: ev.titleEn,
          titleNe: ev.titleNe,
          subtitle: `${bsLabel} (${formatAdDateCompact(ad)}, ${ad.year})`,
          badge: ev.isPublicHoliday ? 'Holiday' : 'Festival',
          badgeTone: ev.isPublicHoliday ? 'holiday' : 'festival',
        })
      }
    }

    for (const pev of personalEvents) {
      const parsed = parseDateKey(pev.bsDate)
      if (!parsed) continue
      const monthMeta = BS_MONTHS[parsed.month - 1]
      const ad = bsToAd(parsed)
      const haystack = [pev.title, pev.category, pev.notes ?? '', monthMeta.en, monthMeta.ne, pev.bsDate]
        .join(' ')
        .toLowerCase()

      if (haystack.includes(trimmed)) {
        matches.push({
          id: `per-${pev.id}`,
          bsKey: pev.bsDate,
          titleEn: pev.title,
          subtitle: `${monthMeta.en} ${formatNum(parsed.day, numerals)} (${formatAdDateCompact(ad)}, ${ad.year})`,
          badge: pev.category,
          badgeTone: 'personal',
        })
      }
    }

    return matches.sort((a, b) => a.bsKey.localeCompare(b.bsKey)).slice(0, 12)
  }, [query, officialEvents, personalEvents, language, numerals])

  const handleSelect = (bsKey: string) => {
    onJumpToDate(bsKey)
    onSearchOpenChange(false)
    setQuery('')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/92">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        {/* Two-row layout on <768px, single row on md+ */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5 py-2.5 md:flex-nowrap md:gap-4 md:py-2.5">
          {/* Brand (Row 1 Left) */}
          <div className="flex min-w-0 shrink-0 items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-crimson-600 text-white shadow-sm shadow-crimson-600/25 sm:h-9 sm:w-9"
              aria-hidden="true"
            >
              <span className="font-ne text-sm font-bold leading-none sm:text-base">पा</span>
            </div>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-base">
                  Safa Patro
                </h1>
                {language === 'bilingual' && (
                  <span className="font-ne hidden text-xs font-semibold text-crimson-600 dark:text-crimson-300 lg:inline">
                    सफा पात्रो
                  </span>
                )}
              </div>
              <p className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400 sm:text-[11px]">
                <span className="tabular-nums">
                  {numerals === 'ne' ? `${toNepaliDigits(2083)} BS` : '2083 BS'}
                </span>
                <span className="hidden items-center gap-1 sm:inline-flex">
                  <span aria-hidden="true">·</span>
                  <Clock className="h-2.5 w-2.5 opacity-80" />
                  <LiveNepalClock numerals={numerals} showSeconds />
                </span>
              </p>
            </div>
          </div>

          {/* Search Bar (Row 2 full-width on <768px, centered on md+) */}
          <div
            ref={searchRef}
            className="relative order-3 w-full md:order-2 md:mx-2 md:max-w-sm md:flex-1 lg:mx-4 lg:max-w-md"
          >
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onFocus={() => onSearchOpenChange(true)}
                onChange={(e) => {
                  setQuery(e.target.value)
                  onSearchOpenChange(true)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    onSearchOpenChange(false)
                    setQuery('')
                    inputRef.current?.blur()
                  }
                }}
                placeholder={
                  language === 'bilingual'
                    ? 'Search holidays, दशैँ, my dates...'
                    : 'Search holidays, festivals, dates...'
                }
                aria-label="Search holidays, festivals, and personal dates"
                className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:border-crimson-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-crimson-400 dark:focus:bg-slate-900 sm:min-h-[38px] sm:py-1.5 sm:text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    inputRef.current?.focus()
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {searchOpen && query.trim().length > 0 && (
              <div className="custom-scroll absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 dark:border-slate-700/80 dark:bg-slate-900 dark:shadow-black/50">
                {results.length === 0 ? (
                  <div className="px-4 py-5 text-center text-sm text-slate-500 dark:text-slate-400">
                    No matching events for{' '}
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      “{query.trim()}”
                    </span>
                  </div>
                ) : (
                  <ul className="custom-scroll max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/80">
                    {results.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(item.bsKey)}
                          className="flex w-full items-start justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                              {item.titleEn}
                            </p>
                            {language === 'bilingual' && item.titleNe && (
                              <p className="font-ne truncate text-xs text-slate-600 dark:text-slate-400">
                                {item.titleNe}
                              </p>
                            )}
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {item.subtitle}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              item.badgeTone === 'holiday'
                                ? 'badge-holiday-soft'
                                : item.badgeTone === 'festival'
                                  ? 'badge-festival-soft'
                                  : 'badge-personal-soft'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right Action Controls (Row 1 Right) */}
          <div className="order-2 flex shrink-0 items-center gap-1 sm:gap-1.5 md:order-3">
            <button
              type="button"
              onClick={onOpenConverter}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 transition-colors hover:border-crimson-300 hover:bg-crimson-50 hover:text-crimson-700 dark:border-slate-700/90 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-crimson-400/50 dark:hover:bg-crimson-950/60 dark:hover:text-crimson-200 sm:h-9 sm:rounded-xl sm:px-2.5 sm:text-xs"
              title="Open BS ↔ AD Date Converter"
              aria-label="Open BS to AD Date Converter"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">BS ↔ AD</span>
            </button>

            <button
              type="button"
              onClick={onToggleLanguage}
              title="Toggle Bilingual (ने + EN) vs English-only"
              aria-label={`Language mode: ${language === 'bilingual' ? 'Bilingual' : 'English only'}. Click to switch.`}
              className={`inline-flex h-8 items-center justify-center rounded-lg px-2 text-[11px] font-semibold transition-colors sm:h-9 sm:rounded-xl sm:px-2.5 sm:text-xs ${
                language === 'bilingual'
                  ? 'badge-holiday-soft'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700/90 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {language === 'bilingual' ? 'ने+EN' : 'EN'}
            </button>

            <button
              type="button"
              onClick={onToggleNumerals}
              title="Toggle Devanagari (०-९) vs Arabic (0-9) numerals"
              aria-label={`Numeral mode: ${numerals === 'ne' ? 'Devanagari' : 'Arabic'}. Click to switch.`}
              className={`inline-flex h-8 items-center justify-center rounded-lg px-2 text-[11px] font-semibold tabular-nums transition-colors sm:h-9 sm:rounded-xl sm:px-2.5 sm:text-xs ${
                numerals === 'ne'
                  ? 'badge-holiday-soft'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700/90 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {numerals === 'ne' ? '०-९' : '0-9'}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
              aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700/90 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800 sm:h-9 sm:w-9 sm:rounded-xl"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
