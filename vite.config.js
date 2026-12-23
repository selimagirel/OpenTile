import tailwind from '@tailwindcss/vite'
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

export default {
  base: './',
  plugins: [tailwind(), {
    name: 'opentile-private-library',
    configureServer(server) {
      server.middlewares.use('/local/catalog.json', (_, res, next) => {
        if (existsSync('public/local/catalog.json')) return next()
        res.setHeader('Content-Type','application/json')
        res.end('[]')
      })
    },
    writeBundle({dir}) {
      // Only the development server should expose the optional local artwork.
      const library = resolve(dir, 'local')
      if (library !== resolve('dist/local')) return
      rmSync(library, {recursive:true,force:true})
      mkdirSync(library,{recursive:true})
      writeFileSync(resolve(library,'catalog.json'),'[]')
    }
  }]
}
