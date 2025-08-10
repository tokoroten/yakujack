import { Card } from '../models/Card';
import { PokerHand } from '../types';

export class PokerEvaluator {
  // ポーカー役の倍率定義（evaluateHandで使用）
  private static getHandMultiplier(hand: PokerHand): number {
    const multipliers: Record<PokerHand, number> = {
      'high_card': 1,
      'pair': 2,
      'two_pair': 3,
      'three_of_a_kind': 4,
      'straight': 5,
      'flush': 6,
      'full_house': 8,
      'four_of_a_kind': 12,
      'straight_flush': 16,
      'royal_flush': 36
    };
    return multipliers[hand];
  }

  // 手札の役を判定
  static evaluateHand(cards: Card[]): {
    hand: PokerHand;
    multiplier: number;
    description: string;
  } {
    // ファントムカードを含めて評価
    const allCards = [...cards];
    
    if (allCards.length < 2) {
      return {
        hand: 'high_card',
        multiplier: 1,
        description: 'ハイカード'
      };
    }

    // 役判定（強い順）
    let hand: PokerHand;
    let description: string;
    
    if (this.isRoyalFlush(allCards)) {
      hand = 'royal_flush';
      description = 'ロイヤルフラッシュ';
    } else if (this.isStraightFlush(allCards)) {
      hand = 'straight_flush';
      description = 'ストレートフラッシュ';
    } else if (this.isFourOfAKind(allCards)) {
      hand = 'four_of_a_kind';
      description = 'フォーカード';
    } else if (this.isFullHouse(allCards)) {
      hand = 'full_house';
      description = 'フルハウス';
    } else if (this.isFlush(allCards)) {
      hand = 'flush';
      description = 'フラッシュ';
    } else if (this.isStraight(allCards)) {
      hand = 'straight';
      description = 'ストレート';
    } else if (this.isThreeOfAKind(allCards)) {
      hand = 'three_of_a_kind';
      description = 'スリーカード';
    } else if (this.isTwoPair(allCards)) {
      hand = 'two_pair';
      description = 'ツーペア';
    } else if (this.isPair(allCards)) {
      hand = 'pair';
      description = 'ワンペア';
    } else {
      hand = 'high_card';
      description = 'ハイカード';
    }
    
    return {
      hand,
      multiplier: this.getHandMultiplier(hand),
      description
    };
  }

  // ランクごとにカードをグループ化
  private static groupByRank(cards: Card[]): Map<string, Card[]> {
    const groups = new Map<string, Card[]>();
    
    for (const card of cards) {
      if (!groups.has(card.rank)) {
        groups.set(card.rank, []);
      }
      groups.get(card.rank)!.push(card);
    }
    
    return groups;
  }

  // スーツごとにカードをグループ化（デュアルスーツ考慮）
  private static groupBySuit(cards: Card[]): Map<string, Card[]> {
    const groups = new Map<string, Card[]>();
    
    for (const card of cards) {
      // メインスーツ
      if (!groups.has(card.suit)) {
        groups.set(card.suit, []);
      }
      groups.get(card.suit)!.push(card);
      
      // デュアルスーツ
      if (card.dualSuit) {
        if (!groups.has(card.dualSuit)) {
          groups.set(card.dualSuit, []);
        }
        groups.get(card.dualSuit)!.push(card);
      }
    }
    
    return groups;
  }

  // ペア判定
  private static isPair(cards: Card[]): boolean {
    const groups = this.groupByRank(cards);
    return Array.from(groups.values()).some(group => group.length >= 2);
  }

  // ツーペア判定
  private static isTwoPair(cards: Card[]): boolean {
    const groups = this.groupByRank(cards);
    const pairs = Array.from(groups.values()).filter(group => group.length >= 2);
    return pairs.length >= 2;
  }

  // スリーカード判定
  private static isThreeOfAKind(cards: Card[]): boolean {
    const groups = this.groupByRank(cards);
    return Array.from(groups.values()).some(group => group.length >= 3);
  }

