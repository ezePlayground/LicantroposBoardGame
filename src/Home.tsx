import type { Language, Messages } from './messages'
import type { Catalog } from './roster'

export function Home({ catalog, selected, language, text, toggle, openSettings, start, preview }: {
  catalog: Catalog
  selected: ReadonlySet<string>
  language: Language
  text: Messages
  toggle: (id: string) => void
  openSettings: () => void
  start: () => void
  preview: boolean
}) {
  const roles = new Map(catalog.roles.map(role => [role.id, role]))
  return <>
    <header className="page-header">
      <h1 tabIndex={-1}>{text.title}</h1>
      <button className="secondary" onClick={openSettings}>{text.configuration}</button>
    </header>
    <section className="role-selection" aria-labelledby="choose-roles">
      <h2 id="choose-roles">{text.setup}</h2>
      {preview && <p className="notice">{text.preview}</p>}
      {catalog.sets.map(set => (
        <fieldset className="role-set" key={set.id}>
          <legend>{set.name[language]}</legend>
          <div className="role-options">
            {set.roles.map(id => {
              const role = roles.get(id)
              return role && (
                <label className="role-option" key={id}>
                  <input type="checkbox" checked={selected.has(id)} onChange={() => toggle(id)} />
                  {role.name[language]}
                </label>
              )
            })}
          </div>
        </fieldset>
      ))}
    </section>
    <footer className="action-bar">
      <p aria-live="polite">{selected.size ? text.selected(selected.size) : text.select}</p>
      <button className="primary" disabled={!selected.size} onClick={start}>{text.start}</button>
    </footer>
  </>
}
