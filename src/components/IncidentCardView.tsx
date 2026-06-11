import { getIncidentDef } from '../data/incidentCards'
import { useI18n } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/en'
import { SignalChip } from './CardView'

interface Props {
  incidentId: string
  resolvable?: boolean
  highlight?: boolean
  onResolve?: () => void
}

export function IncidentCardView({ incidentId, resolvable = false, highlight = false, onResolve }: Props) {
  const { t } = useI18n()
  const def = getIncidentDef(incidentId)
  const classes = ['incident-card', resolvable ? 'resolvable' : '', highlight ? 'highlight' : '']
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={classes}
      onClick={resolvable ? onResolve : undefined}
      role={resolvable ? 'button' : undefined}
    >
      <div className="incident-name">{t(`incident.${def.id}.name` as MessageKey)}</div>
      <div className="incident-rp">{'★'.repeat(def.rp)} {def.rp} RP</div>
      <div className="incident-req">
        {(def.requires.signals ?? []).map((s, i) => (
          <SignalChip key={`s${i}`} signal={s} />
        ))}
        {(def.requires.categories ?? []).map((c, i) => (
          <span key={`c${i}`} className="sig-chip" style={{ borderColor: `var(--cat-${c})` }}>
            {t(`cat.${c}` as MessageKey)}
          </span>
        ))}
      </div>
      <div className="incident-cost">
        {t('ui.cost')}: {def.cost} 💰
      </div>
    </div>
  )
}
