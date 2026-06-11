import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { en } from './en'
import type { MessageKey } from './en'
import { ja } from './ja'

export type Locale = 'en' | 'ja'

const DICTS = { en, ja } as const
const STORAGE_KEY = 'observacards.locale'

type Params = Record<string, string | number>
export type Translate = (key: MessageKey, params?: Params) => string

interface I18nValue {
  locale: Locale
  setLocale: (l: Locale) => void
  t: Translate
}

const I18nContext = createContext<I18nValue | null>(null)

function detectLocale(): Locale {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'en' || stored === 'ja') return stored
  return navigator.language.startsWith('ja') ? 'ja' : 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectLocale)

  const setLocale = useCallback((l: Locale) => {
    localStorage.setItem(STORAGE_KEY, l)
    setLocaleState(l)
  }, [])

  const t = useCallback<Translate>(
    (key, params) => {
      const template = DICTS[locale][key] ?? key
      if (!params) return template
      return template.replace(/\{(\w+)\}/g, (m, name) =>
        name in params ? String(params[name]) : m,
      )
    },
    [locale],
  )

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
