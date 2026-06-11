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

import { describe, expect, it } from 'vitest'
import { applyAction, EngineError, legalActions } from '../engine'
import { createInitialState } from '../setup'
import { getCardDef } from '../../data/featureCards'
import { HAND_SIZE, INCIDENT_ROW_SIZE, MARKET_SIZE } from '../../data/constants'
import { deployAll, giveHand, run, testState } from './helpers'

describe('setup', () => {
  it('creates a deterministic initial state', () => {
    const a = createInitialState(7)
    const b = createInitialState(7)
    expect(a).toEqual(b)
    expect(a.players.human.hand).toHaveLength(HAND_SIZE)
    expect(a.players.human.deck).toHaveLength(5)
    expect(a.marketplace).toHaveLength(MARKET_SIZE)
    expect(a.incidentRow).toHaveLength(INCIDENT_ROW_SIZE)
    expect(a.incidentDeck).toHaveLength(20 - INCIDENT_ROW_SIZE)
  })

  it('different seeds give different shuffles', () => {
    const a = createInitialState(1)
    const b = createInitialState(2)
    expect(a.marketplace.map((c) => c?.defId)).not.toEqual(b.marketplace.map((c) => c?.defId))
  })
})

describe('deploy phase', () => {
  it('deploy moves card from hand to deployed', () => {
    const s = testState()
    const uid = s.players.human.hand[0].uid
    const after = applyAction(s, { type: 'DEPLOY_CARD', uid })
    expect(after.players.human.hand).toHaveLength(HAND_SIZE - 1)
    expect(after.players.human.deployed.map((c) => c.uid)).toContain(uid)
  })

  it('undeploy returns card to hand', () => {
    const s = testState()
    const uid = s.players.human.hand[0].uid
    const after = run(s, { type: 'DEPLOY_CARD', uid }, { type: 'UNDEPLOY_CARD', uid })
    expect(after.players.human.hand.map((c) => c.uid)).toContain(uid)
    expect(after.players.human.deployed).toHaveLength(0)
  })

  it('cards with draw effects cannot be undeployed', () => {
    let s = testState()
    s = giveHand(s, 'human', ['dashboards', 'legacy-ops'])
    const uid = s.players.human.hand[0].uid
    s = applyAction(s, { type: 'DEPLOY_CARD', uid })
    expect(() => applyAction(s, { type: 'UNDEPLOY_CARD', uid })).toThrow(EngineError)
    expect(legalActions(s).some((a) => a.type === 'UNDEPLOY_CARD' && a.uid === uid)).toBe(false)
  })

  it('draw effect draws immediately on deploy', () => {
    let s = testState()
    s = giveHand(s, 'human', ['dashboards'])
    const deckBefore = s.players.human.deck.length
    s = applyAction(s, { type: 'DEPLOY_CARD', uid: s.players.human.hand[0].uid })
    expect(s.players.human.hand).toHaveLength(1) // drew 1
    expect(s.players.human.deck).toHaveLength(deckBefore - 1)
  })

  it('END_DEPLOY computes credits with combos and effects', () => {
    let s = testState()
    s = giveHand(s, 'human', ['alloy', 'loki', 'explore', 'legacy-ops'])
    s = deployAll(s)
    // credits: alloy 1 + loki 2 + explore 1 + legacy 1 = 5, +1 alloy-store, +1 explore effect
    expect(s.players.human.credits).toBe(7)
    expect(s.phase).toBe('action')
  })
})

describe('trash legacy (modernize)', () => {
  it('allowed only when deployed features outnumber deployed legacies', () => {
    let s = testState()
    s = giveHand(s, 'human', ['mimir', 'loki', 'legacy-ops', 'legacy-ops'])
    const [m, l, g1] = s.players.human.hand.map((c) => c.uid)
    s = run(s, { type: 'DEPLOY_CARD', uid: m })
    // 1 feature vs 0 legacy deployed: allowed; but first check the negative case
    let s2 = run(s, { type: 'TRASH_LEGACY', uid: g1 })
    expect(s2.players.human.hand).toHaveLength(2)
    expect(s2.players.human.trashesUsed).toBe(1)
    // second trash not allowed
    const g2 = s2.players.human.hand.find((c) => c.defId === 'legacy-ops')!.uid
    expect(() => applyAction(s2, { type: 'TRASH_LEGACY', uid: g2 })).toThrow(EngineError)
    // deploying equal legacies disables modernize
    let s3 = run(s, { type: 'DEPLOY_CARD', uid: g1 })
    expect(s3.players.human.deployed).toHaveLength(2) // 1 feature, 1 legacy
    const g2b = s3.players.human.hand.find((c) => c.defId === 'legacy-ops')!.uid
    expect(() => applyAction(s3, { type: 'TRASH_LEGACY', uid: g2b })).toThrow(EngineError)
    void l
  })

  it('adaptive-metrics effect grants an extra trash', () => {
    let s = testState()
    s = giveHand(s, 'human', ['adaptive-metrics', 'mimir', 'legacy-ops', 'legacy-ops'])
    const uids = Object.fromEntries(s.players.human.hand.map((c) => [c.defId + c.uid, c.uid]))
    const handUids = s.players.human.hand.map((c) => c.uid)
    s = run(
      s,
      { type: 'DEPLOY_CARD', uid: handUids[0] },
      { type: 'DEPLOY_CARD', uid: handUids[1] },
    )
    // modernize (2 features > 0 legacies) + adaptive-metrics bonus = 2 trashes
    s = run(
      s,
      { type: 'TRASH_LEGACY', uid: handUids[2] },
      { type: 'TRASH_LEGACY', uid: handUids[3] },
    )
    expect(s.players.human.trashesUsed).toBe(2)
    expect(s.players.human.hand).toHaveLength(0)
    void uids
  })

  it('trashed cards are removed from the game, not discarded', () => {
    let s = testState()
    s = giveHand(s, 'human', ['mimir', 'legacy-ops'])
    const [m, g] = s.players.human.hand.map((c) => c.uid)
    s = run(s, { type: 'DEPLOY_CARD', uid: m }, { type: 'TRASH_LEGACY', uid: g })
    const all = [
      ...s.players.human.deck,
      ...s.players.human.hand,
      ...s.players.human.discard,
      ...s.players.human.deployed,
    ]
    expect(all.some((c) => c.uid === g)).toBe(false)
  })
})

