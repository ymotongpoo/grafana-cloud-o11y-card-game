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

export type SignalTag = 'metrics' | 'logs' | 'traces' | 'profiles' | 'wildcard'

export type Category =
  | 'collect'
  | 'store'
  | 'visualize'
  | 'respond'
  | 'test'
  | 'optimize'
  | 'legacy'

export type Effect =
  | { kind: 'draw'; n: number }
  | { kind: 'credits'; n: number }
  | { kind: 'extraBuy'; n: number }
  | { kind: 'extraResolve'; n: number }
  | { kind: 'trashLegacy' }

export interface CardDef {
  id: string
  cost: number
  credit: number
  category: Category
  signals: SignalTag[]
  effects?: Effect[]
  basic?: boolean
}

export interface IncidentDef {
  id: string
  requires: { signals?: SignalTag[]; categories?: Category[] }
  cost: number
  rp: 1 | 2 | 3
}

export interface CardInstance {
  uid: number
  defId: string
}

export type PlayerId = 'human' | 'cpu'

export interface PlayerState {
  id: PlayerId
  deck: CardInstance[]
  hand: CardInstance[]
  discard: CardInstance[]
  deployed: CardInstance[]
  rp: number
  credits: number
  buysRemaining: number
  resolvesRemaining: number
  trashesUsed: number
}

export type Phase = 'deploy' | 'action' | 'gameOver'

export interface LogEntry {
  key: string
  params: Record<string, string | number>
  actor: PlayerId | 'system'
}

export interface GameState {
  seed: number
  rngState: number
  turn: number
  active: PlayerId
  phase: Phase
  players: Record<PlayerId, PlayerState>
  supply: CardInstance[]
  marketplace: (CardInstance | null)[]
  incidentDeck: string[]
  incidentRow: (string | null)[]
  log: LogEntry[]
  winner: PlayerId | 'tie' | null
  uidCounter: number
}

export type GameAction =
  | { type: 'DEPLOY_CARD'; uid: number }
  | { type: 'UNDEPLOY_CARD'; uid: number }
  | { type: 'TRASH_LEGACY'; uid: number }
  | { type: 'END_DEPLOY' }
  | { type: 'RESOLVE_INCIDENT'; slot: number }
  | { type: 'BUY_CARD'; slot: number | 'basic' }
  | { type: 'END_TURN' }
