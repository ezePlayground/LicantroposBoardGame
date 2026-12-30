import type { Catalog, CatalogStep, CueRule } from './roster'

const werewolfRoles = [
  ['doppelganger', 'Doppelgänger', 'Doble'],
  ['werewolves', 'Werewolves', 'Licántropos'],
  ['minion', 'Minion', 'Compinche'],
  ['masons', 'Masons', 'Masones'],
  ['seer', 'Seer', 'Pitonisa'],
  ['robber', 'Robber', 'Ladrón'],
  ['troublemaker', 'Troublemaker', 'Alborotadora'],
  ['drunk', 'Drunk', 'Borracho'],
  ['insomniac', 'Insomniac', 'Insomne'],
  ['villager', 'Villager', 'Aldeano'],
  ['hunter', 'Hunter', 'Cazador'],
  ['tanner', 'Tanner', 'Curtidor'],
]

const daybreakRoles = [
  ['sentinel', 'Sentinel', 'Centinela'],
  ['alpha-wolf', 'Alpha Wolf', 'Licántropo alfa'],
  ['mystic-wolf', 'Mystic Wolf', 'Licántropo místico'],
  ['dream-wolf', 'Dream Wolf', 'Licántropo soñador'],
  ['apprentice-seer', 'Apprentice Seer', 'Aprendiz de pitonisa'],
  ['paranormal-investigator', 'Paranormal Investigator', 'Cazafantasmas'],
  ['witch', 'Witch', 'Bruja'],
  ['village-idiot', 'Village Idiot', 'Tonto del pueblo'],
  ['revealer', 'Revealer', 'Revelador'],
  ['curator', 'Curator', 'Conservador'],
  ['bodyguard', 'Bodyguard', 'Guardaespaldas'],
]

function cue(id: string, condition?: Omit<CueRule, 'cue'>): CueRule {
  return { cue: 'role/' + id, ...condition }
}

function turn(id: string, options?: Partial<CatalogStep>): CatalogStep {
  return { ...cue(id), requires: [id], actionRole: id, closing: [cue(id + '-close')], ...options }
}

const dreamSignal = cue('dream-wolf-signal', { requires: ['dream-wolf'] })

export const releaseCatalog: Catalog = {
  roles: [...werewolfRoles, ...daybreakRoles].map(([id, en, es]) => ({ id, name: { en, es } })),
  sets: [
    { id: 'werewolf', name: { en: 'Werewolf', es: 'Licántropos' }, roles: werewolfRoles.map(([id]) => id) },
    { id: 'daybreak', name: { en: 'Daybreak', es: 'Daybreak' }, roles: daybreakRoles.map(([id]) => id) },
  ],
  steps: [
    turn('sentinel'),
    turn('doppelganger', {
      opening: [cue('doppelganger-immediate', { anyOf: ['seer', 'robber', 'troublemaker', 'drunk'] })],
    }),
    turn('werewolves', {
      requires: [],
      anyOf: ['werewolves', 'alpha-wolf', 'mystic-wolf'],
      opening: [
        dreamSignal,
        cue('lone-wolf', { excludes: ['dream-wolf'] }),
      ],
    }),
    turn('alpha-wolf'),
    turn('mystic-wolf'),
    turn('minion', { opening: [dreamSignal] }),
    turn('masons'),
    turn('seer'),
    turn('apprentice-seer'),
    turn('paranormal-investigator'),
    turn('robber'),
    turn('witch'),
    turn('troublemaker'),
    turn('village-idiot'),
    turn('drunk'),
    turn('insomniac'),
    turn('revealer'),
    turn('curator'),
  ],
}
