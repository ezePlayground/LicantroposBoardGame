import type { Language } from './messages'
import type { NightStep } from './roster'
import type { Settings } from './settings'

export interface RoundAudio {
  playCue(key: string, language: Language): Promise<void>
  startAmbience(): void | Promise<void>
  stopAmbience(): void
  pause(): void
  resume(): void | Promise<void>
  stopAll(): void
}

export type RoundSnapshot = {
  phase: 'idle' | 'night' | 'discussion' | 'voting'
  paused: boolean
  activeRole?: string
  remainingSeconds?: number
  audioFailed?: boolean
}

export type RoundConfig = { steps: NightStep[]; dawnCues?: string[]; settings: Settings; language: Language }

export function createRound(audio: RoundAudio, onChange: (state: RoundSnapshot) => void) {
  let state: RoundSnapshot = { phase: 'idle', paused: false }
  let config: RoundConfig
  let generation = 0
  let timeout: ReturnType<typeof setTimeout> | undefined
  let deferred: (() => void) | undefined
  let clock: { deadline: number; remaining: number; lastSecond?: number; tick: (seconds: number) => void } | undefined

  function publish(update: Partial<RoundSnapshot>) {
    state = { ...state, ...update }
    onChange(state)
  }

  function failAudio() {
    clearTimeout(timeout)
    clock = undefined
    deferred = undefined
    generation++
    audio.stopAll()
    publish({ audioFailed: true, paused: true })
  }

  function play(key: string, next?: () => void) {
    const run = generation
    void audio.playCue(key, config.language).then(() => {
      if (run !== generation || !next) return
      if (state.paused) deferred = next
      else next()
    }, () => {
      if (run === generation) failAudio()
    })
  }

  function playSequence(cues: string[], next: () => void) {
    const [first, ...rest] = cues
    if (first) play(first, () => playSequence(rest, next))
    else next()
  }

  function updateClock() {
    const running = clock
    if (!running || state.paused) return
    const remaining = Math.max(0, running.deadline - performance.now())
    const seconds = Math.ceil(remaining / 1000)
    if (running.lastSecond !== seconds) {
      running.lastSecond = seconds
      publish({ remainingSeconds: seconds })
      running.tick(seconds)
    }
    if (remaining > 0 && clock === running) {
      timeout = setTimeout(updateClock, remaining - (seconds - 1) * 1000)
    }
  }

  function count(seconds: number, tick: (seconds: number) => void) {
    clearTimeout(timeout)
    const remaining = seconds * 1000
    clock = { deadline: performance.now() + remaining, remaining, tick }
    updateClock()
  }

  function discussion() {
    audio.stopAmbience()
    const duration = config.settings.discussionMinutes * 60
    publish({ phase: 'discussion', activeRole: undefined, remainingSeconds: undefined })
    const startTimer = () => count(duration, seconds => {
      if (seconds === 0) {
        clock = undefined
        publish({ phase: 'voting' })
        play('vote')
      } else if (seconds === 30 || (seconds === 60 && duration > 60)) {
        play('warning-' + seconds)
      } else if (seconds <= 10) {
        play('count-' + seconds)
      }
    })
    if (config.dawnCues?.length) {
      playSequence(['eyes-open', ...config.dawnCues], startTimer)
    } else {
      play('eyes-open')
      startTimer()
    }
  }

  function nightStep(index: number) {
    const step = config.steps[index]
    if (!step) {
      discussion()
      return
    }

    clock = undefined
    publish({ activeRole: step.actionRole, remainingSeconds: undefined })
    const closeTurn = () => {
      clock = undefined
      if (step.closingCues?.length) publish({ remainingSeconds: undefined })
      playSequence(step.closingCues ?? [], () => nightStep(index + 1))
    }
    playSequence([step.cue, ...(step.openingCues ?? [])], () => {
      if (!step.actionRole) {
        closeTurn()
        return
      }
      count(config.settings.actionSeconds, seconds => {
        if (seconds === 0) closeTurn()
      })
    })
  }

  function stop() {
    generation++
    clearTimeout(timeout)
    clock = undefined
    deferred = undefined
    audio.stopAll()
    state = { phase: 'idle', paused: false }
    onChange(state)
  }

  return {
    start(nextConfig: RoundConfig) {
      if (state.phase !== 'idle') stop()
      config = nextConfig
      publish({ phase: 'night', paused: false })
      const run = generation
      void Promise.resolve(audio.startAmbience()).catch(() => {
        if (run === generation && state.phase === 'night') failAudio()
      })
      play('eyes-close', () => nightStep(0))
    },
    pause() {
      if (state.paused || (state.phase !== 'night' && state.phase !== 'discussion')) return
      if (clock) clock.remaining = Math.max(0, clock.deadline - performance.now())
      clearTimeout(timeout)
      audio.pause()
      publish({ paused: true })
    },
    resume() {
      if (!state.paused || state.audioFailed) return
      const run = generation
      void Promise.resolve(audio.resume()).catch(() => {
        if (run === generation) failAudio()
      })
      publish({ paused: false })
      if (clock) {
        clock.deadline = performance.now() + clock.remaining
        updateClock()
      }
      const advance = deferred
      deferred = undefined
      advance?.()
    },
    stop,
  }
}
