// Copyright 2026 Yoshi Yamaguchi <yoshi.yamaguchi@grafana.com>
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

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
      {showTurnStats && (
        <div className="stats">
          <span>
            {t('ui.credits')} <b>{player.credits}</b>
          </span>
          <span>
            {t('ui.buys')} <b>{player.buysRemaining}</b>
          </span>
          <span>
            {t('ui.resolves')} <b>{player.resolvesRemaining}</b>
          </span>
        </div>
      )}
    </div>
  )
}
