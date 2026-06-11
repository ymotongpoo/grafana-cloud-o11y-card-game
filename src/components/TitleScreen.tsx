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
import { useI18n } from '../i18n/I18nContext'
import { LanguageToggle } from './LanguageToggle'
import { RulesModal } from './RulesModal'

export function TitleScreen({
  onStart,
  onTutorial,
}: {
  onStart: () => void
  onTutorial: () => void
}) {
  const { t } = useI18n()
  const [showRules, setShowRules] = useState(false)

  return (
    <div className="screen-center">
      <h1>{t('ui.title')}</h1>
      <p className="subtitle">{t('ui.subtitle')}</p>
      <div className="actions">
        <button type="button" className="primary" onClick={onStart}>
          {t('ui.start')}
        </button>
        <button type="button" className="primary" onClick={onTutorial}>
          {t('ui.tutorial')}
        </button>
        <button type="button" onClick={() => setShowRules(true)}>
          {t('ui.rules')}
        </button>
      </div>
      <LanguageToggle />
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </div>
  )
}
