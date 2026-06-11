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

import type { GameState, PlayerId } from '../types'
import { createInitialState } from '../setup'
import { applyAction } from '../engine'
import type { GameAction } from '../types'

export function testState(seed = 42): GameState {
  return createInitialState(seed)
}

// Replace a player's hand with specific card defs (fresh uids).
export function giveHand(state: GameState, player: PlayerId, defIds: string[]): GameState {
  const s = structuredClone(state)
  const p = s.players[player]
  p.hand = defIds.map((defId) => ({ uid: s.uidCounter++, defId }))
  return s
}

export function run(state: GameState, ...actions: GameAction[]): GameState {
  return actions.reduce((s, a) => applyAction(s, a), state)
}

// Deploy the whole hand and end the deploy phase.
export function deployAll(state: GameState): GameState {
  let s = state
  while (s.players[s.active].hand.length > 0) {
    s = applyAction(s, { type: 'DEPLOY_CARD', uid: s.players[s.active].hand[0].uid })
  }
  return applyAction(s, { type: 'END_DEPLOY' })
}
