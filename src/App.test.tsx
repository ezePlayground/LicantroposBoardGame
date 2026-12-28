// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App'
import type { Catalog } from './roster'
import type { RoundAudio } from './round'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
const catalog: Catalog = {
  roles: [{ id: 'guest', name: { en: 'Guest', es: 'Invitado' } }],
  sets: ['One', 'Two'].map(id => ({ id, name: { en: id, es: id }, roles: ['guest'] })),
  steps: [],
}
const dispose: (() => void)[] = []
afterEach(() => { dispose.splice(0).forEach(cleanup => cleanup()); vi.useRealTimers() })
function mount(audio?: RoundAudio) {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  act(() => root.render(<App catalog={catalog} preferredLanguage="en" makeAudio={audio && (() => audio)} />))
  dispose.push(() => { act(() => root.unmount()); host.remove() })
  const button = (name: string) => [...host.querySelectorAll('button')].find(el => el.textContent === name)!
  const click = (name: string) => act(() => button(name).click())
  return { host, button, click }
}
test('passive roles can enable Start and duplicate entries stay in sync', () => {
  const { host, button } = mount()
  const toggles = [...host.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
  expect(toggles).toHaveLength(2)
  expect(button('Start').disabled).toBe(true)
  act(() => toggles[1].click())
  expect(toggles.map(toggle => toggle.checked)).toEqual([true, true])
  expect(button('Start').disabled).toBe(false)
})

test('voting stays visible until Return Home, which retains selections', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  const audio = { playCue: vi.fn(async () => {}), startAmbience: vi.fn(), stopAmbience: vi.fn(), pause: vi.fn(), resume: vi.fn(), stopAll: vi.fn() }
  const { host, button, click } = mount(audio)
  act(() => host.querySelector<HTMLInputElement>('input[type=checkbox]')!.click())
  await act(async () => { click('Start') })
  click('Pause')
  expect(button('Continue')).toBeDefined()
  click('Continue')
  await act(async () => { await vi.advanceTimersByTimeAsync(310000) })
  expect(host.querySelector('h1')?.textContent).toBe('Time to vote')
  click('Return Home')
  expect(button('Start').disabled).toBe(false)
})

test('opening settings and returning home move keyboard focus to the new screen', () => {
  const { host, click } = mount()
  click('Configuration')
  expect(document.activeElement).toBe(host.querySelector('h1'))
  expect(document.activeElement?.textContent).toBe('Round settings')
  click('Back')
  expect(document.activeElement).toBe(host.querySelector('h1'))
  expect(document.activeElement?.textContent).toBe('Night Companion')
})
