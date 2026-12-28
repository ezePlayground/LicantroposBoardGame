import type { CueManifest } from './cues'
import type { Language } from './messages'
import type { RoundAudio } from './round'

export function createBrowserAudio(
  manifest: CueManifest,
  createElement = () => new Audio(),
): RoundAudio {
  const voice = createElement()
  const ambience = createElement()
  ambience.loop = true
  ambience.volume = 0.2
  if (manifest.ambience) ambience.src = manifest.ambience
  ambience.preload = 'none'
  let ambienceActive = false
  let playbackAttempt = 0
  let finishCue: (() => void) | undefined

  function play(element: HTMLAudioElement) {
    const attempt = playbackAttempt
    return element.play().catch(error => {
      if (attempt === playbackAttempt) throw error
    })
  }

  return {
    playCue(key: string, language: Language) {
      const url = manifest[language][key]
      if (!url) {
        return manifest.skipMissingCues
          ? Promise.resolve()
          : Promise.reject(new Error('Missing audio cue: ' + key))
      }
      finishCue?.()
      voice.src = url
      return new Promise<void>((resolve, reject) => {
        function settle(error?: unknown) {
          if (finishCue !== finish) return
          finishCue = undefined
          voice.removeEventListener('ended', finish)
          voice.removeEventListener('error', fail)
          if (error) reject(error)
          else resolve()
        }
        function finish() { settle() }
        function fail() { settle(new Error('Unable to play audio: ' + key)) }
        finishCue = finish
        voice.addEventListener('ended', finish)
        voice.addEventListener('error', fail)
        void play(voice).catch(error => settle(error))
      })
    },
    startAmbience() {
      if (!manifest.ambience) return
      ambienceActive = true
      return play(ambience)
    },
    stopAmbience() {
      ambienceActive = false
      ambience.pause()
      ambience.currentTime = 0
    },
    pause() {
      playbackAttempt++
      voice.pause()
      ambience.pause()
    },
    async resume() {
      await Promise.all([
        ambienceActive ? play(ambience) : undefined,
        finishCue ? play(voice) : undefined,
      ])
    },
    stopAll() {
      playbackAttempt++
      finishCue?.()
      voice.pause()
      voice.currentTime = 0
      ambienceActive = false
      ambience.pause()
      ambience.currentTime = 0
    },
  }
}
