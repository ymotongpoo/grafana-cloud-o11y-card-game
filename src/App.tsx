import { useState } from 'react'
import { I18nProvider } from './i18n/I18nContext'
import { TitleScreen } from './components/TitleScreen'
import { GameScreen } from './components/GameScreen'

function newSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff)
}

export default function App() {
  const [gameSeed, setGameSeed] = useState<number | null>(null)

  return (
    <I18nProvider>
      {gameSeed === null ? (
        <TitleScreen onStart={() => setGameSeed(newSeed())} />
      ) : (
        <GameScreen key={gameSeed} seed={gameSeed} onRematch={() => setGameSeed(newSeed())} />
      )}
    </I18nProvider>
  )
}
