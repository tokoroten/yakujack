# アウトゲームフロー設計書

## 概要
役掛け二十一（Yakujack）のアウトゲーム部分の画面遷移とシステム設計

### ゲームループ（シンプル構造）
1. **ラン開始**: タイトル→ジョブ選択→ステージ1へ
2. **基本進行**: 
   - ステージ1→ステージ2→ステージ3→ショップ（繰り返し）
   - 各ステージ後にリザルト→報酬選択
   - 3ステージごとに自動的にショップ
3. **ボス戦**: 9ステージ後にボス（Act終了）
4. **ラン終了**: 全3Act完了 or ゲームオーバー

## 画面遷移図

```
[タイトル画面]
    ↓
[ジョブ選択]
    ↓
[ステージ1] → [リザルト] → [報酬選択]
    ↓
[ステージ2] → [リザルト] → [報酬選択]
    ↓
[ステージ3] → [リザルト] → [報酬選択]
    ↓
[ショップ] （3ステージごとに自動挿入）
    ↓
[ステージ4] → ... （繰り返し）
    ↓
[ボスステージ] （9ステージ目）
    ↓
[Act完了] → 次Act or ラン終了
    ↓
[ラン終了画面]
    ↓
[タイトル画面]
```

## 1. タイトル画面

### 機能
- **NEW GAME**: 新規ラン開始
- **CONTINUE**: 中断セーブから再開
- **COLLECTION**: 実績・図鑑確認
- **SETTINGS**: ゲーム設定
- **QUIT**: ゲーム終了

### データ
```typescript
interface SaveData {
  totalRuns: number;          // 総プレイ回数
  bestScore: number;          // 最高スコア
  unlockedJobs: string[];     // 解放済みジョブ
  unlockedRelics: string[];   // 解放済みレリック
  achievements: Achievement[]; // 実績
}
```

## 2. ジョブ選択画面

### ジョブリスト
```typescript
interface Job {
  id: string;
  name: string;
  description: string;
  startingDeck: Card[];
  startingRelic: string;
  specialAbility: {
    name: string;
    manaCost: number;
    description: string;
  };
  unlockCondition?: string;
}

const jobs: Job[] = [
  {
    id: 'seer',
    name: 'Seer（予見者）',
    description: '山札を覗き、運命を操る',
    startingDeck: [], // 基本デッキ
    startingRelic: 'crystal_ball',
    specialAbility: {
      name: 'Peek',
      manaCost: 1,
      description: '山札の上から3枚を確認'
    }
  },
  {
    id: 'rigger',
    name: 'Rigger（仕掛人）',
    description: '山札を操作し、必勝の手を作る',
    startingDeck: [], // マーク付きカード含む
    startingRelic: 'marked_deck',
    specialAbility: {
      name: 'Stack',
      manaCost: 2,
      description: '山札の上3枚を並べ替える'
    }
  },
  {
    id: 'monarch',
    name: 'Monarch（君主）',
    description: '王の権威で規則を曲げる',
    startingDeck: [], // K多め
    startingRelic: 'royal_crown',
    specialAbility: {
      name: 'Pardon',
      manaCost: 2,
      description: 'バスト無効化（要：K）'
    }
  }
];
```

## 3. ステージ進行システム

### ステージ構成
```typescript
interface StageProgression {
  currentAct: number;      // 現在のAct (1-3)
  currentStage: number;    // 現在のステージ (1-9)
  stagesPerAct: number;    // Act毎のステージ数 (9)
  
  // ステージタイプの決定
  getStageType(stageNumber: number): StageType {
    if (stageNumber % 9 === 0) return 'BOSS';      // 9の倍数はボス
    if (stageNumber % 3 === 0) return 'SHOP';      // 3の倍数後にショップ
    if (stageNumber % 6 === 2) return 'ELITE';     // 2, 5, 8はエリート
    return 'BATTLE';                               // それ以外は通常バトル
  }
}

interface Stage {
  act: number;
  stage: number;
  type: 'BATTLE' | 'ELITE' | 'BOSS';
  targetScore: number;
  modifier?: StageModifier;
  rewards: {
    coins: number;
    xp: number;
    cardReward: boolean;
  };
}
```

