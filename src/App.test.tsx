// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { releaseCues } from './release-cues'
import type { Catalog } from './roster'
import { releaseCatalog } from './roster-data'
import type { RoundAudio } from './round'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
const catalog: Catalog = {
  roles: [{ id: 'guest', name: { en: 'Guest', es: 'Invitado' } }],
  sets: ['One', 'Two'].map(id => ({ id, name: { en: id, es: id }, roles: ['guest'] })),
  steps: [],
}
const dispose: (() => void)[] = []
afterEach(() => { dispose.splice(0).forEach(cleanup => cleanup()); vi.useRealTimers() })
function mount(audio?: RoundAudio, preferredLanguage = 'en', preview = false, spanishOnly = false, roster = catalog, cueManifest?: typeof releaseCues) {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const releaseOptions = { spanishOnly }
  act(() => root.render(<App catalog={roster} cueManifest={cueManifest} preferredLanguage={preferredLanguage} preview={preview} makeAudio={audio && (() => audio)} {...releaseOptions} />))
  dispose.push(() => { act(() => root.unmount()); host.remove() })
  const button = (name: string) => [...host.querySelectorAll('button')].find(el => el.textContent === name)!
  const click = (name: string) => act(() => button(name).click())
  return { host, button, click }
}
test('passive roles can enable Start and duplicate entries stay in sync', () => {
  const { host, button } = mount()
  expect(button('One').getAttribute('aria-expanded')).toBe('true')
  expect(button('Two').getAttribute('aria-expanded')).toBe('false')
  act(() => button('Two').click())
  const toggles = [...host.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
  expect(toggles).toHaveLength(2)
  expect(button('Start').disabled).toBe(true)
  act(() => toggles[1].click())
  expect(toggles.map(toggle => toggle.checked)).toEqual([true, true])
  expect(button('Start').disabled).toBe(false)
  expect(host.querySelector('footer')?.textContent).toContain('1 role selected')
  expect(host.querySelectorAll('.edition-count')).toHaveLength(2)
})

test('voting stays visible until Return Home, which retains selections', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  const audio = { playCue: vi.fn(async () => {}), startAmbience: vi.fn(), stopAmbience: vi.fn(), pause: vi.fn(), resume: vi.fn(), stopAll: vi.fn() }
  const { host, button, click } = mount(audio)
  act(() => host.querySelector<HTMLInputElement>('input[type=checkbox]')!.click())
  await act(async () => { click('Start') })
  const pauseButton = button('Pause')
  pauseButton.focus()
  click('Pause')
  expect(button('Continue')).toBe(pauseButton)
  expect(document.activeElement).toBe(pauseButton)
  click('Continue')
  await act(async () => { await vi.advanceTimersByTimeAsync(310000) })
  expect(host.querySelector('h1')?.textContent).toBe('Time to vote')
  click('Return Home')
  expect(button('Start').disabled).toBe(false)
})

test('opening settings and returning home move keyboard focus to the new screen', () => {
  const { host, click } = mount()
  click('Settings')
  expect(document.activeElement).toBe(host.querySelector('h1'))
  expect(document.activeElement?.textContent).toBe('Round settings')
  click('Back')
  expect(document.activeElement).toBe(host.querySelector('h1'))
  expect(document.activeElement?.textContent).toBe('Choose roles')
})


test('edition expansion survives settings and stopping a round', () => {
  const audio = { playCue: vi.fn(() => new Promise<void>(() => {})), startAmbience: vi.fn(), stopAmbience: vi.fn(), pause: vi.fn(), resume: vi.fn(), stopAll: vi.fn() }
  const { host, button, click } = mount(audio)
  click('One')
  click('Two')
  act(() => host.querySelector<HTMLInputElement>('input[type=checkbox]')!.click())
  act(() => host.querySelector<HTMLButtonElement>('[aria-expanded="true"]')!.click())
  expect(button('Start').disabled).toBe(false)
  click('Settings')
  click('Back')
  expect(host.querySelectorAll('[aria-expanded="false"]')).toHaveLength(2)
  click('Start')
  click('Stop')
  expect(host.querySelectorAll('[aria-expanded="false"]')).toHaveLength(2)
  expect(button('Start').disabled).toBe(false)
})

test('preview describes the limitation in Spanish', () => {
  const { host, button } = mount(undefined, 'es-AR', true)
  expect(button('Ajustes')).toBeDefined()
  expect(host.querySelector('.notice')?.textContent).toContain('Tres indicaciones se reproducen en español.')
  expect(document.documentElement.lang).toBe('es')
})

