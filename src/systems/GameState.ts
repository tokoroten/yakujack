import { Card } from '../models/Card';
import { Deck } from '../models/Deck';
import { BlackjackCalculator } from './BlackjackCalculator';
import { PokerEvaluator } from './PokerEvaluator';
import { RelicManager } from './RelicManager';
import { GamePhase, PlayerStats, JobType } from '../types';
import { RelicContext } from '../types/RelicTypes';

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
  
  // レリック管理
  private relicManager: RelicManager;
  
  // アクション履歴
  private actionHistory: string[];

  constructor(config: GameConfig) {
    this.config = config;
    this.currentRound = 1;
    this.totalScore = 0;
    this.phase = 'SETUP';
    this.relicManager = new RelicManager();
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
    const relicResults = this.relicManager.triggerRelics('ROUND_START', {
      trigger: 'ROUND_START',
      gameState: this
    });
    
    // レリック効果を適用
    const merged = this.relicManager.mergeRelicEffects(relicResults);
    if (merged.addAP) {
      this.playerStats.currentAP += merged.addAP;
    }
    if (merged.addMana) {
      this.playerStats.currentMana += merged.addMana;
    }
    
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
    const relicResults = this.relicManager.triggerRelics('ON_DRAW', {
      trigger: 'ON_DRAW',
      gameState: this,
      cards: drawnCards,
      hand: this.roundState.hand
    });
    
    // レリック効果を適用
    const merged = this.relicManager.mergeRelicEffects(relicResults);
    if (merged.drawCards) {
      this.drawCards(merged.drawCards);
    }
    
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
    
    // 基本スコア計算
    let baseScore = PokerEvaluator.calculateScore(hand, this.roundState.bjTotal);
    
    // レリックの「スコア計算」トリガー
    const relicContext: RelicContext = {
      trigger: 'ON_SCORE_CALC',
      gameState: this,
      hand: hand,
      score: baseScore,
      multiplier: this.roundState.multiplier,
      pokerHand: pokerEval.hand
    };
    
    const relicResults = this.relicManager.triggerRelics('ON_SCORE_CALC', relicContext);
    const merged = this.relicManager.mergeRelicEffects(relicResults);
    
    // レリック効果をスコアに適用
    if (merged.modifiedScore) {
      baseScore *= merged.modifiedScore;
    }
    
    this.roundState.score = Math.floor(baseScore);
    
    // バストした場合
    if (this.roundState.isBust) {
      const relicResults = this.relicManager.triggerRelics('ON_BUST', {
        trigger: 'ON_BUST',
        gameState: this,
        hand: hand
      });
      
      const merged = this.relicManager.mergeRelicEffects(relicResults);
      
      // バストキャンセルのチェック
      if (!merged.preventAction) {
        this.endRound();
      } else {
        // バストを回避
        this.roundState.isBust = false;
        this.roundState.bjTotal = 21; // リセット
        this.updateHandEvaluation(); // 再評価
      }
    }
  }

  // スタンド（カードを引くのをやめる）
  stand(): void {
    if (this.phase !== 'PLAYER_TURN' || this.roundState.isStanding) {
      return;
    }
    
    this.roundState.isStanding = true;
    
    this.relicManager.triggerRelics('ON_STAND', {
      trigger: 'ON_STAND',
      gameState: this,
      hand: this.roundState.hand
    });
    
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
      this.relicManager.triggerRelics('ON_WIN', {
        trigger: 'ON_WIN',
        gameState: this,
        score: this.roundState.score
      });
    } else {
      this.relicManager.triggerRelics('ON_LOSE', {
        trigger: 'ON_LOSE',
        gameState: this
      });
    }
    
    // レリックの「ラウンド終了」トリガー
    this.relicManager.triggerRelics('ROUND_END', {
      trigger: 'ROUND_END',
      gameState: this
    });
    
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
  addRelicById(_relicId: string): void {
    // レリックファクトリーを使用して追加（後で実装）
    // const relic = createRelic(relicId);
    // if (relic) {
    //   this.relicManager.addRelic(relic);
    // }
  }

  // デッキ操作メソッド
  peekDeck(count: number): Card[] {
    return this.roundState.deck.peek(count);
  }

  rearrangeDeckTop(count: number, newOrder: number[]): void {
    this.roundState.deck.rearrangeTop(count, newOrder);
  }

  markRandomCards(count: number): void {
    const cards = this.roundState.deck.getAllCards();
    const unmarkedCards = cards.filter(card => !card.isMarked());
    
    // ランダムにカードを選んでマーク
    for (let i = 0; i < count && i < unmarkedCards.length; i++) {
      const randomIndex = Math.floor(Math.random() * unmarkedCards.length);
      const card = unmarkedCards.splice(randomIndex, 1)[0];
      card.mark('glow'); // デフォルトは光るマーク
    }
  }

  getDeckRemaining(): number {
    return this.roundState.deck.getRemaining();
  }

  getDiscardCount(): number {
    return this.roundState.deck.getDiscardCount();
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

  getRelics(): any[] {
    return this.relicManager.getRelicsInfo();
  }
  
  getRelicManager(): RelicManager {
    return this.relicManager;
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
           this.playerStats.currentAP >= 1;  // Drawには1AP必要
  }

  canStand(): boolean {
    return this.phase === 'PLAYER_TURN' && 
           !this.roundState.isStanding && 
           !this.roundState.isBust;
  }
}