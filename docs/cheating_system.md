# イカサマシステム設計書

## 1. カード裏面を使ったイカサマ

### 1.1 マーキングシステム
```typescript
interface MarkingSystem {
  // マーキング作成
  markCard(card: Card, markType: CardMarkType): boolean;
  
  // マーキング読み取り
  readMark(card: Card, skill: MarkReadingSkill): MarkInfo | null;
  
  // マーキング検出（相手や審判による）
  detectMark(card: Card, detectionLevel: number): boolean;
  
  // マーキング除去
  removeMark(card: Card): void;
}

interface MarkInfo {
  rank?: string;        // 読み取れたランク
  suit?: string;        // 読み取れたスート
  confidence: number;   // 確信度（0-100）
  partial: boolean;     // 部分的な情報か
}

enum MarkReadingSkill {
  NOVICE = 1,      // 明確なマークのみ読める
  SKILLED = 2,     // 大体のマークを読める
  EXPERT = 3,      // 微細なマークも読める
  MASTER = 4       // 触感だけで読める
}
```

### 1.2 裏面パターン認識
```typescript
interface BackPatternRecognition {
  // カード個体の記憶
  memorizeCard(card: Card, info: MemorizedInfo): void;
  
  // 記憶からの認識
  recognizeCard(card: Card): MemorizedInfo | null;
  
  // パターンの差異検出
  findPatternDifference(cards: Card[]): PatternDifference[];
}

interface MemorizedInfo {
  cardId: string;
  rank: string;
  suit: string;
  memorizedAt: number;
  reliability: number;  // 記憶の信頼度
}

interface PatternDifference {
  card1: Card;
  card2: Card;
  differenceType: 'SUBTLE' | 'OBVIOUS' | 'MANUFACTURE';
  detectability: number;
}
```

## 2. イカサマ技術（Cheating Techniques）

### 2.1 基本的なイカサマ
```typescript
enum CheatingTechnique {
  // マーキング系
  MARKING = 'marking',                  // カードにマークを付ける
  MARK_READING = 'mark_reading',        // マークを読む
  
  // 操作系
  FALSE_SHUFFLE = 'false_shuffle',      // 偽シャッフル
  BOTTOM_DEAL = 'bottom_deal',          // ボトムディール
  SECOND_DEAL = 'second_deal',          // セカンドディール
  CARD_SWITCH = 'card_switch',          // カードすり替え
  
  // 観察系
  EDGE_SORTING = 'edge_sorting',        // エッジソーティング
  CARD_COUNTING = 'card_counting',      // カードカウンティング
  PATTERN_TRACKING = 'pattern_tracking', // パターン追跡
  
  // 協力系
  SIGNALING = 'signaling',              // シグナリング
  COLLUSION = 'collusion',              // 共謀
}

interface CheatAction {
  technique: CheatingTechnique;
  targetCard?: Card;
  successRate: number;      // 成功率
  detectionRisk: number;    // 発覚リスク（0-100）
  requiredSkill: number;    // 必要スキルレベル
  cost: CheatCost;
}

interface CheatCost {
  ap?: number;
  mana?: number;
  item?: string;           // 特殊アイテム必要
  condition?: string;      // 特定条件必要
}
```

### 2.2 高度なイカサマ（キャラクター専用）
```typescript
interface AdvancedCheating {
  // Trickster（新キャラクター案）
  SLEEVE_ACE: {
    description: '袖にエースを隠し持つ';
    effect: 'いつでもエースを手札に加えられる';
    limitation: '1ゲーム1回';
    detectionRisk: 80;
  };
  
  // Cardsharp（新キャラクター案）
  PERFECT_SHUFFLE: {
    description: '完璧なシャッフルで山札を制御';
    effect: '次の5枚の順番を把握';
    manaCost: 3;
    detectionRisk: 30;
  };
  
  // Hustler（新キャラクター案）
  COLD_DECK: {
    description: '仕込みデッキとすり替え';
    effect: '山札を有利な配列に変更';
    requirement: '特定の準備フェーズが必要';
    detectionRisk: 90;
  };
}
```

## 3. 発覚システム

### 3.1 発覚メカニクス
```typescript
interface DetectionSystem {
  suspicionLevel: number;           // 疑惑レベル（0-100）
  detectionThreshold: number;       // 発覚しきい値
  witnesses: WitnessType[];         // 目撃者
  evidence: Evidence[];             // 証拠
  
  // 疑惑レベル計算
  calculateSuspicion(action: CheatAction): number;
  
  // 発覚判定
  checkDetection(): DetectionResult;
  
  // ペナルティ
  applyPenalty(severity: PenaltySeverity): void;
}

enum WitnessType {
  DEALER = 'dealer',           // ディーラー（将来実装）
  OPPONENT = 'opponent',       // 対戦相手（PvP時）
  OBSERVER = 'observer',       // 観察者
  CAMERA = 'camera',          // 監視カメラ（高難易度）
}

interface Evidence {
  type: 'MARKED_CARD' | 'SUSPICIOUS_MOVE' | 'PATTERN' | 'WITNESS';
  strength: number;
  description: string;
}

enum PenaltySeverity {
  WARNING = 1,         // 警告
  PENALTY_POINTS = 2,  // 減点
  ROUND_LOSS = 3,      // ラウンド敗北
  GAME_OVER = 4,       // ゲーム終了
  BAN = 5              // 一時的な禁止（オンライン）
}
```

