import * as Phaser from 'phaser';
import { GameState, GameConfig } from '../systems/GameState';
import { ActionHandler } from '../systems/ActionHandler';
import { CardSprite } from '../ui/CardSprite';
import { Card } from '../models/Card';
import { createCharacter } from '../characters';
import { JobType } from '../types';
import { GameManager } from '../systems/GameManager';
import { SoundManager } from '../systems/SoundManager';
import { createMuteButton } from '../ui/MuteButton';

export class GamePlayScene extends Phaser.Scene {
  private gameState!: GameState;
  private actionHandler!: ActionHandler;
  private cardSprites: CardSprite[] = [];
  
  // UI要素
  private scoreText!: Phaser.GameObjects.Text;
  private targetText!: Phaser.GameObjects.Text;
  private roundText!: Phaser.GameObjects.Text;
  private apText!: Phaser.GameObjects.Text;
  private manaText!: Phaser.GameObjects.Text;
  private bjTotalText!: Phaser.GameObjects.Text;
  private pokerHandText!: Phaser.GameObjects.Text;
  
  // カードエリア
  private handArea!: Phaser.GameObjects.Container;
  private deckSprite!: Phaser.GameObjects.Container;
  private discardSprite!: Phaser.GameObjects.Container;
  
  // アクションボタン
  private drawButton!: Phaser.GameObjects.Container;
  private standButton!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'GamePlayScene' });
  }

  init(data?: { job?: JobType; stage?: number; act?: number }) {
    const gameManager = GameManager.getInstance();
    
    // ゲーム設定を初期化
    const config: GameConfig = {
      targetScore: 500 + (gameManager.getCurrentStage() * 100), // ステージごとに目標スコア増加
      roundLimit: 10,
      job: data?.job || gameManager.getSelectedJob() || 'seer',
      startingAP: 5,
      startingMana: 3,
      stage: data?.stage || gameManager.getCurrentStage(),
      act: data?.act || gameManager.getCurrentAct()
    };
    
    // キャラクター情報を取得
    const character = createCharacter(config.job);
    if (character) {
      const stats = character.getStartingStats();
      config.startingAP = stats.maxAP;
      config.startingMana = stats.maxMana;
    }
    
    // GameStateとActionHandlerを初期化
    this.gameState = new GameState(config);
    this.actionHandler = new ActionHandler(this.gameState);
    
    // スターターレリックを追加
    if (character) {
      const starterRelic = character.getStarterRelic();
      if (starterRelic) {
        this.gameState.getRelicManager().addRelic(starterRelic);
      }
    }
  }

  create() {
    // サウンドマネージャー初期化
    const soundManager = SoundManager.getInstance();
    soundManager.init(this);
    // BGMを非同期で開始
    soundManager.playGameBGM().catch(() => {
      // エラーを無視（BGMが再生されなくてもゲームは続行）
    });
    
    // 背景
    this.add.rectangle(550, 360, 1100, 720, 0x1a1a2e);
    
    // UI要素を作成
    this.createTopUI();
    this.createCardAreas();
    this.createActionButtons();
    this.createBottomUI();
    
    // ミュートボタンを追加（右上隅）
    createMuteButton(this, 'top-right');
    
    // ゲーム開始
    this.gameState.startGame();
    this.updateDisplay();
    soundManager.playShuffle();
  }

  private createTopUI() {
    // ラウンド表示
    const roundBg = this.add.rectangle(100, 40, 180, 60, 0x2c3e50);
    roundBg.setStrokeStyle(2, 0xffffff);
    this.roundText = this.add.text(100, 40, 'Round 1/10', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    // スコア表示
    const scoreBg = this.add.rectangle(330, 40, 220, 60, 0x27ae60);
    scoreBg.setStrokeStyle(2, 0xffffff);
    this.scoreText = this.add.text(330, 30, 'Score: 0', {
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);
    this.targetText = this.add.text(330, 50, 'Target: 500', {
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    // BJ合計表示
    const bjBg = this.add.rectangle(510, 40, 120, 60, 0xe74c3c);
    bjBg.setStrokeStyle(2, 0xffffff);
    this.bjTotalText = this.add.text(510, 40, 'BJ: 0', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    // 役表示
    const roleBg = this.add.rectangle(680, 40, 200, 60, 0xf39c12);
    roleBg.setStrokeStyle(2, 0xffffff);
    this.pokerHandText = this.add.text(680, 40, 'Role: -', {
      fontSize: '18px',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    // HELPボタン
    const helpButton = this.add.container(1020, 40);
    const helpBg = this.add.rectangle(0, 0, 100, 50, 0x3498db);
    helpBg.setStrokeStyle(2, 0xffffff);
    helpBg.setInteractive();
    const helpText = this.add.text(0, 0, 'HELP', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);
    helpButton.add([helpBg, helpText]);
    
    helpBg.on('pointerdown', () => {
      this.scene.launch('HelpOverlay');
    });
  }

  private createCardAreas() {
    // 手札エリア
    this.handArea = this.add.container(550, 320);
    const handBg = this.add.rectangle(0, 0, 760, 200, 0x34495e, 0.3);
    handBg.setStrokeStyle(2, 0x95a5a6);
    this.handArea.add(handBg);
    
    // デッキ
    this.deckSprite = this.add.container(920, 230);
    const deckBg = this.add.rectangle(0, 0, 100, 140, 0x2c3e50);
    deckBg.setStrokeStyle(2, 0xffffff);
    deckBg.setInteractive();
    const deckLabel = this.add.text(0, -80, 'Deck', {
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);
    const deckCount = this.add.text(0, 0, '52', {
      fontSize: '32px',
      color: '#ffffff'
    }).setOrigin(0.5);
    this.deckSprite.add([deckBg, deckLabel, deckCount]);
    
    // 捨て札
    this.discardSprite = this.add.container(920, 410);
    const discardBg = this.add.rectangle(0, 0, 100, 140, 0x7f8c8d);
    discardBg.setStrokeStyle(2, 0xffffff);
    const discardLabel = this.add.text(0, -80, 'Discard', {
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);
    const discardCount = this.add.text(0, 0, '0', {
      fontSize: '32px',
      color: '#ffffff'
    }).setOrigin(0.5);
    this.discardSprite.add([discardBg, discardLabel, discardCount]);
  }

  private createActionButtons() {
    // APアクションボタン
    const apY = 500;
    const buttonWidth = 120;
    const buttonSpacing = 10;
    const startX = 200;
    
    // Draw
    this.drawButton = this.createActionButton(startX, apY, 'Draw', '1 AP', 0x3498db, () => this.handleDraw());
    
    // Stand
    this.standButton = this.createActionButton(startX + buttonWidth + buttonSpacing, apY, 'Stand', '0 AP', 0x27ae60, () => this.handleStand());
    
    // Phantom
    this.createActionButton(startX + (buttonWidth + buttonSpacing) * 2, apY, 'Phantom', '1 AP', 0x9b59b6, () => this.handlePhantom());
    
    // Dual Suit
    this.createActionButton(startX + (buttonWidth + buttonSpacing) * 3, apY, 'Dual Suit', '1 AP', 0xe67e22, () => this.handleDualSuit());
    
    // Face→A
    this.createActionButton(startX + (buttonWidth + buttonSpacing) * 4, apY, 'Face→A', '1 AP', 0xe74c3c, () => this.handleFaceA());
    
    // Copy
    this.createActionButton(startX + (buttonWidth + buttonSpacing) * 5, apY, 'Copy', '1 AP', 0x16a085, () => this.handleCopy());
  }

  private createActionButton(x: number, y: number, label: string, cost: string, color: number, callback?: () => void): Phaser.GameObjects.Container {
    const button = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, 110, 60, color);
    bg.setStrokeStyle(2, 0xffffff);
    bg.setInteractive({ useHandCursor: true });
    
    const labelText = this.add.text(0, -10, label, {
      fontSize: '14px',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    const costText = this.add.text(0, 10, `(${cost})`, {
      fontSize: '12px',
      color: '#ecf0f1'
    }).setOrigin(0.5);
    
    button.add([bg, labelText, costText]);
    
    // ホバー効果
    bg.on('pointerover', () => {
      bg.setScale(1.05);
      bg.setFillStyle(color + 0x222222);
      SoundManager.getInstance().playHover();
    });
    
    bg.on('pointerout', () => {
      bg.setScale(1);
      bg.setFillStyle(color);
    });
    
    // クリック処理
    if (callback) {
      bg.on('pointerdown', () => {
        bg.setScale(0.95);
      });
      
      bg.on('pointerup', () => {
        bg.setScale(1);
        SoundManager.getInstance().playClick();
        callback();
      });
    }
    
    return button;
  }

  private createBottomUI() {
    // マナスキルエリア
    const manaY = 590;
    const manaContainer = this.add.container(550, manaY);
    const manaBg = this.add.rectangle(0, 0, 700, 80, 0x8e44ad, 0.3);
    manaBg.setStrokeStyle(2, 0x9b59b6);
    
    this.manaText = this.add.text(-320, -25, 'Mana: 3/3', {
      fontSize: '18px',
      color: '#ffffff'
    });
    
    const jobLabel = this.add.text(-320, 0, 'Job: Seer', {
      fontSize: '16px',
      color: '#ecf0f1'
    });
    
    manaContainer.add([manaBg, this.manaText, jobLabel]);
    
    // AP表示
    this.apText = this.add.text(200, 470, 'AP: 5/5', {
      fontSize: '20px',
      color: '#ffffff',
      backgroundColor: '#2c3e50',
      padding: { x: 10, y: 5 }
    });
    
    // レリックエリア
    const relicY = 670;
    const relicContainer = this.add.container(550, relicY);
    const relicBg = this.add.rectangle(0, 0, 900, 40, 0x2c3e50, 0.5);
    relicBg.setStrokeStyle(1, 0x7f8c8d);
    const relicLabel = this.add.text(-430, 0, 'Relics:', {
      fontSize: '14px',
      color: '#95a5a6'
    }).setOrigin(0, 0.5);
    relicContainer.add([relicBg, relicLabel]);
  }

  private updateDisplay() {
    const state = this.gameState.getRoundState();
    const stats = this.gameState.getPlayerStats();
    const config = this.gameState.getConfig();
    
    // テキスト更新
    this.roundText.setText(`Round ${this.gameState.getCurrentRound()}/${config.roundLimit}`);
    this.scoreText.setText(`Score: ${this.gameState.getTotalScore()}`);
    this.targetText.setText(`Target: ${config.targetScore}`);
    this.bjTotalText.setText(`BJ: ${state.bjTotal}`);
    this.pokerHandText.setText(`${state.pokerHand}`);
    this.apText.setText(`AP: ${stats.currentAP}/${stats.maxAP}`);
    this.manaText.setText(`Mana: ${stats.currentMana}/${stats.maxMana}`);
    
    // デッキ・捨て札カウント更新
    const deckCount = this.gameState.getDeckRemaining();
    const discardCount = this.gameState.getDiscardCount();
    (this.deckSprite.list[2] as Phaser.GameObjects.Text).setText(deckCount.toString());
    (this.discardSprite.list[2] as Phaser.GameObjects.Text).setText(discardCount.toString());
    
    // 手札の表示を更新
    this.updateHandDisplay(state.hand);
    
    // ボタンの有効/無効を更新
    this.updateButtonStates();
  }

  private updateHandDisplay(hand: Card[]) {
    // 既存のカードスプライトをクリア
    this.cardSprites.forEach(sprite => sprite.destroy());
    this.cardSprites = [];
    
    // 新しいカードスプライトを作成
    const cardWidth = 100;
    const cardSpacing = 10;
    const totalWidth = (cardWidth + cardSpacing) * hand.length - cardSpacing;
    const startX = -totalWidth / 2 + cardWidth / 2;
    
    hand.forEach((card, index) => {
      const x = startX + index * (cardWidth + cardSpacing);
      const cardSprite = new CardSprite(this, x, 0, card);
      this.handArea.add(cardSprite);
      this.cardSprites.push(cardSprite);
      
      // アニメーション
      cardSprite.dealAnimation(index * 100);
    });
  }

  private updateButtonStates() {
    const stats = this.gameState.getPlayerStats();
    const canDraw = this.gameState.canDraw();
    const canStand = this.gameState.canStand();
    
    // Drawボタン
    this.drawButton.setAlpha(canDraw && stats.currentAP >= 1 ? 1 : 0.5);
    (this.drawButton.list[0] as Phaser.GameObjects.Rectangle)
      .setInteractive(canDraw && stats.currentAP >= 1);
    
    // Standボタン
    this.standButton.setAlpha(canStand ? 1 : 0.5);
    (this.standButton.list[0] as Phaser.GameObjects.Rectangle)
      .setInteractive(canStand);
  }

  // アクションハンドラー
  private handleDraw() {
    const result = this.actionHandler.executeAction('DRAW');
    if (result.success) {
      SoundManager.getInstance().playCardDraw();
      this.showMessage(result.message);
      this.updateDisplay();
    } else {
      this.showError(result.message);
    }
  }

  private handleStand() {
    const result = this.actionHandler.executeAction('STAND');
    if (result.success) {
      SoundManager.getInstance().playClick();
      this.showMessage(result.message);
      this.updateDisplay();
      this.handleRoundEnd();
    } else {
      this.showError(result.message);
    }
  }

  private handlePhantom() {
    const result = this.actionHandler.executeAction('PHANTOM');
    if (result.success) {
      SoundManager.getInstance().playPhantom();
      this.showMessage(result.message);
      this.updateDisplay();
    } else {
      this.showError(result.message);
    }
  }

  private handleDualSuit() {
    // TODO: カード選択UIを表示
    this.showMessage('カードを選択してください');
  }

  private handleFaceA() {
    const result = this.actionHandler.executeAction('FACE_A');
    if (result.success) {
      this.showMessage(result.message);
      this.updateDisplay();
    } else {
      this.showError(result.message);
    }
  }

  private handleCopy() {
    // TODO: カード選択UIを表示
    this.showMessage('コピーするカードを選択してください');
  }

  private handleRoundEnd() {
    const phase = this.gameState.getPhase();
    
    if (phase === 'RESULT') {
      // 結果表示
      const state = this.gameState.getRoundState();
      const roundSuccess = state.score >= this.gameState.getConfig().targetScore;
      const message = roundSuccess
        ? `ラウンドクリア！スコア: ${state.score}`
        : `ラウンド失敗...スコア: ${state.score}`;
      
      if (roundSuccess) {
        SoundManager.getInstance().playPerfect();
      } else {
        SoundManager.getInstance().playBust();
      }
      
      this.showMessage(message);
      
      // 2秒後に次のラウンドへ
      this.time.delayedCall(2000, () => {
        this.gameState.nextRound();
        
        if (this.gameState.isGameOver()) {
          this.handleGameOver();
        } else {
          this.updateDisplay();
        }
      });
    }
  }

  private handleGameOver() {
    const totalScore = this.gameState.getTotalScore();
    const targetScore = this.gameState.getConfig().targetScore;
    const victory = totalScore >= targetScore;
    
    const message = victory 
      ? `勝利！総スコア: ${totalScore}`
      : `敗北...総スコア: ${totalScore}`;
    
    if (victory) {
      SoundManager.getInstance().playWin();
    } else {
      SoundManager.getInstance().playLose();
    }
    
    this.showMessage(message);
    
    // GameManagerに結果を保存
    const gameManager = GameManager.getInstance();
    gameManager.addScore(totalScore);
    if (victory) {
      gameManager.addXP(100);
      gameManager.addCoins(50);
      if (totalScore >= targetScore * 1.5) {
        gameManager.recordPerfectClear();
      }
    } else {
      gameManager.addXP(25);
      gameManager.addCoins(10);
    }
    
    // リザルト画面へ遷移
    this.time.delayedCall(2000, () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('ResultScene', {
          victory: victory,
          finalScore: totalScore,
          targetScore: targetScore,
          rounds: this.gameState.getCurrentRound(),
          perfectBonus: totalScore >= targetScore * 1.5 ? 100 : 0,
          earnedCoins: victory ? 50 : 10,
          earnedXP: victory ? 100 : 25
        });
      });
    });
  }

  private showMessage(text: string) {
    const message = this.add.text(550, 200, text, {
      fontSize: '24px',
      color: '#ffffff',
      backgroundColor: '#27ae60',
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5);
    
    this.tweens.add({
      targets: message,
      alpha: 0,
      duration: 2000,
      onComplete: () => message.destroy()
    });
  }

  private showError(text: string) {
    const error = this.add.text(550, 200, text, {
      fontSize: '20px',
      color: '#ffffff',
      backgroundColor: '#e74c3c',
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5);
    
    this.tweens.add({
      targets: error,
      alpha: 0,
      duration: 1500,
      onComplete: () => error.destroy()
    });
  }
}