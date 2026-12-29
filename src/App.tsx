import { useEffect, useRef, useState } from 'react'
import { createBrowserAudio } from './audio'
import { Configuration } from './Configuration'
import { makeCueManifest, type CueManifest } from './cues'
import { Home } from './Home'
import { getInitialLanguage, messages } from './messages'
import { buildNightSteps, toggleRole, type Catalog } from './roster'
import { createRound, type RoundAudio, type RoundSnapshot } from './round'
import { RoundView } from './RoundView'
import { defaultSettings } from './settings'

export function App({ catalog, preferredLanguage = navigator.language, makeAudio, cueManifest, preview = false }: {
  catalog: Catalog; preferredLanguage?: string; makeAudio?: () => RoundAudio; cueManifest?: CueManifest; preview?: boolean
}) {
  const [language, setLanguage] = useState(() => getInitialLanguage(preferredLanguage))
  const [settings, setSettings] = useState(defaultSettings)
  const [selected, setSelected] = useState(() => new Set<string>())
  const [configuring, setConfiguring] = useState(false)
  const [round, setRound] = useState<RoundSnapshot>({ phase: 'idle', paused: false })
  const controller = useRef<ReturnType<typeof createRound>>()
  const page = useRef<HTMLElement>(null)
  const screen = round.phase === 'idle' ? (configuring ? 'configuration' : 'home') : round.phase
  const previousScreen = useRef(screen)
  const text = messages[language]

  useEffect(() => {
    document.documentElement.lang = language
    document.title = text.title
  }, [language, text.title])
  useEffect(() => {
    if (previousScreen.current === screen) return
    previousScreen.current = screen
    page.current?.querySelector('h1')?.focus()
  }, [screen])
  useEffect(() => () => { controller.current?.stop() }, [])

  function start() {
    if (!selected.size || controller.current) return
    const audio = makeAudio?.() ?? createBrowserAudio(cueManifest ?? makeCueManifest(catalog.steps.map(step => step.cue)))
    controller.current = createRound(audio, setRound)
    controller.current.start({ steps: buildNightSteps(catalog, selected), settings, language })
  }

  function stop() {
    controller.current?.stop()
    controller.current = undefined
  }

  return <main className="page" ref={page}>
    {round.phase !== 'idle' ? (
      <RoundView state={round} text={text}
        roleName={catalog.roles.find(role => role.id === round.activeRole)?.name[language]}
        pause={() => controller.current?.pause()} resume={() => controller.current?.resume()} stop={stop} />
    ) : configuring ? (
      <Configuration catalog={catalog} settings={settings} language={language} text={text}
        setSettings={setSettings} setLanguage={setLanguage} back={() => setConfiguring(false)} />
    ) : (
      <Home catalog={catalog} selected={selected} language={language} text={text}
        toggle={id => setSelected(previous => toggleRole(previous, id))}
        openSettings={() => setConfiguring(true)} start={start} preview={preview} />
    )}
  </main>
}
