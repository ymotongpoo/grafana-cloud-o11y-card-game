import { useI18n } from '../i18n/I18nContext'

export function RulesModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{t('rules.title')}</h2>
        <h4>{t('rules.goal.title')}</h4>
        <p>{t('rules.goal.body')}</p>
        <h4>{t('rules.turn.title')}</h4>
        <p>{t('rules.turn.deploy')}</p>
        <p>{t('rules.turn.action')}</p>
        <p>{t('rules.turn.cleanup')}</p>
        <h4>{t('rules.combos.title')}</h4>
        <p>{t('rules.combos.body')}</p>
        <h4>{t('rules.incidents.title')}</h4>
        <p>{t('rules.incidents.body')}</p>
        <button type="button" className="primary" onClick={onClose}>
          {t('ui.close')}
        </button>
      </div>
    </div>
  )
}
