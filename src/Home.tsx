import { useId } from 'react'
import type { Language, Messages } from './messages'
import type { Catalog } from './roster'

export function Home({ catalog, selected, openEditions, language, text, toggle, toggleEdition, openSettings, start, preview }: {
  catalog: Catalog
  selected: ReadonlySet<string>
  openEditions: ReadonlySet<string>
  language: Language
  text: Messages
  toggle: (id: string) => void
  toggleEdition: (id: string) => void
  openSettings: () => void
  start: () => void
  preview: boolean
}) {
  const prefix = useId()
  const roles = new Map(catalog.roles.map(role => [role.id, role]))
  return <>
    <header className="cover">
      <button className="cover-settings" onClick={openSettings}>{text.configuration}</button>
      <div className="cover-title">
        <div className="wordmark">{text.title}</div>
        <p>{text.subtitle}</p>
      </div>
    </header>
    <section className="screen-content role-selection" aria-labelledby="choose-roles">
      <h1 id="choose-roles" tabIndex={-1}>{text.setup}</h1>
      <p className="setup-help">{text.setupHelp}</p>
      {preview && <div className="notice">
        <strong>{text.previewLabel}</strong>
        <p>{text.preview}</p>
      </div>}
      <div className="editions">
        {catalog.sets.map(set => {
          const expanded = openEditions.has(set.id)
          const count = set.roles.filter(id => selected.has(id)).length
          const panelId = prefix + set.id
          const nameId = panelId + '-name'
          return <section className="edition" key={set.id}>
            <h2>
              <button className="edition-toggle" aria-expanded={expanded} aria-controls={panelId}
                onClick={() => toggleEdition(set.id)}>
                <span className="edition-name" id={nameId}>
                  <span className={set.id === 'daybreak' ? 'emblem emblem-sun' : 'emblem emblem-moon'} aria-hidden="true" />
                  {set.name[language]}
                </span>
                <span className="edition-meta">
                  {count > 0 && <span className="edition-count">{text.editionCount(count)}</span>}
                  <span className="chevron" aria-hidden="true" />
                </span>
              </button>
            </h2>
            <div id={panelId} hidden={!expanded}>
              {expanded && <div className="role-options" role="group" aria-labelledby={nameId}>
                {set.roles.map(id => {
                  const role = roles.get(id)
                  return role && <label className="role-option" key={id}>
                    <input type="checkbox" checked={selected.has(id)} onChange={() => toggle(id)} />
                    <span>{role.name[language]}</span>
                  </label>
                })}
              </div>}
            </div>
          </section>
        })}
      </div>
    </section>
    <footer className="action-bar start-bar">
      <p className={selected.size ? 'selection-count' : undefined} role="status">
        {selected.size ? text.selected(selected.size) : text.select}
      </p>
      <button className="primary" disabled={!selected.size} onClick={start}>{text.start}</button>
    </footer>
  </>
}
