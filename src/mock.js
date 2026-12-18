// Données d'exemple au format des API, utilisées quand une URL n'est pas configurée
const EXEMPLES = {
  conges: [
    { DisplayName: 'Alice Martin', started: '2026-12-21T08:00:00.000+0000', timeSpent: '1w 4d', timeSpentSeconds: 259200 },
    { DisplayName: 'Chloé Dubois', started: '2026-12-28T08:00:00.000+0000', timeSpent: '1w 3d', timeSpentSeconds: 230400 },
    { DisplayName: 'Bruno Leroy', started: '2027-01-04T08:00:00.000+0000', timeSpent: '5d', timeSpentSeconds: 144000 },
    { DisplayName: 'David Moreau', started: '2026-12-08T06:49:00.000+0000', timeSpent: '1d', timeSpentSeconds: 28800 },
    { DisplayName: 'Emma Petit', started: '2026-12-14T08:00:00.000+0000', timeSpent: '2d', timeSpentSeconds: 57600 },
  ],
  formations: [
    { DisplayName: 'Bruno Leroy', started: '2026-12-15T08:00:00.000+0000', timeSpent: '2d', timeSpentSeconds: 57600 },
    { DisplayName: 'Emma Petit', started: '2026-12-18T13:00:00.000+0000', timeSpent: '4h', timeSpentSeconds: 14400 },
    { DisplayName: 'David Moreau', started: '2026-12-10T08:00:00.000+0000', timeSpent: '1d', timeSpentSeconds: 28800 },
  ],
  feries: ['Alice Martin', 'Bruno Leroy', 'Chloé Dubois', 'David Moreau', 'Emma Petit'].flatMap((nom) => [
    { DisplayName: nom, started: '2026-12-25T08:00:00.000+0000', timeSpent: '1d', timeSpentSeconds: 28800 },
    { DisplayName: nom, started: '2027-01-01T08:00:00.000+0000', timeSpent: '1d', timeSpentSeconds: 28800 },
  ]),
}

export const donneesExemple = (type) => EXEMPLES[type] ?? []
