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
import { planCpuTurn } from '../ai'
import { applyAction } from '../engine'
import { createInitialState } from '../setup'
import { MAX_TURNS } from '../../data/constants'
import { giveHand, testState } from './helpers'
import type { GameState } from '../types'

function asCpuTurn(s: GameState): GameState {
  const next = structuredClone(s)
  next.active = 'cpu'
  next.phase = 'deploy'
  return next
}

describe('planCpuTurn', () => {
  it('deploys everything and ends the turn', () => {
    const s = asCpuTurn(testState())
    const plan = planCpuTurn(s)
    expect(plan.filter((a) => a.type === 'DEPLOY_CARD')).toHaveLength(5)
    expect(plan.at(-1)).toEqual({ type: 'END_TURN' })
  })

  it('resolves the highest-rp affordable incident', () => {
    let s = asCpuTurn(testState())
    s = giveHand(s, 'cpu', ['mimir', 'pyroscope', 'mimir', 'mimir', 'mimir'])
    s.incidentRow = ['disk-full', 'memory-leak', null] // rp 1 cost 2, rp 2 cost 4
    const plan = planCpuTurn(s)
    const resolves = plan.filter((a) => a.type === 'RESOLVE_INCIDENT')
    expect(resolves[0]).toEqual({ type: 'RESOLVE_INCIDENT', slot: 1 })
  })

  it('prefers buying a card that fills a missing required signal', () => {
    let s = asCpuTurn(testState())
    s = giveHand(s, 'cpu', ['mimir', 'mimir', 'legacy-ops', 'legacy-ops', 'legacy-ops'])
    s.incidentRow = ['memory-leak', null, null] // needs profiles
    s.marketplace = [
      { uid: 9001, defId: 'pyroscope' }, // fills profiles
      { uid: 9002, defId: 'mimir' },
      null,
      null,
      null,
      null,
    ]
    const plan = planCpuTurn(s)
    const buys = plan.filter((a) => a.type === 'BUY_CARD')
    expect(buys[0]).toEqual({ type: 'BUY_CARD', slot: 0 })
  })

  it('is deterministic', () => {
    const s = asCpuTurn(testState(123))
    expect(planCpuTurn(s)).toEqual(planCpuTurn(s))
  })

  it('every planned action is applicable in sequence', () => {
    let s = asCpuTurn(testState(99))
    const plan = planCpuTurn(s)
    for (const a of plan) s = applyAction(s, a) // throws on illegal
    expect(s.active).toBe('human')
  })
})

describe('AI vs AI soak', () => {
  function playFullGame(seed: number): GameState {
    let s = createInitialState(seed)
    let guard = 0
    while (s.phase !== 'gameOver') {
      const plan = planCpuTurn(s)
      for (const a of plan) {
        s = applyAction(s, a)
        if (s.phase === 'gameOver') break
      }
      if (++guard > MAX_TURNS + 5) throw new Error(`game did not terminate (seed ${seed})`)
    }
    return s
  }

  it('terminates with a winner for 50 seeds and is reproducible', { timeout: 120_000 }, () => {
    for (let seed = 1; seed <= 50; seed++) {
      const a = playFullGame(seed)
      expect(a.winner).not.toBeNull()
      expect(a.turn).toBeLessThanOrEqual(MAX_TURNS)
    }
    const x = playFullGame(7)
    const y = playFullGame(7)
    expect(x.winner).toBe(y.winner)
    expect(x.log.length).toBe(y.log.length)
  })
})
