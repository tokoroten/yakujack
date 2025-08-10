import * as Phaser from 'phaser';
import { JobType } from '../types';
import { GameManager } from '../systems/GameManager';
import { createMuteButton } from '../ui/MuteButton';

interface StageData {
  id: number;
  name: string;
  subtitle: string;
  targetScore: number;
  roundLimit: number;
  enemyCount: number;
  difficulty: string;
  difficultyColor: number;
  description: string;
  isUnlocked: boolean;
  isBoss: boolean;
}

export class StageSelectScene extends Phaser.Scene {
  private selectedJob!: JobType;
  private currentAct: number = 1;
  private stageCards: Phaser.GameObjects.Container[] = [];
  private selectedStage: StageData | null = null;
  private startButton!: Phaser.GameObjects.Container;
  private actTitle!: Phaser.GameObjects.Text;
  private progressBar!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'StageSelectScene' });
  }

  init(data?: { job?: JobType; act?: number }) {
    const gameManager = GameManager.getInstance();
    this.selectedJob = data?.job || gameManager.getSelectedJob() || 'seer';
    this.currentAct = data?.act || gameManager.getCurrentAct();
  }

  create() {
    // 背景
    this.createBackground();
    
    // ミュートボタンを追加（右上隅）
    createMuteButton(this, 'top-right');
    
    // タイトル
    this.createHeader();
    
    // 進行状況バー
    this.createProgressBar();
    
    // ステージカード
    this.createStageCards();
    
    // ボタン
    this.createButtons();
    
    // フェードイン
    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  private createBackground() {
    // ダークグラデーション背景
    const graphics = this.add.graphics();
    const colors = [0x0f0f1e, 0x1a1a2e, 0x16213e];
    
    for (let i = 0; i < 720; i++) {
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(colors[0]),
        Phaser.Display.Color.ValueToColor(colors[2]),
        720,
        i
      );
      graphics.fillStyle(color.color);
      graphics.fillRect(0, i, 1100, 1);
    }
    
    // グリッドパターン
    graphics.lineStyle(1, 0x2c3e50, 0.2);
    for (let x = 0; x < 1100; x += 50) {
      graphics.lineBetween(x, 0, x, 720);
    }
    for (let y = 0; y < 720; y += 50) {
      graphics.lineBetween(0, y, 1100, y);
    }
  }

  private createHeader() {
    // ACTタイトル
    this.actTitle = this.add.text(550, 50, `ACT ${this.currentAct}`, {
      fontSize: '48px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);
    
    // サブタイトル
    const actSubtitles = [
      'The Beginning',
      'Rising Tension',
      'Final Confrontation'
    ];
    
    this.add.text(550, 100, actSubtitles[this.currentAct - 1] || 'Unknown Act', {
      fontSize: '20px',
      color: '#95a5a6'
    }).setOrigin(0.5);
    
    // アニメーション
    this.tweens.add({
      targets: this.actTitle,
      y: 60,
      duration: 1000,
      ease: 'Bounce.easeOut'
    });
  }

  private createProgressBar() {
    this.progressBar = this.add.container(550, 140);
    
    // バー背景
    const barBg = this.add.rectangle(0, 0, 600, 30, 0x2c3e50);
    barBg.setStrokeStyle(2, 0x7f8c8d);
    
    // 進行状況
    const progress = (this.currentAct - 1) / 3; // 3アクト想定
    const progressFill = this.add.rectangle(
      -300 + (300 * progress), 0, 
      600 * progress, 26, 
      0x27ae60
    ).setOrigin(0, 0.5);
    
    // アクトマーカー
    for (let i = 0; i < 4; i++) {
      const x = -300 + (i * 200);
      const marker = this.add.circle(x, 0, 8, i <= this.currentAct - 1 ? 0xFFD700 : 0x555555);
      marker.setStrokeStyle(2, 0xffffff);
      
      const markerLabel = this.add.text(x, -25, i === 3 ? 'SHOP' : `ACT ${i + 1}`, {
        fontSize: '12px',
        color: i <= this.currentAct - 1 ? '#FFD700' : '#888888'
      }).setOrigin(0.5);
      
      this.progressBar.add([marker, markerLabel]);
    }
    
    this.progressBar.add([barBg, progressFill]);
  }

  private createStageCards() {
    const stages = this.getStagesForAct(this.currentAct);
    const cardWidth = 240;
    const cardHeight = 320;
    const spacing = 30;
    const startX = 550 - (cardWidth + spacing) * (stages.length - 1) / 2;
    const cardY = 380;
    
    stages.forEach((stage, index) => {
      const x = startX + index * (cardWidth + spacing);
      const card = this.createStageCard(x, cardY, stage, cardWidth, cardHeight);
      this.stageCards.push(card);
      
      // 順次表示アニメーション
      card.setScale(0);
      card.setAlpha(0);
      this.tweens.add({
        targets: card,
        scale: 1,
        alpha: 1,
        delay: 200 + index * 100,
        duration: 500,
        ease: 'Back.easeOut'
      });
    });
  }

  private createStageCard(
    x: number,
    y: number,
    stage: StageData,
    width: number,
    height: number
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    // カード背景
    const bgColor = stage.isBoss ? 0x8B0000 : 0x2c3e50;
    const bg = this.add.rectangle(0, 0, width, height, bgColor, 0.9);
    bg.setStrokeStyle(3, stage.isUnlocked ? (stage.isBoss ? 0xFFD700 : 0xffffff) : 0x555555);
    
    if (!stage.isUnlocked) {
      // ロック状態
      bg.setFillStyle(0x333333, 0.9);
      const lock = this.add.text(0, 0, '🔒', {
        fontSize: '64px'
      }).setOrigin(0.5);
      
      const lockText = this.add.text(0, 60, 'Clear previous stage', {
        fontSize: '14px',
        color: '#888888'
      }).setOrigin(0.5);
      
      container.add([bg, lock, lockText]);
      return container;
    }
    
    // ステージ番号
    const stageNum = this.add.text(0, -height/2 + 30, `STAGE ${stage.id}`, {
      fontSize: '18px',
      color: '#95a5a6'
    }).setOrigin(0.5);
    
    // ステージ名
    const name = this.add.text(0, -height/2 + 60, stage.name, {
      fontSize: '24px',
      fontFamily: 'Arial Black',
      color: stage.isBoss ? '#FFD700' : '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
    
    // サブタイトル
    const subtitle = this.add.text(0, -height/2 + 90, stage.subtitle, {
      fontSize: '14px',
      color: '#ecf0f1',
      fontStyle: 'italic'
    }).setOrigin(0.5);
    
    // 難易度
    const difficultyBg = this.add.rectangle(0, -height/2 + 120, 100, 25, stage.difficultyColor);
    const difficulty = this.add.text(0, -height/2 + 120, stage.difficulty, {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    // ステージ情報
    const infoY = -20;
    
    // 目標スコア
    const targetBg = this.add.rectangle(0, infoY, width - 20, 30, 0x000000, 0.3);
    const targetText = this.add.text(0, infoY, `Target: ${stage.targetScore}`, {
      fontSize: '16px',
      color: '#FFD700'
    }).setOrigin(0.5);
    
    // ラウンド数
    const roundBg = this.add.rectangle(0, infoY + 35, width - 20, 30, 0x000000, 0.3);
    const roundText = this.add.text(0, infoY + 35, `${stage.roundLimit} Rounds`, {
      fontSize: '16px',
      color: '#3498db'
    }).setOrigin(0.5);
    
    // 敵の数
    const enemyBg = this.add.rectangle(0, infoY + 70, width - 20, 30, 0x000000, 0.3);
    const enemyText = this.add.text(0, infoY + 70, `${stage.enemyCount} Enemies`, {
      fontSize: '16px',
      color: '#e74c3c'
    }).setOrigin(0.5);
    
    // 説明
    const desc = this.add.text(0, height/2 - 40, stage.description, {
      fontSize: '12px',
      color: '#95a5a6',
      align: 'center',
      wordWrap: { width: width - 30 }
    }).setOrigin(0.5);
    
    container.add([
      bg, stageNum, name, subtitle,
      difficultyBg, difficulty,
      targetBg, targetText,
      roundBg, roundText,
      enemyBg, enemyText,
      desc
    ]);
    
    // インタラクション
    if (stage.isUnlocked) {
      bg.setInteractive({ useHandCursor: true });
      
      bg.on('pointerover', () => {
        if (this.selectedStage?.id !== stage.id) {
          container.setScale(1.05);
          bg.setStrokeStyle(3, 0x3498db);
        }
      });
      
      bg.on('pointerout', () => {
        if (this.selectedStage?.id !== stage.id) {
          container.setScale(1);
          bg.setStrokeStyle(3, stage.isBoss ? 0xFFD700 : 0xffffff);
        }
      });
      
      bg.on('pointerdown', () => {
        this.selectStage(stage, container);
      });
    }
    
    return container;
  }

  private getStagesForAct(act: number): StageData[] {
    // アクトごとのステージデータ
    const baseStages: StageData[][] = [
      // Act 1
      [
        {
          id: 1,
          name: 'First Draw',
          subtitle: 'Learn the basics',
          targetScore: 300,
          roundLimit: 8,
          enemyCount: 2,
          difficulty: 'EASY',
          difficultyColor: 0x27ae60,
          description: 'Master the fundamental mechanics',
          isUnlocked: true,
          isBoss: false
        },
        {
          id: 2,
          name: 'Double Down',
          subtitle: 'Raise the stakes',
          targetScore: 500,
          roundLimit: 8,
          enemyCount: 3,
          difficulty: 'NORMAL',
          difficultyColor: 0x3498db,
          description: 'Face tougher opponents',
          isUnlocked: true,
          isBoss: false
        },
        {
          id: 3,
          name: 'House Rules',
          subtitle: 'The dealer awaits',
          targetScore: 700,
          roundLimit: 10,
          enemyCount: 1,
          difficulty: 'BOSS',
          difficultyColor: 0xe74c3c,
          description: 'Defeat the House Dealer',
          isUnlocked: true,
          isBoss: true
        }
      ],
      // Act 2
      [
        {
          id: 4,
          name: 'High Stakes',
          subtitle: 'No room for error',
          targetScore: 800,
          roundLimit: 7,
          enemyCount: 3,
          difficulty: 'HARD',
          difficultyColor: 0xe67e22,
          description: 'Precision is key',
          isUnlocked: true,
          isBoss: false
        },
        {
          id: 5,
          name: 'Royal Flush',
          subtitle: 'Seek perfection',
          targetScore: 1000,
          roundLimit: 8,
          enemyCount: 4,
          difficulty: 'HARD',
          difficultyColor: 0xe67e22,
          description: 'Aim for the best hands',
          isUnlocked: false,
          isBoss: false
        },
        {
          id: 6,
          name: 'Card Shark',
          subtitle: 'Master of deception',
          targetScore: 1200,
          roundLimit: 10,
          enemyCount: 1,
          difficulty: 'BOSS',
          difficultyColor: 0xe74c3c,
          description: 'Face the Card Shark',
          isUnlocked: false,
          isBoss: true
        }
      ],
      // Act 3
      [
        {
          id: 7,
          name: 'Final Table',
          subtitle: 'Champions only',
          targetScore: 1500,
          roundLimit: 6,
          enemyCount: 5,
          difficulty: 'EXTREME',
          difficultyColor: 0x8e44ad,
          description: 'The ultimate test',
          isUnlocked: false,
          isBoss: false
        },
        {
          id: 8,
          name: 'All In',
          subtitle: 'Everything or nothing',
          targetScore: 2000,
          roundLimit: 7,
          enemyCount: 6,
          difficulty: 'EXTREME',
          difficultyColor: 0x8e44ad,
          description: 'Risk it all',
          isUnlocked: false,
          isBoss: false
        },
        {
          id: 9,
          name: 'King of Cards',
          subtitle: 'The final challenge',
          targetScore: 2500,
          roundLimit: 10,
          enemyCount: 1,
          difficulty: 'LEGENDARY',
          difficultyColor: 0xFFD700,
          description: 'Dethrone the King',
          isUnlocked: false,
          isBoss: true
        }
      ]
    ];
    
    return baseStages[act - 1] || [];
  }

  private selectStage(stage: StageData, card: Phaser.GameObjects.Container) {
    // 前の選択を解除
    this.stageCards.forEach(c => {
      c.setScale(1);
      const bg = c.list[0] as Phaser.GameObjects.Rectangle;
      const stageData = this.getStageFromCard(c);
      if (stageData) {
        bg.setStrokeStyle(3, stageData.isBoss ? 0xFFD700 : 0xffffff);
      }
    });
    
    // 新しい選択
    this.selectedStage = stage;
    card.setScale(1.1);
    (card.list[0] as Phaser.GameObjects.Rectangle).setStrokeStyle(4, 0x3498db);
    
    // スタートボタンを有効化
    this.enableStartButton();
  }

  private getStageFromCard(card: Phaser.GameObjects.Container): StageData | null {
    const stages = this.getStagesForAct(this.currentAct);
    const index = this.stageCards.indexOf(card);
    return index >= 0 ? stages[index] : null;
  }

  private createButtons() {
    // スタートボタン
    this.startButton = this.createButton(
      900, 660, 'START', 0x27ae60,
      () => this.startStage(),
      true // 初期状態は無効
    );
    
    // 戻るボタン
    this.createButton(
      200, 660, 'BACK', 0xe74c3c,
      () => this.goBack()
    );
    
    // アクト切り替えボタン（デバッグ用）
    if (this.currentAct < 3) {
      this.createButton(
        550, 660, 'NEXT ACT', 0x3498db,
        () => this.nextAct()
      );
    }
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
    
    const bg = this.add.rectangle(0, 0, 150, 50, color, disabled ? 0.3 : 1);
    bg.setStrokeStyle(2, disabled ? 0x555555 : 0xffffff);
    
    const label = this.add.text(0, 0, text, {
      fontSize: '20px',
      color: disabled ? '#888888' : '#ffffff',
      fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    button.add([bg, label]);
    button.setData('disabled', disabled);
    button.setData('callback', callback);
    button.setData('color', color);
    
    if (!disabled) {
      this.setupButtonInteraction(button);
    }
    
    return button;
  }

  private setupButtonInteraction(button: Phaser.GameObjects.Container) {
    const bg = button.list[0] as Phaser.GameObjects.Rectangle;
    const callback = button.getData('callback');
    
    bg.setInteractive({ useHandCursor: true });
    
    bg.on('pointerover', () => {
      bg.setScale(1.05);
    });
    
    bg.on('pointerout', () => {
      bg.setScale(1);
    });
    
    bg.on('pointerdown', () => {
      bg.setScale(0.95);
    });
    
    bg.on('pointerup', () => {
      bg.setScale(1);
      callback();
    });
  }

  private enableStartButton() {
    if (this.startButton.getData('disabled')) {
      this.startButton.setData('disabled', false);
      
      const bg = this.startButton.list[0] as Phaser.GameObjects.Rectangle;
      const label = this.startButton.list[1] as Phaser.GameObjects.Text;
      
      bg.setFillStyle(0x27ae60, 1);
      bg.setStrokeStyle(2, 0xffffff);
      label.setColor('#ffffff');
      
      this.setupButtonInteraction(this.startButton);
      
      // アニメーション
      this.tweens.add({
        targets: this.startButton,
        scale: { from: 0.9, to: 1 },
        duration: 300,
        ease: 'Back.easeOut'
      });
    }
  }

  private startStage() {
    if (!this.selectedStage) return;
    
    this.cameras.main.fadeOut(500, 0, 0, 0);
    
    this.cameras.main.once('camerafadeoutcomplete', () => {
      // GamePlaySceneへ遷移
      this.scene.start('GamePlayScene', {
        job: this.selectedJob,
        stage: this.selectedStage?.id || 'stage1',
        act: this.currentAct
      });
    });
  }

  private goBack() {
    this.cameras.main.fadeOut(300, 0, 0, 0);
    
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('CharacterSelectScene');
    });
  }

  private nextAct() {
    // 次のアクトへ（デバッグ用）
    if (this.currentAct < 3) {
      this.currentAct++;
      this.scene.restart({ job: this.selectedJob, act: this.currentAct });
    } else {
      // ショップへ
      this.scene.start('ShopScene', { job: this.selectedJob });
    }
  }
}