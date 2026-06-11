import { useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { LanguageToggle } from './LanguageToggle'
import { RulesModal } from './RulesModal'

export function TitleScreen({
  onStart,
  onTutorial,
}: {
  onStart: () => void
  onTutorial: () => void
}) {
  const { t } = useI18n()
  const [showRules, setShowRules] = useState(false)

  return (
    <div className="screen-center">
      <h1>{t('ui.title')}</h1>
      <p className="subtitle">{t('ui.subtitle')}</p>
      <div className="actions">
        <button type="button" className="primary" onClick={onStart}>
          {t('ui.start')}
        </button>
        <button type="button" className="primary" onClick={onTutorial}>
          {t('ui.tutorial')}
        </button>
        <button type="button" onClick={() => setShowRules(true)}>
          {t('ui.rules')}
        </button>
      </div>
      <LanguageToggle />
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </div>
  )
}
