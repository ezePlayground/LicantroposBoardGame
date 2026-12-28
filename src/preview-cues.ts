import close from '../docs/audios/voicestudio-cerradLosOjos.wav?url'
import wake from '../docs/audios/voicestudio-despertadTodos.wav?url'
import werewolves from '../docs/audios/voicestudio-licantroposRole.wav?url'
import type { CueManifest } from './cues'

const recordedCues = {
  'eyes-close': close,
  'role/werewolves': werewolves,
  'eyes-open': wake,
}

export const previewCues: CueManifest = {
  en: recordedCues,
  es: recordedCues,
  skipMissingCues: true,
}
