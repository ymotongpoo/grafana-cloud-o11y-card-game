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

import type { GameAction, GameState, LogEntry, PlayerState } from './types'
import { shuffled } from './rng'
import { comboBonus, checkGameEnd, meetsRequirements, trashAllowance } from './rules'
import { BASIC_CARD_ID, getCardDef } from '../data/featureCards'
import { getIncidentDef } from '../data/incidentCards'
import { HAND_SIZE } from '../data/constants'

export class EngineError extends Error {}

function addLog(s: GameState, key: string, params: LogEntry['params'] = {}): void {
  s.log.push({ key, params, actor: s.active })
}

function drawCards(s: GameState, p: PlayerState, n: number): number {
  let drawn = 0
  for (let i = 0; i < n; i++) {
    if (p.deck.length === 0) {
      if (p.discard.length === 0) break
      ;[p.deck, s.rngState] = shuffled(p.discard, s.rngState)
      p.discard = []
    }
    p.hand.push(p.deck.shift()!)
    drawn++
  }
  return drawn
}

// Cards whose effects fire immediately on deploy cannot be taken back.
function isUndeployable(defId: string): boolean {
  const def = getCardDef(defId)
  return !def.effects?.some((e) => e.kind === 'draw' || e.kind === 'trashLegacy')
}

export function applyAction(state: GameState, action: GameAction): GameState {
  if (state.phase === 'gameOver') throw new EngineError('game is over')
  const s = structuredClone(state)
  const p = s.players[s.active]

  const requirePhase = (phase: 'deploy' | 'action') => {
    if (s.phase !== phase) throw new EngineError(`${action.type} requires ${phase} phase`)
  }

  switch (action.type) {
    case 'DEPLOY_CARD': {
      requirePhase('deploy')
      const i = p.hand.findIndex((c) => c.uid === action.uid)
      if (i < 0) throw new EngineError('card not in hand')
      const [card] = p.hand.splice(i, 1)
      p.deployed.push(card)
      addLog(s, 'log.deploy', { card: card.defId })
      const def = getCardDef(card.defId)
      for (const e of def.effects ?? []) {
        if (e.kind === 'draw') {
          const drawn = drawCards(s, p, e.n)
          if (drawn > 0) addLog(s, 'log.draw', { n: drawn })
        }
      }
      return s
    }

    case 'UNDEPLOY_CARD': {
      requirePhase('deploy')
      const i = p.deployed.findIndex((c) => c.uid === action.uid)
      if (i < 0) throw new EngineError('card not deployed')
      if (!isUndeployable(p.deployed[i].defId)) throw new EngineError('card cannot be undeployed')
      const [card] = p.deployed.splice(i, 1)
      p.hand.push(card)
      return s
    }

    case 'TRASH_LEGACY': {
      requirePhase('deploy')
      if (p.trashesUsed >= trashAllowance(p)) throw new EngineError('no trash allowance')
      for (const zone of [p.hand, p.deployed]) {
        const i = zone.findIndex(
          (c) => c.uid === action.uid && getCardDef(c.defId).category === 'legacy',
        )
        if (i >= 0) {
          zone.splice(i, 1)
          p.trashesUsed++
          addLog(s, 'log.trash', {})
          return s
        }
      }
      throw new EngineError('legacy card not found')
    }

    case 'END_DEPLOY': {
      requirePhase('deploy')
      const defs = p.deployed.map((c) => getCardDef(c.defId))
      const base = defs.reduce((n, d) => n + d.credit, 0)
      const combos = comboBonus(defs)
      const comboTotal = combos.reduce((n, c) => n + c.bonus, 0)
      const effectCredits = defs.reduce(
        (n, d) =>
          n + (d.effects ?? []).reduce((m, e) => m + (e.kind === 'credits' ? e.n : 0), 0),
        0,
      )
      p.credits = base + comboTotal + effectCredits
      p.buysRemaining =
        1 + defs.reduce((n, d) => n + (d.effects ?? []).reduce((m, e) => m + (e.kind === 'extraBuy' ? e.n : 0), 0), 0)
      p.resolvesRemaining =
        1 + defs.reduce((n, d) => n + (d.effects ?? []).reduce((m, e) => m + (e.kind === 'extraResolve' ? e.n : 0), 0), 0)
      for (const c of combos) addLog(s, 'log.combo', { combo: c.comboId, bonus: c.bonus })
      addLog(s, 'log.credits', { credits: p.credits })
      s.phase = 'action'
      return s
    }

    case 'RESOLVE_INCIDENT': {
      requirePhase('action')
      const incidentId = s.incidentRow[action.slot]
      if (!incidentId) throw new EngineError('empty incident slot')
      if (p.resolvesRemaining <= 0) throw new EngineError('no resolves remaining')
      const incident = getIncidentDef(incidentId)
      if (p.credits < incident.cost) throw new EngineError('not enough credits')
      const deployedDefs = p.deployed.map((c) => getCardDef(c.defId))
      if (!meetsRequirements(incident, deployedDefs)) throw new EngineError('requirements not met')
      p.credits -= incident.cost
      p.resolvesRemaining--
      p.rp += incident.rp
      s.incidentRow[action.slot] = s.incidentDeck.shift() ?? null
      addLog(s, 'log.resolve', { incident: incidentId, rp: incident.rp })
      return s
    }

    case 'BUY_CARD': {
      requirePhase('action')
      if (p.buysRemaining <= 0) throw new EngineError('no buys remaining')
      if (action.slot === 'basic') {
        const def = getCardDef(BASIC_CARD_ID)
        if (p.credits < def.cost) throw new EngineError('not enough credits')
        p.credits -= def.cost
        p.discard.push({ uid: s.uidCounter++, defId: BASIC_CARD_ID })
        addLog(s, 'log.buy', { card: BASIC_CARD_ID })
      } else {
        const card = s.marketplace[action.slot]
        if (!card) throw new EngineError('empty marketplace slot')
        const def = getCardDef(card.defId)
        if (p.credits < def.cost) throw new EngineError('not enough credits')
        p.credits -= def.cost
        p.discard.push(card)
        s.marketplace[action.slot] = s.supply.shift() ?? null
        addLog(s, 'log.buy', { card: card.defId })
      }
      p.buysRemaining--
      return s
    }

    case 'END_TURN': {
      requirePhase('action')
      p.discard.push(...p.deployed, ...p.hand)
      p.deployed = []
      p.hand = []
      p.credits = 0
      p.buysRemaining = 1
      p.resolvesRemaining = 1
      p.trashesUsed = 0
      drawCards(s, p, HAND_SIZE)
      const winner = checkGameEnd(s)
      if (winner) {
        s.winner = winner
        s.phase = 'gameOver'
        addLog(s, 'log.gameOver', { winner })
        return s
      }
      s.turn++
      s.active = s.active === 'human' ? 'cpu' : 'human'
      s.phase = 'deploy'
      addLog(s, 'log.turnStart', { turn: s.turn })
      return s
    }
  }
}

