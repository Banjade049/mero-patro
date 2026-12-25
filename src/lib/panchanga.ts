import type { AdDate, BsDate, NumeralMode, PanchangaInfo } from '../types/calendar'
import { bsToAd, toNepaliDigits } from './bsCalendar'

const KATHMANDU_LAT = 27.7172
const KATHMANDU_LON = 85.324
const NST_OFFSET_HOURS = 5.75 // UTC+5:45
const DEG2RAD = Math.PI / 180
const RAD2DEG = 180 / Math.PI

const TITHI_NAMES_NE = [
  'प्रतिपदा',
  'द्वितीया',
  'तृतीया',
  'चतुर्थी',
  'पञ्चमी',
  'षष्ठी',
  'सप्तमी',
  'अष्टमी',
  'नवमी',
  'दशमी',
  'एकादशी',
  'द्वादशी',
  'त्रयोदशी',
  'चतुर्दशी',
  'पूर्णिमा',
  'औंसी',
] as const

const TITHI_NAMES_EN = [
  'Pratipada',
  'Dwitiya',
  'Tritiya',
  'Chaturthi',
  'Panchami',
  'Shashthi',
  'Saptami',
  'Ashtami',
  'Navami',
  'Dashami',
  'Ekadashi',
  'Dwadashi',
  'Trayodashi',
  'Chaturdashi',
  'Purnima',
  'Aunshi',
] as const

const NAKSHATRA_NE = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'अश्लेषा',
  'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपदा', 'उत्तराभाद्रपदा', 'रेवती',
] as const

const NAKSHATRA_EN = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
] as const

const YOGA_NE = [
  'विष्कम्भ', 'प्रीति', 'आयुष्मान्', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल',
  'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान्',
  'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'ऐन्द्र', 'वैधृति',
] as const

const YOGA_EN = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula',
  'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
] as const

const MOVABLE_KARANA_NE = ['बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि'] as const
const MOVABLE_KARANA_EN = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'] as const

const RASHI_NE = [
  'मेष', 'वृष', 'मिथुन', 'कर्कट', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन',
] as const

const RASHI_EN = [
  'Aries (Mesh)', 'Taurus (Vrishabha)', 'Gemini (Mithuna)', 'Cancer (Karkat)',
  'Leo (Simha)', 'Virgo (Kanya)', 'Libra (Tula)', 'Scorpio (Vrishchika)',
  'Sagittarius (Dhanu)', 'Capricorn (Makar)', 'Aquarius (Kumbha)', 'Pisces (Meena)',
] as const

function norm360(deg: number): number {
  const r = deg % 360
  return r < 0 ? r + 360 : r
}

/** Julian Day from UTC timestamp in ms */
function utcMsToJd(utcMs: number): number {
  return utcMs / 86_400_000 + 2440587.5
}

/** Solar apparent ecliptic longitude (degrees, tropical) — Jean Meeus Ch. 25 */
function sunLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T)
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T)
  const Mr = M * DEG2RAD
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
    0.000289 * Math.sin(3 * Mr)
  return norm360(L0 + C)
}

/** Lunar ecliptic longitude (degrees, tropical) — simplified Meeus Ch. 47 */
function moonLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0
  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T)
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG2RAD
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG2RAD
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG2RAD
  const F = norm360(93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * DEG2RAD

  const corr =
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M) -
    0.040923 * Math.sin(M - Mp) -
    0.03472 * Math.sin(D) -
    0.030383 * Math.sin(M + Mp) +
    0.015327 * Math.sin(2 * D - 2 * F)

  return norm360(Lp + corr)
}

/** Lahiri Ayanamsa for epoch near 2026–2027 (degrees) */
function lahiriAyanamsa(jd: number): number {
  const yearsFrom2000 = (jd - 2451545.0) / 365.25
  return 23.85 + yearsFrom2000 * (50.29 / 3600)
}

function getKarana(halfTithiIndex: number): { ne: string; en: string } {
  // halfTithiIndex: 0..59
  if (halfTithiIndex === 0) return { ne: 'किंस्तुघ्न', en: 'Kimstughna' }
  if (halfTithiIndex === 57) return { ne: 'शकुनि', en: 'Shakuni' }
  if (halfTithiIndex === 58) return { ne: 'चतुष्पाद', en: 'Chatushpada' }
  if (halfTithiIndex === 59) return { ne: 'नाग', en: 'Naga' }
  const idx = (halfTithiIndex - 1) % 7
  return { ne: MOVABLE_KARANA_NE[idx], en: MOVABLE_KARANA_EN[idx] }
}

