# GDD（ゲームデザイン文書）

**ワーキングタイトル**：役掛け二十一（Blackjack × Poker）\
**バージョン**：Spec 0.1（Canvas MVP 対応）\
**対象**：実装担当（Claude Code 等）／レベルデザイン／UI

---

## 1) 一行ピッチ / 目的

**ディーラーのいないブラックジャック**に**ポーカー役**を掛け合わせ、 **「BJ合計（≤21）× 役点」****でスコアを稼ぐ短尺ローグライト。**\
**AP****（行動回数）と****マナ**（ごほうびリソース）を使って、**覗き・積み込み・すり替え**系の前向き行為で“山を設計”し、**5ラウンド**でノルマ達成を目指す。

- 1セッション：8–15分（MVPは5R固定）
- 主要感情：設計の確信感／上振れの爆発感／手早い再挑戦

---

## 2) コアルール

### スコア式

- `score = (BJ合計 ≤ 21 ? BJ合計 : 0) × 役点`
- **BJ合計**：1ラウンド内で引いた**全カード**の**Value**合計。Aは1/11最適化。22以上は**0点**。
- **役点**：同ラウンドで引いた**全カードから最良の5枚**を選び、ポーカー役を評価。

| 役                      | 点  |
| ---------------------- | -- |
| High（役なし）              | 1  |
| Pair                   | 2  |
| Two Pair               | 3  |
| Three of a Kind        | 5  |
| Straight               | 8  |
| Flush                  | 8  |
| Full House             | 12 |
| Four of a Kind         | 20 |
| Straight Flush         | 40 |
| Royal（10-J-Q-K-A 同スート） | 50 |

**Aの扱い**：BJ側は1/11の二重読み可。ストレートは**A-2-3-4-5**と**10-J-Q-K-A**のみ。

### 5ラウンド制（勝利条件）

- **5ラウンド**の合計スコアがノルマ以上で勝利。
  - Normal：**1200**（= 平均240/R）
- ラウンド内で**Stand**を押すと清算・次ラウンドへ。

---

## 3) リソース

### AP（行動回数）

- **初期3**、上限**6**（Relicで拡張想定）。
- **消費1AP**：ドロー1枚／発動型細工（Phantom, Dual-Suit, Convert, Copy）／Split（将来）。
- **ラウンド内ボーナス（各1回ずつ）**：
  - BJ=**21**達成 → **AP+1**
  - 役点\*\*≥8\*\*（スト/フラ以上） → **AP+1**

### マナ（ごほうび通貨）

- ラウンド終了時に獲得：
  - BJが**20/21**：+1
  - 役点\*\*≥8\*\*：+1
  - **A〜5のみで21**：+1
  - そのラウンドスコアが**ノルマ/5超過**：+1
- **用途**：キャラクター固有アクティブ（覗き/積み込み/赦免 等）

---

## 4) カードモデル / 読み分け

### オブジェクト

```ts
Card {
  rank: 'A'|'2'..'10'|'J'|'Q'|'K',
  suit: '♠'|'♥'|'♦'|'♣',
  phantom: boolean,        // BJ合計から除外（役判定には利用可）
  dualSuit: '♠'|'♥'|'♦'|'♣'|null, // 追加スート（Flush用）
  lastModified: number     // UIハイライト用
}
```

### BJ側 Value（MVP）

- A：**1/11**
- J：**10/11**
- Q：**10**（※役ランクは12）
- K：**10**（※役ランクは13）
- **6：6/9**（二重値）
- その他：表記どおりの数値

### 役判定側 Role（MVP）

- ランク比較は `A=14, K=13, Q=12, J=11, 10..2`。
- **dualSuit** は Flush 判定で**加点1回のみ**（同一カードでの二重カウント不可）。
- Straight：重複ランクを除いた**連番5本**。**Wheel**（Aを1として扱う）許可。

> **現仕様（MVP）****では、****Convert 等で手札のカードを書き換えた場合****、そのカードは捨て札→リシャッフル後も****変更が残る**（＝“焼き付く”）。将来、永続/一時の切替フラグを導入予定。

---

