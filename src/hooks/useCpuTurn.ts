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

import { useEffect, useRef, useState } from 'react'
import type { GameAction, GameState } from '../engine/types'
import { planCpuTurn } from '../engine/ai'

function delayFor(action: GameAction): number {
  switch (action.type) {
    case 'DEPLOY_CARD':
      return 450
    case 'END_DEPLOY':
      return 900
    case 'RESOLVE_INCIDENT':
    case 'BUY_CARD':
      return 1100
    default:
      return 600
  }
}

// Plans the CPU turn once when it starts, then dispatches one action per tick
// so the human can follow along in the log and board.
export function useCpuTurn(
  state: GameState,
  dispatch: (a: GameAction) => void,
): { cpuBusy: boolean; skip: () => void } {
  const [fast, setFast] = useState(false)
  const fastRef = useRef(fast)
  fastRef.current = fast

  const isCpuTurn = state.active === 'cpu' && state.phase !== 'gameOver'

  // Capture the start-of-turn state without retriggering on every dispatch.
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    if (!isCpuTurn) {
      setFast(false)
      return
    }
    const start = stateRef.current
    if (start.phase !== 'deploy') return
    const plan = planCpuTurn(start)
    let i = 0
    let timer: number
    const step = () => {
      if (i >= plan.length) return
      const action = plan[i++]
      dispatch(action)
      if (i < plan.length) {
        timer = window.setTimeout(step, fastRef.current ? 50 : delayFor(action))
      }
    }
    timer = window.setTimeout(step, fastRef.current ? 50 : 600)
    return () => window.clearTimeout(timer)
  }, [isCpuTurn, state.turn, dispatch])

  return { cpuBusy: isCpuTurn, skip: () => setFast(true) }
}
