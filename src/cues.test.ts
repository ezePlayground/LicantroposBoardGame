import { expect, test } from 'vitest'
import { makeCueManifest } from './cues'

test('both languages cover phase prompts, warnings, the full countdown, voting, and each supplied role cue', () => {
  const manifest = makeCueManifest(['role/guide'])
  expect(manifest.ambience).toBe('/audio/ambience/night.mp3')
  for (const locale of ['en', 'es'] as const) {
    const keys = [
      'eyes-close', 'eyes-open', 'warning-60', 'warning-30', 'vote', 'role/guide',
      ...Array.from({ length: 10 }, (_, index) => 'count-' + (index + 1)),
    ]
    expect(Object.keys(manifest[locale]).sort()).toEqual(keys.sort())
    expect(Object.values(manifest[locale]).every(path => path.startsWith('/audio/' + locale + '/'))).toBe(true)
  }
})
