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

import type { IncidentDef } from '../engine/types'

// 20 incidents, 36 RP total (6x1, 12x2, 2x3).

export const INCIDENT_CARDS: IncidentDef[] = [
  { id: 'latency-spike', requires: { signals: ['metrics', 'traces'] }, cost: 3, rp: 1 },
  { id: 'error-rate-surge', requires: { signals: ['metrics', 'logs'] }, cost: 4, rp: 2 },
  { id: 'memory-leak', requires: { signals: ['profiles'] }, cost: 4, rp: 2 },
  { id: 'alert-storm', requires: { categories: ['respond'] }, cost: 3, rp: 1 },
  { id: 'major-outage', requires: { signals: ['metrics', 'logs', 'traces'], categories: ['respond'] }, cost: 8, rp: 3 },
  { id: 'slow-rollout', requires: { signals: ['traces'], categories: ['test'] }, cost: 5, rp: 2 },
  { id: 'disk-full', requires: { signals: ['metrics'] }, cost: 2, rp: 1 },
  { id: 'crash-loop', requires: { signals: ['logs'] }, cost: 2, rp: 1 },
  { id: 'cpu-throttling', requires: { signals: ['profiles', 'metrics'] }, cost: 5, rp: 2 },
  { id: 'cert-expiry', requires: { categories: ['test'] }, cost: 2, rp: 1 },
  { id: 'login-failures', requires: { signals: ['logs', 'traces'] }, cost: 5, rp: 2 },
  { id: 'slow-queries', requires: { signals: ['traces'] }, cost: 3, rp: 1 },
  { id: 'oncall-burnout', requires: { categories: ['respond', 'visualize'] }, cost: 4, rp: 2 },
  { id: 'cost-overrun', requires: { categories: ['optimize'] }, cost: 4, rp: 2 },
  { id: 'black-friday', requires: { signals: ['metrics'], categories: ['test'] }, cost: 6, rp: 2 },
  { id: 'cascading-failure', requires: { signals: ['traces'], categories: ['respond'] }, cost: 6, rp: 2 },
  { id: 'noisy-neighbor', requires: { signals: ['metrics', 'profiles'] }, cost: 6, rp: 2 },
  { id: 'data-loss', requires: { signals: ['logs'], categories: ['respond'] }, cost: 6, rp: 2 },
  { id: 'full-stack-audit', requires: { signals: ['metrics', 'logs', 'traces', 'profiles'] }, cost: 7, rp: 3 },
  { id: 'slo-breach', requires: { signals: ['metrics'], categories: ['respond'] }, cost: 5, rp: 2 },
]

const INCIDENT_DEFS: Record<string, IncidentDef> = Object.fromEntries(
  INCIDENT_CARDS.map((d) => [d.id, d]),
)

export function getIncidentDef(id: string): IncidentDef {
  const def = INCIDENT_DEFS[id]
  if (!def) throw new Error(`unknown incident def: ${id}`)
  return def
}
