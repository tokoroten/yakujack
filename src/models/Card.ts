import { CardRank, CardSuit, CardBackDesign, CardMarkType } from '../types';

export class Card {
  public rank: CardRank;
  public suit: CardSuit;
  public phantom: boolean;
  public dualSuit: CardSuit | null;
  public backDesign: CardBackDesign;
  public marked: boolean;
  public markType: CardMarkType | null;
  public faceUp: boolean;

  constructor(
    rank: CardRank, 
    suit: CardSuit,
    options: {
      phantom?: boolean;
      dualSuit?: CardSuit | null;
      backDesign?: CardBackDesign;
      marked?: boolean;
      markType?: CardMarkType | null;
      faceUp?: boolean;
    } = {}
  ) {
    this.rank = rank;
    this.suit = suit;
    this.phantom = options.phantom || false;
    this.dualSuit = options.dualSuit || null;
    this.backDesign = options.backDesign || 'standard';
    this.marked = options.marked || false;
    this.markType = options.markType || null;
    this.faceUp = options.faceUp !== undefined ? options.faceUp : true;
  }

  // ブラックジャック用の値を取得
  getValue(): number | number[] {
    switch (this.rank) {
      case 'A':
        return [1, 11]; // Aは1または11
      case 'J':
      case 'Q':
      case 'K':
        return 10;
      default:
        return parseInt(this.rank);
    }
  }

  // カードの表示名を取得
  toString(): string {
    if (!this.faceUp) {
      return '??';
    }
    
    const suitStr = this.dualSuit ? `${this.suit}/${this.dualSuit}` : this.suit;
    const phantomStr = this.phantom ? ' (P)' : '';
    return `${this.rank}${suitStr}${phantomStr}`;
  }

  // カードのコピーを作成
  clone(): Card {
    return new Card(this.rank, this.suit, {
      phantom: this.phantom,
      dualSuit: this.dualSuit,
      backDesign: this.backDesign,
      marked: this.marked,
      markType: this.markType,
      faceUp: this.faceUp
    });
  }

  // カードを裏返す
  flip(): void {
    this.faceUp = !this.faceUp;
  }

  // ファントムカードかどうか
  isPhantom(): boolean {
    return this.phantom;
  }

  // デュアルスーツカードかどうか
  isDualSuit(): boolean {
    return this.dualSuit !== null;
  }

  // マークされているかどうか
  isMarked(): boolean {
    return this.marked;
  }

  // カードにマークをつける
  mark(markType: CardMarkType): void {
    this.marked = true;
    this.markType = markType;
  }

  // マークを消す
  unmark(): void {
    this.marked = false;
    this.markType = null;
  }

  // カードの色を取得（赤/黒）
  getColor(): 'red' | 'black' {
    return (this.suit === '♥' || this.suit === '♦') ? 'red' : 'black';
  }

  // ポーカー用の数値を取得（比較用）
  getPokerValue(): number {
    switch (this.rank) {
      case 'A': return 14; // ポーカーではAが最強
      case 'K': return 13;
      case 'Q': return 12;
      case 'J': return 11;
      default: return parseInt(this.rank);
    }
  }

  // カードが同じランクか
  isSameRank(other: Card): boolean {
    return this.rank === other.rank;
  }

  // カードが同じスーツか（デュアルスーツも考慮）
  isSameSuit(other: Card): boolean {
    if (this.dualSuit) {
      return this.suit === other.suit || this.dualSuit === other.suit ||
             (other.dualSuit !== null && (this.suit === other.dualSuit || this.dualSuit === other.dualSuit));
    }
    if (other.dualSuit) {
      return this.suit === other.suit || this.suit === other.dualSuit;
    }
    return this.suit === other.suit;
  }

  // カードを比較（ソート用）
  compare(other: Card): number {
    const valueDiff = this.getPokerValue() - other.getPokerValue();
    if (valueDiff !== 0) return valueDiff;
    
    // 同じ値の場合はスーツで比較（♠ > ♥ > ♦ > ♣）
    const suitOrder = { '♠': 4, '♥': 3, '♦': 2, '♣': 1 };
    return suitOrder[this.suit] - suitOrder[other.suit];
  }
}