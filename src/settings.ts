export type Settings = { discussionMinutes: number; actionSeconds: number }

export function defaultSettings(): Settings {
  return { discussionMinutes: 5, actionSeconds: 10 }
}

export function readWholeNumber(value: string): number | undefined {
  const number = Number(value)
  return Number.isInteger(number) && number >= 1 && number <= 15 ? number : undefined
}