  // ストレート判定
  private static isStraight(cards: Card[]): boolean {
    if (cards.length < 5) return false;
    
    // カードの値を取得してソート
    const values = cards.map(card => card.getPokerValue());
    const uniqueValues = [...new Set(values)].sort((a, b) => a - b);
    
    if (uniqueValues.length < 5) return false;
    
    // 5枚の連続した値があるか確認
    for (let i = 0; i <= uniqueValues.length - 5; i++) {
      let isConsecutive = true;
      for (let j = 1; j < 5; j++) {
        if (uniqueValues[i + j] !== uniqueValues[i] + j) {
          isConsecutive = false;
          break;
        }
      }
      if (isConsecutive) return true;
    }
    
    // A-2-3-4-5のストレート（Aを1として扱う）
    const hasAce = cards.some(card => card.rank === 'A');
    const has2to5 = ['2', '3', '4', '5'].every(rank => 
      cards.some(card => card.rank === rank)
    );
    
    return hasAce && has2to5;
  }

  // フラッシュ判定（デュアルスーツ考慮）
  private static isFlush(cards: Card[]): boolean {
    if (cards.length < 5) return false;
    
    const suitGroups = this.groupBySuit(cards);
    
    // いずれかのスーツで5枚以上あるか
    return Array.from(suitGroups.values()).some(group => {
      // 同じカードが重複カウントされないようにする
      const uniqueCards = new Set(group);
      return uniqueCards.size >= 5;
    });
  }

  // フルハウス判定
  private static isFullHouse(cards: Card[]): boolean {
    const groups = this.groupByRank(cards);
    const groupSizes = Array.from(groups.values()).map(g => g.length);
    
    return groupSizes.includes(3) && groupSizes.includes(2);
  }

  // フォーカード判定
  private static isFourOfAKind(cards: Card[]): boolean {
    const groups = this.groupByRank(cards);
    return Array.from(groups.values()).some(group => group.length >= 4);
  }

  // ストレートフラッシュ判定
  private static isStraightFlush(cards: Card[]): boolean {
    if (cards.length < 5) return false;
    
    const suitGroups = this.groupBySuit(cards);
    
    // 各スーツグループでストレートをチェック
    for (const suitCards of suitGroups.values()) {
      if (suitCards.length >= 5 && this.isStraight(suitCards)) {
        return true;
      }
    }
    
    return false;
  }

  // ロイヤルフラッシュ判定
  private static isRoyalFlush(cards: Card[]): boolean {
    if (cards.length < 5) return false;
    
    const suitGroups = this.groupBySuit(cards);
    const royalRanks = ['10', 'J', 'Q', 'K', 'A'];
    
    // 各スーツでロイヤルフラッシュをチェック
    for (const suitCards of suitGroups.values()) {
      if (suitCards.length >= 5) {
        const hasAllRoyalRanks = royalRanks.every(rank =>
          suitCards.some(card => card.rank === rank)
        );
        if (hasAllRoyalRanks) return true;
      }
    }
    
    return false;
  }

  // 最終スコアを計算
  static calculateScore(cards: Card[], bjTotal: number): number {
    // バストしている場合はスコア0
    if (bjTotal > 21) {
      return 0;
    }
    
    const evaluation = this.evaluateHand(cards);
    return bjTotal * evaluation.multiplier;
  }

  // 手札の詳細情報を取得
  static getHandDetails(cards: Card[]): {
    hand: PokerHand;
    multiplier: number;
    description: string;
    groups: Map<string, Card[]>;
    flushSuit?: string;
  } {
    const evaluation = this.evaluateHand(cards);
    const groups = this.groupByRank(cards);
    
    const result: any = {
      ...evaluation,
      groups
    };
    
    // フラッシュの場合、スーツも記録
    if (evaluation.hand === 'flush' || 
        evaluation.hand === 'straight_flush' || 
        evaluation.hand === 'royal_flush') {
      const suitGroups = this.groupBySuit(cards);
      for (const [suit, suitCards] of suitGroups.entries()) {
        if (suitCards.length >= 5) {
          result.flushSuit = suit;
          break;
        }
      }
    }
    
    return result;
  }
}