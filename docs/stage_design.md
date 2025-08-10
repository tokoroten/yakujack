# ステージ構成設計書

## 1. ステージ構成の概要

「役掛け二十一」のステージ構成は、ローグライトゲームとして**リプレイ性**と**段階的な難易度上昇**を重視します。

## 2. ゲームモード構成

### 2.1 基本構造
```typescript
interface GameMode {
  id: string;
  name: string;
  description: string;
  rounds: number;
  quota: number;
  unlockCondition?: UnlockCondition;
  modifiers?: StageModifier[];
  rewards?: Reward[];
}
```

### 2.2 モード定義
```typescript
const GameModes = {
  // チュートリアル
  TUTORIAL: {
    id: 'tutorial',
    name: 'チュートリアル',
    description: '基本ルールを学ぶ',
    rounds: 3,
    quota: 500,
    modifiers: [
      { type: 'STARTING_AP', value: 4 },      // AP+1でスタート
      { type: 'HINT_ENABLED', value: true },   // ヒント表示
    ]
  },
  
  // メインモード
  NORMAL: {
    id: 'normal',
    name: 'ノーマル',
    description: '標準的な5ラウンド戦',
    rounds: 5,
    quota: 1200,
  },
  
  HARD: {
    id: 'hard',
    name: 'ハード',
    description: '高いノルマに挑戦',
    rounds: 5,
    quota: 1800,
    unlockCondition: { type: 'CLEAR_NORMAL', count: 1 },
    modifiers: [
      { type: 'STARTING_AP', value: 2 },      // AP-1でスタート
    ]
  },
  
  EXPERT: {
    id: 'expert',
    name: 'エキスパート',
    description: '極限への挑戦',
    rounds: 5,
    quota: 2400,
    unlockCondition: { type: 'CLEAR_HARD', count: 3 },
    modifiers: [
      { type: 'NO_MANA_BONUS', value: true }, // マナボーナスなし
      { type: 'DECK_MODIFIER', value: 'NO_ACES' }, // Aなしデッキ
    ]
  },
  
  // 特殊モード
  ENDLESS: {
    id: 'endless',
    name: 'エンドレス',
    description: 'どこまで行けるか挑戦',
    rounds: -1,  // 無限
    quota: 0,    // ラウンドごとに増加
    unlockCondition: { type: 'TOTAL_SCORE', value: 10000 },
    modifiers: [
      { type: 'ESCALATING_QUOTA', value: 200 }, // ラウンドごと+200
    ]
  },
  
  DAILY: {
    id: 'daily',
    name: 'デイリーチャレンジ',
    description: '今日の特別ルール',
    rounds: 5,
    quota: 1500,
    modifiers: [], // 日替わりで設定
  }
};
```

## 3. ステージ内イベント

### 3.1 ラウンド間イベント
```typescript
interface RoundEvent {
  id: string;
  name: string;
  description: string;
  trigger: EventTrigger;
  effect: EventEffect;
  choices?: EventChoice[];
}

const RoundEvents = {
  // ボーナスイベント
  LUCKY_DRAW: {
    id: 'lucky_draw',
    name: 'ラッキードロー',
    description: '次のラウンドで最初の1枚が確定',
    trigger: { type: 'ROUND_END', condition: 'PERFECT_21' },
    effect: { type: 'GUARANTEE_FIRST_CARD', card: 'ACE' }
  },
  
  MANA_SURGE: {
    id: 'mana_surge',
    name: 'マナサージ',
    description: 'マナを追加獲得',
    trigger: { type: 'ROUND_END', condition: 'NO_BUST' },
    effect: { type: 'ADD_MANA', amount: 2 }
  },
  
  // 選択イベント
  DEVIL_DEAL: {
    id: 'devil_deal',
    name: '悪魔の取引',
    description: '強力な効果と引き換えにペナルティ',
    trigger: { type: 'ROUND_START', chance: 0.1 },
    choices: [
      {
        text: 'AP+2を得る（次ラウンドのノルマ+100）',
        effect: [
          { type: 'ADD_AP', amount: 2 },
          { type: 'MODIFY_QUOTA', amount: 100 }
        ]
      },
      {
        text: '全カードをPhantom化可能（マナ消費2倍）',
        effect: [
          { type: 'UNLOCK_ABILITY', ability: 'PHANTOM_ALL' },
          { type: 'MANA_COST_MULTIPLIER', value: 2 }
        ]
      },
      {
        text: '断る',
        effect: []
      }
    ]
  }
};
```

