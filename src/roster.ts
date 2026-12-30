import type { Localized } from './messages'

export type Role = { id: string; name: Localized }
export type RoleSet = { id: string; name: Localized; roles: string[] }
export type CueRule = {
  cue: string
  requires?: string[]
  anyOf?: string[]
  excludes?: string[]
}
export type NightStep = {
  cue: string
  requires: string[]
  actionRole?: string
  openingCues?: string[]
  closingCues?: string[]
}
export type CatalogStep = NightStep & CueRule & {
  opening?: CueRule[]
  closing?: CueRule[]
}
export type Catalog = { roles: Role[]; sets: RoleSet[]; steps: CatalogStep[]; dawn?: CueRule[] }

export function toggleRole(selected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(selected)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

function applies(rule: CueRule, selected: ReadonlySet<string>): boolean {
  return (rule.requires?.every(id => selected.has(id)) ?? true)
    && (rule.anyOf?.some(id => selected.has(id)) ?? true)
    && !rule.excludes?.some(id => selected.has(id))
}

export function selectCues(rules: CueRule[], selected: ReadonlySet<string>): string[] {
  return rules.filter(rule => applies(rule, selected)).map(rule => rule.cue)
}

export function buildNightSteps(catalog: Catalog, selected: ReadonlySet<string>): NightStep[] {
  return catalog.steps.filter(step => applies(step, selected)).map(({ opening, closing, ...step }) => ({
    ...step,
    ...(opening && { openingCues: selectCues(opening, selected) }),
    ...(closing && { closingCues: selectCues(closing, selected) }),
  }))
}
