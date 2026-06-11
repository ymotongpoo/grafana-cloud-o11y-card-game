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

import type { SignalTag } from '../engine/types'
import { getCardDef } from '../data/featureCards'
import { useI18n } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/en'

export const SIGNAL_ICON: Record<SignalTag, string> = {
  metrics: '📈',
  logs: '📋',
  traces: '🔗',
  profiles: '🔥',
  wildcard: '✳️',
}

export function SignalChip({ signal }: { signal: SignalTag }) {
  const { t } = useI18n()
  return (
    <span className="sig-chip">
      {SIGNAL_ICON[signal]} {t(`sig.${signal}` as MessageKey)}
    </span>
  )
}

interface CardViewProps {
  defId: string
  onClick?: () => void
  clickable?: boolean
  disabled?: boolean
  small?: boolean
  highlight?: boolean
  showCost?: boolean
}

export function CardView({
  defId,
  onClick,
  clickable = false,
  disabled = false,
  small = false,
  highlight = false,
  showCost = false,
}: CardViewProps) {
  const { t } = useI18n()
  const def = getCardDef(defId)
  const classes = [
    'card',
    clickable && !disabled ? 'clickable' : '',
    disabled ? 'disabled' : '',
    small ? 'small' : '',
    highlight ? 'highlight' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      className={classes}
      onClick={clickable && !disabled ? onClick : undefined}
      disabled={disabled}
      type="button"
    >
      <div className="card-cat" style={{ background: `var(--cat-${def.category})` }}>
        {t(`cat.${def.category}` as MessageKey)}
      </div>
      {showCost && <div className="card-cost">{def.cost}</div>}
      <div className="card-name">{t(`card.${def.id}.name` as MessageKey)}</div>
      {def.signals.length > 0 && (
        <div className="card-signals">
          {def.signals.map((s, i) => (
            <SignalChip key={i} signal={s} />
          ))}
        </div>
      )}
      {def.effects && def.effects.length > 0 && (
        <div className="card-effects">
          {def.effects.map((e, i) => (
            <div key={i}>
              {e.kind === 'trashLegacy'
                ? t('effect.trashLegacy')
                : t(`effect.${e.kind}` as MessageKey, { n: e.n })}
            </div>
          ))}
        </div>
      )}
      <div className="card-desc">{t(`card.${def.id}.desc` as MessageKey)}</div>
      <div className="card-credit">{def.credit}</div>
    </button>
  )
}
