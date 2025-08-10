import { Card } from '../models/Card';
import { Deck } from '../models/Deck';
import { BlackjackCalculator } from './BlackjackCalculator';
import { PokerEvaluator } from './PokerEvaluator';
import { GamePhase, PlayerStats, JobType, Relic } from '../types';

export interface GameConfig {
  targetScore: number;
  roundLimit: number;
  job: JobType;
  startingAP: number;
  startingMana: number;
  stage: number;
  act: number;
}

export interface RoundState {
  hand: Card[];
  deck: Deck;
  bjTotal: number;
  pokerHand: string;
  multiplier: number;
  score: number;
  isBust: boolean;
  isStanding: boolean;
}

export class GameState {
  // ゲーム全体の設定
  private config: GameConfig;
  
  // プレイヤーステータス
  private playerStats: PlayerStats;
  
  // 現在のラウンド状態
  private currentRound: number;
  private roundState: RoundState;
  
  // ゲームフェーズ
  private phase: GamePhase;
  
  // 累計スコア
  private totalScore: number;
  
  // レリック
  private relics: Relic[];
  
  // アクション履歴
  private actionHistory: string[];

  constructor(config: GameConfig) {
    this.config = config;
    this.currentRound = 1;
    this.totalScore = 0;
    this.phase = 'SETUP';
    this.relics = [];
    this.actionHistory = [];
    
    // プレイヤーステータス初期化
    this.playerStats = {
      level: 1,
      xp: 0,
      xpToNext: 100,
      coins: 0,
      maxAP: config.startingAP,
      currentAP: config.startingAP,
      maxMana: config.startingMana,
      currentMana: config.startingMana
    };
    
    // ラウンド状態初期化
    this.roundState = this.createNewRoundState();
  }

  // 新しいラウンド状態を作成
  private createNewRoundState(): RoundState {
    const deck = Deck.createStandardDeck();
    deck.shuffle();
    
    return {
      hand: [],
      deck: deck,
      bjTotal: 0,
      pokerHand: 'high_card',
      multiplier: 1,
      score: 0,
      isBust: false,
      isStanding: false
    };
  }

  // ゲーム開始
  startGame(): void {
    this.phase = 'SETUP';
    this.startNewRound();
  }

  // 新しいラウンド開始
  startNewRound(): void {
    if (this.currentRound > this.config.roundLimit) {
      this.endGame(true);
      return;
    }
    
    this.roundState = this.createNewRoundState();
    this.playerStats.currentAP = this.playerStats.maxAP;
    this.phase = 'PLAYER_TURN';
    
    // レリックの「ラウンド開始」トリガー
    this.triggerRelics('ROUND_START');
    
    // 初期手札を2枚引く
    this.drawCards(2);
    
    this.actionHistory.push(`Round ${this.currentRound} started`);
  }

  // カードを引く
  drawCards(count: number = 1): Card[] {
    if (this.phase !== 'PLAYER_TURN' || this.roundState.isStanding) {
      return [];
    }
    
    const drawnCards = this.roundState.deck.draw(count);
    this.roundState.hand.push(...drawnCards);
    
    this.updateHandEvaluation();
    
    // レリックの「カード引き」トリガー
    this.triggerRelics('ON_DRAW');
    
    this.actionHistory.push(`Drew ${count} card(s)`);
    
    return drawnCards;
  }

  // 手札の評価を更新
  private updateHandEvaluation(): void {
    const { hand } = this.roundState;
    
    // ブラックジャック計算
    this.roundState.bjTotal = BlackjackCalculator.calculateTotal(hand);
    this.roundState.isBust = BlackjackCalculator.isBust(hand);
    
    // ポーカー役判定
    const pokerEval = PokerEvaluator.evaluateHand(hand);
    this.roundState.pokerHand = pokerEval.description;
    this.roundState.multiplier = pokerEval.multiplier;
    
    // スコア計算
    this.roundState.score = PokerEvaluator.calculateScore(hand, this.roundState.bjTotal);
    
    // バストした場合
    if (this.roundState.isBust) {
      this.triggerRelics('ON_BUST');
      this.endRound();
    }
  }

  // スタンド（カードを引くのをやめる）
  stand(): void {
    if (this.phase !== 'PLAYER_TURN' || this.roundState.isStanding) {
      return;
    }
    
    this.roundState.isStanding = true;
    this.triggerRelics('ON_STAND');
    this.actionHistory.push('Stand');
    
    this.endRound();
  }

