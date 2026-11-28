import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, dirname } from 'node:path'
import { describe, expect, it } from 'vitest'

// Enforces the 3-layer rule: presentation → services → data.
// Only exception: data may `import type` from services (models and ports).

type Layer = 'presentation' | 'services' | 'data'

const SRC = resolve(import.meta.dirname, '../src')

const forbidden: Record<Layer, { layer: Layer; typeOnlyAllowed: boolean }[]> = {
  presentation: [{ layer: 'data', typeOnlyAllowed: false }],
  services: [{ layer: 'presentation', typeOnlyAllowed: false }],
  data: [
    { layer: 'presentation', typeOnlyAllowed: false },
    { layer: 'services', typeOnlyAllowed: true },
  ],
}

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return listSourceFiles(path)
    return /\.tsx?$/.test(entry.name) ? [path] : []
  })
}

function layerOfFile(file: string): Layer | undefined {
  const top = relative(SRC, file).split(/[\\/]/)[0]
  return top === 'presentation' || top === 'services' || top === 'data' ? top : undefined
}

function layerOfImport(specifier: string, fromFile: string): Layer | undefined {
  let target: string
  if (specifier.startsWith('@/')) target = join(SRC, specifier.slice(2))
  else if (specifier.startsWith('.')) target = resolve(dirname(fromFile), specifier)
  else return undefined
  return layerOfFile(target)
}

const IMPORT_RE = /^\s*(import|export)\s+(type\s+)?[^'"]*?from\s+['"]([^'"]+)['"]/gm

describe('architecture', () => {
  it('respects the layer dependency rule', () => {
    const violations: string[] = []

    for (const file of listSourceFiles(SRC)) {
      const layer = layerOfFile(file)
      if (!layer) continue
      const source = readFileSync(file, 'utf8')

      for (const match of source.matchAll(IMPORT_RE)) {
        const isTypeOnly = Boolean(match[2])
        const specifier = match[3]!
        const target = layerOfImport(specifier, file)
        const rule = forbidden[layer].find((r) => r.layer === target)
        if (rule && !(rule.typeOnlyAllowed && isTypeOnly)) {
          violations.push(`${relative(SRC, file)} → ${specifier}`)
        }
      }
    }

    expect(violations).toEqual([])
  })
})
