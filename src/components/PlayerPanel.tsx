import type { PlayerState } from '../engine/types'
import { useI18n } from '../i18n/I18nContext'

interface Props {
  player: PlayerState
  isActive: boolean
  showTurnStats: boolean
}

export function PlayerPanel({ player, isActive, showTurnStats }: Props) {
  const { t } = useI18n()
  return (
    <div className="panel player-panel">
      <div className="pname">
        {isActive && <span className="active-dot" />}
        {player.id === 'human' ? t('ui.you') : t('ui.cpu')}
      </div>
      <div className="rp-big">{player.rp} {t('ui.rp')}</div>
      <div className="stats">
        <span>
          {t('ui.deck')} <b>{player.deck.length}</b>
        </span>
        <span>
          {t('ui.discard')} <b>{player.discard.length}</b>
        </span>
        {showTurnStats && (
          <>
            <span>
              {t('ui.credits')} <b>{player.credits}</b>
            </span>
            <span>
              {t('ui.buys')} <b>{player.buysRemaining}</b>
            </span>
            <span>
              {t('ui.resolves')} <b>{player.resolvesRemaining}</b>
            </span>
          </>
        )}
      </div>
    </div>
  )
}
