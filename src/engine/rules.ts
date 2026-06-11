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

import type { CardDef, Category, GameState, IncidentDef, PlayerId, PlayerState, SignalTag } from './types'
import { getCardDef } from '../data/featureCards'
import { MAX_TURNS, TARGET_RP } from '../data/constants'

export interface ComboHit {
  comboId: 'alloy-store' | 'store-dashboards' | 'alerting-oncall' | 'logs-traces' | 'k6-slo'
  bonus: number
}

// Connection bonuses between deployed cards. Each combo fires at most once per turn.
export function comboBonus(deployed: CardDef[]): ComboHit[] {
  const has = (id: string) => deployed.some((d) => d.id === id)
  const hasCat = (c: Category) => deployed.some((d) => d.category === c)
  const hasSignal = (s: SignalTag) => deployed.some((d) => d.signals.includes(s))
  const hits: ComboHit[] = []
  if (has('alloy') && hasCat('store')) hits.push({ comboId: 'alloy-store', bonus: 1 })
  if (hasCat('store') && has('dashboards')) hits.push({ comboId: 'store-dashboards', bonus: 1 })
  if (has('alerting') && has('oncall')) hits.push({ comboId: 'alerting-oncall', bonus: 1 })
  if (hasSignal('logs') && hasSignal('traces')) hits.push({ comboId: 'logs-traces', bonus: 2 })
  if (has('k6') && has('slo')) hits.push({ comboId: 'k6-slo', bonus: 1 })
  return hits
}

export function meetsRequirements(incident: IncidentDef, deployed: CardDef[]): boolean {
  const { signals, categories } = incident.requires
  if (categories) {
    for (const c of categories) {
      if (!deployed.some((d) => d.category === c)) return false
    }
  }
  if (signals) {
    const concrete = new Set<SignalTag>()
    let wildcards = 0
    for (const d of deployed) {
      for (const s of d.signals) {
        if (s === 'wildcard') wildcards++
        else concrete.add(s)
      }
    }
    // Concrete signals cover what they can; each wildcard covers one leftover.
    const missing = signals.filter((s) => !concrete.has(s)).length
    if (missing > wildcards) return false
  }
  return true
}

export interface RequirementProgress {
  signals: { tag: SignalTag; met: boolean }[]
  categories: { cat: Category; met: boolean }[]
  allMet: boolean
}

// Per-requirement breakdown of meetsRequirements, for UI display.
// Wildcards are assigned greedily to required signals not covered concretely,
// in requirement order — consistent with meetsRequirements.
export function requirementProgress(incident: IncidentDef, deployed: CardDef[]): RequirementProgress {
  const concrete = new Set<SignalTag>()
  let wildcards = 0
  for (const d of deployed) {
    for (const s of d.signals) {
      if (s === 'wildcard') wildcards++
      else concrete.add(s)
    }
  }
  const signals = (incident.requires.signals ?? []).map((tag) => {
    if (concrete.has(tag)) return { tag, met: true }
    if (wildcards > 0) {
      wildcards--
      return { tag, met: true }
    }
    return { tag, met: false }
  })
  const categories = (incident.requires.categories ?? []).map((cat) => ({
    cat,
    met: deployed.some((d) => d.category === cat),
  }))
  return {
    signals,
    categories,
    allMet: signals.every((s) => s.met) && categories.every((c) => c.met),
  }
}

// "Modernize": once per turn, if deployed feature cards outnumber deployed
// legacy cards, one legacy card may be trashed. Card effects (trashLegacy)
// grant additional trashes.
export function trashAllowance(player: PlayerState): number {
  const defs = player.deployed.map((c) => getCardDef(c.defId))
  const legacyCount = defs.filter((d) => d.category === 'legacy').length
  const featureCount = defs.length - legacyCount
  const modernize = featureCount > legacyCount ? 1 : 0
  const bonus = defs.reduce(
    (n, d) => n + (d.effects?.filter((e) => e.kind === 'trashLegacy').length ?? 0),
    0,
  )
  return modernize + bonus
}

export function featureCardCount(player: PlayerState): number {
  return [...player.deck, ...player.hand, ...player.discard, ...player.deployed].filter(
    (c) => getCardDef(c.defId).category !== 'legacy',
  ).length
}

// Called at END_TURN, after cleanup. Returns the winner if the game is over.
export function checkGameEnd(state: GameState): PlayerId | 'tie' | null {
  const { human, cpu } = state.players
  const rpReached = human.rp >= TARGET_RP || cpu.rp >= TARGET_RP
  const incidentsExhausted =
    state.incidentDeck.length === 0 && state.incidentRow.every((s) => s === null)
  const turnLimit = state.turn >= MAX_TURNS
  if (!rpReached && !incidentsExhausted && !turnLimit) return null
  if (human.rp !== cpu.rp) return human.rp > cpu.rp ? 'human' : 'cpu'
  const hf = featureCardCount(human)
  const cf = featureCardCount(cpu)
  if (hf !== cf) return hf > cf ? 'human' : 'cpu'
  return 'tie'
}
