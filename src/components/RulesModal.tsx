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

import { useI18n } from '../i18n/I18nContext'

export function RulesModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{t('rules.title')}</h2>
        <h4>{t('rules.goal.title')}</h4>
        <p>{t('rules.goal.body')}</p>
        <h4>{t('rules.turn.title')}</h4>
        <p>{t('rules.turn.deploy')}</p>
        <p>{t('rules.turn.action')}</p>
        <p>{t('rules.turn.cleanup')}</p>
        <h4>{t('rules.combos.title')}</h4>
        <p>{t('rules.combos.body')}</p>
        <h4>{t('rules.incidents.title')}</h4>
        <p>{t('rules.incidents.body')}</p>
        <button type="button" className="primary" onClick={onClose}>
          {t('ui.close')}
        </button>
      </div>
    </div>
  )
}
