import { makeCueManifest, type CueManifest } from './cues'
import { releaseCatalog } from './roster-data'

const roleCues = releaseCatalog.steps.flatMap(step => [
  step.cue,
  ...(step.opening ?? []).map(rule => rule.cue),
  ...(step.closing ?? []).map(rule => rule.cue),
])
const dawnCues = (releaseCatalog.dawn ?? []).map(rule => rule.cue)

export const releaseCues: CueManifest = {
  en: {},
  es: makeCueManifest([...roleCues, ...dawnCues]).es,
}
