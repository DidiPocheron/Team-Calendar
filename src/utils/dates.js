// Utilitaires de dates (tout en heure locale, format ISO "AAAA-MM-JJ")

export const MOIS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]
export const JOURS_COURTS = ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa']

const pad = (n) => String(n).padStart(2, '0')

export function toISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function fromISO(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

export function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

export function isWeekend(date) {
  const day = date.getDay()
  return day === 0 || day === 6
}

export function formatFR(iso) {
  return fromISO(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Dimanche de Pâques (algorithme de Meeus/Jones/Butcher)
function easterSunday(year) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

const cache = new Map()

// Jours fériés en France métropolitaine : { 'AAAA-MM-JJ': 'Nom' }
export function joursFeries(year) {
  if (cache.has(year)) return cache.get(year)
  const paques = easterSunday(year)
  const list = {
    [`${year}-01-01`]: "Jour de l'an",
    [toISO(addDays(paques, 1))]: 'Lundi de Pâques',
    [`${year}-05-01`]: 'Fête du Travail',
    [`${year}-05-08`]: 'Victoire 1945',
    [toISO(addDays(paques, 39))]: 'Ascension',
    [toISO(addDays(paques, 50))]: 'Lundi de Pentecôte',
    [`${year}-07-14`]: 'Fête nationale',
    [`${year}-08-15`]: 'Assomption',
    [`${year}-11-01`]: 'Toussaint',
    [`${year}-11-11`]: 'Armistice 1918',
    [`${year}-12-25`]: 'Noël',
  }
  cache.set(year, list)
  return list
}

export function nomFerie(date) {
  return joursFeries(date.getFullYear())[toISO(date)]
}

export function isJourOuvre(date) {
  return !isWeekend(date) && !nomFerie(date)
}

// Nombre de jours ouvrés d'une absence, éventuellement limité à une période
export function joursOuvres(startISO, endISO, borneDebut, borneFin) {
  let start = fromISO(startISO)
  let end = fromISO(endISO)
  if (borneDebut && start < borneDebut) start = borneDebut
  if (borneFin && end > borneFin) end = borneFin
  let count = 0
  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    if (isJourOuvre(d)) count++
  }
  return count
}
