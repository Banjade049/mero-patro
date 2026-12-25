import { useRef, useState } from 'react'
import {
  AlertCircle,
  Bell,
  Briefcase,
  Cake,
  CalendarHeart,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  Repeat,
  Sunrise,
  Sunset,
  Trash2,
  Upload,
} from 'lucide-react'
import type {
  AdDate,
  LanguageMode,
  NumeralMode,
  OfficialEvent,
  PersonalCategory,
  PersonalEvent,
} from '../types/calendar'
import {
  WEEKDAYS,
  bsToAd,
  formatAdDateFull,
  formatBsDateFull,
  formatBsDateNepali,
  formatRelativeDay,
  getDaysDifferenceFromToday,
  getWeekdayForAd,
  parseDateKey,
} from '../lib/bsCalendar'
import { formatSunTime, getPanchangaForBs } from '../lib/panchanga'
import { LiveNepalClock } from './LiveNepalClock'

interface DayInspectorProps {
  selectedBsKey: string
  todayAd: AdDate
  pulseKey: number
  language: LanguageMode
  numerals: NumeralMode
  officialEvents: OfficialEvent[]
  personalEvents: PersonalEvent[]
  onOpenAddModal: () => void
  onDeletePersonalEvent: (id: string) => void
  onExportJson: () => void
  onImportJson: (rawText: string) => { importedCount: number; skippedCount: number }
}

function getCategoryStyle(category: PersonalCategory) {
  switch (category) {
    case 'Birthday':
      return {
        icon: Cake,
        pill: 'bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-500/20 dark:text-violet-200 dark:border-violet-400/35',
        border: 'border-violet-200/80 dark:border-violet-500/25',
      }
    case 'Work/School':
      return {
        icon: Briefcase,
        pill: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/35',
        border: 'border-emerald-200/80 dark:border-emerald-500/25',
      }
    case 'Reminder':
      return {
        icon: Bell,
        pill: 'badge-festival-soft',
        border: 'border-amber-200/80 dark:border-amber-500/25',
      }
    default:
      return {
        icon: CalendarHeart,
        pill: 'badge-personal-soft',
        border: 'border-sky-200/80 dark:border-sky-500/25',
      }
  }
}

