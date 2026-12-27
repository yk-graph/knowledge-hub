import type { STORE_TIME_ZONES } from '@/validation/store'

type Texts = { option: string; detail: string }

export const timeZoneTexts: Record<(typeof STORE_TIME_ZONES)[number], Texts> = {
  'America/Vancouver': { option: 'Vancouver (Pacific Time)', detail: 'Vancouver time' },
  'America/Edmonton': { option: 'Edmonton (Mountain Time)', detail: 'Edmonton time' },
  'America/Regina': { option: 'Regina (Central Time, all year)', detail: 'Regina time' },
  'America/Winnipeg': { option: 'Winnipeg (Central Time)', detail: 'Winnipeg time' },
  'America/Toronto': { option: 'Toronto (Eastern Time)', detail: 'Toronto time' },
  'America/Halifax': { option: 'Halifax (Atlantic Time)', detail: 'Halifax time' },
  'America/St_Johns': { option: 'St. John’s (Newfoundland Time)', detail: 'St. John’s time' },
}

export const timeZoneDetail = (timeZone: string) =>
  (timeZoneTexts as Record<string, Texts>)[timeZone]?.detail ?? timeZone
