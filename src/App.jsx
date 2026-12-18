import { useState } from 'react'
import CalendarGrid from './components/CalendarGrid'
import { SOURCES } from './config'
import { useAbsences } from './useAbsences'
import { MOIS, toISO } from './utils/dates'

export default function App() {
  const [{ annee, mois }, setPeriode] = useState(() => {
    const d = new Date()
    return { annee: d.getFullYear(), mois: d.getMonth() }
  })
  const [filtreTypes, setFiltreTypes] = useState(SOURCES.map((s) => s.id))

  // On interroge les API sur le mois affiché, en incluant le mois précédent
  // pour récupérer les absences longues commencées avant.
  const debut = toISO(new Date(annee, mois - 1, 1))
  const fin = toISO(new Date(annee, mois + 1, 0))
  const { chargement, jours, erreurs, exemple, recharger } = useAbsences(debut, fin)

  const changerMois = (delta) => {
    const d = new Date(annee, mois + delta, 1)
    setPeriode({ annee: d.getFullYear(), mois: d.getMonth() })
  }
  const allerAujourdhui = () => {
    const d = new Date()
    setPeriode({ annee: d.getFullYear(), mois: d.getMonth() })
  }
  const toggleType = (k) => setFiltreTypes((f) => (f.includes(k) ? f.filter((t) => t !== k) : [...f, k]))

  return (
    <div className="app">
      <header className="entete">
        <h1>Calendrier des congés</h1>
        <button onClick={recharger} disabled={chargement}>{chargement ? 'Chargement…' : '↻ Actualiser'}</button>
      </header>

      {Object.entries(erreurs).map(([id, msg]) => (
        <p key={id} className="bandeau erreur">
          Impossible de charger « {SOURCES.find((s) => s.id === id).label} » : {msg}
        </p>
      ))}
      {exemple.length > 0 && (
        <p className="bandeau info">
          Données de test pour : {exemple.map((id) => SOURCES.find((s) => s.id === id).label).join(', ')}.
        </p>
      )}

      <section className="barre-nav">
        <div className="nav-mois">
          <button onClick={() => changerMois(-1)} aria-label="Mois précédent">‹</button>
          <h2>{MOIS[mois]} {annee}</h2>
          <button onClick={() => changerMois(1)} aria-label="Mois suivant">›</button>
          <button onClick={allerAujourdhui}>Aujourd'hui</button>
        </div>
        <div className="legende">
          {SOURCES.map((s) => (
            <label key={s.id} className={filtreTypes.includes(s.id) ? '' : 'inactif'}>
              <input type="checkbox" checked={filtreTypes.includes(s.id)} onChange={() => toggleType(s.id)} />
              <span className="pastille" style={{ background: s.color }} />
              {s.label}
            </label>
          ))}
        </div>
      </section>

      <div className={chargement ? 'chargement' : ''}>
        <CalendarGrid year={annee} month={mois} jours={jours} filtreTypes={filtreTypes} />
      </div>
    </div>
  )
}
