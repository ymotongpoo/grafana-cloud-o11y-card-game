import { describe, expect, it } from 'vitest'
import { applyAction, legalActions } from '../engine'
import { TARGET_RP } from '../../data/constants'
import { deployAll, testState } from './helpers'

function endTurn(s: ReturnType<typeof testState>) {
  return applyAction(deployAll(s), { type: 'END_TURN' })
}

describe('game end', () => {
  it(`ends when a player reaches ${TARGET_RP} RP at END_TURN`, () => {
    const s = testState()
    s.players.human.rp = TARGET_RP
    const after = endTurn(s)
    expect(after.phase).toBe('gameOver')
    expect(after.winner).toBe('human')
  })

  it('ends when incident deck and row are exhausted', () => {
    const s = testState()
    s.incidentDeck = []
    s.incidentRow = [null, null, null]
    s.players.cpu.rp = 3
    const after = endTurn(s)
    expect(after.phase).toBe('gameOver')
    expect(after.winner).toBe('cpu')
  })

  it('breaks ties by feature card count', () => {
    const s = testState()
    s.players.human.rp = TARGET_RP
    s.players.cpu.rp = TARGET_RP
    s.players.cpu.discard.push({ uid: s.uidCounter++, defId: 'loki' })
    const after = endTurn(s)
    expect(after.winner).toBe('cpu')
  })

  it('declares a tie when rp and feature counts match', () => {
    const s = testState()
    s.players.human.rp = TARGET_RP
    s.players.cpu.rp = TARGET_RP
    const after = endTurn(s)
    expect(after.winner).toBe('tie')
  })

  it('no actions are legal after game over', () => {
    const s = testState()
    s.players.human.rp = TARGET_RP
    const after = endTurn(s)
    expect(legalActions(after)).toEqual([])
    expect(() => applyAction(after, { type: 'END_TURN' })).toThrow()
  })

  it('does not end mid-game', () => {
    const s = testState()
    const after = endTurn(s)
    expect(after.phase).toBe('deploy')
    expect(after.winner).toBeNull()
  })
})
