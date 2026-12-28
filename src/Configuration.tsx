import type { Language, Messages } from './messages'
import type { Catalog } from './roster'
import { actionSeconds, readWholeNumber, type Settings } from './settings'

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

export function Configuration({ catalog, settings, language, text, setSettings, setLanguage, back }: {
  catalog: Catalog; settings: Settings; language: Language; text: Messages
  setSettings: (settings: Settings) => void; setLanguage: (language: Language) => void; back: () => void
}) {
  const wakingRoles = new Set(catalog.steps.map(step => step.actionRole))
  return <>
    <header className="page-header">
      <h1 tabIndex={-1}>{text.settings}</h1>
      <button className="secondary" onClick={back}>{text.back}</button>
    </header>
    <div className="settings">
      <label className="setting-row">
        <span>{text.language}</span>
        <select value={language} onChange={event => setLanguage(event.target.value === 'es' ? 'es' : 'en')}>
          <option value="en" lang="en">English</option>
          <option value="es" lang="es">Español</option>
        </select>
      </label>
      <Duration label={text.discussionLength} unit={text.minutes} value={settings.discussionMinutes}
        onChange={discussionMinutes => setSettings({ ...settings, discussionMinutes })} />
      <section aria-labelledby="action-times">
        <h2 id="action-times">{text.actionTimes}</h2>
        {catalog.roles.filter(role => wakingRoles.has(role.id)).map(role => (
          <Duration key={role.id} label={role.name[language]} unit={text.seconds} value={actionSeconds(settings, role.id)}
            onChange={seconds => setSettings({ ...settings, actionTimes: { ...settings.actionTimes, [role.id]: seconds } })} />
        ))}
      </section>
    </div>
  </>
}