### 進行パターン（各Act）
```
ステージ1: 通常バトル
ステージ2: エリートバトル
ステージ3: 通常バトル
→ ショップ（自動）
ステージ4: 通常バトル
ステージ5: エリートバトル
ステージ6: 通常バトル
→ ショップ（自動）
ステージ7: 通常バトル
ステージ8: エリートバトル
ステージ9: ボスバトル
→ Act終了
```

## 4. ステージタイプ詳細

### 通常バトル
```typescript
interface BattleStage {
  type: 'BATTLE';
  difficulty: 'NORMAL';
  targetScore: number;  // Act1: 500-800, Act2: 800-1200, Act3: 1200-1600
  rewards: {
    coins: 30-50;
    xp: 20;
    cardReward: true;  // 3枚から1枚選択
  };
}
```

### エリートバトル
```typescript
interface EliteStage {
  type: 'ELITE';
  difficulty: 'HARD';
  targetScore: number;  // 通常の1.5倍
  modifier: StageModifier;  // 特殊ルール付き
  rewards: {
    coins: 60-100;
    xp: 40;
    cardReward: true;
    relicReward: true;  // レリック確定
  };
}
```

### ボスバトル
```typescript
interface BossStage {
  type: 'BOSS';
  difficulty: 'BOSS';
  bossName: string;
  targetScore: number;  // Act1: 1000, Act2: 1500, Act3: 2000
  specialRule: string;  // ボス固有ルール
  rewards: {
    coins: 150;
    xp: 100;
    cardReward: true;
    relicReward: true;
    rareCardBonus: true;  // レアカード確定
  };
}
```

## 5. バトル準備画面

### 表示情報
- 選択中のジョブ
- 現在のデッキ構成
- 装備中のレリック一覧
- ステージ情報（目標スコア、特殊ルール）

### ステージ修飾子
```typescript
interface StageModifier {
  id: string;
  name: string;
  description: string;
  effect: {
    type: 'CARD_LIMIT' | 'NO_PHANTOM' | 'TIME_LIMIT' | 'SCORE_MULTIPLIER';
    value: any;
  };
}
```

## 6. リザルト画面

### 表示内容
```typescript
interface BattleResult {
  // スコア情報
  finalScore: number;
  targetScore: number;
  cleared: boolean;
  
  // 獲得報酬
  earnedCoins: number;
  earnedXP: number;
  bonusRewards: {
    perfectBonus: number;    // ノーミスボーナス
    speedBonus: number;      // 速度ボーナス
    comboBonus: number;      // コンボボーナス
  };
  
  // 統計
  statistics: {
    totalHands: number;      // 総ハンド数
    blackjacks: number;      // 21達成回数
    busts: number;          // バスト回数
    bestHand: {
      cards: Card[];
      score: number;
    };
  };
  
  // レベルアップ
  levelUp?: {
    newLevel: number;
    skillChoices: Skill[];
  };
}
```

### 報酬選択
- **カード報酬**: 3枚から1枚選択
- **レリック報酬**: エリート/ボス撃破時
- **スキルポイント**: レベルアップ時

### 画面遷移（バトル後）
1. スコア表示・報酬獲得
2. カード報酬選択（3枚から1枚）
3. レベルアップ時はスキル選択
4. 「続ける」で次のステージorショップへ

## 7. ショップ画面（3ステージごと）

### 商品カテゴリ
```typescript
interface ShopItem {
  id: string;
  category: 'CARD' | 'RELIC' | 'UPGRADE' | 'REMOVE';
  name: string;
  description: string;
  cost: number;
  stock: number; // -1 = 無限
}

interface Shop {
  items: ShopItem[];
  playerCoins: number;
  stageNumber: number;  // 何ステージ目のショップか
  refreshCost: 50;      // 商品更新コスト
}
```

### 購入可能アイテム
- **カード**: 50-150コイン（デッキに追加）
- **レリック**: 200-500コイン（永続効果）
- **アップグレード**: 100コイン（カード1枚強化）
- **カード除去**: 75コイン（デッキから1枚削除）

