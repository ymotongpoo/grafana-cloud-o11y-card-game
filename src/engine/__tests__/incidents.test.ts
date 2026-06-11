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
import { meetsRequirements, requirementProgress } from '../rules'
import { applyAction, EngineError, legalActions } from '../engine'
import { getCardDef } from '../../data/featureCards'
import { getIncidentDef } from '../../data/incidentCards'
import { deployAll, giveHand, testState } from './helpers'

const defs = (...ids: string[]) => ids.map(getCardDef)

describe('meetsRequirements', () => {
  it('signal requirements need matching deployed signals', () => {
    const inc = getIncidentDef('latency-spike') // metrics + traces
    expect(meetsRequirements(inc, defs('mimir', 'tempo'))).toBe(true)
    expect(meetsRequirements(inc, defs('mimir'))).toBe(false)
    expect(meetsRequirements(inc, defs())).toBe(false)
  })

  it('one multi-signal card covers multiple requirements', () => {
    const inc = getIncidentDef('latency-spike') // metrics + traces
    expect(meetsRequirements(inc, defs('app-o11y'))).toBe(true) // metrics+traces
  })

  it('category requirements need matching deployed categories', () => {
    const inc = getIncidentDef('alert-storm') // respond
    expect(meetsRequirements(inc, defs('oncall'))).toBe(true)
    expect(meetsRequirements(inc, defs('mimir'))).toBe(false)
  })

  it('mixed requirements need both', () => {
    const inc = getIncidentDef('major-outage') // metrics+logs+traces + respond
    expect(meetsRequirements(inc, defs('mimir', 'loki', 'tempo', 'oncall'))).toBe(true)
    expect(meetsRequirements(inc, defs('mimir', 'loki', 'tempo'))).toBe(false)
    expect(meetsRequirements(inc, defs('k8s-monitoring', 'tempo', 'alerting'))).toBe(true)
  })

  it('wildcard covers exactly one missing signal', () => {
    const inc = getIncidentDef('latency-spike') // metrics + traces
    expect(meetsRequirements(inc, defs('mimir', 'ml-sift'))).toBe(true)
    expect(meetsRequirements(inc, defs('ml-sift'))).toBe(false) // 2 missing, 1 wildcard
    expect(meetsRequirements(inc, defs('ml-sift', 'ml-sift'))).toBe(true)
  })

  it('wildcard is not consumed by an already-covered signal', () => {
    const inc = getIncidentDef('error-rate-surge') // metrics + logs
    expect(meetsRequirements(inc, defs('mimir', 'mimir', 'ml-sift'))).toBe(true)
  })
})

describe('requirementProgress', () => {
  it('marks individually met and missing signals', () => {
    const inc = getIncidentDef('latency-spike') // metrics + traces
    const p = requirementProgress(inc, defs('mimir'))
    expect(p.signals).toEqual([
      { tag: 'metrics', met: true },
      { tag: 'traces', met: false },
    ])
    expect(p.allMet).toBe(false)
  })

  it('marks category requirements', () => {
    const inc = getIncidentDef('major-outage') // metrics+logs+traces + respond
    const p = requirementProgress(inc, defs('mimir', 'loki', 'tempo'))
    expect(p.signals.every((s) => s.met)).toBe(true)
    expect(p.categories).toEqual([{ cat: 'respond', met: false }])
    expect(p.allMet).toBe(false)
  })

  it('wildcards cover missing signals in requirement order', () => {
    const inc = getIncidentDef('latency-spike') // metrics + traces
    const p = requirementProgress(inc, defs('ml-sift')) // one wildcard
    expect(p.signals).toEqual([
      { tag: 'metrics', met: true },
      { tag: 'traces', met: false },
    ])
    expect(p.allMet).toBe(false)
  })

  it('allMet agrees with meetsRequirements', () => {
    const inc = getIncidentDef('major-outage')
    const sets = [
      defs('mimir', 'loki', 'tempo', 'oncall'),
      defs('mimir', 'loki', 'tempo'),
      defs('k8s-monitoring', 'tempo', 'alerting'),
      defs('ml-sift', 'ml-sift', 'ml-sift', 'incident'),
      defs(),
    ]
    for (const d of sets) {
      expect(requirementProgress(inc, d).allMet).toBe(meetsRequirements(inc, d))
    }
  })
})

describe('incident resolution via engine', () => {
  function readyToResolve(handDefs: string[]) {
    let s = testState()
    s = giveHand(s, 'human', handDefs)
    s.incidentRow = ['disk-full', 'latency-spike', null] // costs 2 / 3
    return deployAll(s)
  }

  it('resolves an incident: pays cost, gains rp, refills slot', () => {
    const s = readyToResolve(['mimir', 'mimir', 'legacy-ops']) // 5 credits
    const deckTop = s.incidentDeck[0]
    const after = applyAction(s, { type: 'RESOLVE_INCIDENT', slot: 0 }) // disk-full cost 2 rp 1
    expect(after.players.human.rp).toBe(1)
    expect(after.players.human.credits).toBe(s.players.human.credits - 2)
    expect(after.players.human.resolvesRemaining).toBe(0)
    expect(after.incidentRow[0]).toBe(deckTop)
    expect(after.incidentDeck).toHaveLength(s.incidentDeck.length - 1)
  })

  it('rejects resolution without enough credits', () => {
    const s = readyToResolve(['mimir']) // 2 credits
    s.incidentRow = ['latency-spike', null, null] // cost 3
    // also lacks traces, so first check requirements pass case separately
    expect(() => applyAction(s, { type: 'RESOLVE_INCIDENT', slot: 0 })).toThrow(EngineError)
  })

  it('rejects resolution when requirements are not met', () => {
    const s = readyToResolve(['mimir', 'mimir', 'mimir']) // 6 credits, metrics only
    expect(() => applyAction(s, { type: 'RESOLVE_INCIDENT', slot: 1 })).toThrow(EngineError)
  })

  it('only one resolve per turn by default', () => {
    const s = readyToResolve(['mimir', 'mimir', 'mimir', 'mimir']) // 8 credits
    const after = applyAction(s, { type: 'RESOLVE_INCIDENT', slot: 0 })
    expect(legalActions(after).filter((a) => a.type === 'RESOLVE_INCIDENT')).toHaveLength(0)
  })

  it('extraResolve effect allows a second resolution', () => {
    let s = testState()
    s = giveHand(s, 'human', ['alerting', 'mimir', 'mimir', 'mimir'])
    s.incidentRow = ['disk-full', 'disk-full', null]
    s = deployAll(s)
    expect(s.players.human.resolvesRemaining).toBe(2)
    s = applyAction(s, { type: 'RESOLVE_INCIDENT', slot: 0 })
    s = applyAction(s, { type: 'RESOLVE_INCIDENT', slot: 1 })
    expect(s.players.human.rp).toBe(2)
  })
})
