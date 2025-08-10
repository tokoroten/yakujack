import * as Phaser from 'phaser';
import { Card } from '../models/Card';

export class CardSprite extends Phaser.GameObjects.Container {
  private card: Card;
  private background: Phaser.GameObjects.Rectangle;
  private rankText?: Phaser.GameObjects.Text;
  private suitText?: Phaser.GameObjects.Text;
  private phantomBadge?: Phaser.GameObjects.Container;
  private dualSuitBadge?: Phaser.GameObjects.Text;
  private markIndicator?: Phaser.GameObjects.Graphics;
  private selected: boolean = false;
  private selectable: boolean = true;

  constructor(scene: Phaser.Scene, x: number, y: number, card: Card, width: number = 100, height: number = 140) {
    super(scene, x, y);
    
    this.card = card;
    
    // カード背景
    this.background = scene.add.rectangle(0, 0, width, height, 0xffffff);
    this.background.setStrokeStyle(2, 0x000000);
    this.add(this.background);
    
    // カードが裏向きの場合
    if (!card.faceUp) {
      this.renderCardBack(width, height);
    } else {
      // ランク表示
      this.rankText = scene.add.text(0, -height/3, card.rank, {
        fontSize: '28px',
        color: this.getSuitColor(),
        fontFamily: 'Arial Black'
      });
      this.rankText.setOrigin(0.5);
      this.add(this.rankText);
      
      // スーツ表示
      this.suitText = scene.add.text(0, 0, card.suit, {
        fontSize: '32px',
        color: this.getSuitColor(),
        fontFamily: 'Arial'
      });
      this.suitText.setOrigin(0.5);
      this.add(this.suitText);
      
      // ファントムカードの場合
      if (card.isPhantom()) {
        this.addPhantomBadge(width, height);
      }
      
      // デュアルスーツの場合
      if (card.isDualSuit() && card.dualSuit) {
        this.addDualSuitBadge(card.dualSuit, height);
      }
      
      // マークされている場合
      if (card.isMarked()) {
        this.addMarkIndicator(width, height);
      }
    }
    
    // インタラクティブ設定
    this.setSize(width, height);
    this.setInteractive();
    
    // ホバーエフェクト
    this.on('pointerover', () => {
      if (this.selectable) {
        this.background.setFillStyle(0xf0f0f0);
        this.y -= 10;
      }
    });
    
    this.on('pointerout', () => {
      if (!this.selected) {
        this.background.setFillStyle(0xffffff);
        this.y += 10;
      }
    });
    
    // クリックイベント
    this.on('pointerdown', () => {
      if (this.selectable) {
        this.toggleSelection();
      }
    });
    
    scene.add.existing(this);
  }

  // カードの裏面を描画
  private renderCardBack(width: number, height: number): void {
    // 背景色を設定
    const backColors = {
      'standard': 0x2c3e50,
      'red': 0xc0392b,
      'blue': 0x2980b9,
      'green': 0x27ae60,
      'gold': 0xf39c12
    };
    
    this.background.setFillStyle(backColors[this.card.backDesign] || backColors['standard']);
    
    // パターンを追加
    const pattern = this.scene.add.graphics();
    pattern.lineStyle(1, 0xffffff, 0.3);
    
    // 格子模様
    for (let i = -width/2 + 10; i < width/2; i += 15) {
      pattern.lineBetween(i, -height/2 + 10, i, height/2 - 10);
    }
    for (let i = -height/2 + 10; i < height/2; i += 15) {
      pattern.lineBetween(-width/2 + 10, i, width/2 - 10, i);
    }
    
    this.add(pattern);
    
    // 中央にロゴ的なもの
    const logo = this.scene.add.text(0, 0, '?', {
      fontSize: '48px',
      color: '#ffffff',
      fontFamily: 'Arial Black'
    });
    logo.setOrigin(0.5);
    logo.setAlpha(0.5);
    this.add(logo);
  }

  // スーツの色を取得
  private getSuitColor(): string {
    return (this.card.suit === '♥' || this.card.suit === '♦') ? '#ff0000' : '#000000';
  }

  // ファントムバッジを追加
  private addPhantomBadge(width: number, height: number): void {
    this.phantomBadge = this.scene.add.container(width/2 - 15, -height/2 + 15);
    
    const badge = this.scene.add.circle(0, 0, 12, 0x9b59b6);
    badge.setStrokeStyle(2, 0xffffff);
    
    const text = this.scene.add.text(0, 0, 'P', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'Arial Black'
    });
    text.setOrigin(0.5);
    
