import { useI18n } from '../i18n/I18nContext'

export function LanguageToggle() {
  const { locale, setLocale } = useI18n()
  return (
    <div className="lang-toggle">
      <button type="button" className={locale === 'ja' ? 'on' : ''} onClick={() => setLocale('ja')}>
        日本語
      </button>
      <button type="button" className={locale === 'en' ? 'on' : ''} onClick={() => setLocale('en')}>
        EN
      </button>
    </div>
  )
}
