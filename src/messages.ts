export type Language = 'en' | 'es'
export type Localized = Record<Language, string>

export function getInitialLanguage(preferred: string): Language {
  return preferred.toLowerCase().split('-')[0] === 'es' ? 'es' : 'en'
}

export const messages = {
  en: {
    title: 'Night Companion', subtitle: 'Night guide', setup: 'Choose roles', configuration: 'Settings',
    settings: 'Round settings', back: 'Back', start: 'Start', pause: 'Pause', resume: 'Continue',
    stop: 'Stop', home: 'Return Home', night: 'Night phase', discussion: 'Discussion',
    voting: 'Time to vote', paused: 'Paused', round: 'Current round', language: 'Language',
    discussionLength: 'Discussion duration', actionDuration: 'Action duration',
    minutes: ['minute', 'minutes'] as const, seconds: ['second', 'seconds'] as const,
    select: 'Select at least one role to start.',
    selected: (count: number) => count === 1 ? '1 role selected' : count + ' roles selected',
    nightInstruction: 'Listen for your cue.', voteInstruction: 'Vote together at the table.',
    error: 'Audio could not play. Return home to try again.',
    setupHelp: 'Select the roles in play at your table.',
    previewLabel: 'Audio preview',
    preview: 'Three cues play in Spanish. Other cues and the discussion timer are silent.',
    editionCount: (count: number) => count + ' selected',
    timer: 'Time remaining',
  },
  es: {
    title: 'Licántropos', subtitle: 'Guía nocturna', setup: 'Elige los roles', configuration: 'Ajustes',
    settings: 'Ajustes de la ronda', back: 'Volver', start: 'Iniciar', pause: 'Pausar',
    resume: 'Continuar', stop: 'Detener', home: 'Volver al inicio', night: 'Fase nocturna',
    discussion: 'Debate', voting: 'Hora de votar', paused: 'En pausa', round: 'Ronda actual',
    language: 'Idioma', discussionLength: 'Duración del debate', actionDuration: 'Tiempo de acción',
    minutes: ['minuto', 'minutos'] as const, seconds: ['segundo', 'segundos'] as const,
    select: 'Selecciona al menos un rol para empezar.',
    selected: (count: number) => count === 1 ? '1 rol seleccionado' : count + ' roles seleccionados',
    nightInstruction: 'Escucha las indicaciones.', voteInstruction: 'Voten en la mesa.',
    error: 'No se pudo reproducir el audio. Vuelve al inicio para intentarlo otra vez.',
    setupHelp: 'Selecciona los roles que se usan en la partida.',
    previewLabel: 'Prueba de audio',
    preview: 'Tres indicaciones se reproducen en español. Las demás indicaciones y el temporizador del debate no tienen sonido.',
    editionCount: (count: number) => count === 1 ? '1 seleccionado' : count + ' seleccionados',
    timer: 'Tiempo restante',
  },
}

export type Messages = {
  [Key in keyof typeof messages.en]: Key extends 'minutes' | 'seconds'
    ? readonly [string, string]
    : typeof messages.en[Key]
}
