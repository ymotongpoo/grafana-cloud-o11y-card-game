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
