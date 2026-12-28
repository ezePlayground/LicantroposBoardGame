import type { Localized } from './messages'

export type Role = { id: string; name: Localized }
export type RoleSet = { id: string; name: Localized; roles: string[] }
export type NightStep = { cue: string; requires: string[]; actionRole?: string }
export type Catalog = { roles: Role[]; sets: RoleSet[]; steps: NightStep[] }

export function toggleRole(selected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(selected)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

export function buildNightSteps(catalog: Catalog, selected: ReadonlySet<string>): NightStep[] {
  return catalog.steps.filter(step => step.requires.every(id => selected.has(id)))
}
