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
import { comboBonus } from '../rules'
import { getCardDef } from '../../data/featureCards'

const defs = (...ids: string[]) => ids.map(getCardDef)
const total = (...ids: string[]) => comboBonus(defs(...ids)).reduce((n, c) => n + c.bonus, 0)
const ids = (...cardIds: string[]) => comboBonus(defs(...cardIds)).map((c) => c.comboId)

describe('comboBonus', () => {
  it('alloy + store gives +1', () => {
    expect(ids('alloy', 'loki')).toEqual(['alloy-store'])
    expect(total('alloy', 'loki')).toBe(1)
  })

  it('store + dashboards gives +1', () => {
    expect(ids('mimir', 'dashboards')).toEqual(['store-dashboards'])
  })

  it('alerting + oncall gives +1', () => {
    expect(ids('alerting', 'oncall')).toEqual(['alerting-oncall'])
  })

  it('logs + traces correlation gives +2', () => {
    expect(comboBonus(defs('loki', 'tempo'))).toEqual([
      { comboId: 'logs-traces', bonus: 2 },
    ])
  })

  it('k6 + slo gives +1', () => {
    expect(ids('k6', 'slo')).toEqual(['k6-slo'])
  })

  it('no combo with only one half present', () => {
    expect(total('alloy')).toBe(0)
    expect(total('loki')).toBe(0)
    expect(total('alerting', 'k6')).toBe(0)
  })

  it('each combo fires once even with duplicates', () => {
    expect(total('alloy', 'alloy', 'loki', 'mimir')).toBe(1)
  })

  it('multiple combos stack', () => {
    // alloy-store + store-dashboards + logs-traces
    expect(total('alloy', 'loki', 'tempo', 'dashboards')).toBe(4)
  })

  it('mixed-signal cards count for correlation', () => {
    // app-o11y has traces, loki has logs
    expect(ids('loki', 'app-o11y')).toContain('logs-traces')
  })

  it('legacy cards never combo', () => {
    expect(total('legacy-ops', 'legacy-ops')).toBe(0)
  })
})
