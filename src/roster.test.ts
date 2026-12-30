import { expect, test } from 'vitest'
import { buildNightSteps, toggleRole, type Catalog } from './roster'
import { releaseCatalog } from './roster-data'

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

test('the recorded routine follows the Daybreak rulebook even when selected in reverse', () => {
  const selected = new Set(releaseCatalog.roles.map(role => role.id).reverse())
  expect(releaseCatalog.sets.map(set => set.roles.length)).toEqual([12, 11])
  expect(buildNightSteps(releaseCatalog, selected).map(step => step.cue)).toEqual([
    'role/sentinel', 'role/doppelganger',
    'role/werewolves', 'role/alpha-wolf', 'role/mystic-wolf', 'role/minion',
    'role/masons', 'role/seer', 'role/apprentice-seer', 'role/paranormal-investigator',
    'role/robber', 'role/witch', 'role/troublemaker', 'role/village-idiot', 'role/drunk',
    'role/insomniac', 'role/revealer', 'role/curator',
  ])
})

test('expansion wolves share a call and Dream Wolf signals without a solo wake', () => {
  const steps = buildNightSteps(releaseCatalog, new Set(['minion', 'dream-wolf', 'mystic-wolf', 'alpha-wolf']))
  expect(steps.map(step => step.cue)).toEqual(['role/werewolves', 'role/alpha-wolf', 'role/mystic-wolf', 'role/minion'])
  expect(steps[0]?.openingCues).toContain('role/dream-wolf-signal')
  expect(steps[3]?.openingCues).toContain('role/dream-wolf-signal')
  expect(buildNightSteps(releaseCatalog, new Set(['dream-wolf', 'bodyguard', 'villager', 'hunter', 'tanner']))).toEqual([])
})

test('Doppelgänger closes before the next turn when a follow-up is unrecorded', () => {
  const steps = buildNightSteps(releaseCatalog, new Set(['doppelganger', 'minion', 'insomniac', 'revealer', 'curator']))
  expect(steps.map(step => step.cue)).toEqual(['role/doppelganger', 'role/minion', 'role/insomniac', 'role/revealer', 'role/curator'])
  expect(steps[0]?.closingCues).toEqual(['role/doppelganger-close'])
})
