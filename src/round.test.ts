import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createRound, type RoundAudio, type RoundSnapshot } from './round'

const steps = [{ cue: 'role/lookout', requires: ['lookout'], actionRole: 'lookout' }]

function setup() {
  let snapshot: RoundSnapshot | undefined
  let complete: () => void = () => undefined
  const audio: RoundAudio = {
    playCue: vi.fn(() => new Promise<void>(resolve => { complete = resolve })),
    startAmbience: vi.fn(),
    stopAmbience: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    stopAll: vi.fn(),
  }
  const round = createRound(audio, state => { snapshot = state })
  return { round, audio, state: () => snapshot, finish: async () => { complete(); await Promise.resolve() } }
}

beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] }) })
afterEach(() => { vi.useRealTimers() })

test('narration finishes before role time starts, then full discussion begins', async () => {
  const { round, audio, state, finish } = setup()
  round.start({ steps, settings: { discussionMinutes: 5, actionSeconds: 2 }, language: 'es' })
  expect(audio.playCue).toHaveBeenLastCalledWith('eyes-close', 'es')
  await finish()
  expect(audio.playCue).toHaveBeenLastCalledWith('role/lookout', 'es')
  await vi.advanceTimersByTimeAsync(2000)
  expect(state()?.remainingSeconds).toBeUndefined()
  await finish()
  await vi.advanceTimersByTimeAsync(1000)
  round.pause()
  await vi.advanceTimersByTimeAsync(5000)
  expect(state()).toMatchObject({ phase: 'night', paused: true, remainingSeconds: 1 })
  round.resume()
  await vi.advanceTimersByTimeAsync(1000)
  expect(state()).toMatchObject({ phase: 'discussion', remainingSeconds: 300 })
  expect(audio.stopAmbience).toHaveBeenCalledOnce()
  expect(audio.playCue).toHaveBeenLastCalledWith('eyes-open', 'es')
})

test('discussion announces both warnings, counts aloud, and votes once', async () => {
  const { round, audio, state, finish } = setup()
  round.start({ steps: [], settings: { discussionMinutes: 5, actionSeconds: 10 }, language: 'en' })
  await finish()
  await vi.advanceTimersByTimeAsync(239000)
  round.pause()
  await vi.advanceTimersByTimeAsync(5000)
  expect(state()).toMatchObject({ phase: 'discussion', remainingSeconds: 61, paused: true })
  round.resume()
  await vi.advanceTimersByTimeAsync(1000)
  expect(audio.playCue).toHaveBeenLastCalledWith('warning-60', 'en')
  await vi.advanceTimersByTimeAsync(30000)
  expect(audio.playCue).toHaveBeenLastCalledWith('warning-30', 'en')
  await vi.advanceTimersByTimeAsync(35000)
  const cues = vi.mocked(audio.playCue).mock.calls.map(([cue]) => cue)
  expect(cues.slice(-11)).toEqual([...Array.from({ length: 10 }, (_, index) => 'count-' + (10 - index)), 'vote'])
  expect(state()?.phase).toBe('voting')
})

test('stopped narration cannot advance a later round', async () => {
  const { round, audio, state, finish } = setup()
  const config = { steps, settings: { discussionMinutes: 5, actionSeconds: 10 }, language: 'en' as const }
  round.start(config)
  round.stop()
  await finish()
  expect(state()?.phase).toBe('idle')
  expect(audio.playCue).toHaveBeenCalledOnce()
})

test('a failed role recording halts the sequence until the player stops', async () => {
  const { round, audio, state, finish } = setup()
  round.start({ steps, settings: { discussionMinutes: 5, actionSeconds: 10 }, language: 'en' })
  vi.mocked(audio.playCue).mockRejectedValueOnce(new Error('missing recording'))
  await finish()
  await vi.advanceTimersByTimeAsync(30000)
  expect(state()).toMatchObject({ phase: 'night', paused: true, audioFailed: true })
  expect(audio.playCue).toHaveBeenCalledTimes(2)
  round.stop()
  expect(state()).toMatchObject({ phase: 'idle', paused: false })
})


test('a one-minute discussion opens with eyes-open and still warns at 30 seconds', async () => {
  const { round, audio, state, finish } = setup()
  round.start({ steps: [], settings: { discussionMinutes: 1, actionSeconds: 10 }, language: 'en' })
  await finish()

  expect(state()).toMatchObject({ phase: 'discussion', remainingSeconds: 60 })
  expect(vi.mocked(audio.playCue).mock.calls).toEqual([['eyes-close', 'en'], ['eyes-open', 'en']])
  await vi.advanceTimersByTimeAsync(30000)
  expect(vi.mocked(audio.playCue).mock.calls.slice(2)).toEqual([['warning-30', 'en']])
})

test('a shared turn finishes every opening cue, waits, and closes before the next role', async () => {
  const { round, audio, state, finish } = setup()
  const first = { ...steps[0], openingCues: ['signal'], closingCues: ['close'] }
  round.start({ steps: [first, { cue: 'next', requires: [] }], settings: { discussionMinutes: 1, actionSeconds: 1 }, language: 'es' })
  await finish()
  await finish()
  expect(audio.playCue).toHaveBeenLastCalledWith('signal', 'es')
  expect(state()?.remainingSeconds).toBeUndefined()
  await finish()
  await vi.advanceTimersByTimeAsync(1000)
  expect(audio.playCue).toHaveBeenLastCalledWith('close', 'es')
  await finish()
  expect(audio.playCue).toHaveBeenLastCalledWith('next', 'es')
})

test('the artifact reminder finishes after dawn before the full discussion timer starts', async () => {
  const { round, audio, state, finish } = setup()
  const config = { steps: [], dawnCues: ['artifact-check'], settings: { discussionMinutes: 1, actionSeconds: 10 }, language: 'es' as const }
  round.start(config)
  await finish()
  expect(audio.playCue).toHaveBeenLastCalledWith('eyes-open', 'es')
  await finish()
  expect(audio.playCue).toHaveBeenLastCalledWith('artifact-check', 'es')
  expect(state()?.remainingSeconds).toBeUndefined()
  await finish()
  expect(state()).toMatchObject({ phase: 'discussion', remainingSeconds: 60 })
})
