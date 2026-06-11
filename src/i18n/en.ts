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

export const en = {
  // UI chrome
  'ui.title': 'Grafana Observability Cards',
  'ui.subtitle': 'The Grafana Cloud deck-building game',
  'ui.start': 'Start Game',
  'ui.tutorial': 'Tutorial',
  'ui.next': 'Next',
  'ui.exitTutorial': 'Exit tutorial',
  'ui.rules': 'How to Play',
  'ui.close': 'Close',
  'ui.rematch': 'Play Again',
  'ui.you': 'You',
  'ui.cpu': 'CPU',
  'ui.turn': 'Turn {turn}',
  'ui.deck': 'Deck',
  'ui.discard': 'Discard',
  'ui.hand': 'Your hand',
  'ui.handCount': 'Hand',
  'ui.totalCards': 'Total',
  'ui.credits': 'Credits',
  'ui.rp': 'RP',
  'ui.buys': 'Buys',
  'ui.resolves': 'Resolves',
  'ui.marketplace': 'Marketplace',
  'ui.incidents': 'Incidents',
  'ui.deployArea': 'Deployed stack',
  'ui.cpuDeployArea': 'CPU deployed this turn',
  'ui.cpuHand': 'CPU hand',
  'ui.endDeploy': 'Finish deploying',
  'ui.endTurn': 'End turn',
  'ui.skipCpu': 'Skip animation',
  'ui.trashLegacy': 'Trash a Legacy card',
  'ui.trashHint': 'Click a Legacy card to trash it permanently',
  'ui.cancelTrash': 'Cancel',
  'ui.cost': 'Cost',
  'ui.requires': 'Requires',
  'ui.gameOver': 'Game Over',
  'ui.winner.human': 'You win! 🎉',
  'ui.winner.cpu': 'CPU wins',
  'ui.winner.tie': "It's a tie",
  'ui.finalScore': 'Final score',
  'ui.seed': 'Seed',
  'ui.phase.deploy': 'Deploy phase — play cards from your hand',
  'ui.phase.action': 'Action phase — resolve an incident and buy a card',
  'ui.cpuTurn': 'CPU is taking its turn…',
  'ui.basicPile': 'Always available',
  'ui.featureCards': 'feature cards',

  // Categories
  'cat.collect': 'Collect',
  'cat.store': 'Signals',
  'cat.visualize': 'Visualize',
  'cat.respond': 'Respond',
  'cat.test': 'Test',
  'cat.optimize': 'Optimize',
  'cat.legacy': 'Legacy',

  // Signals
  'sig.metrics': 'Metrics',
  'sig.logs': 'Logs',
  'sig.traces': 'Traces',
  'sig.profiles': 'Profiles',
  'sig.wildcard': 'Any signal',

  // Effects (generated from card data)
  'effect.draw': 'Draw {n} card(s)',
  'effect.credits': '+{n} credit(s)',
  'effect.extraBuy': '+{n} buy(s)',
  'effect.extraResolve': '+{n} incident resolve(s)',
  'effect.trashLegacy': 'May trash a Legacy card',

  // Combos
  'combo.alloy-store': 'Alloy → signal store',
  'combo.store-dashboards': 'Signals → Dashboards',
  'combo.alerting-oncall': 'Alerting → OnCall',
  'combo.logs-traces': 'Logs ↔ Traces correlation',
  'combo.k6-slo': 'k6 → SLO',

  // Feature cards
  'card.alloy.name': 'Grafana Alloy',
  'card.alloy.desc': 'OpenTelemetry-compatible collector that ships all your telemetry to Grafana Cloud.',
  'card.mimir.name': 'Metrics (Mimir)',
  'card.mimir.desc': 'Horizontally scalable, long-term storage for Prometheus metrics.',
  'card.loki.name': 'Logs (Loki)',
  'card.loki.desc': 'Log aggregation indexed by labels — like Prometheus, but for logs.',
  'card.tempo.name': 'Traces (Tempo)',
  'card.tempo.desc': 'Distributed tracing backend. Find the slow span in any request.',
  'card.pyroscope.name': 'Profiles (Pyroscope)',
  'card.pyroscope.desc': 'Continuous profiling. See exactly which line of code burns CPU and memory.',
  'card.dashboards.name': 'Dashboards',
  'card.dashboards.desc': 'Visualize all your data in one place and spot what matters.',
  'card.explore.name': 'Explore',
  'card.explore.desc': 'Ad-hoc queries across metrics, logs and traces without building a dashboard.',
  'card.alerting.name': 'Grafana Alerting',
  'card.alerting.desc': 'Unified alert rules across every data source you have.',
  'card.oncall.name': 'Grafana OnCall',
  'card.oncall.desc': 'On-call schedules, escalation chains and notifications that find the right person.',
  'card.incident.name': 'Grafana Incident',
  'card.incident.desc': 'Incident management with auto-generated timelines and post-mortems.',
  'card.slo.name': 'Grafana SLO',
  'card.slo.desc': 'Define service level objectives and track error budgets.',
  'card.k6.name': 'Grafana Cloud k6',
  'card.k6.desc': 'Load testing as code. Break it in staging before your users do.',
  'card.synthetics.name': 'Synthetic Monitoring',
  'card.synthetics.desc': 'Probe your endpoints from around the world before users notice a problem.',
  'card.k8s-monitoring.name': 'Kubernetes Monitoring',
  'card.k8s-monitoring.desc': 'Out-of-the-box metrics and logs for your clusters and workloads.',
  'card.app-o11y.name': 'Application Observability',
  'card.app-o11y.desc': 'OpenTelemetry-native APM: RED metrics and traces for every service.',
  'card.adaptive-metrics.name': 'Adaptive Metrics',
  'card.adaptive-metrics.desc': 'Aggregates unused time series to cut your metrics bill.',
  'card.ml-sift.name': 'Machine Learning (Sift)',
  'card.ml-sift.desc': 'Automated anomaly detection that surfaces whichever signal you need.',
  'card.legacy-ops.name': 'Legacy Ops',
  'card.legacy-ops.desc': 'SSH and grep at 3 a.m. It works… barely.',

  // Incident cards
  'incident.latency-spike.name': 'Latency Spike',
  'incident.error-rate-surge.name': 'Error Rate Surge',
  'incident.memory-leak.name': 'Memory Leak',
  'incident.alert-storm.name': 'Alert Storm',
  'incident.major-outage.name': 'Major Outage',
  'incident.slow-rollout.name': 'Slow Rollout',
  'incident.disk-full.name': 'Disk Full',
  'incident.crash-loop.name': 'CrashLoopBackOff',
  'incident.cpu-throttling.name': 'CPU Throttling',
  'incident.cert-expiry.name': 'Certificate Expiry',
  'incident.login-failures.name': 'Login Failures',
  'incident.slow-queries.name': 'Slow Queries',
  'incident.oncall-burnout.name': 'On-call Burnout',
  'incident.cost-overrun.name': 'Cost Overrun',
  'incident.black-friday.name': 'Black Friday Prep',
  'incident.cascading-failure.name': 'Cascading Failure',
  'incident.noisy-neighbor.name': 'Noisy Neighbor',
  'incident.data-loss.name': 'Data Loss',
  'incident.full-stack-audit.name': 'Full-Stack Audit',
  'incident.slo-breach.name': 'SLO Breach',

  // Game log
  'log.gameStart': 'Game started (seed {seed})',
  'log.turnStart': 'Turn {turn}',
  'log.deploy': 'deployed {card}',
  'log.draw': 'drew {n} card(s)',
  'log.trash': 'trashed a Legacy Ops card',
  'log.combo': 'combo {combo} (+{bonus})',
  'log.credits': 'has {credits} credits',
  'log.resolve': 'resolved {incident} (+{rp} RP)',
  'log.buy': 'acquired {card}',
  'log.gameOver': 'Game over — winner: {winner}',

  // Tutorial
  'tutorial.title': 'Tutorial',
  'tutorial.welcome':
    'Welcome! Your goal: resolve incidents (the red cards at the top) to earn Reliability Points (RP). First to 10 RP wins.',
  'tutorial.deploy':
    'Deploy phase — click every card in your hand to put it into play. Each Legacy Ops card is worth 1 credit.',
  'tutorial.endDeploy': 'Now press "Finish deploying". Your credits get totaled.',
  'tutorial.buy':
    'You have 5 credits. Buy a feature card from the marketplace — Profiles (Pyroscope) is a great pick, since the Memory Leak incident requires the Profiles signal. Important: bought cards go to your DISCARD pile and reach your hand after your deck reshuffles (about 2 turns).',
  'tutorial.incidentReq':
    'Look at the incident cards: each requirement now shows ✓ or ✗. ✗ means the cards you deployed THIS turn don\'t provide that signal. Legacy cards carry no signals — that\'s why you buy feature cards like Metrics (Mimir) or Profiles (Pyroscope).',
  'tutorial.endTurn': 'Press "End turn". The CPU plays its turn — follow along in the log.',
  'tutorial.resolve':
    'Keep deploying and buying signal cards each turn. When an incident shows all ✓ and you can pay its cost, it glows green — click it to resolve and earn RP!',
  'tutorial.done':
    'You resolved your first incident! 🎉 That\'s the whole loop: deploy → resolve → buy. First to 10 RP wins. Good luck!',

  // Rules modal
  'rules.title': 'How to Play',
  'rules.goal.title': 'Goal',
  'rules.goal.body':
    'Build an observability stack from Grafana Cloud feature cards and resolve incidents to earn Reliability Points (RP). First to 10 RP wins. If the incident deck runs out, the highest RP wins (ties broken by feature card count).',
  'rules.turn.title': 'Your turn',
  'rules.turn.deploy':
    '1. Deploy: play any number of cards from your hand. Each card is worth credits; connected cards score combo bonuses. If you deployed more feature cards than Legacy cards, you may trash one Legacy card permanently (deck thinning).',
  'rules.turn.action':
    '2. Action: spend credits to resolve ONE face-up incident (your deployed cards must satisfy its signal/category requirements, and you pay its cost) and/or buy ONE card from the marketplace. Some card effects grant extra resolves or buys.',
  'rules.turn.cleanup':
    '3. Cleanup: everything you played and held is discarded and you draw 5 new cards. When your deck is empty, your discard pile is shuffled into a new deck.',
  'rules.combos.title': 'Connection bonuses',
  'rules.combos.body':
    'Alloy + any signal store +1 · signal store + Dashboards +1 · Alerting + OnCall +1 · Logs + Traces +2 (correlation!) · k6 + SLO +1. Each bonus counts once per turn.',
  'rules.incidents.title': 'Incidents',
  'rules.incidents.body':
    'Each incident lists the signals (metrics, logs, traces, profiles) and capabilities (respond, test, optimize, visualize) you must have deployed THIS turn, plus a credit cost. That is the point of the game: pick the right Grafana Cloud tools for each problem.',
}

export type Messages = typeof en
export type MessageKey = keyof Messages
