import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { translations } from './translations'
import type { BuildTranslationKey, Language, TranslationParams } from './types'

export const LANGUAGE_STORAGE_KEY = 'cargo-auctions-language'

export type TranslationKey = BuildTranslationKey<typeof translations.en>

function getByPath(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, segment) => {
    if (acc && typeof acc === 'object' && segment in acc) {
      return (acc as Record<string, unknown>)[segment]
    }
    return undefined
  }, source)
}

function interpolate(template: string, params?: TranslationParams): string {
  if (!params) {
    return template
  }
  return template.replace(/\{(\w+)\}/g, (match, token: string) => (token in params ? String(params[token]) : match))
}

function detectBrowserLanguage(): Language {
  if (typeof navigator === 'undefined') {
    return 'en'
  }
  return navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en'
}

function readInitialLanguage(): Language {
  if (typeof window === 'undefined') {
    return 'en'
  }
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (stored === 'en' || stored === 'ru') {
      return stored
    }
  } catch {
    return detectBrowserLanguage()
  }
  return detectBrowserLanguage()
}

interface I18nContextValue {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: TranslationKey, params?: TranslationParams) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

export interface I18nProviderProps {
  children: ReactNode
}

export function I18nProvider({ children }: I18nProviderProps) {
  const [language, setLanguage] = useState<Language>(readInitialLanguage)

  useEffect(() => {
    document.documentElement.setAttribute('lang', language)
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    } catch {
      // Storage may be unavailable; the language still applies for this session.
    }
  }, [language])

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams): string => {
      const value = getByPath(translations[language], key)
      if (typeof value === 'string') {
        return interpolate(value, params)
      }
      const fallback = getByPath(translations.en, key)
      if (typeof fallback === 'string') {
        return interpolate(fallback, params)
      }
      return key
    },
    [language],
  )

  const value = useMemo<I18nContextValue>(() => ({ language, setLanguage, t }), [language, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return context
}
