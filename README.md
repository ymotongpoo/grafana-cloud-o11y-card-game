# ObservaCards — Grafana Cloud Card Game

Grafana Cloud の各機能の使い方を楽しく学べるデッキ構築型ブラウザカードゲームです。
[AWS BuilderCards](https://aws.amazon.com/gametech/buildercards/) にインスパイアされています。

A deck-building browser card game for learning how to use Grafana Cloud features,
inspired by AWS BuilderCards. Play solo against a CPU opponent. Japanese/English UI.

![Game](https://img.shields.io/badge/players-1%20vs%20CPU-orange) ![Stack](https://img.shields.io/badge/react-19-blue)

## 遊び方 / How to play

ルールは [RULES.md](./RULES.md)（日英併記）またはゲーム内の「遊び方」を参照してください。
See [RULES.md](./RULES.md) (bilingual) or the in-game "How to Play" dialog.

概要: 手札の Grafana Cloud 機能カードをデプロイしてクレジットとコンボボーナスを稼ぎ、
「メモリリーク」「大規模障害」などのインシデントを適切なシグナル（メトリクス・ログ・トレース・プロファイル）の
組み合わせで解決して信頼性ポイント (RP) を集めます。先に 10 RP で勝利。

## Development

```bash
npm install
npm run dev        # dev server
npm test           # engine unit tests (vitest)
npm run build      # type-check + production build (static site, deploys anywhere)
npm run preview    # preview the production build
```

## Architecture

- `src/engine/` — pure TypeScript game engine (no React): reducer (`applyAction`), legality
  (`legalActions`), combo/requirement rules, seedable RNG (mulberry32), greedy CPU AI
- `src/data/` — all card and incident definitions; balance tuning happens only here
- `src/i18n/` — hand-rolled ja/en dictionaries; `ja` is typed against `en` so missing keys
  fail the build
- `src/components/` + `src/hooks/` — React UI; the CPU turn is planned once and replayed
  with delays so you can follow it in the log

The game log stores language-neutral `{key, params}` entries, so switching language
retroactively re-renders the entire log.
