import { CharacterBase, CharacterSkill, SkillResult } from './CharacterBase';
import { Card } from '../models/Card';
import { KingsCrown } from '../relics/KingsCrown';

export class Monarch extends CharacterBase {
  constructor() {
    super({
      id: 'monarch',
      name: 'Monarch',
      title: '君主',
      description: '王の権威で規則を曲げる支配者。Kを中心とした強力な能力でゲームを支配する。',
      difficulty: 3,
      difficultyLabel: '上級者向け',
      color: '#f39c12', // ゴールド
      icon: '👑'
    });
    
    this.startingMaxMana = 3;
    this.startingMaxAP = 5;
    this.startingCoins = 50; // Monarchは初期コイン多め
  }

  protected initializeSkills(): CharacterSkill[] {
    return [
      {
        id: 'royal_decree',
        name: 'Royal Decree',
        description: '手札のカード1枚をKに変える',
        manaCost: 1,
        execute: (context: any): SkillResult => {
          if (!context.gameState) {
            return {
              success: false,
              message: 'ゲーム状態が無効です'
            };
          }
          
          const hand = context.gameState.getRoundState().hand;
          const nonKingCards = hand.filter((card: Card) => card.rank !== 'K');
          
          if (nonKingCards.length === 0) {
            return {
              success: false,
              message: '変換できるカードがありません'
            };
          }
          
          // 実際の実装では、UIでカードを選択させる
          return {
            success: true,
            message: '手札のカードを選んでKに変換します',
            effectApplied: {
              requiresCardSelection: true,
              selectionType: 'transform_to_king',
              validCards: nonKingCards
            }
          };
        }
      },
      {
        id: 'pardon',
        name: 'Pardon',
        description: 'バストを無効化し、合計を21にリセット（Kが必要）',
        manaCost: 2,
        execute: (context: any): SkillResult => {
          if (!context.gameState) {
            return {
              success: false,
              message: 'ゲーム状態が無効です'
            };
          }
          
          const roundState = context.gameState.getRoundState();
          const hasKing = roundState.hand.some((card: Card) => 
            card.rank === 'K' && !card.isPhantom()
          );
          
          if (!hasKing) {
            return {
              success: false,
              message: '手札にKがありません'
            };
          }
          
          if (!roundState.isBust) {
            return {
              success: false,
              message: 'バストしていません'
            };
          }
          
          // バストを無効化
          roundState.isBust = false;
          roundState.bjTotal = 21;
          
          return {
            success: true,
            message: '王の特赦！バストを無効化し、合計を21にリセットしました',
            effectApplied: {
              bustPardoned: true,
              newTotal: 21
            }
          };
        },
        canUse: (context: any) => {
          if (!context.gameState) return false;
          const roundState = context.gameState.getRoundState();
          const hasKing = roundState.hand.some((card: Card) => 
            card.rank === 'K' && !card.isPhantom()
          );
          return hasKing && roundState.isBust;
        }
      },
      {
        id: 'sovereignty',
        name: 'Sovereignty',
        description: 'このラウンド中、Kの価値を1または11として扱える',
        manaCost: 4,
        execute: (context: any): SkillResult => {
          if (!context.gameState) {
            return {
              success: false,
              message: 'ゲーム状態が無効です'
            };
          }
          
          // 実際の実装では、Kの価値を変更する特殊ルールを適用
          return {
            success: true,
            message: '王権発動！このラウンド中、Kを1または11として扱えます',
            effectApplied: {
              buffType: 'flexible_king',
              duration: 'round',
              kingValues: [1, 11]
            }
          };
        }
      }
    ];
  }

  protected createStarterDeck(): Card[] {
    const deck: Card[] = [];
    const suits: ('♠' | '♥' | '♦' | '♣')[] = ['♠', '♥', '♦', '♣'];
    const ranks: ('A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K')[] = 
      ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    
    // 基本デッキ作成（スペード多め）
    for (const suit of suits) {
      for (const rank of ranks) {
        // Monarchの特徴：K全種類を2枚ずつ、スペード多め
        if (rank === 'K') {
          deck.push(new Card(rank, suit));
          deck.push(new Card(rank, suit)); // K2枚ずつ
        } else if (suit === '♠') {
          deck.push(new Card(rank, suit));
          // スペードのA, Q, Jは2枚
          if (['A', 'Q', 'J'].includes(rank)) {
            deck.push(new Card(rank, suit));
          }
        } else {
          // 他のスーツは通常通り
          deck.push(new Card(rank, suit));
        }
      }
    }
    
    return deck;
  }

  protected createStarterRelic(): KingsCrown {
    return new KingsCrown();
  }
}