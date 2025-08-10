# ゲームリソース設計書

## 1. データモデル

### 1.1 Card（カード）
```typescript
interface Card {
  rank: 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
  suit: '♠' | '♥' | '♦' | '♣';
  phantom: boolean;                    // BJ合計から除外（役判定には利用可）
  dualSuit: '♠' | '♥' | '♦' | '♣' | null;  // 追加スート（Flush用）
  lastModified: number;                // UIハイライト用タイムスタンプ
  id: string;                          // 一意識別子（複製対応）
  
  // 裏面情報（イカサマ用）
  backDesign: CardBackDesign;          // 裏面デザイン
  marked: boolean;                     // マーキング済みフラグ
  markType: CardMarkType | null;       // マーキングの種類
  markVisible: boolean;                // マーキングが見える状態か
}

interface CardBackDesign {
  pattern: 'standard' | 'royal' | 'shadow' | 'mystic';  // 裏面パターン
  color: string;                       // 基本色
  wornLevel: number;                   // 摩耗度（0-100）
  uniqueId: string;                    // 個体識別（同じカードを追跡）
}

type CardMarkType = 
  | 'EDGE_MARK'        // エッジマーキング（側面に印）
  | 'BEND_MARK'        // 折り目マーキング
  | 'SCRATCH_MARK'     // 傷マーキング
  | 'INK_MARK'         // インクマーキング（特殊インク）
  | 'TEXTURE_MARK'     // 質感マーキング（触って分かる）
  | 'PATTERN_MARK';    // パターン配置（裏面の微妙な違い）
```

### 1.2 GameState（ゲーム状態）
```typescript
interface GameState {
  // カード管理
  deck: Card[];                        // 山札
  discard: Card[];                     // 捨て札
  hand: Card[];                        // 手札
  lastDrawIndex: number;               // 直近カードのhandインデックス
  
  // ラウンド管理
  round: number;                       // 現在ラウンド（1〜5）
  roundsMax: number;                   // 最大ラウンド数（5）
  quota: number;                       // ノルマスコア（1200）
  totalScore: number;                  // 合計スコア
  roundScore: number;                  // 現在ラウンドのスコア
  
  // リソース
  AP: number;                          // 行動ポイント（初期3、上限6）
  APMax: number;                       // AP上限
  mana: number;                        // マナ（非負整数）
  
  // キャラクター
  character: CharacterType;            // 選択中のキャラクター
  
  // UI状態
  overlay: OverlayType | null;         // オーバーレイ表示状態
  peekCards: Card[];                   // Peek表示用カード
  stackCards: StackCard[];             // Stack選択用カード
  
  // ボーナス管理
  bonusGranted: BonusFlags;            // 取得済みボーナスフラグ
  
  // メッセージ
  message: string;                     // システムメッセージ
  
  // ゲーム状態
  gamePhase: GamePhase;                // ゲームフェーズ
  isGameOver: boolean;                 // ゲーム終了フラグ
  isVictory: boolean;                  // 勝利フラグ
}
```

### 1.3 補助型定義
```typescript
type CharacterType = 'Seer' | 'Rigger' | 'Monarch';
type OverlayType = 'peek' | 'stack' | 'characterSelect';
type GamePhase = 'menu' | 'playing' | 'roundEnd' | 'gameOver';

interface StackCard {
  card: Card;
  index: number;
  selected: boolean;
  order: number;                       // 選択順（1番目、2番目）
}

interface BonusFlags {
  bj21: boolean;                       // BJ=21達成ボーナス取得済み
  role8: boolean;                      // 役点≥8ボーナス取得済み
}
```

## 2. 定数・設定値

