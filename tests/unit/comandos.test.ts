/* Comandos do package.json: o npx baixa o que o nome pedir, então a versão tem de estar escrita e ser uma só */
import { describe, it, expect } from 'vitest'
import pacote from '../../package.json?raw'

describe('comandos com firebase-tools', () => {
  it('todos usam a mesma versão exata', () => {
    const usos = Object.values(JSON.parse(pacote).scripts as Record<string, string>).flatMap((comando) => comando.match(/firebase-tools\S*/g) ?? [])
    expect(usos.length).toBeGreaterThanOrEqual(3)
    expect(new Set(usos).size).toBe(1)
    expect(usos[0]).toMatch(/^firebase-tools@\d+\.\d+\.\d+$/)
  })
})
/* Fim de comandos.test.ts */
