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

import type { CardDef } from '../engine/types'

// All balance tunables for feature cards live in this file.

export const BASIC_CARD_ID = 'alloy'
export const STARTER_CARD_ID = 'legacy-ops'

export const FEATURE_CARDS: CardDef[] = [
  { id: 'alloy', cost: 1, credit: 1, category: 'collect', signals: [], basic: true },
  { id: 'mimir', cost: 3, credit: 2, category: 'store', signals: ['metrics'] },
  { id: 'loki', cost: 3, credit: 2, category: 'store', signals: ['logs'] },
  { id: 'tempo', cost: 3, credit: 2, category: 'store', signals: ['traces'] },
  { id: 'pyroscope', cost: 3, credit: 2, category: 'store', signals: ['profiles'] },
  { id: 'dashboards', cost: 2, credit: 1, category: 'visualize', signals: [], effects: [{ kind: 'draw', n: 1 }] },
  { id: 'explore', cost: 2, credit: 1, category: 'visualize', signals: [], effects: [{ kind: 'credits', n: 1 }] },
  { id: 'alerting', cost: 3, credit: 1, category: 'respond', signals: [], effects: [{ kind: 'extraResolve', n: 1 }] },
  { id: 'oncall', cost: 3, credit: 2, category: 'respond', signals: [] },
  { id: 'incident', cost: 4, credit: 2, category: 'respond', signals: [], effects: [{ kind: 'extraResolve', n: 1 }] },
  { id: 'slo', cost: 4, credit: 2, category: 'respond', signals: [] },
  { id: 'k6', cost: 3, credit: 2, category: 'test', signals: [] },
  { id: 'synthetics', cost: 2, credit: 1, category: 'test', signals: [], effects: [{ kind: 'draw', n: 1 }] },
  { id: 'k8s-monitoring', cost: 5, credit: 3, category: 'store', signals: ['metrics', 'logs'] },
  { id: 'app-o11y', cost: 5, credit: 3, category: 'store', signals: ['metrics', 'traces'] },
  { id: 'adaptive-metrics', cost: 4, credit: 1, category: 'optimize', signals: [], effects: [{ kind: 'trashLegacy' }, { kind: 'credits', n: 1 }] },
  { id: 'ml-sift', cost: 6, credit: 2, category: 'store', signals: ['wildcard'], effects: [{ kind: 'extraBuy', n: 1 }] },
]

export const STARTER_CARD: CardDef = {
  id: STARTER_CARD_ID,
  cost: 0,
  credit: 1,
  category: 'legacy',
  signals: [],
}

const CARD_DEFS: Record<string, CardDef> = Object.fromEntries(
  [...FEATURE_CARDS, STARTER_CARD].map((d) => [d.id, d]),
)

export function getCardDef(id: string): CardDef {
  const def = CARD_DEFS[id]
  if (!def) throw new Error(`unknown card def: ${id}`)
  return def
}

// Copies of each non-basic card shuffled into the supply deck.
export function supplyCopies(def: CardDef): number {
  return def.cost <= 3 ? 4 : 3
}
