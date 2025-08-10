import { CharacterBase, CharacterSkill, SkillResult } from './CharacterBase';
import { Card } from '../models/Card';
import { CrystalBall } from '../relics';

export class Seer extends CharacterBase {
  constructor() {
    super({
      id: 'seer',
      name: 'Seer',
      title: '予見者',
      description: '山札を覗き、運命を操る情報戦略家。山札の情報を得て、最適なタイミングでカードを引くことができる。',
      difficulty: 1,
      difficultyLabel: '初心者向け',
      color: '#9b59b6', // 紫
      icon: '🔮'
    });
    
    this.startingMaxMana = 4; // Seerはマナが多め
  }

  protected initializeSkills(): CharacterSkill[] {
    return [
      {
        id: 'peek',
        name: 'Peek',
        description: '山札の上から3枚を確認',
        manaCost: 1,
        execute: (context: any): SkillResult => {
          if (!context.gameState) {
            return {
              success: false,
              message: 'ゲーム状態が無効です'
            };
          }
          
          const cards = context.gameState.peekDeck(3);
          if (cards.length === 0) {
            return {
              success: false,
              message: '山札にカードがありません'
            };
          }
          
          const cardList = cards.map((card: Card, i: number) => 
            `${i + 1}. ${card.toString()}`
          ).join('\n');
          
          return {
            success: true,
            message: `山札の上から3枚:\n${cardList}`,
            effectApplied: { peekedCards: cards }
          };
        }
      },
      {
        id: 'foresight',
        name: 'Foresight',
        description: '次に引くカードを山札の上5枚から選ぶ',
        manaCost: 2,
        execute: (context: any): SkillResult => {
          if (!context.gameState) {
            return {
              success: false,
              message: 'ゲーム状態が無効です'
            };
          }
          
          const cards = context.gameState.peekDeck(5);
          if (cards.length === 0) {
            return {
              success: false,
              message: '山札にカードがありません'
            };
          }
          
          // 実際の実装では、UIで選択させる必要がある
          // ここでは仮実装として最初のカードを選ぶ
          return {
            success: true,
            message: `山札の上5枚から次に引くカードを選択できます`,
            effectApplied: { 
              selectableCards: cards,
              requiresSelection: true
            }
          };
        }
      },
      {
        id: 'destiny',
        name: 'Destiny',
        description: '山札の上10枚を確認し、3枚を好きな順番に並べ替える',
        manaCost: 3,
        execute: (context: any): SkillResult => {
          if (!context.gameState) {
            return {
              success: false,
              message: 'ゲーム状態が無効です'
            };
          }
          
          const cards = context.gameState.peekDeck(10);
          if (cards.length < 3) {
            return {
              success: false,
              message: '山札のカードが不足しています'
            };
          }
          
          // 実際の実装では、UIで並び替えさせる必要がある
          return {
            success: true,
            message: `山札の上10枚を確認し、上3枚を並び替えることができます`,
            effectApplied: { 
              viewableCards: cards,
              rearrangeCount: 3,
              requiresRearrange: true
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
    
    // 標準的な52枚デッキ
    for (const suit of suits) {
      for (const rank of ranks) {
        deck.push(new Card(rank, suit));
      }
    }
    
    // Seerの特徴：エースを1枚追加（情報を活かしやすい）
    deck.push(new Card('A', '♠'));
    
    return deck;
  }

  protected createStarterRelic(): CrystalBall {
    return new CrystalBall();
  }
}