export function legalActions(state: GameState): GameAction[] {
  if (state.phase === 'gameOver') return []
  const p = state.players[state.active]
  const actions: GameAction[] = []

  if (state.phase === 'deploy') {
    for (const c of p.hand) actions.push({ type: 'DEPLOY_CARD', uid: c.uid })
    for (const c of p.deployed) {
      if (isUndeployable(c.defId)) actions.push({ type: 'UNDEPLOY_CARD', uid: c.uid })
    }
    if (p.trashesUsed < trashAllowance(p)) {
      for (const c of [...p.hand, ...p.deployed]) {
        if (getCardDef(c.defId).category === 'legacy') {
          actions.push({ type: 'TRASH_LEGACY', uid: c.uid })
        }
      }
    }
    actions.push({ type: 'END_DEPLOY' })
  } else {
    const deployedDefs = p.deployed.map((c) => getCardDef(c.defId))
    if (p.resolvesRemaining > 0) {
      state.incidentRow.forEach((id, slot) => {
        if (!id) return
        const incident = getIncidentDef(id)
        if (p.credits >= incident.cost && meetsRequirements(incident, deployedDefs)) {
          actions.push({ type: 'RESOLVE_INCIDENT', slot })
        }
      })
    }
    if (p.buysRemaining > 0) {
      state.marketplace.forEach((card, slot) => {
        if (card && getCardDef(card.defId).cost <= p.credits) {
          actions.push({ type: 'BUY_CARD', slot })
        }
      })
      if (getCardDef(BASIC_CARD_ID).cost <= p.credits) {
        actions.push({ type: 'BUY_CARD', slot: 'basic' })
      }
    }
    actions.push({ type: 'END_TURN' })
  }
  return actions
}