## 5) プレイヤー行動（AP消費）

- **Draw**（1AP）：山から1枚引く。`lastDrawIndex` 更新。
- **Phantom**（1AP）：**直近カード**をBJ合計から除外（役には使える）。
- **Dual-Suit**（1AP）：直近カードに**二重スート**を付与（Flush補助）。
- **Convert Face→A**（1AP）：直近カードが**10/J/Q/K**なら **A** に変更。
- **Copy Draw**（1AP）：直近カードを**複製**して手札に追加。

> いずれも**パッシブ改造ではなく発動型**（そのラウンドで即時反映）。

---

## 6) キャラクター（マナ消費アクティブ）

> **MVP実装済**：3体。発動回数は**マナが許す限り**（クールダウンなし）。

- **Seer（覗き）**
  - **Peek**（1マナ）：山上**3枚**を表示 → **1枚**を**ボトム送り**。
- **Rigger（積み込み）**
  - **Stack**（2マナ）：山上**5枚**を表示 → **2枚**を選んで**トップ固定**。
- **Monarch（王の赦免）**
  - **Royal Pardon**（2マナ）：**Kを手札に保有**しているときのみ使用可。**直前に引いた1枚**を**手札から完全削除**し、**Kを1枚消費**（捨て札へ）。

> 仕様の意図：**ネガティブ（罰）なし**。強いプレイほど AP が戻り、マナで**確率を設計**できる。

---

## 7) ラウンド進行

1. **APを配布**（初期3、上限6）。
2. **行動**（ドロー/発動型/キャラアクティブ）。
3. **Stand**で清算 → スコア加算。
4. **APボーナス**と**マナ獲得**を処理。
5. 次ラウンドへ（**5Rで終了**、合計がノルマ到達で勝利）。

---

## 8) UI / 入出力（Canvas MVP）

- 画面：`1100×720`。
- **HUD**：`Round x/5`、`AP`、`Mana`、`Total / Quota`、メッセージ。
- **手札エリア**：カードは上部にランク/スート、下部に `BJ: 値候補` を表示。`lastDrawIndex` を枠色でハイライト。
- **操作ボタン**：
  - ドロー / スタンド / Phantom / 二重スート / Face→A / 複製 / New Round
  - 右パネル：キャラ表示（Seer/Rigger/Monarch）と各アクティブボタン（Peek/Stack/Pardon）
- **オーバーレイ**：Peek（3枚プレビュー）／Stack（5枚選択→2固定）

> **実装注意**：オーバーレイ表示中は通常ボタンを**無効化**／キャラ選択は**クリックで切替**（MVP+）

---

## 9) 主要アルゴリズム

### 9.1 BJ合計（≤21最大）

- 各カードの **Value候補**を列挙（例：A→[1,11]、6→[6,9]、J→[10,11]、Phantom→[0]）。
- DP（または meet-in-the-middle）で**21以下の最大**を探索。

### 9.2 役判定（最良5枚）

- 入力：手札全体（Phantomも役判定には使える）。
- 前処理：ランク昇順で集計、**dualSuit** は**同一カードで二重カウントしない**。
- 判定順：Royal → Straight Flush → Four → Full → Flush → Straight → Three → Two Pair → Pair → High。
- Wheel対応（Aを1として扱う）。

### 9.3 ボーナス処理

- 行動後に都度 `postActionAutoBonuses()` を呼び、**初回到達**のAP+1を適用（21達成／役≥8）。
- ラウンド終了時にマナを加算（§3）。

---

## 10) データ / 状態

```ts
State {
  deck: Card[];
  discard: Card[];
  hand: Card[];
  lastDrawIndex: number; // 直近カードの hand インデックス
  round: number;         // 1..5
  roundsMax: number;     // 5
  quota: number;         // 1200 (Normal)
  totalScore: number;
  AP: number;            // 初期3、上限6
  mana: number;          // 非負整数
  character: 'Rigger'|'Seer'|'Monarch';
  overlay: null|'peek'|'stack';
  peekCards: Card[];     // 表示用
  stackCards: {card:Card, idx:number, choose:boolean, order:number}[];
  bonusGranted: { bj21:boolean, role8:boolean };
  message: string;
}
```

