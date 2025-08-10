import * as Phaser from 'phaser';
import { getCharacterSelectionData, CharacterSelectionData } from '../characters';
import { JobType } from '../types';
import { GameManager } from '../systems/GameManager';
import { SoundManager } from '../systems/SoundManager';
import { createMuteButton } from '../ui/MuteButton';

export class CharacterSelectScene extends Phaser.Scene {
  private characters: CharacterSelectionData[] = [];
  private selectedCharacter: JobType | null = null;
  private characterCards: Phaser.GameObjects.Container[] = [];
  private detailPanel!: Phaser.GameObjects.Container;
  private startButton!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'CharacterSelectScene' });
  }

  create() {
    // サウンドマネージャー初期化
    const soundManager = SoundManager.getInstance();
    soundManager.init(this);
    
    // 背景
    this.createBackground();
    
    // タイトル
    this.createHeader();
    
    // キャラクターカード
    this.createCharacterCards();
    
    // 詳細パネル
    this.createDetailPanel();
    
    // ボタン
    this.createButtons();
    
    // ミュートボタンを追加（右上隅）
    createMuteButton(this, 'top-right');
    
    // フェードイン
    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  private createBackground() {
    // グラデーション背景
    this.add.rectangle(550, 360, 1100, 720, 0x1a1a2e);
    
    // パターン
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x2c3e50, 0.3);
    for (let i = 0; i < 1100; i += 50) {
      graphics.lineBetween(i, 0, i, 720);
    }
    for (let i = 0; i < 720; i += 50) {
      graphics.lineBetween(0, i, 1100, i);
    }
  }

  private createHeader() {
    // タイトル
    const title = this.add.text(550, 50, 'CHARACTER SELECT', {
      fontSize: '48px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);
    
    // サブタイトル
    this.add.text(550, 100, 'Choose your archetype', {
      fontSize: '20px',
      color: '#95a5a6'
    }).setOrigin(0.5);
    
    // アニメーション
    this.tweens.add({
      targets: title,
      y: 60,
      duration: 1000,
      ease: 'Bounce.easeOut'
    });
  }

  private createCharacterCards() {
    this.characters = getCharacterSelectionData();
    const cardWidth = 280;
    const cardHeight = 400;
    const spacing = 30;
    const startX = 550 - (cardWidth + spacing) * (this.characters.length - 1) / 2;
    const cardY = 320;
    
    this.characters.forEach((char, index) => {
      const x = startX + index * (cardWidth + spacing);
      const card = this.createCharacterCard(x, cardY, char, cardWidth, cardHeight);
      this.characterCards.push(card);
      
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

  private createCharacterCard(
    x: number, 
    y: number, 
    character: CharacterSelectionData,
    width: number,
    height: number
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    // カード背景
    const bg = this.add.rectangle(0, 0, width, height, 
      Phaser.Display.Color.HexStringToColor(character.color).color, 0.9
    );
    bg.setStrokeStyle(3, 0xffffff);
    
    // ロック状態の場合
    if (!character.isUnlocked) {
      bg.setFillStyle(0x333333, 0.9);
      const lock = this.add.text(0, 0, '🔒', {
        fontSize: '64px'
      }).setOrigin(0.5);
      
      const unlockText = this.add.text(0, 60, character.unlockCondition || 'Locked', {
        fontSize: '14px',
        color: '#888888',
        align: 'center',
        wordWrap: { width: width - 20 }
      }).setOrigin(0.5);
      
      container.add([bg, lock, unlockText]);
      return container;
    }
    
    // アイコン
    const icon = this.add.text(0, -height/2 + 60, character.icon, {
      fontSize: '72px'
    }).setOrigin(0.5);
    
    // 名前
    const name = this.add.text(0, -height/2 + 120, character.name, {
      fontSize: '28px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
    
    // タイトル
    const title = this.add.text(0, -height/2 + 150, character.title, {
      fontSize: '18px',
      color: '#FFD700'
    }).setOrigin(0.5);
    
    // 難易度
    const difficulty = this.add.text(0, -height/2 + 180, character.difficulty, {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    // 説明（短縮版）
    const shortDesc = character.description.length > 100 
      ? character.description.substring(0, 100) + '...'
      : character.description;
    const desc = this.add.text(0, -20, shortDesc, {
      fontSize: '13px',
      color: '#ecf0f1',
      align: 'center',
      wordWrap: { width: width - 40 },
      lineSpacing: 2
    }).setOrigin(0.5);
    
    // スキルプレビュー
    const skillsY = 80;
    character.skills.forEach((skill, i) => {
      if (i >= 2) return; // 最初の2つのみ表示
      
      const skillBg = this.add.rectangle(0, skillsY + i * 35, width - 40, 30, 0x000000, 0.3);
      const skillText = this.add.text(0, skillsY + i * 35, 
        `${skill.name} (${skill.cost})`, {
        fontSize: '12px',
        color: '#ffffff'
      }).setOrigin(0.5);
      
      container.add([skillBg, skillText]);
    });
    
    container.add([bg, icon, name, title, difficulty, desc]);
    
    // インタラクション
    bg.setInteractive({ useHandCursor: true });
    
    bg.on('pointerover', () => {
      if (this.selectedCharacter !== character.id) {
        container.setScale(1.05);
        bg.setStrokeStyle(3, 0xFFD700);
        SoundManager.getInstance().playHover();
      }
    });
    
    bg.on('pointerout', () => {
      if (this.selectedCharacter !== character.id) {
        container.setScale(1);
        bg.setStrokeStyle(3, 0xffffff);
      }
    });
    
    bg.on('pointerdown', () => {
      SoundManager.getInstance().playCardSelect();
      this.selectCharacter(character, container);
    });
    
    return container;
  }

  private createDetailPanel() {
    this.detailPanel = this.add.container(550, 570);
    
    // パネル背景
    const bg = this.add.rectangle(0, 0, 900, 140, 0x2c3e50, 0.9);
    bg.setStrokeStyle(2, 0x95a5a6);
    
    const infoText = this.add.text(0, 0, 'Select a character to see details', {
      fontSize: '18px',
      color: '#95a5a6',
      align: 'center'
    }).setOrigin(0.5);
    
    this.detailPanel.add([bg, infoText]);
    this.detailPanel.setAlpha(0);
  }

  private selectCharacter(character: CharacterSelectionData, card: Phaser.GameObjects.Container) {
    if (!character.isUnlocked) return;
    
    // 前の選択を解除
    this.characterCards.forEach(c => {
      c.setScale(1);
      (c.list[0] as Phaser.GameObjects.Rectangle).setStrokeStyle(3, 0xffffff);
    });
    
    // 新しい選択
    this.selectedCharacter = character.id;
    card.setScale(1.1);
    (card.list[0] as Phaser.GameObjects.Rectangle).setStrokeStyle(4, 0xFFD700);
    
    // 詳細パネルを更新
    this.updateDetailPanel(character);
    
    // スタートボタンを有効化
    this.enableStartButton();
  }

  private updateDetailPanel(character: CharacterSelectionData) {
    // パネルをクリア
    this.detailPanel.removeAll(true);
    
    // 新しい背景（高さを増やして折り返しテキストに対応）
    const bg = this.add.rectangle(0, 0, 900, 140, 0x2c3e50, 0.9);
    bg.setStrokeStyle(2, 0xFFD700);
    
    // キャラクター詳細
    const detailText = this.add.text(-420, -40, character.description, {
      fontSize: '14px',
      color: '#ffffff',
      wordWrap: { width: 500 }
    });
    
    // スキル詳細
    const skillsTitle = this.add.text(150, -40, 'SKILLS:', {
      fontSize: '16px',
      color: '#FFD700',
      fontFamily: 'Arial Black'
    });
    
    const skillsList = character.skills.map((skill) => 
      `${skill.name} (${skill.cost}): ${skill.description}`
    ).join('\n');
    
    const skillsText = this.add.text(150, -15, skillsList, {
      fontSize: '12px',
      color: '#ecf0f1',
      lineSpacing: 5,
      wordWrap: { width: 320 }
    });
    
    this.detailPanel.add([bg, detailText, skillsTitle, skillsText]);
    
    // フェードイン
    this.tweens.add({
      targets: this.detailPanel,
      alpha: 1,
      duration: 300
    });
  }

  private createButtons() {
    // スタートボタン
    this.startButton = this.createButton(
      900, 660, 'START', 0x27ae60,
      () => this.startGame(),
      true // 初期状態は無効
    );
    
    // 戻るボタン
    this.createButton(
      200, 660, 'BACK', 0xe74c3c,
      () => this.goBack()
    );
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
      SoundManager.getInstance().playHover();
    });
    
    bg.on('pointerout', () => {
      bg.setScale(1);
    });
    
    bg.on('pointerdown', () => {
      bg.setScale(0.95);
    });
    
    bg.on('pointerup', () => {
      bg.setScale(1);
      SoundManager.getInstance().playClick();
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

  private startGame() {
    if (!this.selectedCharacter) return;
    
    // GameManagerにジョブを保存
    const gameManager = GameManager.getInstance();
    gameManager.setSelectedJob(this.selectedCharacter);
    
    this.cameras.main.fadeOut(500, 0, 0, 0);
    
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('StageSelectScene');
    });
  }

  private goBack() {
    this.cameras.main.fadeOut(300, 0, 0, 0);
    
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('TitleScene');
    });
  }
}