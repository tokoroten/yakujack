# クラス設計書

## 1. クラス図概要

```
┌─────────────────────────────────────────────────────────┐
│                      Game (Phaser.Scene)                 │
├─────────────────────────────────────────────────────────┤
│ - gameState: GameStateManager                           │
│ - deck: DeckManager                                     │
│ - hand: HandManager                                     │
│ - scoreSystem: ScoreSystem                              │
│ - resourceManager: ResourceManager                      │
│ - characterManager: CharacterManager                    │
│ - uiManager: UIManager                                  │
│ - roundManager: RoundManager                            │
├─────────────────────────────────────────────────────────┤
│ + create(): void                                        │
│ + update(): void                                        │
│ + handleAction(action: PlayerAction): void              │
└─────────────────────────────────────────────────────────┘
```

## 2. 詳細クラス設計

### 2.1 カード関連クラス

```typescript
// Card.ts
class Card {
  id: string;
  rank: CardRank;
  suit: CardSuit;
  phantom: boolean = false;
  dualSuit: CardSuit | null = null;
  lastModified: number = 0;
  
  constructor(rank: CardRank, suit: CardSuit);
  clone(): Card;
  getBlackjackValues(): number[];
  getPokerRank(): number;
  makePhantom(): void;
  addDualSuit(suit: CardSuit): void;
  convertToAce(): boolean;
}

// DeckManager.ts
class DeckManager {
  private deck: Card[] = [];
  private discard: Card[] = [];
  
  initialize(): void;
  shuffle(): void;
  draw(): Card | null;
  addToDiscard(card: Card): void;
  reshuffle(): void;
  peekTop(count: number): Card[];
  moveToBottom(card: Card): void;
  stackTop(cards: Card[]): void;
  getRemainingCount(): number;
}

// HandManager.ts
class HandManager {
  private cards: Card[] = [];
  private lastDrawIndex: number = -1;
  
  addCard(card: Card): void;
  removeCard(index: number): Card | null;
  getLastDrawnCard(): Card | null;
  getAllCards(): Card[];
  clear(): void;
  getCardCount(): number;
  hasKing(): boolean;
}
```

### 2.2 スコア計算クラス

```typescript
// BlackjackCalculator.ts
class BlackjackCalculator {
  static calculate(cards: Card[]): BlackjackResult;
  private static generateValueCombinations(cards: Card[]): number[][];
  private static findBestTotal(combinations: number[][]): number;
}

interface BlackjackResult {
  total: number;
  isBust: boolean;
  isPerfect21: boolean;
  isLowCards21: boolean;  // A〜5のみで21
}

// PokerEvaluator.ts
class PokerEvaluator {
  static evaluate(cards: Card[]): PokerResult;
  private static getBest5Cards(cards: Card[]): Card[];
  private static checkRoyalFlush(cards: Card[]): boolean;
  private static checkStraightFlush(cards: Card[]): boolean;
  private static checkFourOfAKind(cards: Card[]): boolean;
  private static checkFullHouse(cards: Card[]): boolean;
  private static checkFlush(cards: Card[]): boolean;
  private static checkStraight(cards: Card[]): boolean;
  private static checkThreeOfAKind(cards: Card[]): boolean;
  private static checkTwoPair(cards: Card[]): boolean;
  private static checkPair(cards: Card[]): boolean;
}

interface PokerResult {
  hand: PokerHand;
  handName: string;
  score: number;
  cards: Card[];  // 役を構成する5枚
}

// ScoreSystem.ts
class ScoreSystem {
  calculateRoundScore(bjResult: BlackjackResult, pokerResult: PokerResult): number;
  getTotalScore(): number;
  addToTotal(score: number): void;
  resetTotal(): void;
  isQuotaMet(quota: number): boolean;
}
```

### 2.3 リソース管理クラス

```typescript
// ResourceManager.ts
class ResourceManager {
  private ap: number;
  private apMax: number;
  private mana: number;
  private bonusFlags: BonusFlags;
  
  initializeRound(): void;
  consumeAP(amount: number): boolean;
  addAP(amount: number): void;
  consumeMana(amount: number): boolean;
  addMana(amount: number): void;
  checkAndGrantBonuses(bjResult: BlackjackResult, pokerResult: PokerResult): void;
  calculateManaRewards(roundScore: number, bjResult: BlackjackResult, pokerResult: PokerResult): number;
  canPerformAction(action: PlayerAction): boolean;
  canUseAbility(ability: CharacterAbility): boolean;
}
```

### 2.4 キャラクター関連クラス

