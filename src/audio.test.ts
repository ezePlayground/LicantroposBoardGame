import { expect, test, vi } from 'vitest'
import { createBrowserAudio } from './audio'

class Media extends EventTarget {
  src = ''
  loop = false
  volume = 1
  preload = ''
  currentTime = 0
  play = vi.fn(async () => {})
  pause = vi.fn()
  load = vi.fn()
}

function setup() {
  const voice = new Media()
  const ambience = new Media()
  const elements = [voice, ambience]
  const player = createBrowserAudio(
    { ambience: '/night.mp3', en: { vote: '/en/vote.mp3' }, es: { vote: '/es/vote.mp3' } },
    () => elements.shift()! as unknown as HTMLAudioElement,
  )
  return { player, voice, ambience }
}

test('pauses and resumes the active recording without resetting its position', async () => {
  const { player, voice } = setup()
  const done = player.playCue('vote', 'es')
  expect(voice.src).toBe('/es/vote.mp3')
  voice.currentTime = 1.25
  player.pause()
  await player.resume()
  expect(voice.currentTime).toBe(1.25)
  expect(voice.play).toHaveBeenCalledTimes(2)
  voice.dispatchEvent(new Event('ended'))
  await done
})

test('reported media failures reject instead of completing a cue', async () => {
  const { player, voice } = setup()
  voice.play.mockRejectedValueOnce(new Error('blocked'))
  await expect(player.playCue('vote', 'en')).rejects.toThrow('blocked')
})

test('stop clears old media listeners and resets active playback', async () => {
  const { player, voice, ambience } = setup()
  await player.startAmbience()
  const done = player.playCue('vote', 'en')
  player.stopAll()
  await done
  expect(ambience.pause).toHaveBeenCalled()
  expect(voice.pause).toHaveBeenCalled()
})

test('a preview skips unavailable cues and ambience without interrupting a recorded cue', async () => {
  const voice = new Media()
  const ambience = new Media()
  const elements = [voice, ambience]
  const player = createBrowserAudio(
    { en: { 'eyes-open': '/es/wake.wav' }, es: { 'eyes-open': '/es/wake.wav' }, skipMissingCues: true },
    () => elements.shift()! as unknown as HTMLAudioElement,
  )
  await player.startAmbience()
  expect(ambience.play).not.toHaveBeenCalled()
  let finished = false
  const recorded = player.playCue('eyes-open', 'en').then(() => { finished = true })
  await player.playCue('warning-60', 'en')
  expect(finished).toBe(false)
  expect(voice.src).toBe('/es/wake.wav')
  voice.dispatchEvent(new Event('ended'))
  await recorded
})

test('an absent cue is an error in the complete manifest', async () => {
  const { player } = setup()
  await expect(player.playCue('missing', 'en')).rejects.toThrow('Missing audio cue')
})

test('pausing a pending browser play keeps the cue available to continue', async () => {
  const { player, voice } = setup()
  let reject = (_error: Error) => {}
  voice.play.mockImplementationOnce(() => new Promise<void>((_resolve, fail) => { reject = fail }))
  const status = player.playCue('vote', 'en').then(() => 'finished', () => 'failed')
  player.pause()
  reject(new DOMException('The play request was interrupted by a call to pause.', 'AbortError'))
  await Promise.resolve()
  await Promise.resolve()
  await player.resume()
  voice.dispatchEvent(new Event('ended'))
  expect(await status).toBe('finished')
  expect(voice.play).toHaveBeenCalledTimes(2)
})
