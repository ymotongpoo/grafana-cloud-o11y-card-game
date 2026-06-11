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

import type { GameAction, GameState, SignalTag } from './types'
import { applyAction, legalActions } from './engine'
import { getCardDef, BASIC_CARD_ID } from '../data/featureCards'
import { getIncidentDef } from '../data/incidentCards'

// Greedy, deterministic CPU. Plans the whole turn up front by simulating
// against the real engine, so plan legality always matches engine truth.
// Operates on whichever player is active, so tests can run AI-vs-AI games.
export function planCpuTurn(state: GameState): GameAction[] {
  if (state.phase !== 'deploy') {
    throw new Error('planCpuTurn must be called at the start of the deploy phase')
  }
  let s = state
  const plan: GameAction[] = []
  const push = (a: GameAction) => {
    plan.push(a)
    s = applyAction(s, a)
  }

  while (s.players[s.active].hand.length > 0) {
    push({ type: 'DEPLOY_CARD', uid: s.players[s.active].hand[0].uid })
  }

  const trash = legalActions(s).find((a) => a.type === 'TRASH_LEGACY')
  if (trash) push(trash)

  push({ type: 'END_DEPLOY' })

  for (;;) {
    const resolves = legalActions(s).filter((a) => a.type === 'RESOLVE_INCIDENT')
    if (resolves.length === 0) break
    resolves.sort((a, b) => {
      const ia = getIncidentDef(s.incidentRow[a.slot]!)
      const ib = getIncidentDef(s.incidentRow[b.slot]!)
      return ib.rp - ia.rp || ia.cost - ib.cost || a.slot - b.slot
    })
    push(resolves[0])
  }

  for (;;) {
    const buys = legalActions(s).filter((a) => a.type === 'BUY_CARD')
    if (buys.length === 0) break
    const scored = buys
      .map((a) => ({ a, score: scoreBuy(s, a) }))
      .sort((x, y) => y.score - x.score)
    if (scored[0].score <= 0) break
    push(scored[0].a)
  }

  push({ type: 'END_TURN' })
  return plan
}

const EFFECT_VALUE: Record<string, number> = {
  draw: 3,
  extraResolve: 3,
  extraBuy: 2,
  trashLegacy: 2,
}

function scoreBuy(s: GameState, action: Extract<GameAction, { type: 'BUY_CARD' }>): number {
  const me = s.players[s.active]
  const defId =
    action.slot === 'basic' ? BASIC_CARD_ID : s.marketplace[action.slot as number]!.defId
  const def = getCardDef(defId)

  if (def.basic) {
    // Alloy is filler: only worth it early, when the deck is still thin.
    const round = Math.ceil(s.turn / 2)
    return round < 8 ? 1 : 0
  }

  const owned = new Set<SignalTag>()
  for (const c of [...me.deck, ...me.hand, ...me.discard, ...me.deployed]) {
    for (const sig of getCardDef(c.defId).signals) {
      if (sig !== 'wildcard') owned.add(sig)
    }
  }
  const needed = new Set<SignalTag>()
  for (const id of s.incidentRow) {
    if (!id) continue
    for (const sig of getIncidentDef(id).requires.signals ?? []) needed.add(sig)
  }

  let score = def.credit
  for (const sig of def.signals) {
    if (sig === 'wildcard') {
      if ([...needed].some((n) => !owned.has(n))) score += 40
    } else if (needed.has(sig) && !owned.has(sig)) {
      score += 100
    }
  }
  for (const e of def.effects ?? []) {
    score += 5 * (e.kind === 'credits' ? e.n : (EFFECT_VALUE[e.kind] ?? 0))
  }
  return score
}