### 2.1 ゲーム設定
```typescript
const GameConfig = {
  // 画面設定
  SCREEN_WIDTH: 1100,
  SCREEN_HEIGHT: 720,
  
  // ラウンド設定
  MAX_ROUNDS: 5,
  QUOTA_NORMAL: 1200,
  QUOTA_PER_ROUND: 240,                // ノルマ/5
  
  // リソース設定
  AP_INITIAL: 3,
  AP_MAX: 6,
  AP_BONUS_BJ21: 1,
  AP_BONUS_ROLE8: 1,
  
  // マナ獲得条件
  MANA_BJ_20_21: 1,
  MANA_ROLE_8_PLUS: 1,
  MANA_LOW_CARDS_21: 1,                // A〜5のみで21
  MANA_EXCEED_QUOTA: 1,                // ラウンドスコア > ノルマ/5
  
  // カード設定
  BLACKJACK_TARGET: 21,
  BLACKJACK_BUST: 22,
};
```

### 2.2 カード値定義
```typescript
const CardValues = {
  // ブラックジャック値（複数値可能）
  BJ_VALUES: {
    'A': [1, 11],
    '2': [2],
    '3': [3],
    '4': [4],
    '5': [5],
    '6': [6, 9],                       // 特殊：6/9の二重値
    '7': [7],
    '8': [8],
    '9': [9],
    '10': [10],
    'J': [10, 11],                     // 特殊：10/11の二重値
    'Q': [10],
    'K': [10],
  },
  
  // ポーカー役判定用ランク値
  POKER_RANKS: {
    '2': 2,
    '3': 3,
    '4': 4,
    '5': 5,
    '6': 6,
    '7': 7,
    '8': 8,
    '9': 9,
    '10': 10,
    'J': 11,
    'Q': 12,
    'K': 13,
    'A': 14,                           // エース高
  },
};
```

### 2.3 ポーカー役定義
```typescript
enum PokerHand {
  HIGH = 1,
  PAIR = 2,
  TWO_PAIR = 3,
  THREE_OF_A_KIND = 5,
  STRAIGHT = 8,
  FLUSH = 8,
  FULL_HOUSE = 12,
  FOUR_OF_A_KIND = 20,
  STRAIGHT_FLUSH = 40,
  ROYAL_FLUSH = 50,
}

const PokerHandNames = {
  [PokerHand.HIGH]: 'High Card',
  [PokerHand.PAIR]: 'One Pair',
  [PokerHand.TWO_PAIR]: 'Two Pair',
  [PokerHand.THREE_OF_A_KIND]: 'Three of a Kind',
  [PokerHand.STRAIGHT]: 'Straight',
  [PokerHand.FLUSH]: 'Flush',
  [PokerHand.FULL_HOUSE]: 'Full House',
  [PokerHand.FOUR_OF_A_KIND]: 'Four of a Kind',
  [PokerHand.STRAIGHT_FLUSH]: 'Straight Flush',
  [PokerHand.ROYAL_FLUSH]: 'Royal Flush',
};
```

## 3. アクション定義

### 3.1 プレイヤーアクション（AP消費）
```typescript
enum PlayerAction {
  DRAW = 'draw',                       // 1AP: カードを1枚引く
  PHANTOM = 'phantom',                 // 1AP: 直近カードをPhantom化
  DUAL_SUIT = 'dualSuit',             // 1AP: 直近カードに二重スート付与
  CONVERT_FACE_TO_ACE = 'convertFaceToAce', // 1AP: 10/J/Q/K→A変換
  COPY_DRAW = 'copyDraw',             // 1AP: 直近カードを複製
  STAND = 'stand',                     // 0AP: ラウンド終了
}

const ActionCosts = {
  [PlayerAction.DRAW]: 1,
  [PlayerAction.PHANTOM]: 1,
  [PlayerAction.DUAL_SUIT]: 1,
  [PlayerAction.CONVERT_FACE_TO_ACE]: 1,
  [PlayerAction.COPY_DRAW]: 1,
  [PlayerAction.STAND]: 0,
};
```

### 3.2 キャラクターアビリティ（マナ消費）
```typescript
enum CharacterAbility {
  // Seer
  PEEK = 'peek',                       // 1マナ: 山札上3枚を見て1枚をボトムへ
  
  // Rigger
  STACK = 'stack',                     // 2マナ: 山札上5枚から2枚をトップ固定
  
  // Monarch
  ROYAL_PARDON = 'royalPardon',       // 2マナ: 直前カードを削除（K消費）
}

const AbilityCosts = {
  [CharacterAbility.PEEK]: 1,
  [CharacterAbility.STACK]: 2,
  [CharacterAbility.ROYAL_PARDON]: 2,
};
```

