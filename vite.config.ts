import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const siteUrl = process.env.SITE_URL?.trim() || 'https://rodricgt3.github.io/Agency/'

export default defineConfig({
  root: 'landing',
  base: './',
  build: { outDir: '../dist', emptyOutDir: true, assetsDir: 'landing-assets' },
  plugins: [
    react(),
    {
      name: 'sharing-url',
      transformIndexHtml(html) {
        const root = new URL(siteUrl.endsWith('/') ? siteUrl : siteUrl + '/')
        const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
        return html
          .replace(/(property="og:image" content=")[^"]+/, (_, prefix: string) => prefix + escape(new URL('media/logo.png', root).href))
          .replace('</head>', `<meta property="og:url" content="${escape(root.href)}">\n</head>`)
      },
    },
  ],
})