test('audio failure replaces the active cue and offers the localized return action', async () => {
  const audio = { playCue: vi.fn(async () => { throw new Error('media missing') }), startAmbience: vi.fn(), stopAmbience: vi.fn(), pause: vi.fn(), resume: vi.fn(), stopAll: vi.fn() }
  const { host, button, click } = mount(audio, 'es')
  act(() => host.querySelector<HTMLInputElement>('input[type=checkbox]')!.click())
  await act(async () => { click('Iniciar') })
  expect(host.querySelector('[role="alert"]')?.textContent).toContain('Vuelve al inicio')
  expect(host.querySelector('.round-stage')?.textContent).not.toContain('Escucha las indicaciones.')
  expect(button('Detener')).toBeUndefined()
  click('Volver al inicio')
  expect(button('Iniciar').disabled).toBe(false)
})

test('the Spanish release uses Spanish even with English browser preferences', async () => {
  const audio = { playCue: vi.fn(async () => {}), startAmbience: vi.fn(), stopAmbience: vi.fn(), pause: vi.fn(), resume: vi.fn(), stopAll: vi.fn() }
  const { host, click } = mount(audio, 'en-US', false, true)
  expect(document.documentElement.lang).toBe('es')
  expect(document.title).toBe('Licántropos')
  expect(host.querySelector('.wordmark')?.textContent).toBe('Licántropos')
  click('Ajustes')
  expect(host.querySelector('option[lang="en"]')).toBeNull()
  click('Volver')
  expect(document.activeElement?.textContent).toBe('Elige los roles')
  act(() => host.querySelector<HTMLInputElement>('input[type=checkbox]')!.click())
  await act(async () => { click('Iniciar') })
  expect(audio.playCue).toHaveBeenCalledWith('eyes-close', 'es')
})

test('one action duration controls both night turns independently of discussion', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  const audio = { playCue: vi.fn(async () => {}), startAmbience: vi.fn(), stopAmbience: vi.fn(), pause: vi.fn(), resume: vi.fn(), stopAll: vi.fn() }
  const { host, click } = mount(audio, 'es', false, true, releaseCatalog)
  click('Ajustes')
  const selects = [...host.querySelectorAll('select')]
  expect(selects.map(select => select.value)).toEqual(['5', '5'])
  const actionDuration = selects[1]
  expect(actionDuration.labels?.[0]?.querySelector('span')?.textContent).toBe('Tiempo de acción')
  act(() => {
    actionDuration.value = '3'
    actionDuration.dispatchEvent(new Event('change', { bubbles: true }))
  })
  click('Volver')
  for (const label of ['Licántropos', 'Doble']) {
    const role = [...host.querySelectorAll('input')].find(input => input.labels?.[0]?.textContent === label)!
    act(() => role.click())
  }
  await act(async () => { click('Iniciar') })
  expect(host.querySelector('.current-role')?.textContent).toBe('Doble')
  expect(host.querySelector('[role="timer"]')?.textContent).toBe('0:03')
  await act(async () => { await vi.advanceTimersByTimeAsync(3000) })
  expect(host.querySelector('.current-role')?.textContent).toBe('Licántropos')
  expect(host.querySelector('[role="timer"]')?.textContent).toBe('0:03')
  await act(async () => { await vi.advanceTimersByTimeAsync(3000) })
  expect(host.querySelector('h1')?.textContent).toBe('Debate')
  expect(host.querySelector('[role="timer"]')?.textContent).toBe('5:00')
})

test('an unrecorded follow-up consumes no time between recorded turns', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  const audio = { playCue: vi.fn(async () => {}), startAmbience: vi.fn(), stopAmbience: vi.fn(), pause: vi.fn(), resume: vi.fn(), stopAll: vi.fn() }
  const { host, click } = mount(audio, 'es', false, true, releaseCatalog, releaseCues)
  for (const label of ['Doble', 'Compinche']) {
    const role = [...host.querySelectorAll('input')].find(input => input.labels?.[0]?.textContent === label)!
    act(() => role.click())
  }
  await act(async () => { click('Iniciar') })
  await act(async () => { await vi.advanceTimersByTimeAsync(5000) })
  expect(audio.playCue).toHaveBeenLastCalledWith('role/minion', 'es')
  expect(host.querySelector('.current-role')?.textContent).toBe('Compinche')
})
