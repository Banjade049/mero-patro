# Safa Patro (सफा पात्रो)

A fast, minimal, **100% ad-free** Bikram Sambat (BS) 2083 Nepali calendar and personal important-dates tracker built with React, TypeScript, Vite, and Tailwind CSS.

No ads, no tracking scripts, no horoscopes, and no clutter — everything is stored locally in your browser.

## Features

- **Exact 2083 BS ↔ AD Engine**: UTC-safe bidirectional mapping for `Baisakh 1, 2083` (`April 14, 2026`) through `Chaitra 30, 2083` (`April 13, 2027`) with verified 365-day month lengths and Nepal Time (`UTC+5:45`) today detection.
- **46 Verified Holidays & Festivals**: Preloaded 2083 BS Nepal public holidays and major festivals with English and Nepali (Devanagari) titles, concise cell pills, and full hover tooltips.
- **Personal Dates Manager**: Add, categorize (`Personal`, `Birthday`, `Work/School`, `Reminder`), and delete your own dates on any BS date with `localStorage` persistence and validated **JSON Export / Import** backup.
- **Upcoming Events & Countdowns**: Sorted upcoming list with countdown pills (`Today`, `In 5d`) and filters (`All`, `Holidays`, `Festivals`, `My Dates`).
- **Instant Global Search**: Real-time bilingual search across official holidays, festivals, and personal dates.
- **BS ↔ AD Date Converter**: Bidirectional modal converter with weekday display, matching holiday detection, and one-click **Jump to Date on Calendar**.
- **Accessible Light & Dark Mode**: High-contrast WCAG-friendly color palette with Nepali Crimson (`#DC2626`) accent, bilingual (`ने+EN`) vs English-only toggle, and Devanagari (`०-९`) vs Arabic (`0-9`) numeral toggle.
- **Responsive & Touch-Friendly**: Clean single-screen desktop layout with balanced sidebar height, mobile 2-row header, dot-only small-screen calendar cells, and horizontal swipe gestures for switching months (plus `←` / `→` arrow keys and `Escape` on desktop).
- **Live Nepal Time (`NST`)**: Subtle real-time `Asia/Kathmandu` readout updated every minute.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **lucide-react**
- **Inter + Noto Sans Devanagari**

## Run Locally

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run build
npm run lint
```

## Privacy

Zero analytics, zero cookies, zero external API calls for your dates. Your preferences and personal dates live strictly in your browser's `localStorage` and can be backed up anytime via JSON export.
