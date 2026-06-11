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

import { useEffect, useState } from 'react'
import type { GameState } from '../engine/types'
import { useI18n } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/en'

interface Step {
  key: MessageKey
  /** Auto-advance when this becomes true. Steps without it advance via the Next button. */
  when?: (s: GameState) => boolean
}

const STEPS: Step[] = [
  { key: 'tutorial.welcome' },
  {
    key: 'tutorial.deploy',
    when: (s) => s.players.human.hand.length === 0 && s.players.human.deployed.length > 0,
  },
  { key: 'tutorial.endDeploy', when: (s) => s.phase === 'action' && s.active === 'human' },
  {
    key: 'tutorial.buy',
    when: (s) => s.players.human.buysRemaining === 0 || s.active === 'cpu',
  },
  { key: 'tutorial.incidentReq' },
  { key: 'tutorial.endTurn', when: (s) => s.active === 'cpu' || s.turn >= 3 },
  { key: 'tutorial.resolve', when: (s) => s.players.human.rp > 0 },
  { key: 'tutorial.done' },
]

export function TutorialOverlay({ state, onExit }: { state: GameState; onExit: () => void }) {
  const { t } = useI18n()
  const [idx, setIdx] = useState(0)
  const step = STEPS[idx] as Step | undefined

  useEffect(() => {
    if (step?.when && step.when(state)) setIdx((i) => i + 1)
  }, [state, step])

  if (!step) return null
  const isLast = idx === STEPS.length - 1

  return (
    <div className="tutorial-panel">
      <div className="tutorial-head">
        <span className="tutorial-title">{t('tutorial.title')}</span>
        <span className="tutorial-progress">
          {idx + 1} / {STEPS.length}
        </span>
      </div>
      <p>{t(step.key)}</p>
      <div className="tutorial-actions">
        {!step.when && !isLast && (
          <button type="button" className="primary" onClick={() => setIdx((i) => i + 1)}>
            {t('ui.next')}
          </button>
        )}
        <button type="button" className={isLast ? 'primary' : ''} onClick={onExit}>
          {t('ui.exitTutorial')}
        </button>
      </div>
    </div>
  )
}
