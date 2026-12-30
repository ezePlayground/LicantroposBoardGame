import { expect, test } from 'vitest'
import { defaultSettings, readWholeNumber } from './settings'
import { getInitialLanguage } from './messages'

test('settings accept whole values from 1 to 15 and start at the agreed defaults', () => {
  const settings = defaultSettings()
  expect(settings.discussionMinutes).toBe(5)
  expect(settings.actionSeconds).toBe(10)
  expect(['1', '15', '0', '', '16', '1.5'].map(readWholeNumber))
    .toEqual([1, 15, undefined, undefined, undefined, undefined])
})

test('regional browser languages and the fallback resolve correctly', () => {
  expect(['es-AR', 'en-GB', 'fr'].map(getInitialLanguage)).toEqual(['es', 'en', 'en'])
})