### 3.2 対抗策
```typescript
interface CounterMeasures {
  // カードチェック
  inspectDeck(): InspectionResult;
  
  // シャッフル検証
  verifyShufflle(): boolean;
  
  // マーク除去
  cleanCards(): void;
  
  // デッキ交換
  requestNewDeck(): boolean;
  
  // 監視強化
  increaseSurveillance(): void;
}

interface InspectionResult {
  markedCards: Card[];
  irregularities: string[];
  deckIntegrity: number;  // デッキの完全性（0-100）
}
```

## 4. イカサマキャラクター（将来実装）

### 4.1 Trickster（手品師）
```typescript
class Trickster extends Character {
  abilities = [
    {
      id: 'sleight_of_hand',
      name: '手品',
      description: 'カードを1枚別のカードと入れ替える',
      manaCost: 2,
      detectionRisk: 40
    },
    {
      id: 'misdirection',
      name: 'ミスディレクション',
      description: '次のイカサマの発覚リスクを半減',
      manaCost: 1,
      detectionRisk: 0
    },
    {
      id: 'quick_switch',
      name: 'クイックスイッチ',
      description: '手札のカード2枚の位置を入れ替える',
      apCost: 1,
      detectionRisk: 20
    }
  ];
}
```

### 4.2 Cardsharp（カードシャープ）
```typescript
class Cardsharp extends Character {
  abilities = [
    {
      id: 'marked_deck',
      name: 'マークドデッキ',
      description: 'ゲーム開始時、全カードに微細なマークを付ける',
      passive: true,
      detectionRisk: 60
    },
    {
      id: 'false_cut',
      name: 'フォルスカット',
      description: 'デッキの上下を入れ替えずにシャッフルしたふりをする',
      manaCost: 1,
      detectionRisk: 30
    },
    {
      id: 'card_mechanic',
      name: 'カードメカニック',
      description: '次の3枚のドローを任意の順番に並べ替える',
      manaCost: 3,
      detectionRisk: 50
    }
  ];
}
```

## 5. イカサマ対策アイテム（将来実装）

### 5.1 検出アイテム
```typescript
interface DetectionItems {
  UV_LIGHT: {
    name: 'UVライト',
    description: '特殊インクのマークを検出',
    cost: 100,
    uses: 'unlimited'
  };
  
  MARKED_CARD_DETECTOR: {
    name: 'マークカード検出器',
    description: 'マークされたカードを自動検出',
    cost: 500,
    uses: 5
  };
  
  SHUFFLE_TRACKER: {
    name: 'シャッフルトラッカー',
    description: 'シャッフルの正当性を検証',
    cost: 300,
    uses: 10
  };
}
```

### 5.2 防御アイテム
```typescript
interface DefenseItems {
  CLEAN_DECK: {
    name: 'クリーンデッキ',
    description: 'マーク不可能な特殊カード',
    cost: 200,
    duration: '1 game'
  };
  
  ANTI_CHEAT_SLEEVE: {
    name: 'アンチチートスリーブ',
    description: 'カードの裏面を統一',
    cost: 150,
    duration: '3 games'
  };
  
  SURVEILLANCE_CAMERA: {
    name: '監視カメラ',
    description: 'イカサマの発覚率を2倍にする',
    cost: 400,
    duration: '1 game'
  };
}
```

## 6. バランス調整

### 6.1 リスクとリワード
```typescript
const CheatBalance = {
  // リスク倍率
  RISK_MULTIPLIERS: {
    LOW_STAKES: 0.5,      // 低レートゲーム
    NORMAL: 1.0,          // 通常ゲーム
    HIGH_STAKES: 2.0,     // 高レートゲーム
    TOURNAMENT: 3.0       // トーナメント
  },
  
  // スキル影響
  SKILL_MODIFIERS: {
    SUCCESS_RATE_PER_LEVEL: 0.1,    // スキルレベルごとの成功率上昇
    DETECTION_REDUCE_PER_LEVEL: 0.05 // スキルレベルごとの発覚率減少
  },
  
  // ペナルティ倍率
  PENALTY_MULTIPLIERS: {
    FIRST_OFFENSE: 1.0,
    SECOND_OFFENSE: 2.0,
    REPEAT_OFFENDER: 5.0
  }
};
```

## 7. 実装優先度

### Phase 1（基本）
- [ ] カード裏面のデータ構造
- [ ] 基本的なマーキングシステム
- [ ] Seer/Rigger/Monarchの既存能力

### Phase 2（拡張）
- [ ] エッジソーティング
- [ ] カードカウンティング
- [ ] 発覚システムの基本実装

### Phase 3（高度）
- [ ] イカサマ専門キャラクター
- [ ] 高度なマーキング技術
- [ ] 対抗策システム

### Phase 4（PvP）
- [ ] 対人戦でのイカサマ
- [ ] 通報システム
- [ ] リプレイ検証