export type Settings = { discussionMinutes: number; actionTimes: Record<string, number> }

export function defaultSettings(): Settings {
  return { discussionMinutes: 5, actionTimes: {} }
}

export function actionSeconds(settings: Settings, role: string): number {
  return settings.actionTimes[role] ?? 10
}

export function readWholeNumber(value: string): number | undefined {
  const number = Number(value)
  return Number.isInteger(number) && number >= 1 && number <= 15 ? number : undefined
}
