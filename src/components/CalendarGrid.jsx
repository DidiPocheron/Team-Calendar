import { SOURCES } from '../config'
import { JOURS_COURTS, daysInMonth, isJourOuvre, isWeekend, nomFerie, toISO } from '../utils/dates'

const TYPES = Object.fromEntries(SOURCES.map((s) => [s.id, s]))
const fmt = (n) => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 })

// Planning en lecture seule : une ligne par personne, une colonne par jour du mois
export default function CalendarGrid({ year, month, jours, filtreTypes }) {
  const nbJours = daysInMonth(year, month)
  const dates = Array.from({ length: nbJours }, (_, i) => new Date(year, month, i + 1))
  const debutMois = toISO(dates[0])
  const finMois = toISO(dates[nbJours - 1])
  const aujourdHui = toISO(new Date())

  const visibles = jours.filter((j) => filtreTypes.includes(j.type) && j.date >= debutMois && j.date <= finMois)

  // Index : nom -> date -> { type -> jours }
  const index = new Map()
  for (const j of visibles) {
    if (!index.has(j.nom)) index.set(j.nom, new Map())
    const parDate = index.get(j.nom)
    if (!parDate.has(j.date)) parDate.set(j.date, {})
    const cell = parDate.get(j.date)
    cell[j.type] = (cell[j.type] ?? 0) + j.jours
  }
  // L'équipe = toutes les personnes présentes dans les données (même sans absence ce mois-ci)
  const personnes = [...new Set(jours.map((j) => j.nom))].sort((a, b) => a.localeCompare(b, 'fr'))

  const classeJour = (d) => {
    const c = []
    if (isWeekend(d)) c.push('weekend')
    if (nomFerie(d)) c.push('ferie')
    if (toISO(d) === aujourdHui) c.push('today')
    return c.join(' ')
  }

  const absentsParJour = dates.map((d) =>
    isJourOuvre(d)
      ? personnes.filter((p) => Object.keys(index.get(p)?.get(toISO(d)) ?? {}).some((t) => !TYPES[t]?.horsTotal)).length
      : 0,
  )

  return (
    <div className="grid-wrapper">
      <table className="grid">
        <thead>
          <tr>
            <th className="col-membre">Équipe</th>
            {dates.map((d) => (
              <th key={d.getDate()} className={classeJour(d)} title={nomFerie(d) || ''}>
                <span className="jour-nom">{JOURS_COURTS[d.getDay()]}</span>
                <span className="jour-num">{d.getDate()}</span>
              </th>
            ))}
            <th className="col-total" title="Jours d'absence ce mois-ci (hors jours fériés)">Total</th>
          </tr>
        </thead>
        <tbody>
          {personnes.length === 0 && (
            <tr>
              <td colSpan={nbJours + 2} className="vide">Aucune absence trouvée.</td>
            </tr>
          )}
          {personnes.map((nom) => {
            const parDate = index.get(nom) ?? new Map()
            let total = 0
            return (
              <tr key={nom}>
                <th className="col-membre" scope="row">
                  <span className="membre-nom">{nom}</span>
                </th>
                {dates.map((d) => {
                  const iso = toISO(d)
                  const cell = parDate.get(iso)
                  if (!cell) return <td key={iso} className={`cell ${classeJour(d)}`} title={nomFerie(d) || ''} />
                  const entrees = Object.entries(cell)
                  total += entrees.reduce((s, [t, n]) => s + (TYPES[t]?.horsTotal ? 0 : n), 0)
                  const titre = entrees.map(([t, n]) => `${TYPES[t]?.label ?? t} : ${fmt(n)} j`).join('\n')
                  // Continuité visuelle avec le jour précédent / suivant
                  const veille = parDate.get(toISO(new Date(year, month, d.getDate() - 1)))
                  const lendemain = parDate.get(toISO(new Date(year, month, d.getDate() + 1)))
                  const plein = (c) => c && Object.values(c).reduce((s, n) => s + n, 0) >= 1
                  const memesTypes = (c) => c && Object.keys(c).sort().join() === Object.keys(cell).sort().join()
                  const lieGauche = plein(cell) && plein(veille) && memesTypes(veille) && d.getDate() > 1
                  const lieDroite = plein(cell) && plein(lendemain) && memesTypes(lendemain) && d.getDate() < nbJours
                  return (
                    <td key={iso} className={`cell ${classeJour(d)}`} title={`${d.toLocaleDateString('fr-FR')}\n${titre}`}>
                      <div className={`barre ${lieGauche ? '' : 'debut'} ${lieDroite ? '' : 'fin'}`}>
                        {entrees.map(([t, n]) => (
                          <span
                            key={t}
                            style={{ background: TYPES[t]?.color ?? '#999', flexGrow: Math.min(n, 1) }}
                          />
                        ))}
                        {Object.values(cell).reduce((s, n) => s + n, 0) < 1 && (
                          <span className="reste" style={{ flexGrow: 1 - Object.values(cell).reduce((s, n) => s + n, 0) }} />
                        )}
                      </div>
                    </td>
                  )
                })}
                <td className="col-total">{total ? fmt(total) : '–'}</td>
              </tr>
            )
          })}
        </tbody>
        {personnes.length > 0 && (
          <tfoot>
            <tr>
              <th className="col-membre">Absents</th>
              {absentsParJour.map((n, i) => (
                <td
                  key={i}
                  className={`compte ${n / personnes.length >= 0.5 ? 'alerte' : ''} ${classeJour(dates[i])}`}
                >
                  {n || ''}
                </td>
              ))}
              <td />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
