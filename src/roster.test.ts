import { expect, test } from 'vitest'
import { buildNightSteps, toggleRole, type Catalog } from './roster'

const catalog: Catalog = {
  roles: [
    { id: 'lookout', name: { en: 'Lookout', es: 'Vigía' } },
    { id: 'guide', name: { en: 'Guide', es: 'Guía' } },
    { id: 'guest', name: { en: 'Guest', es: 'Invitado' } },
  ],
  sets: [
    { id: 'one', name: { en: 'One', es: 'Uno' }, roles: ['lookout', 'guide'] },
    { id: 'two', name: { en: 'Two', es: 'Dos' }, roles: ['lookout', 'guest'] },
  ],
  steps: [
    { cue: 'role/guide', requires: ['guide'], actionRole: 'guide' },
    { cue: 'role/lookout', requires: ['lookout'], actionRole: 'lookout' },
    { cue: 'role/together', requires: ['guide', 'lookout'], actionRole: 'guide' },
  ],
}

test('one selection controls every occurrence and steps follow cue order', () => {
  const enabled = toggleRole(toggleRole(new Set(['guest']), 'lookout'), 'guide')
  expect(buildNightSteps(catalog, enabled).map(step => step.cue))
    .toEqual(['role/guide', 'role/lookout', 'role/together'])
  expect([...toggleRole(enabled, 'lookout')]).toEqual(['guest', 'guide'])
  expect(buildNightSteps(catalog, new Set(['guest']))).toEqual([])
})
