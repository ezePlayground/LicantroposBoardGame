import type { Messages } from './messages'
import type { RoundSnapshot } from './round'

export function RoundView({ state, text, roleName, pause, resume, stop }: {
  state: RoundSnapshot; text: Messages; roleName?: string
  pause: () => void; resume: () => void; stop: () => void
}) {
  const voting = state.phase === 'voting'
  const discussion = state.phase === 'discussion'
  const seconds = state.remainingSeconds
  return <section className="round-view" aria-labelledby="round-phase">
    <div>
      <h1 tabIndex={-1} id="round-phase">
        {voting ? text.voting : discussion ? text.discussion : text.night}
      </h1>
      {state.audioFailed && <p className="round-error" role="alert">{text.error}</p>}
      {!voting && roleName && <p className="current-role">{roleName}</p>}
      {!voting && seconds !== undefined && <p className="clock" role="timer" aria-label={text.timer}>
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      </p>}
      {!voting && !discussion && !roleName && <p>{text.nightInstruction}</p>}
      {voting && <p>{text.voteInstruction}</p>}
      {!voting && state.paused && !state.audioFailed && <p className="paused" role="status">{text.paused}</p>}
    </div>
    <div className="round-controls">
      {!voting && !state.audioFailed && (
        <button className="primary" onClick={state.paused ? resume : pause}>
          {state.paused ? text.resume : text.pause}
        </button>
      )}
      <button className={voting ? 'primary' : 'secondary'} onClick={stop}>{voting ? text.home : text.stop}</button>
    </div>
  </section>
}
