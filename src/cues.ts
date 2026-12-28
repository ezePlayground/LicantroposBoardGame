import type { Language } from './messages'

export type CueManifest = Record<Language, Record<string, string>> & {
  ambience?: string
  skipMissingCues?: boolean
}

export function makeCueManifest(roleCues: string[]): CueManifest {
  const keys = [
    'eyes-close', 'eyes-open', 'warning-60', 'warning-30', 'vote',
    ...Array.from({ length: 10 }, (_, index) => 'count-' + (index + 1)),
    ...roleCues,
  ]
  const paths = (language: Language) => Object.fromEntries(
    keys.map(key => [key, '/audio/' + language + '/' + key + '.mp3']),
  )
  return { en: paths('en'), es: paths('es'), ambience: '/audio/ambience/night.mp3' }
}