## 4. UI要素

### 4.1 レイアウト領域
```typescript
const UILayout = {
  // メインエリア
  HUD: {
    x: 0,
    y: 0,
    width: 1100,
    height: 80,
  },
  
  HAND_AREA: {
    x: 50,
    y: 100,
    width: 700,
    height: 400,
  },
  
  ACTION_BUTTONS: {
    x: 50,
    y: 520,
    width: 700,
    height: 180,
  },
  
  CHARACTER_PANEL: {
    x: 800,
    y: 100,
    width: 250,
    height: 600,
  },
  
  // カード表示
  CARD: {
    width: 80,
    height: 120,
    spacing: 10,
  },
};
```

### 4.2 色定義
```typescript
const Colors = {
  // 背景
  BACKGROUND: '#2c3e50',
  PANEL_BG: '#34495e',
  
  // カード
  CARD_BG: '#ffffff',
  CARD_BORDER: '#2c3e50',
  CARD_PHANTOM: '#a0a0a0',
  CARD_HIGHLIGHT: '#f1c40f',
  
  // スート
  SUIT_RED: '#e74c3c',
  SUIT_BLACK: '#2c3e50',
  
  // UI
  BUTTON_NORMAL: '#3498db',
  BUTTON_HOVER: '#2980b9',
  BUTTON_DISABLED: '#7f8c8d',
  BUTTON_ACTIVE: '#27ae60',
  
  // テキスト
  TEXT_PRIMARY: '#ffffff',
  TEXT_SECONDARY: '#bdc3c7',
  TEXT_SUCCESS: '#27ae60',
  TEXT_WARNING: '#f39c12',
  TEXT_DANGER: '#e74c3c',
};
```

## 5. アセット要件

### 5.1 フォント
```typescript
const Fonts = {
  MAIN: {
    family: 'Arial, sans-serif',
    sizes: {
      small: 14,
      normal: 18,
      large: 24,
      title: 32,
    },
  },
  
  CARD: {
    family: 'Georgia, serif',
    sizes: {
      rank: 28,
      suit: 32,
      value: 14,
    },
  },
};
```

### 5.2 サウンド（将来実装）
```typescript
const Sounds = {
  // カードアクション
  DRAW_CARD: 'draw_card.mp3',
  FLIP_CARD: 'flip_card.mp3',
  SHUFFLE: 'shuffle.mp3',
  
  // ゲームイベント
  BONUS_ACQUIRED: 'bonus.mp3',
  ROUND_END: 'round_end.mp3',
  VICTORY: 'victory.mp3',
  DEFEAT: 'defeat.mp3',
  
  // UI
  BUTTON_CLICK: 'click.mp3',
  BUTTON_HOVER: 'hover.mp3',
};
```

## 6. クラス構成

### 6.1 コアクラス
- `Game`: メインゲームクラス（Phaser.Scene継承）
- `GameState`: ゲーム状態管理
- `Card`: カードエンティティ
- `Deck`: デッキ管理（シャッフル、ドロー）
- `Hand`: 手札管理

### 6.2 システムクラス
- `BlackjackCalculator`: BJ合計計算
- `PokerEvaluator`: ポーカー役判定
- `ScoreCalculator`: スコア計算
- `ResourceManager`: AP/マナ管理
- `BonusChecker`: ボーナス条件判定

### 6.3 キャラクタークラス
- `Character`: 基底クラス
- `Seer`: 覗きキャラクター
- `Rigger`: 積み込みキャラクター
- `Monarch`: 王の赦免キャラクター

### 6.4 UIクラス
- `CardRenderer`: カード描画
- `HUD`: ステータス表示
- `ActionPanel`: アクションボタン管理
- `CharacterPanel`: キャラクター選択・アビリティ
- `OverlayManager`: オーバーレイ表示管理

### 6.5 ユーティリティ
- `ArrayUtils`: 配列操作ヘルパー
- `CardUtils`: カード関連ユーティリティ
- `AnimationHelper`: アニメーション管理