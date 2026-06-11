# Grafana Observability Cards — ルールブック / Rulebook

Grafana Cloud の機能を学べるデッキ構築型カードゲーム。
A deck-building card game for learning Grafana Cloud features.

[AWS BuilderCards](https://aws.amazon.com/gametech/buildercards/) にインスパイアされています。
Inspired by AWS BuilderCards.

---

## 日本語ルール

### ゲームの目的

Grafana Cloud の機能カードでオブザーバビリティスタックを構築し、**インシデント**を解決して**信頼性ポイント (RP)** を集めます。

- 先に **10 RP** に到達したプレイヤーの勝ち
- インシデントの山札と場が尽きた場合は、その時点で RP が多い方が勝ち
- 同点の場合は所持している機能カードの枚数で決着

### カードの種類

| 種類 | 説明 |
|---|---|
| レガシー運用（スターター） | 各プレイヤー10枚からスタート。クレジット1。効果なし |
| 機能カード | Grafana Cloud の機能。クレジット・カテゴリ・シグナル・効果を持つ |
| インシデントカード | 要求条件＋解決コスト＋報酬RP（1〜3） |

**カテゴリ**: 収集 / シグナル（保存）/ 可視化 / 対応 / 検証 / 最適化
**シグナル**: メトリクス 📈 / ログ 📋 / トレース 🔗 / プロファイル 🔥（ML/Sift は任意のシグナル ✳️）

### 場の構成

- **マーケットプレイス**: 機能カード6枚（購入されると山札から補充）＋ Grafana Alloy（常時購入可）
- **インシデント列**: 3枚（解決されると山札から補充）

### ターンの流れ（あなた → CPU の交互）

1. **デプロイフェイズ**
   手札（5枚）から好きな枚数を場に出します。各カードのクレジットの合計に加え、**コネクションボーナス**がつきます:

   | コンボ | ボーナス |
   |---|---|
   | Alloy + シグナル保存系 | +1 |
   | シグナル保存系 + Dashboards | +1 |
   | Alerting + OnCall | +1 |
   | ログ + トレース（相関！） | **+2** |
   | k6 + SLO | +1 |

   各コンボは1ターンに1回だけ発動します。
   **モダナイズ**: デプロイした機能カードがレガシーカードより多ければ、レガシーカードを1枚ゲームから永久に取り除けます（デッキ圧縮）。Adaptive Metrics の効果で追加廃棄も可能。

2. **アクションフェイズ**
   獲得したクレジットで以下を行えます:
   - **インシデント解決（1回）**: このターンにデプロイしたカードが要求シグナル・カテゴリを満たしていて、クレジットでコストを支払えるなら、RP を獲得
   - **カード購入（1回）**: マーケットのカード1枚（コスト ≤ 残クレジット）を獲得（捨て札へ）

   Alerting / Grafana Incident は解決回数を、ML (Sift) は購入回数を増やします。

3. **クリーンアップ**
   場と手札をすべて捨て札にして5枚引きます。山札切れ時は捨て札をシャッフルして新しい山札にします。

### 戦略のヒント

- インシデントは「その問題にどのシグナル・ツールが必要か」を表しています。例: メモリリーク → プロファイル (Pyroscope)、エラーレート上昇 → メトリクス＋ログ
- ログ＋トレースの相関ボーナス (+2) は実際の障害調査でも最強のコンビです
- レガシー運用カードを早めに廃棄してデッキを濃くしましょう

---

## English Rules

### Goal

Build an observability stack from Grafana Cloud feature cards and resolve **incidents** to earn **Reliability Points (RP)**.

- First player to reach **10 RP** wins
- If the incident deck and row run out, the player with the most RP wins
- Ties are broken by the number of feature cards owned

### Card types

| Type | Description |
|---|---|
| Legacy Ops (starter) | Each player starts with 10. Worth 1 credit. No abilities |
| Feature cards | Grafana Cloud features with credits, a category, signals and effects |
| Incident cards | Requirements + resolution cost + RP reward (1–3) |

**Categories**: Collect / Signals (store) / Visualize / Respond / Test / Optimize
**Signals**: Metrics 📈 / Logs 📋 / Traces 🔗 / Profiles 🔥 (ML/Sift counts as any one signal ✳️)

### The board

- **Marketplace**: 6 face-up feature cards (refilled from the supply when bought) plus Grafana Alloy (always available)
- **Incident row**: 3 face-up incidents (refilled from the deck when resolved)

### Turn structure (you and the CPU alternate)

1. **Deploy phase**
   Play any number of cards from your 5-card hand. You earn each card's credits plus **connection bonuses**:

   | Combo | Bonus |
   |---|---|
   | Alloy + any signal store | +1 |
   | Signal store + Dashboards | +1 |
   | Alerting + OnCall | +1 |
   | Logs + Traces (correlation!) | **+2** |
   | k6 + SLO | +1 |

   Each combo fires once per turn.
   **Modernize**: if you deployed more feature cards than Legacy cards, you may remove one Legacy card from the game permanently (deck thinning). Adaptive Metrics grants an extra removal.

2. **Action phase**
   Spend your credits to:
   - **Resolve one incident**: if the cards you deployed this turn satisfy its signal/category requirements and you can pay its cost, gain its RP
   - **Buy one card**: take a marketplace card (cost ≤ remaining credits) into your discard pile

   Alerting / Grafana Incident grant extra resolves; ML (Sift) grants an extra buy.

3. **Cleanup**
   Discard everything you played and held, then draw 5. When your deck is empty, shuffle your discard pile into a new deck.

### Strategy tips

- Incidents model "which signals and tools does this problem need?" — e.g. Memory Leak → Profiles (Pyroscope), Error Rate Surge → Metrics + Logs
- The Logs + Traces correlation bonus (+2) is the strongest pair, just like in real incident investigations
- Trash your Legacy Ops cards early to keep your deck strong
