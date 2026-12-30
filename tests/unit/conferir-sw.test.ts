/* O build falha se o sw.js sair sem as páginas do site (scripts/conferir-sw.mjs) */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { conferirPasta, faltamNoSw } from '../../scripts/conferir-sw.mjs'

const completo = 'e.precacheAndRoute([{url:"index.html",revision:"a1"},{url:"assets/index-A.js",revision:null},{url:"assets/index-B.css",revision:null},{url:"icon.svg",revision:"b2"}],{})'
/* O que saiu com glob 11 + minimatch 11: só os ícones e o manifesto */
const semPaginas = 'e.precacheAndRoute([{url:"icon.svg",revision:"b2"},{url:"manifest.webmanifest",revision:"c3"}],{})'

describe('lista do service worker', () => {
  let pasta: string
  beforeEach(() => {
    pasta = mkdtempSync(join(tmpdir(), 'sw-'))
    mkdirSync(join(pasta, 'assets'))
    writeFileSync(join(pasta, 'assets', 'index-A.js'), '')
    writeFileSync(join(pasta, 'assets', 'index-B.css'), '')
  })
  afterEach(() => rmSync(pasta, { recursive: true, force: true }))

  it('aceita a lista com o index.html e todos os .js e .css', () => {
    writeFileSync(join(pasta, 'sw.js'), completo)
    expect(conferirPasta(pasta)).toBe(3)
  })
  it('recusa a lista só com ícones, como saiu com glob 11 e minimatch 11', () => {
    writeFileSync(join(pasta, 'sw.js'), semPaginas)
    expect(() => conferirPasta(pasta)).toThrow('index.html, assets/index-A.js, assets/index-B.css')
  })
  it('recusa quando falta um arquivo só', () => {
    expect(faltamNoSw(completo, ['index-A.js', 'index-B.css', 'painel-C.js'])).toEqual(['assets/painel-C.js'])
  })
  it('recusa a pasta sem sw.js', () => {
    expect(() => conferirPasta(pasta)).toThrow('não existe')
  })
})
