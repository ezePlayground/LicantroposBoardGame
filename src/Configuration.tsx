import type { Language, Messages } from './messages'
import { readWholeNumber, type Settings } from './settings'

const choices = Array.from({ length: 15 }, (_, index) => index + 1)

function Duration({ label, unit, value, onChange }: {
  label: string; unit: readonly [string, string]; value: number; onChange: (value: number) => void
}) {
  return <label className="setting-row">
    <span>{label}</span>
    <select value={value} onChange={event => {
      const parsed = readWholeNumber(event.target.value)
      if (parsed !== undefined) onChange(parsed)
    }}>
      {choices.map(choice => <option value={choice} key={choice}>{choice} {unit[choice === 1 ? 0 : 1]}</option>)}
    </select>
  </label>
}

export function Configuration({ settings, language, text, setSettings, setLanguage, back }: {
  settings: Settings; language: Language; text: Messages
  setSettings: (settings: Settings) => void; setLanguage?: (language: Language) => void; back: () => void
}) {
  return <>
    <header className="page-header">
      <button className="back-button" onClick={back}>{text.back}</button>
    </header>
    <div className="screen-content settings">
      <h1 tabIndex={-1}>{text.settings}</h1>
      {setLanguage && <label className="setting-row">
        <span>{text.language}</span>
        <select value={language} onChange={event => setLanguage(event.target.value === 'es' ? 'es' : 'en')}>
          <option value="en" lang="en">English</option>
          <option value="es" lang="es">Español</option>
        </select>
      </label>}
      <Duration label={text.discussionLength} unit={text.minutes} value={settings.discussionMinutes}
        onChange={discussionMinutes => setSettings({ ...settings, discussionMinutes })} />
      <Duration label={text.actionDuration} unit={text.seconds} value={settings.actionSeconds}
        onChange={actionSeconds => setSettings({ ...settings, actionSeconds })} />
    </div>
  </>
}
