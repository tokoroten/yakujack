import * as Phaser from 'phaser';
import { GameManager } from '../systems/GameManager';
import { SoundManager } from '../systems/SoundManager';
import { createMuteButton } from '../ui/MuteButton';

export class TitleScene extends Phaser.Scene {
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private startButton!: Phaser.GameObjects.Container;
  private continueButton!: Phaser.GameObjects.Container;
  private settingsButton!: Phaser.GameObjects.Container;
  private creditsButton!: Phaser.GameObjects.Container;
  
  // アニメーション用
  private cards: Phaser.GameObjects.Container[] = [];
  private glowEffect!: Phaser.GameObjects.Graphics;
  
  // BGM初期化フラグ
  private bgmInitialized: boolean = false;
  private clickPrompt!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'TitleScene' });
  }

  create() {
    // サウンドマネージャー初期化
    const soundManager = SoundManager.getInstance();
    soundManager.init(this);
    
    // 背景グラデーション
    this.createBackground();
    
    // タイトルロゴ
    this.createTitle();
    
    // メニューボタン
    this.createMenuButtons();
    
    // 装飾的なカードアニメーション
    this.createCardAnimation();
    
    // バージョン情報
    this.createVersionInfo();
    
    // BGM初期化プロンプト
    this.createClickPrompt();
    
    // ミュートボタンを追加（右上隅）
    createMuteButton(this, 'top-right');
    
    // BGMを非同期で開始（ユーザーのクリック待ち）
    this.input.once('pointerdown', async () => {
      if (!this.bgmInitialized) {
        this.bgmInitialized = true;
        this.clickPrompt.destroy();
        await soundManager.playTitleBGM();
      }
    });
  }

  private createBackground() {
    // グラデーション背景
    const graphics = this.add.graphics();
    const colors = [0x1a1a2e, 0x16213e, 0x0f3460];
    const height = this.cameras.main.height;
    
    for (let i = 0; i < height; i++) {
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(colors[0]),
        Phaser.Display.Color.ValueToColor(colors[1]),
        height,
        i
      );
      graphics.fillStyle(color.color);
      graphics.fillRect(0, i, 1100, 1);
    }
    
    // パーティクル効果
    this.createParticles();
  }

  private createParticles() {
    // キラキラエフェクト
    this.add.particles(0, 0, 'spark', {
      x: { min: 0, max: 1100 },
      y: { min: 0, max: 720 },
      scale: { start: 0.5, end: 0 },
      blendMode: 'ADD',
      lifespan: 3000,
      frequency: 100,
      alpha: { start: 0.8, end: 0 }
    });
  }

  private createTitle() {
    // メインタイトル
    this.titleText = this.add.text(550, 180, '役掛け二十一', {
      fontSize: '72px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 8
    }).setOrigin(0.5);
    
    // サブタイトル
    this.subtitleText = this.add.text(550, 250, 'YAKUJACK', {
      fontSize: '32px',
      fontFamily: 'Arial',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
    
    // グロー効果
    this.glowEffect = this.add.graphics();
    this.createGlowAnimation();
    
    // タイトルアニメーション
    this.tweens.add({
      targets: this.titleText,
      scale: { from: 0, to: 1 },
      duration: 1000,
      ease: 'Back.easeOut'
    });
    
    this.tweens.add({
      targets: this.subtitleText,
      alpha: { from: 0, to: 1 },
      delay: 500,
      duration: 1000
    });
  }

  private createGlowAnimation() {
    this.tweens.add({
      targets: this.glowEffect,
      alpha: { from: 0.3, to: 0.8 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      onUpdate: () => {
        this.glowEffect.clear();
        this.glowEffect.fillStyle(0xFFD700, this.glowEffect.alpha);
        this.glowEffect.fillCircle(550, 180, 200);
      }
    });
  }

  private createMenuButtons() {
    const buttonY = 380;
    const buttonSpacing = 70;
    
    // NEW GAME
    this.startButton = this.createButton(
      550, 
      buttonY, 
      'NEW GAME', 
      0x27ae60,
      () => this.startNewGame()
    );
    
    // CONTINUE
    this.continueButton = this.createButton(
      550, 
      buttonY + buttonSpacing, 
      'CONTINUE', 
      0x3498db,
      () => this.continueGame(),
      !this.hasSaveData() // セーブデータがない場合は無効化
    );
    
    // SETTINGS
    this.settingsButton = this.createButton(
      550, 
      buttonY + buttonSpacing * 2, 
      'SETTINGS', 
      0x9b59b6,
      () => this.openSettings()
    );
    
    // CREDITS
    this.creditsButton = this.createButton(
      550, 
      buttonY + buttonSpacing * 3, 
      'CREDITS', 
      0xe67e22,
      () => this.showCredits()
    );
    
    // ボタンの順次表示アニメーション
    const buttons = [this.startButton, this.continueButton, this.settingsButton, this.creditsButton];
    buttons.forEach((button, index) => {
      button.setScale(0);
      this.tweens.add({
        targets: button,
        scale: 1,
        delay: 800 + index * 100,
        duration: 500,
        ease: 'Back.easeOut'
      });
    });
  }

  private createButton(
    x: number, 
    y: number, 
    text: string, 
    color: number, 
    callback: () => void,
    disabled: boolean = false
  ): Phaser.GameObjects.Container {
    const button = this.add.container(x, y);
    
    // ボタン背景
    const bg = this.add.rectangle(0, 0, 300, 60, color, disabled ? 0.3 : 1);
    bg.setStrokeStyle(3, disabled ? 0x555555 : 0xffffff);
    
    // ボタンテキスト
    const label = this.add.text(0, 0, text, {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: disabled ? '#888888' : '#ffffff'
    }).setOrigin(0.5);
    
    button.add([bg, label]);
    
    if (!disabled) {
      bg.setInteractive({ useHandCursor: true });
      
      // ホバー効果
      bg.on('pointerover', () => {
        bg.setScale(1.05);
        bg.setFillStyle(color + 0x111111);
        SoundManager.getInstance().playHover();
        this.tweens.add({
          targets: button,
          x: x + 5,
          duration: 100
        });
      });
      
      bg.on('pointerout', () => {
        bg.setScale(1);
        bg.setFillStyle(color);
        this.tweens.add({
          targets: button,
          x: x,
          duration: 100
        });
      });
      
      bg.on('pointerdown', () => {
        bg.setScale(0.95);
      });
      
      bg.on('pointerup', () => {
        bg.setScale(1.05);
        SoundManager.getInstance().playClick();
        callback();
      });
    }
    
    return button;
  }

  private createCardAnimation() {
    // 背景に浮かぶカード
    const cardPositions = [
      { x: 150, y: 400, angle: -15 },
      { x: 950, y: 400, angle: 15 },
      { x: 200, y: 150, angle: 10 },
      { x: 900, y: 150, angle: -10 }
    ];
    
    cardPositions.forEach((pos, index) => {
      const card = this.createFloatingCard(pos.x, pos.y, pos.angle);
      this.cards.push(card);
      
      // フローティングアニメーション
      this.tweens.add({
        targets: card,
        y: pos.y + 20,
        angle: pos.angle + 5,
        duration: 3000 + index * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });
  }

  private createFloatingCard(x: number, y: number, angle: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    // カード背景
    const bg = this.add.rectangle(0, 0, 80, 112, 0xffffff, 0.9);
    bg.setStrokeStyle(2, 0x000000);
    
    // ランダムなカード
    const ranks = ['A', 'K', 'Q', 'J'];
    const suits = ['♠', '♥', '♦', '♣'];
    const rank = ranks[Math.floor(Math.random() * ranks.length)];
    const suit = suits[Math.floor(Math.random() * suits.length)];
    
    const rankText = this.add.text(0, -20, rank, {
      fontSize: '24px',
      color: suit === '♥' || suit === '♦' ? '#ff0000' : '#000000',
      fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    const suitText = this.add.text(0, 10, suit, {
      fontSize: '28px',
      color: suit === '♥' || suit === '♦' ? '#ff0000' : '#000000'
    }).setOrigin(0.5);
    
    container.add([bg, rankText, suitText]);
    container.setAngle(angle);
    container.setAlpha(0.3);
    
    return container;
  }

  private createVersionInfo() {
    this.add.text(10, 700, 'v1.0.0 - Beta', {
      fontSize: '14px',
      color: '#888888'
    });
    
    this.add.text(1090, 700, '© 2024 Yakujack', {
      fontSize: '14px',
      color: '#888888'
    }).setOrigin(1, 0);
  }
  
  private createClickPrompt() {
    // BGM開始プロンプト
    this.clickPrompt = this.add.text(550, 650, 'Click anywhere to start music', {
      fontSize: '18px',
      color: '#FFD700',
      backgroundColor: '#000000cc',
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5);
    
    // 点滅アニメーション
    this.tweens.add({
      targets: this.clickPrompt,
      alpha: { from: 1, to: 0.3 },
      duration: 1000,
      yoyo: true,
      repeat: -1
    });
  }

  private startNewGame() {
    // フェードアウト効果
    this.cameras.main.fadeOut(500, 0, 0, 0);
    
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('CharacterSelectScene');
    });
  }

  private continueGame() {
    const gameManager = GameManager.getInstance();
    if (gameManager.loadGame()) {
      // セーブデータをロード成功
      this.cameras.main.fadeOut(500, 0, 0, 0);
      
      this.cameras.main.once('camerafadeoutcomplete', () => {
        // 現在のステージに応じて適切なシーンへ遷移
        if (gameManager.getCurrentStage() % 3 === 0) {
          this.scene.start('ShopScene');
        } else {
          this.scene.start('StageSelectScene');
        }
      });
    }
  }

  private openSettings() {
    // TODO: 設定画面を開く
    console.log('Open settings...');
  }

  private showCredits() {
    // クレジット表示
    const creditsText = this.add.text(550, 360, 
      'Game Design & Programming\nPowered by Claude & Human Collaboration\n\n' +
      'Built with Phaser 3\nTypeScript + Vite\n\n' +
      'Special Thanks\nTo all card game enthusiasts!',
      {
        fontSize: '20px',
        color: '#ffffff',
        align: 'center',
        backgroundColor: '#000000cc',
        padding: { x: 40, y: 30 }
      }
    ).setOrigin(0.5).setAlpha(0);
    
    this.tweens.add({
      targets: creditsText,
      alpha: 1,
      duration: 500
    });
    
    // クリックで閉じる
    this.input.once('pointerdown', () => {
      this.tweens.add({
        targets: creditsText,
        alpha: 0,
        duration: 300,
        onComplete: () => creditsText.destroy()
      });
    });
  }

  private hasSaveData(): boolean {
    const gameManager = GameManager.getInstance();
    return gameManager.hasSaveData();
  }
}