    this.phantomBadge.add([badge, text]);
    this.add(this.phantomBadge);
  }

  // デュアルスーツバッジを追加
  private addDualSuitBadge(secondSuit: string, height: number): void {
    const color = (secondSuit === '♥' || secondSuit === '♦') ? '#ff0000' : '#000000';
    
    this.dualSuitBadge = this.scene.add.text(0, height/3, secondSuit, {
      fontSize: '20px',
      color: color,
      fontFamily: 'Arial',
      backgroundColor: '#ffffff',
      padding: { x: 4, y: 2 }
    });
    this.dualSuitBadge.setOrigin(0.5);
    this.dualSuitBadge.setStroke('#000000', 1);
    this.add(this.dualSuitBadge);
  }

  // マークインジケーターを追加
  private addMarkIndicator(width: number, height: number): void {
    this.markIndicator = this.scene.add.graphics();
    
    switch (this.card.markType) {
      case 'bent':
        // 角が曲がっている
        this.markIndicator.fillStyle(0x000000, 0.3);
        this.markIndicator.fillTriangle(
          width/2 - 15, -height/2,
          width/2, -height/2,
          width/2, -height/2 + 15
        );
        break;
      
      case 'scratch':
        // 傷がある
        this.markIndicator.lineStyle(2, 0x666666, 0.5);
        this.markIndicator.lineBetween(-width/3, -height/3, width/3, height/3);
        break;
      
      case 'ink':
        // インクの跡
        this.markIndicator.fillStyle(0x0000ff, 0.2);
        this.markIndicator.fillCircle(-width/3, -height/3, 8);
        break;
      
      case 'glow':
        // 光っている（特殊インク）
        this.background.setStrokeStyle(3, 0xffff00, 0.5);
        break;
    }
    
    if (this.markIndicator) {
      this.add(this.markIndicator);
    }
  }

  // 選択状態を切り替え
  toggleSelection(): void {
    this.selected = !this.selected;
    
    if (this.selected) {
      this.background.setStrokeStyle(3, 0x3498db);
      this.background.setFillStyle(0xe8f4f8);
    } else {
      this.background.setStrokeStyle(2, 0x000000);
      this.background.setFillStyle(0xffffff);
    }
    
    this.emit('selected', this.selected, this.card);
  }

  // カードを更新
  updateCard(card: Card): void {
    this.card = card;
    
    // 既存の要素をクリア
    this.removeAll(true);
    
    // 背景を再作成
    const width = 100;
    const height = 140;
    this.background = this.scene.add.rectangle(0, 0, width, height, 0xffffff);
    this.background.setStrokeStyle(2, 0x000000);
    this.add(this.background);
    
    // カードを再描画
    if (!card.faceUp) {
      this.renderCardBack(width, height);
    } else {
      // ランクとスーツを再描画
      this.rankText = this.scene.add.text(0, -height/3, card.rank, {
        fontSize: '28px',
        color: this.getSuitColor(),
        fontFamily: 'Arial Black'
      });
      this.rankText.setOrigin(0.5);
      this.add(this.rankText);
      
      this.suitText = this.scene.add.text(0, 0, card.suit, {
        fontSize: '32px',
        color: this.getSuitColor(),
        fontFamily: 'Arial'
      });
      this.suitText.setOrigin(0.5);
      this.add(this.suitText);
      
      // 特殊属性を再描画
      if (card.isPhantom()) {
        this.addPhantomBadge(width, height);
      }
      
      if (card.isDualSuit() && card.dualSuit) {
        this.addDualSuitBadge(card.dualSuit, height);
      }
      
      if (card.isMarked()) {
        this.addMarkIndicator(width, height);
      }
    }
  }

  // カードを裏返す
  flip(): void {
    this.card.flip();
    this.updateCard(this.card);
  }

  // 選択可能かどうかを設定
  setSelectable(selectable: boolean): void {
    this.selectable = selectable;
    this.setAlpha(selectable ? 1 : 0.7);
  }

  // カードを取得
  getCard(): Card {
    return this.card;
  }

  // 選択状態を取得
  isSelected(): boolean {
    return this.selected;
  }

  // アニメーション：カードを配る
  dealAnimation(delay: number = 0): void {
    this.setScale(0);
    this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration: 300,
      delay: delay,
      ease: 'Back.easeOut'
    });
  }

  // アニメーション：カードを捨てる
  discardAnimation(targetX: number, targetY: number, onComplete?: () => void): void {
    this.scene.tweens.add({
      targets: this,
      x: targetX,
      y: targetY,
      scaleX: 0.5,
      scaleY: 0.5,
      alpha: 0,
      duration: 500,
      ease: 'Power2',
      onComplete: onComplete
    });
  }
}