describe('buying', () => {
  function inAction(handDefs: string[]) {
    let s = testState()
    s = giveHand(s, 'human', handDefs)
    return deployAll(s)
  }

  it('buys a marketplace card into discard and refills the slot', () => {
    const s = inAction(['mimir', 'mimir', 'mimir']) // 6 credits
    const slot = s.marketplace.findIndex((c) => c && getCardDef(c.defId).cost <= 6)
    const bought = s.marketplace[slot]!
    const supplyTop = s.supply[0]
    const after = applyAction(s, { type: 'BUY_CARD', slot })
    expect(after.players.human.discard.map((c) => c.uid)).toContain(bought.uid)
    expect(after.marketplace[slot]?.uid).toBe(supplyTop.uid)
    expect(after.players.human.credits).toBe(6 - getCardDef(bought.defId).cost)
    expect(after.players.human.buysRemaining).toBe(0)
  })

  it('buys the basic alloy pile', () => {
    const s = inAction(['legacy-ops'])
    const after = applyAction(s, { type: 'BUY_CARD', slot: 'basic' })
    expect(after.players.human.discard.some((c) => c.defId === 'alloy')).toBe(true)
  })

  it('rejects a second buy without extraBuy', () => {
    const s = inAction(['mimir', 'mimir', 'mimir', 'mimir'])
    const after = applyAction(s, { type: 'BUY_CARD', slot: 'basic' })
    expect(() => applyAction(after, { type: 'BUY_CARD', slot: 'basic' })).toThrow(EngineError)
  })

  it('ml-sift grants an extra buy', () => {
    const s = inAction(['ml-sift', 'mimir', 'mimir'])
    expect(s.players.human.buysRemaining).toBe(2)
  })
})

describe('cleanup and reshuffle', () => {
  it('END_TURN discards everything, draws 5, switches player', () => {
    let s = testState()
    s = deployAll(s)
    s = applyAction(s, { type: 'END_TURN' })
    expect(s.active).toBe('cpu')
    expect(s.phase).toBe('deploy')
    expect(s.turn).toBe(2)
    expect(s.players.human.hand).toHaveLength(HAND_SIZE)
    expect(s.players.human.deployed).toHaveLength(0)
    expect(s.players.human.credits).toBe(0)
  })

  it('reshuffles discard into deck deterministically', () => {
    let s = testState()
    // human: deck 5, hand 5. After END_TURN: discard 5 deployed+hand... deck 5 -> hand.
    s = deployAll(s)
    s = applyAction(s, { type: 'END_TURN' })
    // CPU turn passes
    s = deployAll(s)
    s = applyAction(s, { type: 'END_TURN' })
    // Human now has deck 0, discard 5 after this turn -> reshuffle
    s = deployAll(s)
    const a = applyAction(s, { type: 'END_TURN' })
    const b = applyAction(s, { type: 'END_TURN' })
    expect(a.players.human.hand).toEqual(b.players.human.hand)
    expect(a.players.human.hand).toHaveLength(HAND_SIZE)
  })

  it('illegal phase actions throw', () => {
    const s = testState()
    expect(() => applyAction(s, { type: 'END_TURN' })).toThrow(EngineError)
    expect(() => applyAction(s, { type: 'BUY_CARD', slot: 'basic' })).toThrow(EngineError)
    const action = deployAll(s)
    expect(() =>
      applyAction(action, { type: 'DEPLOY_CARD', uid: 0 }),
    ).toThrow(EngineError)
  })
})
