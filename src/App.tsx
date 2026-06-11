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

import { useState } from 'react'
import { I18nProvider } from './i18n/I18nContext'
import { TitleScreen } from './components/TitleScreen'
import { GameScreen } from './components/GameScreen'

function newSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff)
}

// Fixed seed for the tutorial: the marketplace opens with Pyroscope and Mimir,
// and the incident row contains Memory Leak (requires profiles only) — the
// "memory leak → profiler" lesson is playable on the first deck cycle.
const TUTORIAL_SEED = 18

interface GameConfig {
  seed: number
  tutorial: boolean
}

export default function App() {
  const [game, setGame] = useState<GameConfig | null>(null)

  return (
    <I18nProvider>
      {game === null ? (
        <TitleScreen
          onStart={() => setGame({ seed: newSeed(), tutorial: false })}
          onTutorial={() => setGame({ seed: TUTORIAL_SEED, tutorial: true })}
        />
      ) : (
        <GameScreen
          key={`${game.seed}-${game.tutorial}`}
          seed={game.seed}
          tutorial={game.tutorial}
          onRematch={() => setGame({ seed: newSeed(), tutorial: false })}
        />
      )}
    </I18nProvider>
  )
}
