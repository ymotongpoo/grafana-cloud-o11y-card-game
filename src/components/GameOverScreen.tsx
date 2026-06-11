import type { GameState } from '../engine/types'
import { featureCardCount } from '../engine/rules'
import { useI18n } from '../i18n/I18nContext'
import { LanguageToggle } from './LanguageToggle'

export function GameOverScreen({ state, onRematch }: { state: GameState; onRematch: () => void }) {
  const { t } = useI18n()
  const { human, cpu } = state.players
  const winnerKey =
    state.winner === 'human' ? 'ui.winner.human' : state.winner === 'cpu' ? 'ui.winner.cpu' : 'ui.winner.tie'

  return (
    <div className="screen-center">
      <h1>{t('ui.gameOver')}</h1>
      <p className="subtitle">{t(winnerKey)}</p>
      <div className="final-score">
        <div>
          <div>{t('ui.you')}</div>
          <div className="score-rp">{human.rp}</div>
          <div style={{ color: 'var(--text-dim)', fontSize: 13 }}>
            {featureCardCount(human)} {t('ui.featureCards')}
          </div>
        </div>
        <div>
          <div>{t('ui.cpu')}</div>
          <div className="score-rp">{cpu.rp}</div>
          <div style={{ color: 'var(--text-dim)', fontSize: 13 }}>
            {featureCardCount(cpu)} {t('ui.featureCards')}
          </div>
        </div>
      </div>
      <div className="actions">
        <button type="button" className="primary" onClick={onRematch}>
          {t('ui.rematch')}
        </button>
      </div>
      <p style={{ color: 'var(--text-dim)', fontSize: 12 }}>
        {t('ui.seed')}: {state.seed}
      </p>
      <LanguageToggle />
    </div>
  )
}
