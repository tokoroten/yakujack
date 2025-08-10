import * as Phaser from 'phaser';
import { JobType } from '../types';
import { GameManager } from '../systems/GameManager';
import { SoundManager } from '../systems/SoundManager';
import { createMuteButton } from '../ui/MuteButton';

interface ResultData {
  victory: boolean;
  finalScore: number;
  targetScore: number;
  rounds?: number;
  perfectBonus?: number;
  earnedCoins?: number;
  earnedXP?: number;
  stage?: number;
  act?: number;
  job?: JobType;
}

export class ResultScene extends Phaser.Scene {
  private resultData!: ResultData;
  private continueButton!: Phaser.GameObjects.Container;
  private retryButton!: Phaser.GameObjects.Container;
  private mainMenuButton!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'ResultScene' });
  }

  init(data: ResultData) {
    const gameManager = GameManager.getInstance();
    
    // デフォルト値を設定
    this.resultData = {
      victory: data.victory,
      finalScore: data.finalScore,
      targetScore: data.targetScore,
      rounds: data.rounds || 0,
      perfectBonus: data.perfectBonus || 0,
      earnedCoins: data.earnedCoins || 0,
      earnedXP: data.earnedXP || 0,
      stage: data.stage || gameManager.getCurrentStage(),
      act: data.act || gameManager.getCurrentAct(),
      job: data.job || gameManager.getSelectedJob() || 'seer'
    };
  }

  create() {
    // サウンドマネージャー初期化
    const soundManager = SoundManager.getInstance();
    soundManager.init(this);
    
    // 背景
    this.createBackground();
    
    // 結果表示
    this.createResultDisplay();
    
    // 統計情報
    this.createStatistics();
    
    // 報酬表示
    if (this.resultData.victory) {
      this.createRewards();
    }
    
    // ボタン
    this.createButtons();
    
    // ミュートボタンを追加（右上隅）
    createMuteButton(this, 'top-right');
    
    // フェードイン
    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  private createBackground() {
    // 勝利/敗北で色を変える
    const baseColor = this.resultData.victory ? 0x0a3d0a : 0x3d0a0a;
    this.add.rectangle(550, 360, 1100, 720, baseColor);
    
    // パーティクル効果（勝利時のみ）
    if (this.resultData.victory) {
      this.createVictoryParticles();
    } else {
      this.createDefeatOverlay();
    }
  }

  private createVictoryParticles() {
    // 紙吹雪エフェクト
    const colors = [0xFFD700, 0xFF6B6B, 0x4ECDC4, 0x45B7D1, 0xFDCB6E];
    
    for (let i = 0; i < 50; i++) {
      const confetti = this.add.rectangle(
        Math.random() * 1100,
        -50,
        10,
        20,
        colors[Math.floor(Math.random() * colors.length)]
      );
      
      this.tweens.add({
        targets: confetti,
        y: 770,
        x: confetti.x + (Math.random() - 0.5) * 200,
        angle: Math.random() * 720,
        duration: 3000 + Math.random() * 2000,
        delay: Math.random() * 1000,
        ease: 'Sine.easeIn',
        repeat: -1
      });
    }
  }

  private createDefeatOverlay() {
    // 暗い雰囲気のオーバーレイ
    const graphics = this.add.graphics();
    graphics.fillStyle(0x000000, 0.3);
    graphics.fillRect(0, 0, 1100, 720);
    
    // 雨のエフェクト
    for (let i = 0; i < 30; i++) {
      const rain = this.add.rectangle(
        Math.random() * 1100,
        -50,
        2,
        20,
        0x4a5568,
        0.5
      );
      
      this.tweens.add({
        targets: rain,
        y: 770,
        duration: 1000 + Math.random() * 500,
        delay: Math.random() * 2000,
        ease: 'Linear',
        repeat: -1
      });
    }
  }

  private createResultDisplay() {
    // 結果タイトル
    const resultText = this.resultData.victory ? 'VICTORY!' : 'DEFEAT';
    const resultColor = this.resultData.victory ? '#FFD700' : '#e74c3c';
    
    const title = this.add.text(550, 100, resultText, {
      fontSize: '72px',
      fontFamily: 'Arial Black',
      color: resultColor,
      stroke: '#000000',
      strokeThickness: 8
    }).setOrigin(0.5);
    
    // アニメーション
    if (this.resultData.victory) {
      this.tweens.add({
        targets: title,
        scale: { from: 0, to: 1.2 },
        duration: 1000,
        ease: 'Bounce.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: title,
            scale: 1,
            duration: 500,
            yoyo: true,
            repeat: -1
          });
        }
      });
    } else {
      title.setScale(0);
      this.tweens.add({
        targets: title,
        scale: 1,
        duration: 1000,
        ease: 'Power2'
      });
    }
    
    // ステージ情報
    this.add.text(550, 160, 
      `Act ${this.resultData.act} - Stage ${this.resultData.stage}`, {
      fontSize: '24px',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    // スコア表示
    const scoreContainer = this.add.container(550, 240);
    const scoreBg = this.add.rectangle(0, 0, 400, 80, 0x2c3e50, 0.9);
    scoreBg.setStrokeStyle(3, this.resultData.victory ? 0xFFD700 : 0xe74c3c);
    
    const scoreTitle = this.add.text(0, -20, 'FINAL SCORE', {
      fontSize: '20px',
      color: '#95a5a6'
    }).setOrigin(0.5);
    
    const scoreValue = this.add.text(0, 10, 
      `${this.resultData.finalScore} / ${this.resultData.targetScore}`, {
      fontSize: '32px',
      fontFamily: 'Arial Black',
      color: this.resultData.victory ? '#27ae60' : '#e74c3c'
    }).setOrigin(0.5);
    
    scoreContainer.add([scoreBg, scoreTitle, scoreValue]);
    
    // スコアアニメーション
    let displayScore = 0;
    const scoreCounter = this.time.addEvent({
      delay: 30,
      callback: () => {
        displayScore = Math.min(displayScore + Math.ceil(this.resultData.finalScore / 30), 
          this.resultData.finalScore);
        scoreValue.setText(`${displayScore} / ${this.resultData.targetScore}`);
        if (displayScore >= this.resultData.finalScore) {
          scoreCounter.destroy();
        }
      },
      repeat: 30
    });
  }

  private createStatistics() {
    const statsContainer = this.add.container(550, 380);
    
    // 統計背景
    const bg = this.add.rectangle(0, 0, 700, 180, 0x34495e, 0.8);
    bg.setStrokeStyle(2, 0x95a5a6);
    
    const title = this.add.text(0, -70, 'STATISTICS', {
      fontSize: '24px',
      fontFamily: 'Arial Black',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    // 統計項目
    const gameManager = GameManager.getInstance();
    const playerStats = gameManager.getPlayerStats();
    
    const stats = [
      { label: 'Rounds Played', value: this.resultData.rounds?.toString() || '0' },
      { label: 'Score Achieved', value: `${this.resultData.finalScore}/${this.resultData.targetScore}` },
      { label: 'Perfect Bonus', value: this.resultData.perfectBonus?.toString() || '0' },
      { label: 'Total Coins', value: playerStats.coins.toString() },
      { label: 'Player Level', value: `Lv.${playerStats.level}` }
    ];
    
    const statTexts: Phaser.GameObjects.Text[] = [];
    stats.forEach((stat, index) => {
      const x = index < 3 ? -200 : 100;
      const y = -30 + (index % 3) * 35;
      
      const label = this.add.text(x, y, `${stat.label}:`, {
        fontSize: '16px',
        color: '#95a5a6'
      });
      
      const value = this.add.text(x + 150, y, stat.value, {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Arial Black'
      });
      
      statTexts.push(label, value);
    });
    
    statsContainer.add([bg, title, ...statTexts]);
    
    // 順次表示アニメーション
    statsContainer.setAlpha(0);
    this.tweens.add({
      targets: statsContainer,
      alpha: 1,
      delay: 500,
      duration: 1000
    });
  }

  private createRewards() {
    const rewardsContainer = this.add.container(550, 540);
    
    // 報酬背景
    const bg = this.add.rectangle(0, 0, 500, 80, 0xFFD700, 0.2);
    bg.setStrokeStyle(3, 0xFFD700);
    
    const title = this.add.text(-200, 0, 'REWARDS:', {
      fontSize: '20px',
      fontFamily: 'Arial Black',
      color: '#FFD700'
    }).setOrigin(0, 0.5);
    
    // 報酬アイテム
    const moneyReward = this.add.text(-50, 0, `💰 +${this.resultData.earnedCoins || 0}`, {
      fontSize: '24px',
      color: '#FFD700'
    }).setOrigin(0.5);
    
    const xpReward = this.add.text(50, 0, `⭐ +${this.resultData.earnedXP || 0} XP`, {
      fontSize: '24px',
      color: '#4ECDC4'
    }).setOrigin(0.5);
    
    // 特別報酬（パーフェクトクリアなど）
    if (this.resultData.finalScore >= this.resultData.targetScore * 1.5) {
      const bonusReward = this.add.text(160, 0, '🎁 BONUS!', {
        fontSize: '24px',
        color: '#FF6B6B'
      }).setOrigin(0.5);
      rewardsContainer.add(bonusReward);
    }
    
    rewardsContainer.add([bg, title, moneyReward, xpReward]);
    
    // バウンスアニメーション
    rewardsContainer.setScale(0);
    this.tweens.add({
      targets: rewardsContainer,
      scale: 1,
      delay: 1000,
      duration: 500,
      ease: 'Back.easeOut'
    });
  }

  private createButtons() {
    const buttonY = 640;
    
    if (this.resultData.victory) {
      // 続行ボタン（勝利時）
      this.continueButton = this.createButton(
        550, buttonY, 'CONTINUE', 0x27ae60,
        () => this.continue()
      );
    } else {
      // リトライボタン（敗北時）
      this.retryButton = this.createButton(
        450, buttonY, 'RETRY', 0xe74c3c,
        () => this.retry()
      );
      
      // メインメニューボタン
      this.mainMenuButton = this.createButton(
        650, buttonY, 'MAIN MENU', 0x3498db,
        () => this.mainMenu()
      );
    }
    
    // ボタンの順次表示
    const buttons = [this.continueButton, this.retryButton, this.mainMenuButton].filter(b => b);
    buttons.forEach((button, index) => {
      if (button) {
        button.setScale(0);
        this.tweens.add({
          targets: button,
          scale: 1,
          delay: 1500 + index * 200,
          duration: 500,
          ease: 'Back.easeOut'
        });
      }
    });
  }

  private createButton(
    x: number,
    y: number,
    text: string,
    color: number,
    callback: () => void
  ): Phaser.GameObjects.Container {
    const button = this.add.container(x, y);
    
    const bg = this.add.rectangle(0, 0, 200, 60, color);
    bg.setStrokeStyle(3, 0xffffff);
    
    const label = this.add.text(0, 0, text, {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    button.add([bg, label]);
    
    bg.setInteractive({ useHandCursor: true });
    
    // ホバー効果
    bg.on('pointerover', () => {
      bg.setScale(1.05);
      SoundManager.getInstance().playHover();
      this.tweens.add({
        targets: button,
        y: y - 5,
        duration: 100
      });
    });
    
    bg.on('pointerout', () => {
      bg.setScale(1);
      this.tweens.add({
        targets: button,
        y: y,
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
    
    return button;
  }

  private continue() {
    const gameManager = GameManager.getInstance();
    
    // 次のステージへ進む
    gameManager.advanceStage();
    gameManager.saveGame(); // 進行状況を保存
    
    this.cameras.main.fadeOut(500, 0, 0, 0);
    
    this.cameras.main.once('camerafadeoutcomplete', () => {
      // 3ステージごとにショップへ
      if (gameManager.getCurrentStage() % 3 === 0) {
        this.scene.start('ShopScene');
      } else {
        this.scene.start('StageSelectScene');
      }
    });
  }

  private retry() {
    this.cameras.main.fadeOut(500, 0, 0, 0);
    
    this.cameras.main.once('camerafadeoutcomplete', () => {
      // 同じステージをリトライ
      this.scene.start('GamePlayScene', {
        job: this.resultData.job,
        stage: this.resultData.stage,
        act: this.resultData.act
      });
    });
  }

  private mainMenu() {
    const gameManager = GameManager.getInstance();
    gameManager.saveGame(); // 現在の進行状況を保存
    
    this.cameras.main.fadeOut(500, 0, 0, 0);
    
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('TitleScene');
    });
  }
}