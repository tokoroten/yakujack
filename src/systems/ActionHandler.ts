import { GameState } from './GameState';
import { ActionType } from '../types';

export interface ActionResult {
  success: boolean;
  message: string;
  apCost?: number;
  manaCost?: number;
}

export class ActionHandler {
  private gameState: GameState;

  constructor(gameState: GameState) {
    this.gameState = gameState;
  }

  // アクションを実行
  executeAction(action: ActionType, params?: any): ActionResult {
    switch (action) {
      case 'DRAW':
        return this.handleDraw();
      
      case 'STAND':
        return this.handleStand();
      
      case 'PHANTOM':
        return this.handlePhantom();
      
      case 'DUAL_SUIT':
        return this.handleDualSuit(params?.cardIndex, params?.secondSuit);
      
      case 'FACE_A':
        return this.handleFaceA();
      
      case 'COPY':
        return this.handleCopy(params?.cardIndex);
      
      default:
        return {
          success: false,
          message: '不明なアクションです'
        };
    }
  }

  // カードを引く
  private handleDraw(): ActionResult {
    const apCost = 3;
    
    if (!this.gameState.canDraw()) {
      return {
        success: false,
        message: 'カードを引くことができません'
      };
    }
    
    if (!this.gameState.consumeAP(apCost)) {
      return {
        success: false,
        message: `APが不足しています（必要: ${apCost}）`
      };
    }
    
    const cards = this.gameState.drawCards(1);
    if (cards.length > 0) {
      return {
        success: true,
        message: `カードを1枚引きました: ${cards[0].toString()}`,
        apCost
      };
    }
    
    return {
      success: false,
      message: 'デッキにカードがありません'
    };
  }

  // スタンド
  private handleStand(): ActionResult {
    if (!this.gameState.canStand()) {
      return {
        success: false,
        message: 'スタンドできません'
      };
    }
    
    this.gameState.stand();
    return {
      success: true,
      message: 'スタンドしました'
    };
  }

  // ファントムカード追加
  private handlePhantom(): ActionResult {
    const apCost = 1;
    
    if (this.gameState.getPhase() !== 'PLAYER_TURN') {
      return {
        success: false,
        message: 'プレイヤーターンではありません'
      };
    }
    
    const stats = this.gameState.getPlayerStats();
    if (stats.currentAP < apCost) {
      return {
        success: false,
        message: `APが不足しています（必要: ${apCost}）`
      };
    }
    
    if (this.gameState.addPhantomCard()) {
      return {
        success: true,
        message: 'ファントムカードを追加しました',
        apCost
      };
    }
    
    return {
      success: false,
      message: 'ファントムカードを追加できませんでした'
    };
  }

  // デュアルスーツ作成
  private handleDualSuit(cardIndex?: number, secondSuit?: '♠' | '♥' | '♦' | '♣'): ActionResult {
    const apCost = 1;
    
    if (cardIndex === undefined || !secondSuit) {
      return {
        success: false,
        message: 'カードとスーツを指定してください'
      };
    }
    
    if (this.gameState.getPhase() !== 'PLAYER_TURN') {
      return {
        success: false,
        message: 'プレイヤーターンではありません'
      };
    }
    
    const stats = this.gameState.getPlayerStats();
    if (stats.currentAP < apCost) {
      return {
        success: false,
        message: `APが不足しています（必要: ${apCost}）`
      };
    }
    
    if (this.gameState.createDualSuitCard(cardIndex, secondSuit)) {
      return {
        success: true,
        message: `カードをデュアルスーツにしました`,
        apCost
      };
    }
    
    return {
      success: false,
      message: 'デュアルスーツを作成できませんでした'
    };
  }

  // Face→A（絵札をAに変換）
  private handleFaceA(): ActionResult {
    const apCost = 1;
    
    if (this.gameState.getPhase() !== 'PLAYER_TURN') {
      return {
        success: false,
        message: 'プレイヤーターンではありません'
      };
    }
    
    const stats = this.gameState.getPlayerStats();
    if (stats.currentAP < apCost) {
      return {
        success: false,
        message: `APが不足しています（必要: ${apCost}）`
      };
    }
    
    const roundState = this.gameState.getRoundState();
    const faceCards = roundState.hand.filter(card => 
      ['J', 'Q', 'K'].includes(card.rank) && !card.isPhantom()
    );
    
    if (faceCards.length === 0) {
      return {
        success: false,
        message: '絵札がありません'
      };
    }
    
    // 最初の絵札をAに変換
    const targetCard = faceCards[0];
    targetCard.rank = 'A';
    
    if (this.gameState.consumeAP(apCost)) {
      return {
        success: true,
        message: `${targetCard.toString()}をAに変換しました`,
        apCost
      };
    }
    
    return {
      success: false,
      message: 'Face→Aを実行できませんでした'
    };
  }