  // ファントムカードを追加
  addPhantomCard(): boolean {
    if (this.phase !== 'PLAYER_TURN' || this.playerStats.currentAP < 1) {
      return false;
    }
    
    // ランダムなファントムカード生成
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
    const suits = ['♠', '♥', '♦', '♣'] as const;
    const rank = ranks[Math.floor(Math.random() * ranks.length)];
    const suit = suits[Math.floor(Math.random() * suits.length)];
    
    const phantomCard = new Card(rank, suit, { phantom: true });
    this.roundState.hand.push(phantomCard);
    
    this.playerStats.currentAP -= 1;
    this.updateHandEvaluation();
    this.actionHistory.push('Added phantom card');
    
    return true;
  }

  // デュアルスーツカードを作成
  createDualSuitCard(cardIndex: number, secondSuit: '♠' | '♥' | '♦' | '♣'): boolean {
    if (this.phase !== 'PLAYER_TURN' || this.playerStats.currentAP < 1) {
      return false;
    }
    
    const card = this.roundState.hand[cardIndex];
    if (!card || card.suit === secondSuit) {
      return false;
    }
    
    card.dualSuit = secondSuit;
    this.playerStats.currentAP -= 1;
    this.updateHandEvaluation();
    this.actionHistory.push(`Made ${card.toString()} dual-suit`);
    
    return true;
  }

  // ラウンド終了
  private endRound(): void {
    this.phase = 'EVALUATION';
    
    const isWin = this.roundState.score >= this.config.targetScore;
    
    if (isWin) {
      this.totalScore += this.roundState.score;
      this.triggerRelics('ON_WIN');
    } else {
      this.triggerRelics('ON_LOSE');
    }
    
    // レリックの「ラウンド終了」トリガー
    this.triggerRelics('ROUND_END');
    
    this.phase = 'RESULT';
    this.actionHistory.push(`Round ${this.currentRound} ended. Score: ${this.roundState.score}`);
  }

  // 次のラウンドへ
  nextRound(): void {
    if (this.phase !== 'RESULT') {
      return;
    }
    
    this.currentRound++;
    
    if (this.currentRound > this.config.roundLimit) {
      this.endGame(this.totalScore >= this.config.targetScore);
    } else {
      this.startNewRound();
    }
  }

  // ゲーム終了
  private endGame(victory: boolean): void {
    this.phase = 'GAME_OVER';
    this.actionHistory.push(`Game ended. Victory: ${victory}, Total Score: ${this.totalScore}`);
  }

  // レリックのトリガー
  private triggerRelics(trigger: string): void {
    for (const relic of this.relics) {
      if (relic.trigger === trigger) {
        relic.effect();
      }
    }
  }

  // APを消費
  consumeAP(amount: number): boolean {
    if (this.playerStats.currentAP >= amount) {
      this.playerStats.currentAP -= amount;
      return true;
    }
    return false;
  }

  // マナを消費
  consumeMana(amount: number): boolean {
    if (this.playerStats.currentMana >= amount) {
      this.playerStats.currentMana -= amount;
      return true;
    }
    return false;
  }

  // レリックを追加
  addRelic(relic: Relic): void {
    this.relics.push(relic);
    if (relic.passive) {
      relic.effect();
    }
  }

  // ゲッター
  getConfig(): GameConfig {
    return { ...this.config };
  }

  getPlayerStats(): PlayerStats {
    return { ...this.playerStats };
  }

  getRoundState(): RoundState {
    return {
      ...this.roundState,
      hand: [...this.roundState.hand]
    };
  }

  getPhase(): GamePhase {
    return this.phase;
  }

  getCurrentRound(): number {
    return this.currentRound;
  }

  getTotalScore(): number {
    return this.totalScore;
  }

  getRelics(): Relic[] {
    return [...this.relics];
  }

  getActionHistory(): string[] {
    return [...this.actionHistory];
  }

  isGameOver(): boolean {
    return this.phase === 'GAME_OVER';
  }

  canDraw(): boolean {
    return this.phase === 'PLAYER_TURN' && 
           !this.roundState.isStanding && 
           !this.roundState.isBust &&
           this.playerStats.currentAP > 0;
  }

  canStand(): boolean {
    return this.phase === 'PLAYER_TURN' && 
           !this.roundState.isStanding && 
           !this.roundState.isBust;
  }
}