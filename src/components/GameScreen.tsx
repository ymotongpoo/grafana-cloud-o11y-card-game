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

import { useMemo, useReducer, useState } from 'react'
import type { GameAction, GameState } from '../engine/types'
import { EngineError, applyAction, legalActions } from '../engine/engine'
import { createInitialState } from '../engine/setup'
import { requirementProgress } from '../engine/rules'
import { getCardDef, BASIC_CARD_ID } from '../data/featureCards'
import { getIncidentDef } from '../data/incidentCards'
import { useI18n } from '../i18n/I18nContext'
import { useCpuTurn } from '../hooks/useCpuTurn'
import { CardView } from './CardView'
import { CardBack } from './CardBack'
import { IncidentCardView } from './IncidentCardView'
import { PlayerPanel } from './PlayerPanel'
import { GameLog } from './GameLog'
import { LanguageToggle } from './LanguageToggle'
import { RulesModal } from './RulesModal'
import { GameOverScreen } from './GameOverScreen'
import { TutorialOverlay } from './TutorialOverlay'

function reducer(state: GameState, action: GameAction): GameState {
  try {
    return applyAction(state, action)
  } catch (e) {
    if (e instanceof EngineError) return state
    throw e
  }
}

export function GameScreen({
  seed,
  tutorial = false,
  onRematch,
}: {
  seed: number
  tutorial?: boolean
  onRematch: () => void
}) {
  const { t } = useI18n()
  const [state, dispatch] = useReducer(reducer, seed, createInitialState)
  const [trashMode, setTrashMode] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [showTutorial, setShowTutorial] = useState(tutorial)
  const { cpuBusy, skip } = useCpuTurn(state, dispatch)

  const legal = useMemo(() => legalActions(state), [state])
  const human = state.players.human
  const cpu = state.players.cpu
  const humanTurn = state.active === 'human' && state.phase !== 'gameOver'
  const lastLogLen = state.log.length

  const isLegal = (a: GameAction) => legal.some((l) => JSON.stringify(l) === JSON.stringify(a))
  const canTrash = legal.some((a) => a.type === 'TRASH_LEGACY')

  const deployedDefs = useMemo(() => human.deployed.map((c) => getCardDef(c.defId)), [human.deployed])

  const onHandCardClick = (uid: number, defId: string) => {
    if (!humanTurn || state.phase !== 'deploy') return
    if (trashMode) {
      if (getCardDef(defId).category === 'legacy' && isLegal({ type: 'TRASH_LEGACY', uid })) {
        dispatch({ type: 'TRASH_LEGACY', uid })
        setTrashMode(false)
      }
      return
    }
    dispatch({ type: 'DEPLOY_CARD', uid })
  }

  const onDeployedCardClick = (uid: number, defId: string) => {
    if (!humanTurn || state.phase !== 'deploy') return
    if (trashMode) {
      if (getCardDef(defId).category === 'legacy' && isLegal({ type: 'TRASH_LEGACY', uid })) {
        dispatch({ type: 'TRASH_LEGACY', uid })
        setTrashMode(false)
      }
      return
    }
    if (isLegal({ type: 'UNDEPLOY_CARD', uid })) dispatch({ type: 'UNDEPLOY_CARD', uid })
  }

  if (state.phase === 'gameOver') {
    return <GameOverScreen state={state} onRematch={onRematch} />
  }

  return (
    <div className="game">
      <header className="game-header">
        <span className="logo">{t('ui.title')}</span>
        <span className="turn">{t('ui.turn', { turn: state.turn })}</span>
        <span className="phase-msg">
          {cpuBusy
            ? t('ui.cpuTurn')
            : state.phase === 'deploy'
              ? t('ui.phase.deploy')
              : t('ui.phase.action')}
        </span>
        {cpuBusy && (
          <button type="button" onClick={skip}>
            {t('ui.skipCpu')}
          </button>
        )}
        <button type="button" onClick={() => setShowRules(true)}>
          {t('ui.rules')}
        </button>
        <LanguageToggle />
      </header>

      {/* ── CPU row ── */}
      <div className="cpu-row">
        <PlayerPanel player={cpu} isActive={state.active === 'cpu'} showTurnStats={cpuBusy} />
        <div className="panel pile-panel">
          <h3>{t('ui.deck')}</h3>
          <CardBack count={cpu.deck.length} label={t('ui.deck')} small />
        </div>
        <div className="panel pile-panel">
          <h3>{t('ui.cpuHand')}</h3>
          <CardBack count={cpu.hand.length} label={t('ui.handCount')} small />
        </div>
        <div className="panel pile-panel">
          <h3>{t('ui.discard')}</h3>
          <CardBack count={cpu.discard.length} label={t('ui.discard')} small />
        </div>
        <div className="panel" style={{ flex: 1 }}>
          <h3>{t('ui.cpuDeployArea')}</h3>
          <div className="card-row small">
            {cpu.deployed.map((c, i) => (
              <CardView
                key={c.uid}
                defId={c.defId}
                small
                highlight={i === cpu.deployed.length - 1 && cpuBusy && lastLogLen > 0}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="boards">
        <div className="panel">
          <h3>{t('ui.incidents')}</h3>
          <div className="card-row" style={{ minHeight: 128 }}>
            {state.incidentRow.map((id, slot) =>
              id ? (
                <IncidentCardView
                  key={`${slot}-${id}`}
                  incidentId={id}
                  resolvable={humanTurn && isLegal({ type: 'RESOLVE_INCIDENT', slot })}
                  onResolve={() => dispatch({ type: 'RESOLVE_INCIDENT', slot })}
                  progress={humanTurn ? requirementProgress(getIncidentDef(id), deployedDefs) : undefined}
                  credits={humanTurn && state.phase === 'action' ? human.credits : undefined}
                />
              ) : (
                <div key={slot} className="incident-empty">
                  —
                </div>
              ),
            )}
          </div>
        </div>

        <div className="panel">
          <h3>{t('ui.marketplace')}</h3>
          <div className="card-row">
            {state.marketplace.map((card, slot) =>
              card ? (
                <CardView
                  key={card.uid}
                  defId={card.defId}
                  showCost
                  clickable={humanTurn && state.phase === 'action'}
                  disabled={
                    humanTurn && state.phase === 'action' && !isLegal({ type: 'BUY_CARD', slot })
                  }
                  onClick={() => dispatch({ type: 'BUY_CARD', slot })}
                />
              ) : (
                <div key={slot} className="market-slot-empty" />
              ),
            )}
            <div className="basic-pile">
              <CardView
                defId={BASIC_CARD_ID}
                showCost
                clickable={humanTurn && state.phase === 'action'}
                disabled={
                  humanTurn &&
                  state.phase === 'action' &&
                  !isLegal({ type: 'BUY_CARD', slot: 'basic' })
                }
                onClick={() => dispatch({ type: 'BUY_CARD', slot: 'basic' })}
              />
              <span className="label">{t('ui.basicPile')}</span>
            </div>
          </div>
        </div>

        <div className="panel">
          <h3>
            {t('ui.deployArea')}
            {state.phase === 'action' && humanTurn && (
              <> — {t('ui.credits')}: {human.credits} 💰</>
            )}
          </h3>
          <div className="card-row">
            {human.deployed.map((c) => (
              <CardView
                key={c.uid}
                defId={c.defId}
                clickable={humanTurn && state.phase === 'deploy'}
                onClick={() => onDeployedCardClick(c.uid, c.defId)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="panel sidebar">
        <h3>Log</h3>
        <GameLog log={state.log} />
      </div>

      {trashMode && (
        <div className="trash-mode-banner">
          <span>{t('ui.trashHint')}</span>
          <button type="button" onClick={() => setTrashMode(false)}>
            {t('ui.cancelTrash')}
          </button>
        </div>
      )}

      {/* ── Human row ── */}
      <div className="human-row">
        <PlayerPanel player={human} isActive={state.active === 'human'} showTurnStats />
        <div className="panel pile-panel">
          <h3>{t('ui.deck')}</h3>
          <CardBack count={human.deck.length} label={t('ui.deck')} />
        </div>
        <div className="panel" style={{ flex: 1 }}>
          <h3>{t('ui.hand')}</h3>
          <div className="card-row">
            {human.hand.map((c) => (
              <CardView
                key={c.uid}
                defId={c.defId}
                clickable={humanTurn && state.phase === 'deploy'}
                onClick={() => onHandCardClick(c.uid, c.defId)}
              />
            ))}
          </div>
        </div>
        <div className="panel pile-panel">
          <h3>{t('ui.discard')}</h3>
          <CardBack count={human.discard.length} label={t('ui.discard')} />
        </div>
        <div className="phase-controls">
          {humanTurn && state.phase === 'deploy' && (
            <>
              <button type="button" className="primary" onClick={() => dispatch({ type: 'END_DEPLOY' })}>
                {t('ui.endDeploy')}
              </button>
              <button type="button" disabled={!canTrash} onClick={() => setTrashMode(true)}>
                {t('ui.trashLegacy')}
              </button>
            </>
          )}
          {humanTurn && state.phase === 'action' && (
            <button type="button" className="primary" onClick={() => dispatch({ type: 'END_TURN' })}>
              {t('ui.endTurn')}
            </button>
          )}
        </div>
      </div>

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      {showTutorial && <TutorialOverlay state={state} onExit={() => setShowTutorial(false)} />}
    </div>
  )
}
