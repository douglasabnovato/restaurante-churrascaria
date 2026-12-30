/* Confere, depois do `vite build`, se o sw.js guarda o site para abrir sem internet: o index.html e cada .js e .css de assets/ precisam estar na lista do service worker. Sem isto, o build passa com a lista vazia (aconteceu com glob 11 + minimatch 11). Uso: node scripts/conferir-sw.mjs [pasta], padrão dist */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

/* Arquivos que faltam na lista do service worker */
export function faltamNoSw(sw, assets) {
  const guardados = new Set([...sw.matchAll(/["']?url["']?\s*:\s*["']([^"']+)["']/g)].map((m) => m[1]))
  return ['index.html', ...assets.map((nome) => `assets/${nome}`)].filter((arquivo) => !guardados.has(arquivo))
}

export function conferirPasta(pasta) {
  const sw = join(pasta, 'sw.js')
  if (!existsSync(sw)) throw new Error(`${sw} não existe: rode o build antes`)
  const assets = readdirSync(join(pasta, 'assets')).filter((nome) => /\.(js|css)$/.test(nome))
  if (!assets.length) throw new Error(`${join(pasta, 'assets')} não tem .js nem .css`)
  const faltam = faltamNoSw(readFileSync(sw, 'utf8'), assets)
  if (faltam.length) throw new Error(`o sw.js saiu sem ${faltam.length} arquivo(s), e o site não abriria sem internet: ${faltam.join(', ')}`)
  return assets.length + 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const pasta = process.argv[2] ?? 'dist'
    console.log(`sw.js conferido: ${conferirPasta(pasta)} arquivos do site guardados`)
  } catch (erro) {
    console.error(`conferir-sw: ${erro.message}`)
    process.exitCode = 1
  }
}
