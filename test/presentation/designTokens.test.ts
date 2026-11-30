import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// Lot 9, criterion 10: no hard-coded colour in the presentation layer (rule in
// .claude/rules/presentation.md). shadcn components (ui/) and theme.ts (meta theme-color) are excluded.
const ROOT = resolve(import.meta.dirname, '../../src/presentation')
const HARD_CODED =
  /#[0-9a-fA-F]{3,8}\b|rgb\(|(bg|text|border)-(red|blue|green|slate|gray|zinc|neutral)-[0-9]/

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === 'ui' ? [] : sourceFiles(path)
    return /\.tsx?$/.test(entry.name) && entry.name !== 'theme.ts' ? [path] : []
  })
}

describe('design tokens', () => {
  it('uses no hard-coded colour in the presentation layer (lot 9, criterion 10)', () => {
    const offenders = sourceFiles(ROOT).flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .flatMap((line, i) =>
          HARD_CODED.test(line) ? [`${relative(ROOT, file)}:${i + 1}: ${line.trim()}`] : [],
        ),
    )
    expect(offenders).toEqual([])
  })
})
