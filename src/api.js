import { CHEMIN_API, DONNEES_TEST, SECONDES_PAR_JOUR } from './config'
import { donneesExemple } from './mock'
import { addDays, isJourOuvre, toISO } from './utils/dates'

// Récupère la liste brute d'une source (tableau JSON ou objet qui contient un tableau)
export async function chargerSource(source, debut, fin, signal) {
  if (DONNEES_TEST || !source.ticket) return { exemple: true, lignes: donneesExemple(source.id) }
  const chemin = CHEMIN_API.replaceAll('{ticket}', encodeURIComponent(source.ticket))
    .replaceAll('{debut}', debut)
    .replaceAll('{fin}', fin)
  // Appel relayé par le serveur Vite, qui ajoute l'authentification (voir vite.config.js)
  const res = await fetch(`/api${chemin}`, { headers: { Accept: 'application/json' }, signal })
  if (res.status === 401 || res.status === 403) throw new Error(`accès refusé (HTTP ${res.status}), vérifiez API_USER et API_PASSWORD`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  return { exemple: false, lignes: extraireListe(json) }
}

function extraireListe(json) {
  if (Array.isArray(json)) return json
  for (const cle of ['worklogs', 'results', 'values', 'data', 'items']) {
    if (Array.isArray(json?.[cle])) return json[cle]
  }
  throw new Error('Format de réponse inattendu (tableau attendu)')
}

// "2026-12-08T06:49:00.000+0000" -> Date (le fuseau "+0000" est rendu compatible avec tous les navigateurs)
function lireDate(texte) {
  return new Date(String(texte).replace(/([+-]\d{2})(\d{2})$/, '$1:$2'))
}

// "1d 4h 30m" -> secondes (utilisé si timeSpentSeconds est absent)
function lireDuree(texte = '') {
  const unites = { w: 5 * SECONDES_PAR_JOUR, d: SECONDES_PAR_JOUR, h: 3600, m: 60 }
  let total = 0
  for (const [, n, u] of String(texte).matchAll(/(\d+(?:[.,]\d+)?)\s*([wdhm])/g)) {
    total += parseFloat(n.replace(',', '.')) * unites[u]
  }
  return total
}

// Transforme une ligne d'API en jours d'absence : [{ nom, type, date, jours }]
// Une durée de plusieurs jours est répartie sur les jours ouvrés à partir de "started".
export function versJours(ligne, type) {
  const nom = ligne.DisplayName ?? ligne.displayName ?? ligne.author?.displayName ?? 'Inconnu'
  const debut = lireDate(ligne.started)
  if (Number.isNaN(debut.getTime())) return []
  const secondes = Number(ligne.timeSpentSeconds) || lireDuree(ligne.timeSpent)
  let reste = Math.round((secondes / SECONDES_PAR_JOUR) * 100) / 100
  if (reste <= 0) return []

  const jours = []
  let d = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate())
  // Si l'absence démarre un jour non ouvré, on la garde sur ce jour-là (cas rare)
  if (!isJourOuvre(d)) {
    const part = Math.min(1, reste)
    jours.push({ nom, type, date: toISO(d), jours: part })
    reste -= part
    d = addDays(d, 1)
  }
  for (let garde = 0; reste > 0 && garde < 400; garde++, d = addDays(d, 1)) {
    if (!isJourOuvre(d)) continue
    const part = Math.min(1, reste)
    jours.push({ nom, type, date: toISO(d), jours: part })
    reste -= part
  }
  return jours
}
