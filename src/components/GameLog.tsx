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

import { useEffect, useRef } from 'react'
import type { LogEntry } from '../engine/types'
import { useI18n } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/en'

function useEntryText() {
  const { t } = useI18n()
  return (entry: LogEntry): string => {
    const params: Record<string, string | number> = { ...entry.params }
    // Translate referenced game objects inside log params.
    if (typeof params.card === 'string') params.card = t(`card.${params.card}.name` as MessageKey)
    if (typeof params.incident === 'string')
      params.incident = t(`incident.${params.incident}.name` as MessageKey)
    if (typeof params.combo === 'string') params.combo = t(`combo.${params.combo}` as MessageKey)
    if (typeof params.winner === 'string')
      params.winner = params.winner === 'tie' ? t('ui.winner.tie') : t(params.winner === 'human' ? 'ui.you' : 'ui.cpu')
    return t(entry.key as MessageKey, params)
  }
}

export function GameLog({ log }: { log: LogEntry[] }) {
  const { t } = useI18n()
  const entryText = useEntryText()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [log.length])

  return (
    <div className="game-log">
      {log.map((entry, i) => (
        <div key={i} className={`log-entry actor-${entry.actor}`}>
          {entry.actor !== 'system' && (
            <span className="actor">{entry.actor === 'human' ? t('ui.you') : t('ui.cpu')} </span>
          )}
          {entryText(entry)}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
