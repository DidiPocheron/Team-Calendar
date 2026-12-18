import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Le navigateur appelle /api/... et Vite relaie la requête vers API_BASE_URL en ajoutant
// l'en-tête "Authorization: Basic ...". Les variables API_* (sans préfixe VITE_) restent côté
// serveur : l'identifiant et le mot de passe ne sont jamais envoyés au navigateur.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  let proxy
  if (env.API_BASE_URL) {
    const identifiants = Buffer.from(`${env.API_USER ?? ''}:${env.API_PASSWORD ?? ''}`).toString('base64')
    proxy = {
      '/api': {
        target: env.API_BASE_URL,
        changeOrigin: true,
        rewrite: (chemin) => chemin.replace(/^\/api/, ''),
        headers: { Authorization: `Basic ${identifiants}` },
      },
    }
  }

  return {
    plugins: [react()],
    server: { proxy }, // npm run dev
    preview: { proxy }, // npm run preview
  }
})