export function DayInspector({
  selectedBsKey,
  todayAd,
  pulseKey,
  language,
  numerals,
  officialEvents,
  personalEvents,
  onOpenAddModal,
  onDeletePersonalEvent,
  onExportJson,
  onImportJson,
}: DayInspectorProps) {
  const [backupFeedback, setBackupFeedback] = useState<{
    tone: 'ok' | 'err'
    message: string
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const bs = parseDateKey(selectedBsKey)
  if (!bs) return null

  const ad = bsToAd(bs)
  const panchanga = getPanchangaForBs(bs)
  const weekday = WEEKDAYS[getWeekdayForAd(ad)]
  const diff = getDaysDifferenceFromToday(bs, todayAd)
  const relative = formatRelativeDay(diff, numerals)
  const isRed = weekday.index === 6 || officialEvents.some((e) => e.isPublicHoliday)

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const res = onImportJson(text)
      setBackupFeedback({
        tone: 'ok',
        message:
          res.skippedCount > 0
            ? `Imported ${res.importedCount} dates (${res.skippedCount} skipped).`
            : `Imported ${res.importedCount} personal date${res.importedCount === 1 ? '' : 's'}.`,
      })
    } catch (err) {
      setBackupFeedback({
        tone: 'err',
        message: err instanceof Error ? err.message : 'Failed to import JSON file.',
      })
    }
    window.setTimeout(() => setBackupFeedback(null), 4500)
  }

  const autoVrataTags = [
    panchanga.isEkadashi ? (language === 'bilingual' ? 'एकादशी व्रत' : 'Ekadashi Vrata') : null,
    panchanga.isPurnima ? (language === 'bilingual' ? 'पूर्णिमा' : 'Purnima') : null,
    panchanga.isAunshi ? (language === 'bilingual' ? 'औंसी' : 'Aunshi') : null,
    panchanga.isSankranti ? (language === 'bilingual' ? 'संक्रान्ति' : 'Sankranti') : null,
  ].filter(Boolean) as string[]

  return (
    <section
      key={pulseKey > 0 ? `pulse-${pulseKey}` : 'inspector'}
      aria-label="Selected Day Details and Daily Panchanga"
      className={`custom-scroll shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03] dark:border-slate-800/90 dark:bg-slate-900/80 lg:max-h-[64%] lg:overflow-y-auto ${
        pulseKey > 0 ? 'animate-inspector-pulse' : ''
      }`}
    >
      {/* Selected Date Header */}
      <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-semibold uppercase tracking-wider ${
              isRed
                ? 'text-crimson-600 dark:text-crimson-300'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {weekday.en}
            {language === 'bilingual' && (
              <span className="font-ne ml-1.5 font-medium normal-case tracking-normal opacity-90">
                · {weekday.ne}
              </span>
            )}
          </span>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
              relative.isToday
                ? 'bg-crimson-600 text-white'
                : relative.isPast
                  ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  : 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/20 dark:text-emerald-200'
            }`}
          >
            {relative.text}
          </span>
        </div>

        <h3 className="mt-1.5 text-[22px] font-bold leading-snug tracking-tight text-slate-900 dark:text-slate-50 sm:text-xl">
          {formatBsDateFull(bs, numerals)}
        </h3>
        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
          {language === 'bilingual' ? (
            <p className="font-ne py-0.5 text-[14px] font-semibold leading-[1.45] text-crimson-600 dark:text-crimson-300 sm:text-xs">
              {formatBsDateNepali(bs)}
            </p>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:hidden">
            <Clock className="h-3 w-3" />
            <LiveNepalClock numerals={numerals} showSeconds />
          </span>
        </div>
        <p className="mt-0.5 text-[13px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
          {formatAdDateFull(ad)} (AD)
        </p>
      </div>

      {/* Daily Panchanga (दैनिक पञ्चाङ्ग) */}
      <div className="border-b border-slate-100 bg-slate-50/60 px-4 py-3 dark:border-slate-800/80 dark:bg-slate-950/35 sm:py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <h4 className="font-ne py-0.5 text-[11px] font-semibold uppercase leading-[1.4] tracking-wider text-slate-500 dark:text-slate-400 sm:text-[10px]">
            {language === 'bilingual' ? 'दैनिक पञ्चाङ्ग · Panchanga' : 'Daily Panchanga'}
          </h4>
          {autoVrataTags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {autoVrataTags.map((label) => (
                <span
                  key={label}
                  className="badge-festival-soft font-ne rounded-full px-2 py-0.5 text-[10px] font-semibold leading-[1.35] sm:text-[9px]"
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-2 grid grid-cols-2 items-stretch gap-2 text-[14px] sm:gap-x-3 sm:gap-y-1.5 sm:text-[11px]">
          <div className="min-w-0 rounded-lg bg-white/85 px-2.5 py-1.5 dark:bg-slate-900/70 sm:px-2 sm:py-1">
            <span className="block py-0.5 text-[10px] font-medium uppercase leading-[1.35] tracking-wide text-slate-500 dark:text-slate-400 sm:text-[9px]">
              {language === 'bilingual' ? 'तिथि · Tithi' : 'Tithi'}
            </span>
            <span className={`block break-words py-0.5 font-bold leading-[1.4] text-slate-900 dark:text-slate-100 sm:font-semibold ${language === 'bilingual' ? 'font-ne' : ''}`}>
              {language === 'bilingual'
                ? `${panchanga.tithiNe} (${panchanga.pakshaNe})`
                : `${panchanga.tithiEn} (${panchanga.pakshaEn.split(' ')[0]})`}
            </span>
          </div>

          <div className="min-w-0 rounded-lg bg-white/85 px-2.5 py-1.5 dark:bg-slate-900/70 sm:px-2 sm:py-1">
            <span className="block py-0.5 text-[10px] font-medium uppercase leading-[1.35] tracking-wide text-slate-500 dark:text-slate-400 sm:text-[9px]">
              {language === 'bilingual' ? 'नक्षत्र · Nakshatra' : 'Nakshatra'}
            </span>
            <span className={`block break-words py-0.5 font-bold leading-[1.4] text-slate-900 dark:text-slate-100 sm:font-semibold ${language === 'bilingual' ? 'font-ne' : ''}`}>
              {language === 'bilingual' ? panchanga.nakshatraNe : panchanga.nakshatraEn}
            </span>
          </div>

          <div className="min-w-0 rounded-lg bg-white/85 px-2.5 py-1.5 dark:bg-slate-900/70 sm:px-2 sm:py-1">
            <span className="block py-0.5 text-[10px] font-medium uppercase leading-[1.35] tracking-wide text-slate-500 dark:text-slate-400 sm:text-[9px]">
              {language === 'bilingual' ? 'योग · Yoga' : 'Yoga'}
            </span>
            <span className={`block break-words py-0.5 font-bold leading-[1.4] text-slate-900 dark:text-slate-100 sm:font-semibold ${language === 'bilingual' ? 'font-ne' : ''}`}>
              {language === 'bilingual' ? panchanga.yogaNe : panchanga.yogaEn}
            </span>
          </div>

          <div className="min-w-0 rounded-lg bg-white/85 px-2.5 py-1.5 dark:bg-slate-900/70 sm:px-2 sm:py-1">
            <span className="block py-0.5 text-[10px] font-medium uppercase leading-[1.35] tracking-wide text-slate-500 dark:text-slate-400 sm:text-[9px]">
              {language === 'bilingual' ? 'करण · Karana' : 'Karana'}
            </span>
            <span className={`block break-words py-0.5 font-bold leading-[1.4] text-slate-900 dark:text-slate-100 sm:font-semibold ${language === 'bilingual' ? 'font-ne' : ''}`}>
              {language === 'bilingual' ? panchanga.karanaNe : panchanga.karanaEn}
            </span>
          </div>

          <div className="min-w-0 rounded-lg bg-white/85 px-2.5 py-1.5 dark:bg-slate-900/70 sm:px-2 sm:py-1">
            <span className="block py-0.5 text-[10px] font-medium uppercase leading-[1.35] tracking-wide text-slate-500 dark:text-slate-400 sm:text-[9px]">
              {language === 'bilingual' ? 'चन्द्रराशि · Moon Sign' : 'Moon Sign'}
            </span>
            <span className={`block break-words py-0.5 font-bold leading-[1.4] text-slate-900 dark:text-slate-100 sm:font-semibold ${language === 'bilingual' ? 'font-ne' : ''}`}>
              {language === 'bilingual' ? panchanga.moonSignNe : panchanga.moonSignEn}
            </span>
          </div>

          <div className="flex min-w-0 flex-col justify-center gap-0.5 rounded-lg bg-white/85 px-2.5 py-1.5 dark:bg-slate-900/70 sm:px-2 sm:py-1">
            <div className="flex items-center gap-1.5 text-[12px] font-bold tabular-nums text-amber-700 dark:text-amber-300 sm:text-[10px] sm:font-semibold">
              <Sunrise className="h-3.5 w-3.5 shrink-0 sm:h-3 sm:w-3" />
              <span title="Sunrise (सूर्योदय)">{formatSunTime(panchanga.sunrise, numerals)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[12px] font-bold tabular-nums text-indigo-600 dark:text-indigo-300 sm:text-[10px] sm:font-semibold">
              <Sunset className="h-3.5 w-3.5 shrink-0 sm:h-3 sm:w-3" />
              <span title="Sunset (सूर्यास्त)">{formatSunTime(panchanga.sunset, numerals)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Official Holidays & Festivals */}
      <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800/80 sm:py-2.5">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-[10px]">
          Holidays & Festivals
        </h4>
        {officialEvents.length === 0 ? (
          <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400 sm:text-xs">
            No official holiday or festival on this date.
          </p>
        ) : (
          <ul className="mt-2 space-y-2 sm:mt-1.5 sm:space-y-1.5">
            {officialEvents.map((ev) => (
              <li
                key={ev.id}
                className={`rounded-xl px-3 py-2.5 sm:px-2.5 sm:py-2 ${
                  ev.isPublicHoliday ? 'badge-holiday-soft' : 'badge-festival-soft'
                }`}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide sm:text-[9px] ${
                      ev.isPublicHoliday
                        ? 'bg-crimson-600 text-white'
                        : 'bg-amber-600 text-white dark:bg-amber-500 dark:text-slate-950'
                    }`}
                  >
                    {ev.isPublicHoliday
                      ? 'Public Holiday'
                      : ev.kind === 'fasting'
                        ? 'Fasting / Vrata'
                        : 'Festival'}
                  </span>
                  {ev.scope && ev.scope !== 'national' && (
                    <span className="rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-700 dark:bg-slate-900/75 dark:text-slate-200 sm:text-[9px]">
                      {ev.scope === 'valley'
                        ? 'Kathmandu Valley'
                        : ev.scope === 'women'
                          ? 'For Women'
                          : ev.scope}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 break-words text-[15px] font-bold leading-snug text-slate-900 dark:text-white sm:mt-1 sm:text-xs">
                  {ev.titleEn}
                </p>
                {language === 'bilingual' && (
                  <p className="font-ne break-words py-0.5 text-[13px] font-medium leading-[1.45] text-slate-700 dark:text-slate-200 sm:text-[11px]">
                    {ev.titleNe}
                  </p>
                )}
                {ev.noteEn && (
                  <p className="mt-0.5 break-words text-[14px] leading-[1.5] text-slate-600 dark:text-slate-300 sm:text-[11px] sm:leading-snug">
                    {ev.noteEn}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Personal Dates Manager */}
      <div className="px-4 py-3 sm:py-2.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-[10px]">
            My Dates ({personalEvents.length})
          </h4>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Date</span>
          </button>
        </div>

        {personalEvents.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            No personal dates saved here yet.
          </p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {personalEvents.map((pev) => {
              const style = getCategoryStyle(pev.category)
              const Icon = style.icon
              return (
                <li
                  key={pev.id}
                  className={`flex items-start justify-between gap-2 rounded-xl border bg-slate-50/70 p-2.5 dark:bg-slate-950/50 ${style.border}`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${style.pill}`}
                      >
                        <Icon className="h-2.5 w-2.5" />
                        {pev.category}
                      </span>
                      {pev.repeatYearly && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          <Repeat className="h-2.5 w-2.5" />
                          Yearly
                        </span>
                      )}
                    </div>
                    <p className="mt-1 break-words text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {pev.title}
                    </p>
                    {pev.notes && (
                      <p className="mt-0.5 break-words text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                        {pev.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePersonalEvent(pev.id)}
                    aria-label={`Delete ${pev.title}`}
                    title="Delete event"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-crimson-50 hover:text-crimson-600 dark:hover:bg-crimson-500/20 dark:hover:text-crimson-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {/* JSON Export / Import */}
        <div className="mt-2.5 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>

          {backupFeedback && (
            <p
              className={`mt-2 flex items-center gap-1.5 text-[11px] font-medium ${
                backupFeedback.tone === 'ok'
                  ? 'text-emerald-600 dark:text-emerald-300'
                  : 'text-crimson-600 dark:text-crimson-300'
              }`}
            >
              {backupFeedback.tone === 'ok' ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{backupFeedback.message}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
