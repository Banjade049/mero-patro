import { memo, useEffect, useState } from 'react'
import type { NumeralMode } from '../types/calendar'
import { toNepaliDigits } from '../lib/bsCalendar'

interface LiveNepalClockProps {
  numerals: NumeralMode
  showSeconds?: boolean
  className?: string
}

function formatNst(date: Date, numerals: NumeralMode, showSeconds: boolean): string {
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu',
    hour: 'numeric',
    minute: '2-digit',
    ...(showSeconds ? { second: '2-digit' } : {}),
    hour12: true,
  }).format(date)
  return numerals === 'ne' ? toNepaliDigits(formatted) : formatted
}

/**
 * Isolated live Nepal Standard Time (UTC+5:45) clock.
 * Manages its own interval so ticking never re-renders the calendar grid or Panchanga panel.
 */
export const LiveNepalClock = memo(function LiveNepalClock({
  numerals,
  showSeconds = true,
  className = '',
}: LiveNepalClockProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const ms = showSeconds ? 1000 : 60_000
    const id = window.setInterval(() => setNow(new Date()), ms)
    return () => window.clearInterval(id)
  }, [showSeconds])

  return (
    <span
      className={`tabular-nums ${className}`}
      title="Live Nepal Standard Time (UTC+5:45)"
    >
      {formatNst(now, numerals, showSeconds)} NST
    </span>
  )
})
