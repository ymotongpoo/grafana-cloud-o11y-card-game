import type { CardInstance, GameState, PlayerId, PlayerState } from './types'
import { shuffled } from './rng'
import { FEATURE_CARDS, STARTER_CARD_ID, supplyCopies } from '../data/featureCards'
import { INCIDENT_CARDS } from '../data/incidentCards'
import { HAND_SIZE, INCIDENT_ROW_SIZE, MARKET_SIZE, STARTER_DECK_SIZE } from '../data/constants'

function makePlayer(id: PlayerId, nextUid: () => number): PlayerState {
  const deck: CardInstance[] = Array.from({ length: STARTER_DECK_SIZE }, () => ({
    uid: nextUid(),
    defId: STARTER_CARD_ID,
  }))
  return {
    id,
    deck,
    hand: [],
    discard: [],
    deployed: [],
    rp: 0,
    credits: 0,
    buysRemaining: 1,
    resolvesRemaining: 1,
    trashesUsed: 0,
  }
}

export function createInitialState(seed: number, incidentCount?: number): GameState {
  let uidCounter = 0
  const nextUid = () => uidCounter++
  let rngState = seed

  const supplyDefs = FEATURE_CARDS.filter((d) => !d.basic).flatMap((d) =>
    Array.from({ length: supplyCopies(d) }, () => d.id),
  )
  let supplyIds: string[]
  ;[supplyIds, rngState] = shuffled(supplyDefs, rngState)
  const supply: CardInstance[] = supplyIds.map((defId) => ({ uid: nextUid(), defId }))
  const marketplace = supply.splice(0, MARKET_SIZE) as (CardInstance | null)[]

  let incidentDeck: string[]
  ;[incidentDeck, rngState] = shuffled(INCIDENT_CARDS.map((d) => d.id), rngState)
  if (incidentCount !== undefined) incidentDeck = incidentDeck.slice(0, incidentCount)
  const incidentRow = incidentDeck.splice(0, INCIDENT_ROW_SIZE) as (string | null)[]

  const human = makePlayer('human', nextUid)
  const cpu = makePlayer('cpu', nextUid)
  ;[human.deck, rngState] = shuffled(human.deck, rngState)
  ;[cpu.deck, rngState] = shuffled(cpu.deck, rngState)
  human.hand = human.deck.splice(0, HAND_SIZE)
  cpu.hand = cpu.deck.splice(0, HAND_SIZE)

  return {
    seed,
    rngState,
    turn: 1,
    active: 'human',
    phase: 'deploy',
    players: { human, cpu },
    supply,
    marketplace,
    incidentDeck,
    incidentRow,
    log: [{ key: 'log.gameStart', params: { seed }, actor: 'system' }],
    winner: null,
    uidCounter,
  }
}
