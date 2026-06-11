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

import type { Messages } from './en'

export const ja: Messages = {
  // UI chrome
  'ui.title': 'Grafana Observability Cards',
  'ui.subtitle': 'Grafana Cloud デッキ構築カードゲーム',
  'ui.start': 'ゲーム開始',
  'ui.tutorial': 'チュートリアル',
  'ui.next': '次へ',
  'ui.exitTutorial': 'チュートリアル終了',
  'ui.rules': '遊び方',
  'ui.close': '閉じる',
  'ui.rematch': 'もう一度遊ぶ',
  'ui.you': 'あなた',
  'ui.cpu': 'CPU',
  'ui.turn': 'ターン {turn}',
  'ui.deck': '山札',
  'ui.discard': '捨て札',
  'ui.hand': '手札',
  'ui.handCount': '手札',
  'ui.totalCards': '合計',
  'ui.credits': 'クレジット',
  'ui.rp': 'RP',
  'ui.buys': '購入',
  'ui.resolves': '解決',
  'ui.marketplace': 'マーケットプレイス',
  'ui.incidents': 'インシデント',
  'ui.deployArea': 'デプロイ済みスタック',
  'ui.cpuDeployArea': 'CPU がデプロイしたカード',
  'ui.cpuHand': 'CPU の手札',
  'ui.endDeploy': 'デプロイ完了',
  'ui.endTurn': 'ターン終了',
  'ui.skipCpu': '演出をスキップ',
  'ui.trashLegacy': 'レガシーカードを廃棄',
  'ui.trashHint': '廃棄するレガシーカードをクリックしてください（ゲームから除外されます）',
  'ui.cancelTrash': 'キャンセル',
  'ui.cost': 'コスト',
  'ui.requires': '必要条件',
  'ui.gameOver': 'ゲーム終了',
  'ui.winner.human': 'あなたの勝ち！🎉',
  'ui.winner.cpu': 'CPU の勝ち',
  'ui.winner.tie': '引き分け',
  'ui.finalScore': '最終スコア',
  'ui.seed': 'シード',
  'ui.phase.deploy': 'デプロイフェイズ — 手札からカードを場に出しましょう',
  'ui.phase.action': 'アクションフェイズ — インシデントを解決し、カードを購入できます',
  'ui.cpuTurn': 'CPU のターンです…',
  'ui.basicPile': 'いつでも購入可',
  'ui.featureCards': '機能カード',

  // Categories
  'cat.collect': '収集',
  'cat.store': 'シグナル',
  'cat.visualize': '可視化',
  'cat.respond': '対応',
  'cat.test': '検証',
  'cat.optimize': '最適化',
  'cat.legacy': 'レガシー',

  // Signals
  'sig.metrics': 'メトリクス',
  'sig.logs': 'ログ',
  'sig.traces': 'トレース',
  'sig.profiles': 'プロファイル',
  'sig.wildcard': '任意のシグナル',

  // Effects (generated from card data)
  'effect.draw': 'カードを{n}枚引く',
  'effect.credits': '+{n} クレジット',
  'effect.extraBuy': '購入回数 +{n}',
  'effect.extraResolve': 'インシデント解決回数 +{n}',
  'effect.trashLegacy': 'レガシーカードを1枚廃棄できる',

  // Combos
  'combo.alloy-store': 'Alloy → シグナル保存',
  'combo.store-dashboards': 'シグナル → Dashboards',
  'combo.alerting-oncall': 'Alerting → OnCall',
  'combo.logs-traces': 'ログ ↔ トレース相関',
  'combo.k6-slo': 'k6 → SLO',

  // Feature cards
  'card.alloy.name': 'Grafana Alloy',
  'card.alloy.desc': 'OpenTelemetry 互換のコレクター。あらゆるテレメトリーを Grafana Cloud に送信。',
  'card.mimir.name': 'Metrics (Mimir)',
  'card.mimir.desc': '水平スケール可能な Prometheus メトリクスの長期保存ストレージ。',
  'card.loki.name': 'Logs (Loki)',
  'card.loki.desc': 'ラベルでインデックスするログ集約基盤。「ログ版 Prometheus」。',
  'card.tempo.name': 'Traces (Tempo)',
  'card.tempo.desc': '分散トレーシングバックエンド。遅いスパンをリクエスト単位で特定。',
  'card.pyroscope.name': 'Profiles (Pyroscope)',
  'card.pyroscope.desc': '継続的プロファイリング。CPU とメモリを食うコード行を特定。',
  'card.dashboards.name': 'Dashboards',
  'card.dashboards.desc': 'すべてのデータを一箇所で可視化し、重要な変化を見逃さない。',
  'card.explore.name': 'Explore',
  'card.explore.desc': 'ダッシュボードを作らずにメトリクス・ログ・トレースをアドホックに調査。',
  'card.alerting.name': 'Grafana Alerting',
  'card.alerting.desc': 'あらゆるデータソースを横断する統合アラートルール。',
  'card.oncall.name': 'Grafana OnCall',
  'card.oncall.desc': 'オンコールスケジュール・エスカレーション・通知で適切な担当者に届ける。',
  'card.incident.name': 'Grafana Incident',
  'card.incident.desc': 'タイムラインを自動生成するインシデント管理。ポストモーテムも楽に。',
  'card.slo.name': 'Grafana SLO',
  'card.slo.desc': 'サービスレベル目標を定義し、エラーバジェットを追跡。',
  'card.k6.name': 'Grafana Cloud k6',
  'card.k6.desc': 'コードで書く負荷試験。ユーザーより先にステージングで壊そう。',
  'card.synthetics.name': 'Synthetic Monitoring',
  'card.synthetics.desc': '世界中からエンドポイントを監視。ユーザーが気づく前に検知。',
  'card.k8s-monitoring.name': 'Kubernetes Monitoring',
  'card.k8s-monitoring.desc': 'クラスタとワークロードのメトリクス・ログをすぐに収集開始。',
  'card.app-o11y.name': 'Application Observability',
  'card.app-o11y.desc': 'OpenTelemetry ネイティブの APM。サービスごとの RED メトリクスとトレース。',
  'card.adaptive-metrics.name': 'Adaptive Metrics',
  'card.adaptive-metrics.desc': '使われていない時系列を集約してメトリクスコストを削減。',
  'card.ml-sift.name': 'Machine Learning (Sift)',
  'card.ml-sift.desc': '自動異常検知。必要なシグナルを自動で浮かび上がらせる。',
  'card.legacy-ops.name': 'レガシー運用',
  'card.legacy-ops.desc': '深夜3時の SSH と grep。動いてはいる……一応。',

  // Incident cards
  'incident.latency-spike.name': 'レイテンシ急増',
  'incident.error-rate-surge.name': 'エラーレート上昇',
  'incident.memory-leak.name': 'メモリリーク',
  'incident.alert-storm.name': 'アラートストーム',
  'incident.major-outage.name': '大規模障害',
  'incident.slow-rollout.name': 'デプロイ後の性能劣化',
  'incident.disk-full.name': 'ディスク容量逼迫',
  'incident.crash-loop.name': 'CrashLoopBackOff',
  'incident.cpu-throttling.name': 'CPU スロットリング',
  'incident.cert-expiry.name': '証明書期限切れ',
  'incident.login-failures.name': 'ログイン障害',
  'incident.slow-queries.name': 'スロークエリ',
  'incident.oncall-burnout.name': 'オンコール疲弊',
  'incident.cost-overrun.name': '監視コスト超過',
  'incident.black-friday.name': 'ブラックフライデー対策',
  'incident.cascading-failure.name': 'カスケード障害',
  'incident.noisy-neighbor.name': 'ノイジーネイバー',
  'incident.data-loss.name': 'データ欠損',
  'incident.full-stack-audit.name': 'フルスタック監査',
  'incident.slo-breach.name': 'SLO 違反',

  // Game log
  'log.gameStart': 'ゲーム開始（シード {seed}）',
  'log.turnStart': 'ターン {turn}',
  'log.deploy': '{card} をデプロイ',
  'log.draw': 'カードを{n}枚ドロー',
  'log.trash': 'レガシー運用カードを廃棄',
  'log.combo': 'コンボ {combo}（+{bonus}）',
  'log.credits': 'クレジット {credits}',
  'log.resolve': '{incident} を解決（+{rp} RP）',
  'log.buy': '{card} を獲得',
  'log.gameOver': 'ゲーム終了 — 勝者: {winner}',

  // Tutorial
  'tutorial.title': 'チュートリアル',
  'tutorial.welcome':
    'ようこそ！目的は、盤面上部の赤いカード「インシデント」を解決して信頼性ポイント（RP）を集めることです。先に 10 RP に到達した方が勝ちです。',
  'tutorial.deploy':
    'デプロイフェイズです。手札のカードをすべてクリックして場に出しましょう。レガシー運用カードは1枚につき1クレジットになります。',
  'tutorial.endDeploy': '「デプロイ完了」を押しましょう。クレジットが集計されます。',
  'tutorial.buy':
    'クレジットが5あります。マーケットプレイスから機能カードを買いましょう。おすすめは Profiles (Pyroscope) — インシデント「メモリリーク」がプロファイルシグナルを要求しているからです。重要：買ったカードは捨て札に入り、山札がシャッフルされた後（約2ターン後）に手札へ来ます。',
  'tutorial.incidentReq':
    'インシデントカードを見てください。各必要条件に ✓ / ✗ が表示されています。✗ は「このターンにデプロイしたカードでは、そのシグナルが足りない」という意味です。レガシーカードはシグナルを持たないので、Metrics (Mimir) や Profiles (Pyroscope) などの機能カードを買って揃えます。',
  'tutorial.endTurn': '「ターン終了」を押しましょう。CPU のターンが進みます。ログで動きを追えます。',
  'tutorial.resolve':
    '毎ターン、デプロイとシグナルカードの購入を続けましょう。インシデントの条件がすべて ✓ になり、コストを支払えると緑色に光ります。クリックして解決し、RP を獲得しましょう！',
  'tutorial.done':
    '初めてのインシデント解決です！🎉 これが基本ループ：デプロイ → 解決 → 購入。先に 10 RP で勝利です。がんばって！',

  // Rules modal
  'rules.title': '遊び方',
  'rules.goal.title': 'ゲームの目的',
  'rules.goal.body':
    'Grafana Cloud の機能カードでオブザーバビリティスタックを構築し、インシデントを解決して信頼性ポイント（RP）を集めます。先に 10 RP に到達したプレイヤーの勝ち。インシデントの山札が尽きた場合は RP が多い方が勝ちです（同点なら機能カードの枚数で決着）。',
  'rules.turn.title': 'ターンの流れ',
  'rules.turn.deploy':
    '1. デプロイ: 手札から好きな枚数のカードを場に出します。各カードはクレジットを生み、つながりのあるカードはコンボボーナスを生みます。機能カードがレガシーカードより多ければ、レガシーカードを1枚永久に廃棄できます（デッキ圧縮）。',
  'rules.turn.action':
    '2. アクション: クレジットを使って、場のインシデントを1件解決（このターンにデプロイしたカードが要求シグナル・カテゴリを満たし、かつコストを支払う）し、さらにマーケットからカードを1枚購入できます。カード効果で回数が増えることもあります。',
  'rules.turn.cleanup':
    '3. クリーンアップ: 場と手札のカードをすべて捨て札にして、5枚引きます。山札が尽きたら捨て札をシャッフルして新しい山札にします。',
  'rules.combos.title': 'コネクションボーナス',
  'rules.combos.body':
    'Alloy + シグナル保存 +1 ・ シグナル保存 + Dashboards +1 ・ Alerting + OnCall +1 ・ ログ + トレース +2（相関！）・ k6 + SLO +1。各ボーナスは1ターンに1回だけ。',
  'rules.incidents.title': 'インシデント',
  'rules.incidents.body':
    '各インシデントには、このターンにデプロイしておくべきシグナル（メトリクス・ログ・トレース・プロファイル）や能力（対応・検証・最適化・可視化）と、解決コストが書かれています。問題に応じて適切な Grafana Cloud のツールを選ぶ——それがこのゲームの本質です。',
}