### ショップの流れ
1. 3ステージクリア後に自動的に表示
2. 獲得したコインで買い物
3. 「次へ進む」で次のステージへ
4. スキップも可能

## 8. イベントシステム（将来実装）

### イベントタイミング
- ランダムでバトルの代わりに発生（10%確率）
- 固定イベント（特定ステージ）

### イベント例
```typescript
interface GameEvent {
  id: string;
  title: string;
  description: string;
  choices: {
    text: string;
    cost?: { type: 'COINS' | 'HP'; amount: number };
    reward?: { type: 'CARD' | 'RELIC' | 'COINS'; value: any };
  }[];
}
```

## 9. イベント画面

### イベント構造
```typescript
interface GameEvent {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  choices: EventChoice[];
}

interface EventChoice {
  text: string;
  requirements?: {
    type: 'COINS' | 'CARD' | 'RELIC';
    value: string | number;
  };
  outcome: {
    type: 'REWARD' | 'PENALTY' | 'TRADE';
    effect: any;
  };
}
```

### イベント例
- **謎の商人**: カードを交換
- **泉**: コイン投入で報酬
- **賭博場**: ダブルオアナッシング
- **訓練場**: スキル習得

## 10. ラン終了画面

### 表示内容
```typescript
interface RunEndSummary {
  // ラン統計
  totalScore: number;
  stagesCleared: number;
  totalCoinsEarned: number;
  totalXPEarned: number;
  
  // アンロック
  newUnlocks: {
    jobs?: string[];
    cards?: string[];
    relics?: string[];
  };
  
  // 実績
  achievementsEarned: Achievement[];
  
  // メタ進行
  metaXPEarned: number;
  newMetaLevel?: number;
}
```

### 画面遷移
- ボス撃破またはゲームオーバー後に表示
- 「ホームへ戻る」でホーム画面へ
- 「もう一度」で同じジョブで再挑戦

## 11. 永続進行システム

### メタプログレッション
```typescript
interface MetaProgression {
  // アカウントレベル
  accountLevel: number;
  accountXP: number;
  
  // 解放要素
  unlockedContent: {
    jobs: string[];
    cards: string[];
    relics: string[];
    stages: string[];
  };
  
  // 永続強化
  permanentBuffs: {
    startingCoins: number;
    startingMana: number;
    cardSlots: number;
  };
  
  // 実績
  achievements: {
    id: string;
    name: string;
    description: string;
    progress: number;
    maxProgress: number;
    reward: any;
  }[];
}
```

## 12. セーブデータ構造

### ラン中セーブ
```typescript
interface RunSaveData {
  // 基本情報
  runId: string;
  startTime: Date;
  job: string;
  
  // 進行状況
  currentAct: number;
  currentStage: number;
  
  // プレイヤー状態
  level: number;
  xp: number;
  coins: number;
  
  // デッキ・レリック
  deck: Card[];
  relics: string[];
  
  // 統計
  statistics: {
    battlesWon: number;
    totalScore: number;
    totalCoins: number;
  };
}
```

## UI/UX設計指針

### 画面共通要素
- **ヘッダー**: コイン、レベル、設定ボタン
- **フッター**: ナビゲーション
- **トランジション**: フェード/スライド効果
- **BGM/SE**: 画面ごとに変化

### レスポンシブ対応
- 基準解像度: 1100x720
- 最小解像度: 800x600
- アスペクト比維持

### アクセシビリティ
- キーボード操作対応
- カラーブラインド対応
- テキストサイズ調整

## 実装優先度

1. **必須機能（MVP）**
   - タイトル画面
   - ジョブ選択
   - ステージ進行（1→2→3→ショップ→4...）
   - バトル（既存のLayoutTestScene）
   - リザルト画面・報酬選択
   - 3ステージごとのショップ
   - ボスバトル（9ステージ目）

2. **基本機能**
   - レベルアップ/スキル選択
   - カード報酬システム
   - レリック報酬
   - Act進行（Act 1→Act 2→Act 3）
   - ゲームオーバー処理

3. **拡張機能**
   - イベントシステム
   - セーブ/ロード
   - 実績システム
   - 永続アップグレード
   - 高難度モード