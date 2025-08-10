import { Card } from './Card';
import { CardRank, CardSuit, CardBackDesign } from '../types';

export class Deck {
  private cards: Card[];
  private discardPile: Card[];

  constructor() {
    this.cards = [];
    this.discardPile = [];
  }

  // 標準的な52枚のデッキを生成
  static createStandardDeck(backDesign: CardBackDesign = 'standard'): Deck {
    const deck = new Deck();
    const ranks: CardRank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const suits: CardSuit[] = ['♠', '♥', '♦', '♣'];

    for (const suit of suits) {
      for (const rank of ranks) {
        deck.cards.push(new Card(rank, suit, { backDesign, faceUp: false }));
      }
    }

    return deck;
  }

  // カスタムデッキを作成（ジョブ用など）
  static createCustomDeck(cards: Card[]): Deck {
    const deck = new Deck();
    deck.cards = cards.map(card => card.clone());
    return deck;
  }

  // デッキをシャッフル（Fisher-Yates）
  shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  // カードを引く
  draw(count: number = 1): Card[] {
    const drawnCards: Card[] = [];
    
    for (let i = 0; i < count; i++) {
      if (this.cards.length === 0) {
        // デッキが空の場合、捨て札をシャッフルして山札に戻す
        if (this.discardPile.length === 0) {
          break; // カードが完全になくなった
        }
        this.reshuffle();
      }
      
      const card = this.cards.pop();
      if (card) {
        card.faceUp = true;
        drawnCards.push(card);
      }
    }
    
    return drawnCards;
  }

  // カードを山札の上に置く
  putOnTop(card: Card): void {
    card.faceUp = false;
    this.cards.push(card);
  }

  // カードを山札の下に置く
  putOnBottom(card: Card): void {
    card.faceUp = false;
    this.cards.unshift(card);
  }

  // 特定の位置にカードを挿入
  insertAt(card: Card, position: number): void {
    card.faceUp = false;
    const index = Math.max(0, Math.min(position, this.cards.length));
    this.cards.splice(index, 0, card);
  }

  // 山札の上からn枚を見る（Seerのスキル用）
  peek(count: number): Card[] {
    const peekCards: Card[] = [];
    const startIndex = Math.max(0, this.cards.length - count);
    
    for (let i = startIndex; i < this.cards.length; i++) {
      peekCards.push(this.cards[i]);
    }
    
    return peekCards.reverse(); // 上から順に返す
  }

  // 山札の上n枚を並び替える（Riggerのスキル用）
  rearrangeTop(count: number, newOrder: number[]): void {
    if (newOrder.length !== count) {
      throw new Error('新しい順序の配列の長さが不正です');
    }

    const topCards = [];
    for (let i = 0; i < count && this.cards.length > 0; i++) {
      topCards.push(this.cards.pop()!);
    }

    // 新しい順序で戻す
    for (const index of newOrder.reverse()) {
      if (index >= 0 && index < topCards.length) {
        this.cards.push(topCards[index]);
      }
    }
  }

  // カードを捨て札に送る
  discard(card: Card): void {
    this.discardPile.push(card);
  }

  // 捨て札を山札に戻してシャッフル
  reshuffle(): void {
    this.cards = [...this.discardPile];
    this.discardPile = [];
    this.shuffle();
  }

  // 特定のカードを検索して取り出す
  findAndRemove(predicate: (card: Card) => boolean): Card | null {
    const index = this.cards.findIndex(predicate);
    if (index !== -1) {
      return this.cards.splice(index, 1)[0];
    }
    return null;
  }

  // マークされたカードを全て取得
  getMarkedCards(): Card[] {
    return this.cards.filter(card => card.isMarked());
  }

  // デッキの残り枚数
  getRemaining(): number {
    return this.cards.length;
  }

  // 捨て札の枚数
  getDiscardCount(): number {
    return this.discardPile.length;
  }

  // 捨て札を確認
  getDiscardPile(): Card[] {
    return [...this.discardPile];
  }

  // デッキをリセット
  reset(): void {
    this.cards = [];
    this.discardPile = [];
  }

  // デッキの全カードを取得（デバッグ用）
  getAllCards(): Card[] {
    return [...this.cards];
  }

  // デッキが空かどうか
  isEmpty(): boolean {
    return this.cards.length === 0 && this.discardPile.length === 0;
  }

  // 特定のランクのカードの枚数を数える
  countRank(rank: CardRank): number {
    return this.cards.filter(card => card.rank === rank).length;
  }

  // 特定のスーツのカードの枚数を数える
  countSuit(suit: CardSuit): number {
    return this.cards.filter(card => card.suit === suit || card.dualSuit === suit).length;
  }
}