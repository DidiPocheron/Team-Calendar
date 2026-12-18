// Configuration des 3 sources d'absences : une même API, un numéro de ticket par type de congé.
// Les numéros de ticket se règlent dans le fichier .env (voir .env.example).
// horsTotal : ce type est affiché mais n'entre ni dans le total par personne ni dans le nombre d'absents.

const env = import.meta.env

export const SOURCES = [
  { id: 'conges', label: 'Congés / Maladie', color: '#c0643f', ticket: env.VITE_TICKET_CONGES },
  { id: 'formations', label: 'Formations', color: '#7d8b5a', ticket: env.VITE_TICKET_FORMATIONS },
  { id: 'feries', label: 'Jours fériés', color: '#d6a565', ticket: env.VITE_TICKET_FERIES, horsTotal: true },
]

// Chemin de l'API, identique pour les 3 sources : {ticket} est remplacé par le numéro de ticket.
// {debut} et {fin} (facultatifs) sont remplacés par la période affichée (AAAA-MM-JJ).
// Le navigateur appelle /api/... : le serveur Vite relaie vers API_BASE_URL en ajoutant la Basic Auth
// (voir vite.config.js). Le mot de passe n'est donc jamais envoyé au navigateur.
export const CHEMIN_API = env.VITE_API_CHEMIN || '/rest/api/3/issue/{ticket}/worklog'

// true = données de test uniquement, aucun appel API (valeur par défaut tant que rien n'est configuré)
export const DONNEES_TEST = env.VITE_DONNEES_TEST !== 'false'

// Nombre de secondes qui correspondent à une journée (timeSpentSeconds: 28800 => 1 jour)
export const SECONDES_PAR_JOUR = 8 * 3600
