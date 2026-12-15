import { mkdirSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    {
      // Le service worker des versions antérieures exclut déjà /api/.
      name: 'entree-jury',
      writeBundle({ dir }) {
        mkdirSync(join(dir, 'api'), { recursive: true })
        copyFileSync(join(dir, 'index.html'), join(dir, 'api', 'jury.html'))
      },
    },
    VitePWA({
      registerType: 'prompt', // on laisse l'utilisateur choisir de mettre à jour
      includeAssets: ['favicon.svg', 'icons.svg'],
      manifest: {
        name: 'BATIPME-SN',
        short_name: 'BATIPME',
        description: 'Gestion de projets BTP pour les PME',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#0b2545', // bleu marine du menu
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Met en cache l'application elle-même (JS, CSS, HTML, images)
        globPatterns: ['**/*.{js,css,html,svg,png,webp,ico,woff2}'],
        globIgnores: ['api/jury.html'],
        // Ton bundle JS fait ~820 Ko : on relève la limite par sécurité
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // Navigation SPA : toute route renvoie index.html quand on est hors ligne
        navigateFallback: '/index.html',
        // Laisser l’API et les pages statiques de démonstration suivre leurs propres routes.
        navigateFallbackDenylist: [/^\/api/, /^\/demo(?:\/|$)/],
        cleanupOutdatedCaches: true,
      },
      devOptions: { enabled: false },
    }),
  ],
})