## 4. プログレッションシステム

### 4.1 アンロック要素
```typescript
interface Unlockable {
  id: string;
  type: 'CHARACTER' | 'MODE' | 'MODIFIER' | 'COSMETIC';
  name: string;
  requirement: UnlockRequirement;
  reward: any;
}

const Unlockables = [
  // キャラクター
  {
    id: 'unlock_seer',
    type: 'CHARACTER',
    name: 'Seer解放',
    requirement: { type: 'COMPLETE_TUTORIAL' },
    reward: { character: 'Seer' }
  },
  
  {
    id: 'unlock_rigger',
    type: 'CHARACTER',
    name: 'Rigger解放',
    requirement: { type: 'TOTAL_WINS', count: 3 },
    reward: { character: 'Rigger' }
  },
  
  {
    id: 'unlock_monarch',
    type: 'CHARACTER',
    name: 'Monarch解放',
    requirement: { type: 'SINGLE_ROUND_SCORE', value: 500 },
    reward: { character: 'Monarch' }
  },
  
  // 新キャラクター（将来実装）
  {
    id: 'unlock_dealer',
    type: 'CHARACTER',
    name: 'Dealer解放',
    requirement: { type: 'PERFECT_GAME' },  // ノーミスクリア
    reward: { character: 'Dealer' }
  }
];
```

### 4.2 実績システム
```typescript
interface Achievement {
  id: string;
  name: string;
  description: string;
  condition: AchievementCondition;
  points: number;
  hidden?: boolean;
}

const Achievements = [
  // 基本実績
  {
    id: 'first_win',
    name: '初勝利',
    description: 'ノーマルモードをクリア',
    condition: { type: 'CLEAR_MODE', mode: 'normal' },
    points: 10
  },
  
  // スコア実績
  {
    id: 'high_roller',
    name: 'ハイローラー',
    description: '1ラウンドで1000点獲得',
    condition: { type: 'ROUND_SCORE', value: 1000 },
    points: 50
  },
  
  // 役実績
  {
    id: 'royal_master',
    name: 'ロイヤルマスター',
    description: 'ロイヤルフラッシュを10回達成',
    condition: { type: 'HAND_COUNT', hand: 'ROYAL_FLUSH', count: 10 },
    points: 100
  },
  
  // 特殊実績
  {
    id: 'perfect_21',
    name: 'パーフェクト21',
    description: '5ラウンド全てで21を達成',
    condition: { type: 'ALL_ROUNDS_21' },
    points: 75
  },
  
  // 隠し実績
  {
    id: 'secret_combo',
    name: '???',
    description: '特定の組み合わせを発見',
    condition: { type: 'SECRET' },
    points: 200,
    hidden: true
  }
];
```

## 5. 難易度調整システム

### 5.1 動的難易度調整
```typescript
interface DifficultyAdjustment {
  triggerCondition: string;
  adjustment: DifficultyModifier;
}

const DynamicDifficulty = {
  // 連続失敗時の救済
  LOSING_STREAK: {
    triggerCondition: 'CONSECUTIVE_LOSSES >= 3',
    adjustment: {
      startingMana: +2,
      quotaReduction: 0.9,  // ノルマ10%減
      message: 'ビギナーボーナス発動！'
    }
  },
  
  // 連続成功時の挑戦
  WINNING_STREAK: {
    triggerCondition: 'CONSECUTIVE_WINS >= 5',
    adjustment: {
      quotaMultiplier: 1.2,  // ノルマ20%増
      bonusPoints: 100,      // クリア時ボーナス
      message: 'マスターチャレンジ！'
    }
  }
};
```

