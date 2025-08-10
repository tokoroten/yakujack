import { CharacterBase, CharacterSkill, SkillResult } from './CharacterBase';
import { Card } from '../models/Card';
import { MarkedDeck } from '../relics';

export class Rigger extends CharacterBase {
  constructor() {
    super({
      id: 'rigger',
      name: 'Rigger',
      title: '仕掛人',
      description: 'カードに細工を施し、確実な勝利を演出するイカサマ師。マーキングと山札操作で勝利を掴む。',
      difficulty: 2,
      difficultyLabel: '中級者向け',
      color: '#e74c3c', // 赤
      icon: '🎰'
    });
    
    this.startingMaxAP = 6; // Riggerは少しAP多め
  }

  protected initializeSkills(): CharacterSkill[] {
    return [
      {
        id: 'mark',
        name: 'Mark',
        description: '手札のカード1枚にマークをつける',
        manaCost: 1,
        execute: (context: any): SkillResult => {
          if (!context.gameState) {
            return {
              success: false,
              message: 'ゲーム状態が無効です'
            };
          }
          
          const hand = context.gameState.getRoundState().hand;
          if (hand.length === 0) {
            return {
              success: false,
              message: '手札にカードがありません'
            };
          }
          
          // 実際の実装では、UIでカードを選択させる
          return {
            success: true,
            message: '手札のカードを選んでマークをつけます',
            effectApplied: {
              requiresCardSelection: true,
              selectionType: 'mark'
            }
          };
        }
      },
      {
        id: 'stack',
        name: 'Stack',
        description: '山札の上3枚を並べ替える',
        manaCost: 2,
        execute: (context: any): SkillResult => {
          if (!context.gameState) {
            return {
              success: false,
              message: 'ゲーム状態が無効です'
            };
          }
          
          const cards = context.gameState.peekDeck(3);
          if (cards.length < 3) {
            return {
              success: false,
              message: '山札のカードが不足しています'
            };
          }
          
          // 実際の実装では、UIで並び替えさせる
          return {
            success: true,
            message: '山札の上3枚を好きな順番に並べ替えます',
            effectApplied: {
              cardsToRearrange: cards,
              requiresRearrange: true
            }
          };
        }
      },
      {
        id: 'loaded_dice',
        name: 'Loaded Dice',
        description: '次の3ターン、引くカードを山札の上6枚から選べる',
        manaCost: 3,
        execute: (context: any): SkillResult => {
          if (!context.gameState) {
            return {
              success: false,
              message: 'ゲーム状態が無効です'
            };
          }
          
          // 実際の実装では、バフ効果として管理する必要がある
          return {
            success: true,
            message: '次の3ターン、カードを引く際に山札の上6枚から選べます！',
            effectApplied: {
              buffType: 'loaded_dice',
              duration: 3,
              selectRange: 6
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
    
    // 基本デッキ作成
    for (const suit of suits) {
      for (const rank of ranks) {
        // Riggerの特徴：高価値カード（J,Q,K）を追加
        if (['J', 'Q', 'K'].includes(rank)) {
          deck.push(new Card(rank, suit));
          // 絵札は2枚ずつ
          if (suit === '♠' || suit === '♥') {
            deck.push(new Card(rank, suit));
          }
        } else {
          deck.push(new Card(rank, suit));
        }
      }
    }
    
    // 初期マーク済みカード2枚
    const markedCards = [
      new Card('K', '♠', { marked: true, markType: 'glow' }),
      new Card('A', '♥', { marked: true, markType: 'glow' })
    ];
    deck.push(...markedCards);
    
    return deck;
  }

  protected createStarterRelic(): MarkedDeck {
    return new MarkedDeck();
  }
}