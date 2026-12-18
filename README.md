# Calendrier des congés

Site React (Vite) qui affiche, en lecture seule, le calendrier des absences d'une équipe
à partir d'une même API appelée avec 3 numéros de ticket (un par type d'absence : congés / maladie, formations, jours fériés).

## Lancer le projet

```bash
npm install
npm run dev            # http://localhost:5173
```

Sans fichier `.env`, le site affiche uniquement des données de test (`src/mock.js`).

## Brancher les API

1. Copier `.env.example` en `.env` (le fichier `.env` n'est jamais versionné).
2. Renseigner `API_BASE_URL`, `API_USER`, `API_PASSWORD`, le chemin `VITE_API_CHEMIN`
   et un numéro de ticket par type d'absence (`VITE_TICKET_CONGES`, `VITE_TICKET_FORMATIONS`, `VITE_TICKET_FERIES`).
3. Passer `VITE_DONNEES_TEST=false`, puis relancer `npm run dev`.

Les 3 appels utilisent la même URL : `API_BASE_URL` + `VITE_API_CHEMIN`, où `{ticket}` est remplacé par le numéro de ticket.

### Authentification (Basic Auth)

Le navigateur appelle `/api/...` ; le serveur Vite relaie la requête vers `API_BASE_URL` et ajoute
l'en-tête `Authorization: Basic ...` (voir `vite.config.js`). Les variables `API_USER` et `API_PASSWORD`
n'ont pas le préfixe `VITE_` : elles restent sur le serveur et n'apparaissent jamais dans le code envoyé au navigateur.
Cela évite aussi les blocages CORS.

Ce relais fonctionne avec `npm run dev` et `npm run preview`. Pour un hébergement en production,
il faudra le même relais côté serveur (Nginx, petite API Node, fonction serverless…).

## Format attendu des API

Chaque appel renvoie un tableau JSON, ou un objet contenant un tableau `worklogs`, `results`, `values`, `data` ou `items` :

```json
[
  {
    "DisplayName": "Test Test",
    "started": "2026-12-08T06:49:00.000+0000",
    "timeSpent": "1d",
    "timeSpentSeconds": 28800
  }
]
```

- `DisplayName` (ou `author.displayName`) : la personne. L'équipe est déduite automatiquement de ces noms.
- `started` : le jour de début de l'absence.
- `timeSpentSeconds` : la durée. 28 800 s = 1 jour, 14 400 s = une demi-journée
  (réglable avec `SECONDES_PAR_JOUR` dans `src/config.js`). Si absent, `timeSpent` (`1d 4h`, `1w`…) est utilisé.
- Une durée de plusieurs jours est répartie sur les jours ouvrés qui suivent `started`.

## Structure

```
src/
  App.jsx                     page principale (navigation, légende, alertes)
  components/CalendarGrid.jsx planning mensuel
  config.js                   les 3 sources (tickets), chemin de l'API, mode test
  api.js                      appel des API et conversion en jours d'absence
  useAbsences.js              chargement des 3 sources en parallèle
  mock.js                     données d'exemple
  utils/dates.js              dates, jours fériés français, jours ouvrés
```
# Team-Calendar