---

## 11) 受け入れテスト（ロジック）

1. **A, K(=10)** → BJ=21 / 役=HIGH(1) → **21**
2. **A, 9, 9(6↔9)** → BJ=21 / 役=PAIR(2) → **42**
3. **A, 5, 5, 10** → BJ=21 / 役=Two Pair(3) → **63**
4. **A, 2, 3, 4, 5** → BJ=21 / 役=Straight(8) → **168**
5. **Q(10/12), J(10/11), 9, 8, 7**（Connector想定なし） → BJ=21 / 役=Straight(8)（連番が成立する配列で確認）→ **168**
6. **同スート: A, 2, 6, 9, Q**（Dual-Suit付与で5枚到達） → BJ≤21 / 役=Flush(8) → **≥160**
7. **A, 10, J, Q, K** → BJ=21 / 役=Royal(50) → **1050**
8. **バースト回避**：`..., ヒットで Q → 31` → Monarchの**Pardon**発動（K消費）→ 直前 Q を削除 → **BJ≤21**に戻る
9. **APボーナス**：同ラウンド内で**BJ=21**到達 → AP+1（初回のみ）
10. **マナ獲得**：ラウンドスコアが `quota/5`（=240）超 → マナ+1

---

## 12) 既知の技術メモ / 実装リスク（MVP）

- **オーバーレイ中ボタン無効化**：制御が必要（現Canvasは押せてしまう版が混在）。
- **Dual-Suitのカウント**：同一カードの二重カウントを避ける（実装は per-card set で）。
- **New Game**：5R後の**完全リセット**（デッキ・スコア・ラウンド）。
- **変更の永続**：ConvertでA化したカードの永続性（現仕様は“焼き付く”）を明記。将来は一時/永続を分離予定。

---

## 13) ロードマップ（Post-MVP）

- **Split**（並列解決＋結果サマリ表示）
- **Bias系列**（スート寄せ・連番寄せ）とワイルドトークン上限
- **Relic システム**（AP上限拡張、影/ワイルドトークン拡張 等）
- **ボス★条件**（単発800点以上で星）
- **シード固定**（再現可能な検証用）

---

## 14) 用語

- **Phantom**：BJ合計に数えない。役判定には使える。
- **Dual-Suit**：Flush判定用の“追加スート”。同一カードで同じスートは1回のみカウント。
- **Peek/Stack/Pardon**：各キャラ固有のマナアクティブ。

---

### 付録A：擬似コード（抜粋）

```pseudo
bestBJTotal(cards):
  sums = {0}
  for c in cards:
    opts = valueOptions(c) // A:[1,11], J:[10,11], 6:[6,9], face→A: [1,11], phantom:[0]
    next = {}
    for s in sums:
      for v in opts:
        next.add(s+v)
    sums = next
  best = max(s in sums where s<=21) else 0, busted = best==0
  return {total:best, busted}

evaluateRole(cards):
  ranks = sort(map(RANK_VAL[rank]))
  suitCounts = per-card set count of suit and dualSuit
  flushSuit = any suit with count>=5 else null
  straightHigh = hasStraight(unique(ranks)) with wheel
  if flushSuit:
    ranksInFlush = ranks of cards whose suit==flushSuit or dualSuit==flushSuit
    if hasStraight(ranksInFlush):
      if contains {10,11,12,13,14}: return ROYAL
      else return STRAIGHT_FLUSH
  // multiples
  counts = histogram(ranks).values sorted desc
  if counts[0]==4: return FOUR
  if counts[0]==3 and 2 in counts: return FULL
  if flushSuit: return FLUSH
  if straightHigh: return STRAIGHT
  if counts[0]==3: return THREE
  if number of 2 in counts >=2: return TWO_PAIR
  if number of 2 in counts ==1: return PAIR
  return HIGH
```

---

**この文書は Canvas MVP（ID: Canvas BJ×Poker – AP/Mana MVP）と整合**しています。実装差異が出た場合は、このGDDを優先し、必要な修正点をコメントで列挙してください。

