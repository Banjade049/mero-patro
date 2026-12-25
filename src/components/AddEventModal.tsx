import { useEffect, useState } from 'react'
import { CalendarPlus, X } from 'lucide-react'
import type { NumeralMode, PersonalCategory } from '../types/calendar'
import { formatBsDateFull, parseDateKey } from '../lib/bsCalendar'

interface AddEventModalProps {
  open: boolean
  bsKey: string
  numerals: NumeralMode
  onClose: () => void
  onSave: (input: {
    bsDate: string
    title: string
    category: PersonalCategory
    notes?: string
    repeatYearly?: boolean
  }) => void
}

const CATEGORIES: readonly PersonalCategory[] = [
  'Personal',
  'Birthday',
  'Work/School',
  'Reminder',
]

export function AddEventModal({
  open,
  bsKey,
  numerals,
  onClose,
  onSave,
}: AddEventModalProps) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<PersonalCategory>('Personal')
  const [notes, setNotes] = useState('')
  const [repeatYearly, setRepeatYearly] = useState(false)

  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const bs = parseDateKey(bsKey)
  if (!bs) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onSave({
      bsDate: bsKey,
      title: trimmed,
      category,
      notes: notes.trim() || undefined,
      repeatYearly,
    })
    setTitle('')
    setNotes('')
    setCategory('Personal')
    setRepeatYearly(false)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-event-modal-title"
    >
      <div className="w-[92%] max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/25 dark:border-slate-700/80 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="badge-holiday-soft flex h-8 w-8 items-center justify-center rounded-lg">
              <CalendarPlus className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="add-event-modal-title"
                className="text-sm font-bold text-slate-900 dark:text-slate-50"
              >
                Add Personal Date
              </h2>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {formatBsDateFull(bs, numerals)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close add date modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label
              htmlFor="modal-personal-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Title
            </label>
            <input
              id="modal-personal-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Mom's Birthday, Exam Day..."
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-crimson-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-crimson-400 dark:focus:bg-slate-950 sm:text-sm"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    category === cat
                      ? 'border-crimson-600 bg-crimson-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-personal-notes"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Note <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="modal-personal-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add a brief reminder..."
              className="mt-1.5 min-h-[44px] w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-crimson-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-crimson-400 dark:focus:bg-slate-950 sm:text-sm"
            />
          </div>

          <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
            <input
              type="checkbox"
              checked={repeatYearly}
              onChange={(e) => setRepeatYearly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-crimson-600 focus:ring-crimson-500 dark:border-slate-600"
            />
            <span>Repeat every year on this BS date (birthdays / anniversaries)</span>
          </label>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-[1.5] rounded-xl bg-crimson-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-crimson-700 active:bg-crimson-800"
            >
              Save Date
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