```typescript
// Character.ts (基底クラス)
abstract class Character {
  protected name: string;
  protected abilities: CharacterAbility[];
  
  abstract useAbility(ability: CharacterAbility, gameContext: GameContext): boolean;
  getAbilities(): CharacterAbility[];
  getName(): string;
}

// Seer.ts
class Seer extends Character {
  peek(deck: DeckManager): PeekResult;
}

// Rigger.ts
class Rigger extends Character {
  stack(deck: DeckManager): StackResult;
}

// Monarch.ts
class Monarch extends Character {
  royalPardon(hand: HandManager): boolean;
}

// CharacterManager.ts
class CharacterManager {
  private currentCharacter: Character;
  private characters: Map<CharacterType, Character>;
  
  selectCharacter(type: CharacterType): void;
  useCurrentAbility(ability: CharacterAbility, context: GameContext): boolean;
  getCurrentCharacter(): Character;
}
```

### 2.5 UI管理クラス

```typescript
// UIManager.ts
class UIManager {
  private scene: Phaser.Scene;
  private hud: HUD;
  private cardDisplay: CardDisplay;
  private actionPanel: ActionPanel;
  private characterPanel: CharacterPanel;
  private overlayManager: OverlayManager;
  
  initialize(scene: Phaser.Scene): void;
  updateHUD(state: GameState): void;
  displayCards(cards: Card[]): void;
  enableActions(actions: PlayerAction[]): void;
  showOverlay(type: OverlayType, data: any): void;
  hideOverlay(): void;
  showMessage(message: string, type: MessageType): void;
}

// HUD.ts
class HUD {
  private roundText: Phaser.GameObjects.Text;
  private apText: Phaser.GameObjects.Text;
  private manaText: Phaser.GameObjects.Text;
  private scoreText: Phaser.GameObjects.Text;
  private quotaText: Phaser.GameObjects.Text;
  
  update(state: GameState): void;
}

// CardDisplay.ts
class CardDisplay {
  private cardSprites: CardSprite[];
  
  displayHand(cards: Card[], lastDrawIndex: number): void;
  highlightCard(index: number): void;
  animateCardDraw(card: Card): void;
  animateCardRemoval(index: number): void;
}

// ActionPanel.ts
class ActionPanel {
  private buttons: Map<PlayerAction, Phaser.GameObjects.Rectangle>;
  
  createButtons(): void;
  enableButton(action: PlayerAction): void;
  disableButton(action: PlayerAction): void;
  setButtonHandler(action: PlayerAction, handler: Function): void;
}
```

### 2.6 ゲーム進行管理クラス

```typescript
// RoundManager.ts
class RoundManager {
  private currentRound: number = 1;
  private maxRounds: number = 5;
  
  startNewRound(): void;
  endCurrentRound(): RoundEndResult;
  isLastRound(): boolean;
  getCurrentRound(): number;
  checkVictoryCondition(totalScore: number, quota: number): boolean;
}

interface RoundEndResult {
  roundScore: number;
  manaEarned: number;
  bonusesEarned: string[];
  isGameOver: boolean;
  isVictory: boolean;
}

// GameStateManager.ts
class GameStateManager {
  private state: GameState;
  
  initialize(): void;
  getState(): GameState;
  updateState(updates: Partial<GameState>): void;
  setPhase(phase: GamePhase): void;
  reset(): void;
  save(): void;
  load(): void;
}
```

## 3. イベントフロー

### 3.1 ラウンド開始
```
1. RoundManager.startNewRound()
2. ResourceManager.initializeRound() (AP=3)
3. DeckManager.reshuffle() (必要に応じて)
4. UIManager.updateHUD()
5. ActionPanel.enableButtons()
```

### 3.2 カードドロー
```
1. Player clicks Draw button
2. ResourceManager.consumeAP(1)
3. DeckManager.draw()
4. HandManager.addCard()
5. BlackjackCalculator.calculate()
6. PokerEvaluator.evaluate()
7. ResourceManager.checkAndGrantBonuses()
8. UIManager.displayCards()
9. UIManager.updateHUD()
```

### 3.3 キャラクターアビリティ使用
```
1. Player clicks ability button
2. ResourceManager.consumeMana(cost)
3. CharacterManager.useCurrentAbility()
4. OverlayManager.show() (if needed)
5. Process ability effect
6. UIManager.updateHUD()
```

### 3.4 ラウンド終了
```
1. Player clicks Stand button
2. ScoreSystem.calculateRoundScore()
3. ResourceManager.calculateManaRewards()
4. RoundManager.endCurrentRound()
5. UIManager.showRoundResult()
6. Check victory/defeat condition
7. Proceed to next round or game over
```

## 4. データフロー

```
User Input → Game Controller → Action Validation → State Update → UI Update
                                        ↓
                              Resource Management
                                        ↓
                              Score Calculation
                                        ↓
                              Bonus Processing
```

## 5. エラーハンドリング

### 5.1 検証ポイント
- AP不足時のアクション制限
- マナ不足時のアビリティ制限
- 山札枯渇時のリシャッフル
- 不正なカード操作の防止
- UI操作の競合防止（オーバーレイ表示中）

### 5.2 エラー処理方針
- ユーザー操作エラー：メッセージ表示で通知
- システムエラー：ログ記録＋安全な状態への復帰
- データ不整合：前回の安定状態へロールバック