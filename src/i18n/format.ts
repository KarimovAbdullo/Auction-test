import type { Language } from './types'

const LOCALE_BY_LANGUAGE: Record<Language, string> = {
  en: 'en-US',
  ru: 'ru-RU',
}

export function formatNumber(value: number, language: Language): string {
  return value.toLocaleString(LOCALE_BY_LANGUAGE[language])
}
