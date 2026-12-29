import type { Catalog } from './roster'

export const previewCatalog: Catalog = {
  roles: [
    { id: 'werewolves', name: { en: 'Werewolves', es: 'Licántropos' } },
  ],
  sets: [
    { id: 'werewolf', name: { en: 'Werewolf', es: 'Licántropo' }, roles: ['werewolves'] },
  ],
  steps: [
    { cue: 'role/werewolves', actionRole: 'werewolves', requires: ['werewolves'] },
  ],
}