function formatClockMinutes(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440
  const h24 = Math.floor(wrapped / 60)
  const m = wrapped % 60
  const suffix = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`
}

/**
 * NOAA approximate sunrise/sunset for Kathmandu (27.7172° N, 85.3240° E) in NST (UTC+5:45).
 */
export function getKathmanduSunTimes(ad: AdDate): {
  sunrise: string
  sunset: string
  sunriseMinutesNst: number
} {
  const startOfYear = Date.UTC(ad.year, 0, 1)
  const cur = Date.UTC(ad.year, ad.month - 1, ad.day)
  const dayOfYear = Math.floor((cur - startOfYear) / 86_400_000) + 1

  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1)
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma))
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma)

  const latRad = KATHMANDU_LAT * DEG2RAD
  const cosHa =
    Math.cos(90.833 * DEG2RAD) / (Math.cos(latRad) * Math.cos(decl)) -
    Math.tan(latRad) * Math.tan(decl)
  const haDeg = Math.acos(Math.max(-1, Math.min(1, cosHa))) * RAD2DEG

  const solarNoonUtc = 720 - 4 * KATHMANDU_LON - eqTime
  const sunriseNst = solarNoonUtc - 4 * haDeg + NST_OFFSET_HOURS * 60
  const sunsetNst = solarNoonUtc + 4 * haDeg + NST_OFFSET_HOURS * 60

  return {
    sunrise: formatClockMinutes(sunriseNst),
    sunset: formatClockMinutes(sunsetNst),
    sunriseMinutesNst: sunriseNst,
  }
}

const panchangaCache = new Map<string, PanchangaInfo>()

/**
 * Computes full Nepali Panchanga details for a given BS date at Kathmandu sunrise.
 * Results are cached per BS date key for instant O(1) lookup.
 */
export function getPanchangaForBs(bs: BsDate): PanchangaInfo {
  const key = `${bs.year}-${bs.month}-${bs.day}`
  const cached = panchangaCache.get(key)
  if (cached) return cached

  const ad = bsToAd(bs)
  const sun = getKathmanduSunTimes(ad)

  // Evaluate lunar/solar longitudes at Kathmandu sunrise (UTC)
  const utcMidnightMs = Date.UTC(ad.year, ad.month - 1, ad.day)
  const sunriseUtcMs = utcMidnightMs + (sun.sunriseMinutesNst - NST_OFFSET_HOURS * 60) * 60_000
  const jd = utcMsToJd(sunriseUtcMs)

  const ayanamsa = lahiriAyanamsa(jd)
  const sunTrop = sunLongitude(jd)
  const moonTrop = moonLongitude(jd)
  const sunSid = norm360(sunTrop - ayanamsa)
  const moonSid = norm360(moonTrop - ayanamsa)

  // Tithi (0..29): 0..14 = Shukla (15 = Purnima), 15..29 = Krishna (29 = Aunshi)
  const elongation = norm360(moonTrop - sunTrop)
  const tithiIndex = Math.floor(elongation / 12) % 30
  const isShukla = tithiIndex < 15
  const tithiNumber = (tithiIndex % 15) + 1 // 1..15

  let tithiNameIdx = tithiNumber - 1
  if (tithiIndex === 14) tithiNameIdx = 14 // Purnima
  if (tithiIndex === 29) tithiNameIdx = 15 // Aunshi

  // Nakshatra (0..26)
  const nakshatraIndex = Math.floor(moonSid / (360 / 27)) % 27
  // Yoga (0..26)
  const yogaIndex = Math.floor(norm360(sunSid + moonSid) / (360 / 27)) % 27
  // Karana (half-tithi 0..59)
  const karana = getKarana(Math.floor(elongation / 6) % 60)
  // Moon Sign / Chandra Rashi (0..11)
  const rashiIndex = Math.floor(moonSid / 30) % 12

  const info: PanchangaInfo = {
    tithiIndex,
    tithiNumber,
    tithiNe: TITHI_NAMES_NE[tithiNameIdx],
    tithiEn: TITHI_NAMES_EN[tithiNameIdx],
    pakshaNe: isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष',
    pakshaEn: isShukla ? 'Shukla Paksha' : 'Krishna Paksha',
    isShukla,
    nakshatraNe: NAKSHATRA_NE[nakshatraIndex],
    nakshatraEn: NAKSHATRA_EN[nakshatraIndex],
    yogaNe: YOGA_NE[yogaIndex],
    yogaEn: YOGA_EN[yogaIndex],
    karanaNe: karana.ne,
    karanaEn: karana.en,
    moonSignNe: RASHI_NE[rashiIndex],
    moonSignEn: RASHI_EN[rashiIndex],
    sunrise: sun.sunrise,
    sunset: sun.sunset,
    isEkadashi: tithiNumber === 11,
    isPurnima: tithiIndex === 14,
    isAunshi: tithiIndex === 29,
    isSankranti: bs.day === 1,
  }

  panchangaCache.set(key, info)
  return info
}

export function formatSunTime(timeStr: string, numerals: NumeralMode): string {
  return numerals === 'ne' ? toNepaliDigits(timeStr) : timeStr
}
