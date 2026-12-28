export type Language = 'en' | 'es'
export type Localized = Record<Language, string>

export function getInitialLanguage(preferred: string): Language {
  return preferred.toLowerCase().split('-')[0] === 'es' ? 'es' : 'en'
}

export const messages = {
  en: {
    title: 'Night Companion', setup: 'Choose roles', configuration: 'Configuration',
    settings: 'Round settings', back: 'Back', start: 'Start', pause: 'Pause', resume: 'Continue',
    stop: 'Stop', home: 'Return Home', night: 'Night phase', discussion: 'Discussion',
    voting: 'Time to vote', paused: 'Paused', round: 'Current round', language: 'Language',
    discussionLength: 'Discussion duration', actionTimes: 'Role action times',
    minutes: ['minute', 'minutes'] as const, seconds: ['second', 'seconds'] as const,
    select: 'Select at least one role to start.',
    selected: (count: number) => count === 1 ? '1 role selected' : count + ' roles selected',
    nightInstruction: 'Listen for your cue.', voteInstruction: 'Vote together at the table.',
    error: 'Audio could not play. Return home to try again.',
    preview: 'Audio preview. The three available clips are in Spanish. The discussion timer runs silently.',
    timer: 'Time remaining',
  },
  es: {
    title: 'Guía nocturna', setup: 'Elige los roles', configuration: 'Configuración',
    settings: 'Ajustes de la ronda', back: 'Volver', start: 'Iniciar', pause: 'Pausar',
    resume: 'Continuar', stop: 'Detener', home: 'Volver al inicio', night: 'Fase nocturna',
    discussion: 'Debate', voting: 'Hora de votar', paused: 'En pausa', round: 'Ronda actual',
    language: 'Idioma', discussionLength: 'Duración del debate', actionTimes: 'Tiempo por rol',
    minutes: ['minuto', 'minutos'] as const, seconds: ['segundo', 'segundos'] as const,
    select: 'Selecciona al menos un rol para empezar.',
    selected: (count: number) => count === 1 ? '1 rol seleccionado' : count + ' roles seleccionados',
    nightInstruction: 'Escucha las indicaciones.', voteInstruction: 'Voten en la mesa.',
    error: 'No se pudo reproducir el audio. Vuelve al inicio para intentarlo otra vez.',
    preview: 'Prueba de audio. Las tres grabaciones disponibles están en español. El temporizador del debate funciona en silencio.',
    timer: 'Tiempo restante',
  },
}

export type Messages = {
  [Key in keyof typeof messages.en]: Key extends 'minutes' | 'seconds'
    ? readonly [string, string]
    : typeof messages.en[Key]
}
