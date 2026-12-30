import { useEffect, useRef, useState } from 'react'
import { createBrowserAudio } from './audio'
import { Configuration } from './Configuration'
import { makeCueManifest, type CueManifest } from './cues'
import { Home } from './Home'
import { getInitialLanguage, messages } from './messages'
import { buildNightSteps, selectCues, toggleRole, type Catalog } from './roster'
import { createRound, type RoundAudio, type RoundSnapshot } from './round'
import { RoundView } from './RoundView'
import { defaultSettings } from './settings'

export function App({ catalog, preferredLanguage = navigator.language, makeAudio, cueManifest, preview = false, spanishOnly = false }: {
  catalog: Catalog; preferredLanguage?: string; makeAudio?: () => RoundAudio; cueManifest?: CueManifest; preview?: boolean; spanishOnly?: boolean
}) {
  const [interfaceLanguage, setLanguage] = useState(() => getInitialLanguage(preferredLanguage))
  const language = spanishOnly ? 'es' : interfaceLanguage
  const [settings, setSettings] = useState(defaultSettings)
  const [selected, setSelected] = useState(() => new Set<string>())
  const [openEditions, setOpenEditions] = useState(() => new Set(catalog.sets.slice(0, 1).map(set => set.id)))
  const [configuring, setConfiguring] = useState(false)
  const [round, setRound] = useState<RoundSnapshot>({ phase: 'idle', paused: false })
  const controller = useRef<ReturnType<typeof createRound>>()
  const page = useRef<HTMLElement>(null)
  const screen = round.phase === 'idle' ? (configuring ? 'configuration' : 'home') : round.phase
  const screenContext = round.audioFailed ? 'audio-error' : screen
  const previousScreen = useRef(screenContext)
  const text = messages[language]

  useEffect(() => {
    document.documentElement.lang = language
    document.title = text.title
  }, [language, text.title])
  useEffect(() => {
    if (previousScreen.current === screenContext) return
    previousScreen.current = screenContext
    page.current?.querySelector('h1')?.focus()
  }, [screenContext])
  useEffect(() => () => { controller.current?.stop() }, [])

  function start() {
    if (!selected.size || controller.current) return
    const audio = makeAudio?.() ?? createBrowserAudio(cueManifest ?? makeCueManifest(catalog.steps.map(step => step.cue)))
    controller.current = createRound(audio, setRound)
    controller.current.start({
      steps: buildNightSteps(catalog, selected),
      dawnCues: selectCues(catalog.dawn ?? [], selected),
      settings,
      language,
    })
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
      <Configuration settings={settings} language={language} text={text}
        setSettings={setSettings} setLanguage={spanishOnly ? undefined : setLanguage} back={() => setConfiguring(false)} />
    ) : (
      <Home catalog={catalog} selected={selected} openEditions={openEditions} language={language} text={text}
        toggleEdition={id => setOpenEditions(previous => toggleRole(previous, id))}
        toggle={id => setSelected(previous => toggleRole(previous, id))}
        openSettings={() => setConfiguring(true)} start={start} preview={preview} />
    )}
  </main>
}
