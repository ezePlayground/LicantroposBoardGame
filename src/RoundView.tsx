import type { Messages } from './messages'
import type { RoundSnapshot } from './round'

export function RoundView({ state, text, roleName, pause, resume, stop }: {
  state: RoundSnapshot; text: Messages; roleName?: string
  pause: () => void; resume: () => void; stop: () => void
}) {
  const night = state.phase === 'night'
  const voting = state.phase === 'voting'
  const finished = voting || state.audioFailed
  const seconds = state.remainingSeconds

  return <>
    <header className="page-header phase-header">{text.title}</header>
    <section className="screen-content round-stage" aria-labelledby="round-phase">
      <span className={`phase-emblem emblem ${state.audioFailed ? 'emblem-moon' :
        voting ? 'emblem-vote' : night ? 'emblem-moon' : 'emblem-sun'}`} aria-hidden="true" />
      <h1 tabIndex={-1} id="round-phase">
        {voting ? text.voting : night ? text.night : text.discussion}
      </h1>
      {state.audioFailed ? <p className="round-error" role="alert">{text.error}</p> : voting ?
        <p>{text.voteInstruction}</p> :
        <>
          {night && <p className={roleName ? 'current-role' : undefined}>{roleName ?? text.nightInstruction}</p>}
          <div className={night ? 'clock-slot' : 'clock-slot discussion-clock'}>
            {seconds !== undefined && <p className="clock" role="timer" aria-label={text.timer}>
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
            </p>}
          </div>
          <p className="paused" role="status">{state.paused ? text.paused : ''}</p>
        </>}
    </section>
    <footer className="action-bar round-controls">
      {finished ? <button className="primary" onClick={stop}>{text.home}</button> : <>
        <button onClick={stop}>{text.stop}</button>
        <button className="primary" onClick={state.paused ? resume : pause}>
          {state.paused ? text.resume : text.pause}
        </button>
      </>}
    </footer>
  </>
}