  // カードコピー
  private handleCopy(cardIndex?: number): ActionResult {
    const apCost = 1;
    
    if (cardIndex === undefined) {
      return {
        success: false,
        message: 'コピーするカードを指定してください'
      };
    }
    
    if (this.gameState.getPhase() !== 'PLAYER_TURN') {
      return {
        success: false,
        message: 'プレイヤーターンではありません'
      };
    }
    
    const stats = this.gameState.getPlayerStats();
    if (stats.currentAP < apCost) {
      return {
        success: false,
        message: `APが不足しています（必要: ${apCost}）`
      };
    }
    
    const roundState = this.gameState.getRoundState();
    const targetCard = roundState.hand[cardIndex];
    
    if (!targetCard) {
      return {
        success: false,
        message: '指定されたカードが存在しません'
      };
    }
    
    // カードをコピーして手札に追加
    const copiedCard = targetCard.clone();
    roundState.hand.push(copiedCard);
    
    if (this.gameState.consumeAP(apCost)) {
      return {
        success: true,
        message: `${targetCard.toString()}をコピーしました`,
        apCost
      };
    }
    
    return {
      success: false,
      message: 'カードをコピーできませんでした'
    };
  }

  // ジョブ固有スキルの実行
  executeJobSkill(skillName: string, params?: any): ActionResult {
    const job = this.gameState.getConfig().job;
    
    switch (job) {
      case 'seer':
        return this.executeSeerSkill(skillName, params);
      
      case 'rigger':
        return this.executeRiggerSkill(skillName, params);
      
      case 'monarch':
        return this.executeMonarchSkill(skillName, params);
      
      default:
        return {
          success: false,
          message: '不明なジョブです'
        };
    }
  }

  // Seerのスキル実行
  private executeSeerSkill(skillName: string, params?: any): ActionResult {
    switch (skillName) {
      case 'peek':
        return this.handlePeek(params?.count || 3);
      
      default:
        return {
          success: false,
          message: '不明なスキルです'
        };
    }
  }

  // Riggerのスキル実行
  private executeRiggerSkill(skillName: string, params?: any): ActionResult {
    switch (skillName) {
      case 'stack':
        return this.handleStack(params?.count || 3, params?.newOrder);
      
      default:
        return {
          success: false,
          message: '不明なスキルです'
        };
    }
  }

  // Monarchのスキル実行
  private executeMonarchSkill(skillName: string): ActionResult {
    switch (skillName) {
      case 'pardon':
        return this.handlePardon();
      
      default:
        return {
          success: false,
          message: '不明なスキルです'
        };
    }
  }

  // Peek（山札を覗く）
  private handlePeek(count: number): ActionResult {
    const manaCost = 1;
    
    if (!this.gameState.consumeMana(manaCost)) {
      return {
        success: false,
        message: `マナが不足しています（必要: ${manaCost}）`
      };
    }
    
    const roundState = this.gameState.getRoundState();
    const peekedCards = roundState.deck.peek(count);
    
    if (peekedCards.length > 0) {
      const cardsList = peekedCards.map((card, i) => 
        `${i + 1}. ${card.toString()}`
      ).join('\n');
      
      return {
        success: true,
        message: `山札の上から${count}枚:\n${cardsList}`,
        manaCost
      };
    }
    
    return {
      success: false,
      message: '山札にカードがありません'
    };
  }

  // Stack（山札を並び替える）
  private handleStack(count: number, newOrder?: number[]): ActionResult {
    const manaCost = 2;
    
    if (!newOrder || newOrder.length !== count) {
      return {
        success: false,
        message: '新しい順序を指定してください'
      };
    }
    
    if (!this.gameState.consumeMana(manaCost)) {
      return {
        success: false,
        message: `マナが不足しています（必要: ${manaCost}）`
      };
    }
    
    const roundState = this.gameState.getRoundState();
    roundState.deck.rearrangeTop(count, newOrder);
    
    return {
      success: true,
      message: `山札の上${count}枚を並び替えました`,
      manaCost
    };
  }

  // Pardon（バスト無効化）
  private handlePardon(): ActionResult {
    const manaCost = 2;
    
    const roundState = this.gameState.getRoundState();
    
    // Kが必要
    const hasKing = roundState.hand.some(card => 
      card.rank === 'K' && !card.isPhantom()
    );
    
    if (!hasKing) {
      return {
        success: false,
        message: 'Kが手札にありません'
      };
    }
    
    if (!roundState.isBust) {
      return {
        success: false,
        message: 'バストしていません'
      };
    }
    
    if (!this.gameState.consumeMana(manaCost)) {
      return {
        success: false,
        message: `マナが不足しています（必要: ${manaCost}）`
      };
    }
    
    // バストを無効化（21にリセット）
    roundState.isBust = false;
    roundState.bjTotal = 21;
    
    return {
      success: true,
      message: 'バストを無効化しました（21にリセット）',
      manaCost
    };
  }

  // 利用可能なアクションを取得
  getAvailableActions(): ActionType[] {
    const available: ActionType[] = [];
    const phase = this.gameState.getPhase();
    const stats = this.gameState.getPlayerStats();
    
    if (phase === 'PLAYER_TURN') {
      if (this.gameState.canDraw() && stats.currentAP >= 3) {
        available.push('DRAW');
      }
      
      if (this.gameState.canStand()) {
        available.push('STAND');
      }
      
      if (stats.currentAP >= 1) {
        available.push('PHANTOM');
        available.push('DUAL_SUIT');
        available.push('FACE_A');
        available.push('COPY');
      }
    }
    
    return available;
  }
}