## 6. シーズンシステム（将来実装）

### 6.1 シーズン構成
```typescript
interface Season {
  id: string;
  name: string;
  duration: DateRange;
  theme: string;
  specialRules: SpecialRule[];
  rewards: SeasonReward[];
}

const Seasons = {
  SEASON_1: {
    id: 's1',
    name: '王家の祝祭',
    duration: { start: '2024-01-01', end: '2024-03-31' },
    theme: 'ROYAL',
    specialRules: [
      { type: 'INCREASED_ROYAL_CHANCE' },
      { type: 'KING_POWER_UP' }
    ],
    rewards: [
      { tier: 'BRONZE', requirement: 1000, reward: 'CARD_BACK_ROYAL' },
      { tier: 'SILVER', requirement: 5000, reward: 'CHARACTER_SKIN' },
      { tier: 'GOLD', requirement: 10000, reward: 'EXCLUSIVE_CHARACTER' }
    ]
  }
};
```

## 7. データ保存構造

### 7.1 プレイヤーデータ
```typescript
interface PlayerData {
  // 基本情報
  playerId: string;
  playerName: string;
  createdAt: Date;
  lastPlayed: Date;
  
  // 進行状況
  unlockedModes: string[];
  unlockedCharacters: string[];
  achievements: string[];
  
  // 統計
  stats: {
    totalGames: number;
    totalWins: number;
    totalScore: number;
    highScore: number;
    currentStreak: number;
    bestStreak: number;
    favoriteCharacter: string;
    
    // 詳細統計
    handStats: {
      [key in PokerHand]: number;
    };
    modeStats: {
      [modeId: string]: {
        played: number;
        won: number;
        bestScore: number;
      };
    };
  };
  
  // シーズン進行
  seasonProgress?: {
    seasonId: string;
    points: number;
    tier: string;
    claimedRewards: string[];
  };
}
```

### 7.2 ステージ設定ファイル
```typescript
// stages.json
{
  "version": "1.0.0",
  "modes": [...],
  "events": [...],
  "unlockables": [...],
  "achievements": [...],
  "seasons": [...]
}
```

## 8. バランス調整パラメータ

### 8.1 調整可能な値
```typescript
const BalanceConfig = {
  // スコア倍率
  SCORE_MULTIPLIERS: {
    TUTORIAL: 0.5,
    NORMAL: 1.0,
    HARD: 1.5,
    EXPERT: 2.0,
    ENDLESS: 1.0  // ラウンドごとに増加
  },
  
  // イベント発生率
  EVENT_CHANCES: {
    COMMON: 0.3,
    UNCOMMON: 0.15,
    RARE: 0.05,
    LEGENDARY: 0.01
  },
  
  // 報酬倍率
  REWARD_MULTIPLIERS: {
    FIRST_CLEAR: 2.0,
    PERFECT_CLEAR: 1.5,
    SPEED_CLEAR: 1.3
  }
};
```

## 9. 実装優先度

### Phase 1（MVP）
- [x] ノーマルモード（5ラウンド、ノルマ1200）
- [x] 基本3キャラクター
- [ ] 基本的な勝敗判定

### Phase 2（拡張）
- [ ] チュートリアルモード
- [ ] ハードモード
- [ ] アンロックシステム
- [ ] 基本実績

### Phase 3（エンドゲーム）
- [ ] エキスパートモード
- [ ] エンドレスモード
- [ ] デイリーチャレンジ
- [ ] ランキング

### Phase 4（シーズン）
- [ ] シーズンシステム
- [ ] 限定イベント
- [ ] 限定報酬
- [ ] コミュニティ目標