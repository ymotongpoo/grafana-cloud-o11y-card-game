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

import { getIncidentDef } from '../data/incidentCards'
import type { RequirementProgress } from '../engine/rules'
import { useI18n } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/en'
import { SIGNAL_ICON, SignalChip } from './CardView'

interface Props {
  incidentId: string
  resolvable?: boolean
  highlight?: boolean
  onResolve?: () => void
  /** When provided, each requirement chip shows ✓/✗ against the human's deployed cards. */
  progress?: RequirementProgress
  /** When provided (action phase), the cost line is colored by affordability. */
  credits?: number
}

export function IncidentCardView({
  incidentId,
  resolvable = false,
  highlight = false,
  onResolve,
  progress,
  credits,
}: Props) {
  const { t } = useI18n()
  const def = getIncidentDef(incidentId)
  const classes = ['incident-card', resolvable ? 'resolvable' : '', highlight ? 'highlight' : '']
    .filter(Boolean)
    .join(' ')
  const costClass =
    credits == null ? '' : credits >= def.cost ? 'cost-ok' : 'cost-short'

  return (
    <div
      className={classes}
      onClick={resolvable ? onResolve : undefined}
      role={resolvable ? 'button' : undefined}
    >
      <div className="incident-name">{t(`incident.${def.id}.name` as MessageKey)}</div>
      <div className="incident-rp">{'★'.repeat(def.rp)} {def.rp} RP</div>
      <div className="incident-req">
        {progress
          ? progress.signals.map(({ tag, met }, i) => (
              <span key={`s${i}`} className={`sig-chip ${met ? 'req-met' : 'req-unmet'}`}>
                {met ? '✓' : '✗'} {SIGNAL_ICON[tag]} {t(`sig.${tag}` as MessageKey)}
              </span>
            ))
          : (def.requires.signals ?? []).map((s, i) => <SignalChip key={`s${i}`} signal={s} />)}
        {progress
          ? progress.categories.map(({ cat, met }, i) => (
              <span
                key={`c${i}`}
                className={`sig-chip ${met ? 'req-met' : 'req-unmet'}`}
                style={{ borderColor: `var(--cat-${cat})` }}
              >
                {met ? '✓' : '✗'} {t(`cat.${cat}` as MessageKey)}
              </span>
            ))
          : (def.requires.categories ?? []).map((c, i) => (
              <span key={`c${i}`} className="sig-chip" style={{ borderColor: `var(--cat-${c})` }}>
                {t(`cat.${c}` as MessageKey)}
              </span>
            ))}
      </div>
      <div className={`incident-cost ${costClass}`}>
        {t('ui.cost')}: {def.cost} 💰
      </div>
    </div>
  )
}
