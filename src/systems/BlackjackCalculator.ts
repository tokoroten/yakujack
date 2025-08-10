import { Card } from '../models/Card';

export class BlackjackCalculator {
  // 手札の合計値を計算（ファントムカードは無視）
  static calculateTotal(cards: Card[]): number {
    // ファントムカードを除外
    const realCards = cards.filter(card => !card.isPhantom());
    
    if (realCards.length === 0) {
      return 0;
    }

    // エースの数を数える
    let aceCount = 0;
    let sum = 0;

    for (const card of realCards) {
      const value = card.getValue();
      if (Array.isArray(value)) {
        // エースの場合
        aceCount++;
        sum += 1; // まず1として計算
      } else {
        sum += value;
      }
    }

    // エースを11として扱えるか確認
    while (aceCount > 0 && sum + 10 <= 21) {
      sum += 10;
      aceCount--;
    }

    return sum;
  }

  // バストしているかどうか
  static isBust(cards: Card[]): boolean {
    return this.calculateTotal(cards) > 21;
  }

  // ブラックジャック（21）かどうか
  static isBlackjack(cards: Card[]): boolean {
    return this.calculateTotal(cards) === 21;
  }

  // ナチュラルブラックジャック（最初の2枚で21）かどうか
  static isNaturalBlackjack(cards: Card[]): boolean {
    const realCards = cards.filter(card => !card.isPhantom());
    
    if (realCards.length !== 2) {
      return false;
    }

    return this.calculateTotal(realCards) === 21;
  }

  // ソフトハンド（エースを11として数えている）かどうか
  static isSoftHand(cards: Card[]): boolean {
    const realCards = cards.filter(card => !card.isPhantom());
    
    let hasAce = false;
    let sum = 0;

    for (const card of realCards) {
      const value = card.getValue();
      if (Array.isArray(value)) {
        hasAce = true;
        sum += 1;
      } else {
        sum += value;
      }
    }

    // エースがあり、11として扱っても21以下の場合
    return hasAce && sum + 10 <= 21;
  }

  // 可能な合計値のリストを取得（エースの扱いによる）
  static getPossibleTotals(cards: Card[]): number[] {
    const realCards = cards.filter(card => !card.isPhantom());
    
    if (realCards.length === 0) {
      return [0];
    }

    let totals = [0];

    for (const card of realCards) {
      const value = card.getValue();
      const newTotals: number[] = [];

      if (Array.isArray(value)) {
        // エースの場合、両方の値で計算
        for (const total of totals) {
          newTotals.push(total + 1);
          if (total + 11 <= 21) {
            newTotals.push(total + 11);
          }
        }
      } else {
        // 通常のカード
        for (const total of totals) {
          newTotals.push(total + value);
        }
      }

      totals = newTotals;
    }

    // 重複を削除してソート
    return [...new Set(totals)].sort((a, b) => a - b);
  }

  // 最適な合計値を取得（21以下で最大、全て22以上なら最小）
  static getBestTotal(cards: Card[]): number {
    const totals = this.getPossibleTotals(cards);
    const validTotals = totals.filter(t => t <= 21);
    
    if (validTotals.length > 0) {
      return Math.max(...validTotals);
    }
    
    return Math.min(...totals);
  }

  // カードを追加しても安全か（バストしないか）
  static canDrawSafely(cards: Card[], nextCard?: Card): boolean {
    if (nextCard) {
      const newCards = [...cards, nextCard];
      return !this.isBust(newCards);
    }
    
    // 次のカードが不明な場合、最悪のケース（10）を想定
    const worstCase = [...cards, new Card('10', '♠')];
    return !this.isBust(worstCase);
  }

  // 手札の強さを評価（0-1の範囲）
  static evaluateHand(cards: Card[]): number {
    const total = this.calculateTotal(cards);
    
    if (total > 21) {
      return 0; // バスト
    }
    
    if (total === 21) {
      return 1; // 最高
    }
    
    // 21に近いほど高評価
    return total / 21;
  }

  // Monarch用：Kが含まれているか
  static hasKing(cards: Card[]): boolean {
    return cards.some(card => card.rank === 'K' && !card.isPhantom());
  }

  // 手札情報の詳細を取得
  static getHandInfo(cards: Card[]): {
    total: number;
    isBust: boolean;
    isBlackjack: boolean;
    isSoft: boolean;
    hasAce: boolean;
    hasKing: boolean;
    realCardCount: number;
    phantomCount: number;
  } {
    const realCards = cards.filter(card => !card.isPhantom());
    const phantomCards = cards.filter(card => card.isPhantom());
    
    return {
      total: this.calculateTotal(cards),
      isBust: this.isBust(cards),
      isBlackjack: this.isBlackjack(cards),
      isSoft: this.isSoftHand(cards),
      hasAce: realCards.some(card => card.rank === 'A'),
      hasKing: this.hasKing(cards),
      realCardCount: realCards.length,
      phantomCount: phantomCards.length
    };
  }
}