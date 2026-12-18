import { useCallback, useEffect, useState } from 'react'
import { chargerSource, versJours } from './api'
import { SOURCES } from './config'

// Charge les 3 sources pour la période demandée et renvoie la liste des jours d'absence
export function useAbsences(debut, fin) {
  const [etat, setEtat] = useState({ chargement: true, jours: [], erreurs: {}, exemple: [] })
  const [essai, setEssai] = useState(0)
  const recharger = useCallback(() => setEssai((n) => n + 1), [])

  useEffect(() => {
    const ctrl = new AbortController()
    setEtat((e) => ({ ...e, chargement: true }))
    Promise.allSettled(SOURCES.map((s) => chargerSource(s, debut, fin, ctrl.signal))).then((resultats) => {
      if (ctrl.signal.aborted) return
      const jours = []
      const erreurs = {}
      const exemple = []
      resultats.forEach((r, i) => {
        const source = SOURCES[i]
        if (r.status === 'rejected') {
          erreurs[source.id] = r.reason?.message ?? String(r.reason)
          return
        }
        if (r.value.exemple) exemple.push(source.id)
        for (const ligne of r.value.lignes) jours.push(...versJours(ligne, source.id))
      })
      setEtat({ chargement: false, jours, erreurs, exemple })
    })
    return () => ctrl.abort()
  }, [debut, fin, essai])

  return { ...etat, recharger }
}
