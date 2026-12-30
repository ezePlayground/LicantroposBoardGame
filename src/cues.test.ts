import { expect, test } from 'vitest'
import { makeCueManifest } from './cues'
import { releaseCues } from './release-cues'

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

test('the Spanish manifest matches the packaged recordings', () => {
  const packaged = import.meta.glob('../public/audio/es/**/*.mp3')
  expect(Object.keys(packaged).sort()).toEqual(Object.values(releaseCues.es).map(path => '../public' + path).sort())
})

test('the release keeps recorded standard turns and omits unavailable variants', () => {
  expect(releaseCues.es['role/sentinel']).toBe('/audio/es/role/sentinel.mp3')
  expect(releaseCues.es['role/doppelganger-minion']).toBeUndefined()
  expect(releaseCues.es['artifact-check']).toBeUndefined()
})
