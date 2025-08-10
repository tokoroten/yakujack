import Phaser from 'phaser';
import { HelpOverlay } from './HelpOverlay';

export class LayoutTestScene extends Phaser.Scene {
  private helpOverlay!: HelpOverlay;
  private isPeeking: boolean = false; // デッキを覗いているかどうか
  private peekCount: number = 3; // 覗く枚数

  constructor() {
    super({ key: 'LayoutTestScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    
    // 背景グラデーション効果
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0d1117, 0x0d1117, 0x161b22, 0x1a1f2e, 1);
    bg.fillRect(0, 0, 1100, 720);
    
    // 微細なグリッドパターン
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x1c2128, 0.1);
    for (let x = 0; x <= 1100; x += 50) {
      grid.lineBetween(x, 0, x, 720);
    }
    for (let y = 0; y <= 720; y += 50) {
      grid.lineBetween(0, y, 1100, y);
    }
    
    this.createHUD();
    this.createCardArea();
    this.createActionButtons();
    this.createDeckArea();
    this.createRelicArea();
    this.createHelpButton();
    
    // ヘルプオーバーレイ作成
    this.helpOverlay = new HelpOverlay(this);
    
    // デバッグモード切り替え（目立たないデザイン）
    const debugButton = this.add.text(1040, 690, '[D]ebug', {
      fontSize: '11px',
      color: '#546e7a',
      fontFamily: 'Consolas, monospace'
    }).setInteractive({ useHandCursor: true });
    debugButton.setAlpha(0.6);
    
    debugButton.on('pointerover', () => {
      debugButton.setAlpha(1);
    });
    
    debugButton.on('pointerout', () => {
      debugButton.setAlpha(0.6);
    });
    
    debugButton.on('pointerdown', () => {
      this.scene.launch('LayoutDebugScene');
    });
    
    this.input.keyboard?.on('keydown-D', () => {
      if (this.scene.isActive('LayoutDebugScene')) {
        this.scene.stop('LayoutDebugScene');
      } else {
        this.scene.launch('LayoutDebugScene');
      }
    });
    
    // Hキーでヘルプ表示
    this.input.keyboard?.on('keydown-H', () => {
      this.helpOverlay.toggle();
    });
    
    // ESCキーでヘルプを閉じる
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.helpOverlay.getIsVisible()) {
        this.helpOverlay.hide();
      }
    });

    // スクリーンショット機能
    this.input.keyboard?.on('keydown-S', () => {
      this.game.renderer.snapshot((image: HTMLImageElement) => {
        const link = document.createElement('a');
        link.download = `layout-${Date.now()}.png`;
        link.href = image.src;
        link.click();
      });
    });

    // 要素の座標をコンソールに出力
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      console.log(`Clicked at: x=${Math.round(pointer.x)}, y=${Math.round(pointer.y)}`);
    });
  }

  private createHUD() {
    // HUDエリア: 上部80px全体（グラデーション効果）
    const hudBg = this.add.graphics();
    hudBg.fillGradientStyle(0x161b22, 0x161b22, 0x0d1117, 0x0d1117, 0.95);
    hudBg.fillRect(0, 0, 1100, 80);
    hudBg.lineStyle(1, 0x30363d, 0.5);
    hudBg.strokeRect(0, 79, 1100, 1);
    
    // ラウンド情報（コンパクト化）
    const roundContainer = this.add.graphics();
    roundContainer.fillStyle(0x21262d, 0.9);
    roundContainer.fillRoundedRect(30, 17, 100, 46, 10);
    roundContainer.lineStyle(1, 0x30363d, 1);
    roundContainer.strokeRoundedRect(30, 17, 100, 46, 10);
    const roundText = this.add.text(80, 40, 'Round 1/5', {
      fontSize: '14px',
      color: '#f0f6fc',
      fontFamily: 'Segoe UI, system-ui, sans-serif',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    // 経験値表示
    const xpContainer = this.add.graphics();
    xpContainer.fillStyle(0x6366f1, 0.9);
    xpContainer.fillRoundedRect(140, 17, 120, 46, 10);
    xpContainer.lineStyle(1, 0x818cf8, 0.8);
    xpContainer.strokeRoundedRect(140, 17, 120, 46, 10);
    
    // XPバーの背景
    const xpBarBg = this.add.graphics();
    xpBarBg.fillStyle(0x1e1b4b, 1);
    xpBarBg.fillRoundedRect(150, 45, 100, 8, 4);
    
    // XPバーの進捗
    const xpBar = this.add.graphics();
    xpBar.fillStyle(0xa78bfa, 1);
    xpBar.fillRoundedRect(150, 45, 65, 8, 4); // 65%進捗
    
    const xpText = this.add.text(200, 30, 'Lv.3 XP:65/100', {
      fontSize: '12px',
      color: '#f0f6fc',
      fontFamily: 'Segoe UI, system-ui, sans-serif'
    }).setOrigin(0.5);
    
    // 通貨表示
    const coinContainer = this.add.graphics();
    coinContainer.fillStyle(0xeab308, 0.9);
    coinContainer.fillRoundedRect(270, 17, 100, 46, 10);
    coinContainer.lineStyle(1, 0xfde047, 0.8);
    coinContainer.strokeRoundedRect(270, 17, 100, 46, 10);
    
    // コインアイコン
    const coinIcon = this.add.graphics();
    coinIcon.fillStyle(0xfbbf24, 1);
    coinIcon.fillCircle(290, 40, 12);
    coinIcon.lineStyle(2, 0xf59e0b, 1);
    coinIcon.strokeCircle(290, 40, 12);
    
    const coinText = this.add.text(340, 40, '250', {
      fontSize: '18px',
      color: '#422006',
      fontFamily: 'Segoe UI, system-ui, sans-serif',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    
    // スコア表示
    const scoreContainer = this.add.graphics();
    scoreContainer.fillStyle(0x238636, 0.9);
    scoreContainer.fillRoundedRect(380, 17, 200, 46, 10);
    scoreContainer.lineStyle(1, 0x2ea043, 0.8);
    scoreContainer.strokeRoundedRect(380, 17, 200, 46, 10);
    const scoreText = this.add.text(480, 40, 'Score: 420 / 1200', {
      fontSize: '16px',
      color: '#f0f6fc',
      fontFamily: 'Segoe UI, system-ui, sans-serif',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    // ステージ目標スコア
    const targetContainer = this.add.graphics();
    targetContainer.fillStyle(0x1f6feb, 0.9);
    targetContainer.fillRoundedRect(590, 17, 120, 46, 10);
    targetContainer.lineStyle(1, 0x388bfd, 0.8);
    targetContainer.strokeRoundedRect(590, 17, 120, 46, 10);
    const targetText = this.add.text(650, 40, 'Target: 1000', {
      fontSize: '14px',
      color: '#f0f6fc',
      fontFamily: 'Segoe UI, system-ui, sans-serif'
    }).setOrigin(0.5);
  }
  
  private createHelpButton() {
    // HELPボタン（右上）
    const helpButton = this.add.graphics();
    helpButton.fillStyle(0x1f6feb, 0.9);
    helpButton.fillRoundedRect(980, 20, 80, 40, 10);
    helpButton.lineStyle(1, 0x388bfd, 0.8);
    helpButton.strokeRoundedRect(980, 20, 80, 40, 10);
    
    const helpHitArea = this.add.rectangle(1020, 40, 80, 40, 0x000000, 0);
    helpHitArea.setInteractive({ useHandCursor: true });
    
    const helpText = this.add.text(1020, 40, 'HELP', {
      fontSize: '14px',
      color: '#f0f6fc',
      fontStyle: 'bold',
      fontFamily: 'Segoe UI, system-ui, sans-serif'
    }).setOrigin(0.5);
    
    // ホバーエフェクト
    helpHitArea.on('pointerover', () => {
      helpButton.clear();
      helpButton.fillStyle(0x388bfd, 1);
      helpButton.fillRoundedRect(980, 20, 80, 40, 10);
      helpButton.lineStyle(1, 0x58a6ff, 1);
      helpButton.strokeRoundedRect(980, 20, 80, 40, 10);
      helpText.y = 39;  // 1ピクセル上に移動
    });
    
    helpHitArea.on('pointerout', () => {
      helpButton.clear();
      helpButton.fillStyle(0x1f6feb, 0.9);
      helpButton.fillRoundedRect(980, 20, 80, 40, 10);
      helpButton.lineStyle(1, 0x388bfd, 0.8);
      helpButton.strokeRoundedRect(980, 20, 80, 40, 10);
      helpText.y = 40;  // 元の位置に戻す
    });
    
    // クリックでヘルプ表示
    helpHitArea.on('pointerdown', () => {
      this.helpOverlay.show();
    });
  }

  private createCardArea() {
    // カードエリア: 中央に広く配置（改善されたデザイン）
    const cardAreaBg = this.add.graphics();
    cardAreaBg.fillStyle(0x161b22, 0.6);
    cardAreaBg.fillRoundedRect(70, 120, 760, 280, 15);
    cardAreaBg.lineStyle(1, 0x30363d, 0.5);
    cardAreaBg.strokeRoundedRect(70, 120, 760, 280, 15);
    
    const handLabel = this.add.text(100, 140, 'Hand:', {
      fontSize: '18px',
      color: '#c9d1d9',
      fontFamily: 'Segoe UI, system-ui, sans-serif',
      fontStyle: 'bold'
    });
    
    // カード配置（中央寄せで間隔を広く）
    const cards = [
      { rank: 'A', suit: '♠', x: 200, y: 250 },
      { rank: 'K', suit: '♥', x: 320, y: 250 },
      { rank: '7', suit: '♦', x: 440, y: 250 },
      { rank: '7', suit: '♣', x: 560, y: 250 },
      { rank: '3', suit: '♥', x: 680, y: 250, phantom: true }
    ];
    
    cards.forEach((card, index) => {
      this.createCard(card.x, card.y, card.rank, card.suit, card.phantom || false, index === cards.length - 1);
    });
    
    // 計算結果表示（背景付き）
    const calcBg = this.add.graphics();
    calcBg.fillStyle(0x0d1117, 0.7);
    calcBg.fillRoundedRect(90, 340, 650, 45, 8);
    calcBg.lineStyle(1, 0x30363d, 0.3);
    calcBg.strokeRoundedRect(90, 340, 650, 45, 8);
    
    const bjCalc = this.add.text(100, 355, 'BJ Total: 18 (A=1, K=10, 7, 7, phantom:3)', {
      fontSize: '13px',
      color: '#8b949e',
      fontFamily: 'Consolas, Courier New, monospace'
    });
    
    const roleCalc = this.add.text(100, 370, 'Best Role: Pair of 7s (Score = 18 × 2 = 36)', {
      fontSize: '13px',
      color: '#8b949e',
      fontFamily: 'Consolas, Courier New, monospace'
    });
  }

  private createCard(x: number, y: number, rank: string, suit: string, isPhantom: boolean = false, isLast: boolean = false) {
    // カードの影
    const shadow = this.add.graphics();
    shadow.fillStyle(0x000000, 0.2);
    shadow.fillRoundedRect(x - 37 + 2, y - 55 + 2, 75, 110, 8);
    
    // カード本体
    const cardBg = this.add.graphics();
    if (isPhantom) {
      cardBg.fillGradientStyle(0x484f58, 0x484f58, 0x30363d, 0x30363d, 1);
    } else {
      cardBg.fillGradientStyle(0xffffff, 0xffffff, 0xf6f8fa, 0xf6f8fa, 1);
    }
    cardBg.fillRoundedRect(x - 37, y - 55, 75, 110, 8);
    cardBg.lineStyle(isLast ? 2 : 1, isLast ? 0xffc019 : (isPhantom ? 0x484f58 : 0xd0d7de), 1);
    cardBg.strokeRoundedRect(x - 37, y - 55, 75, 110, 8);
    
    const suitColor = (suit === '♥' || suit === '♦') ? '#da3633' : '#24292f';
    
    // カード上部にBJ値（バッジスタイル）
    const bjValue = rank === 'A' ? '1/11' : rank === 'K' ? '10' : rank;
    const valueBg = this.add.graphics();
    valueBg.fillStyle(0x21262d, 0.9);
    valueBg.fillRoundedRect(x - 20, y - 53, 40, 16, 4);
    const valueText = this.add.text(x, y - 45, `${bjValue}`, {
      fontSize: '10px',
      color: '#c9d1d9',
      fontFamily: 'Segoe UI, system-ui, sans-serif'
    }).setOrigin(0.5);
    
    // ランク
    const rankText = this.add.text(x, y - 15, rank, {
      fontSize: '26px',
      color: suitColor,
      fontStyle: 'bold',
      fontFamily: 'Georgia, serif'
    }).setOrigin(0.5);
    
    // スート
    const suitText = this.add.text(x, y + 18, suit, {
      fontSize: '32px',
      color: suitColor,
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5);
    
    // Phantomラベル
    if (isPhantom) {
      const phantomBg = this.add.graphics();
      phantomBg.fillStyle(0x6e7681, 0.9);
      phantomBg.fillRoundedRect(x - 25, y + 40, 50, 14, 4);
      const phantomLabel = this.add.text(x, y + 47, 'PHANTOM', {
        fontSize: '8px',
        color: '#ffffff',
        fontFamily: 'Segoe UI, system-ui, sans-serif',
        fontStyle: 'bold'
      }).setOrigin(0.5);
    }
  }

  private createActionButtons() {
    // APアクションエリア（画面幅いっぱいに）
    const apAreaBg = this.add.graphics();
    apAreaBg.fillStyle(0x1e3a5f, 0.5);
    apAreaBg.fillRoundedRect(100, 465, 900, 70, 10);
    apAreaBg.lineStyle(2, 0x2196f3, 0.6);
    apAreaBg.strokeRoundedRect(100, 465, 900, 70, 10);
    
    // AP表示（左側に配置）
    const apDisplay = this.add.graphics();
    apDisplay.fillStyle(0x2196f3, 0.85);
    apDisplay.fillRoundedRect(120, 485, 70, 30, 6);
    const apText = this.add.text(155, 500, 'AP: 3/6', {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5);
    
    // APボタン配置（6個を均等に配置、間隔を広く）
    const apButtons = [
      { text: 'Draw\n(1 AP)', x: 250, y: 500, color: 0x3498db },
      { text: 'Stand\n(0 AP)', x: 380, y: 500, color: 0x27ae60 },
      { text: 'Phantom\n(1 AP)', x: 510, y: 500, color: 0x9b59b6 },
      { text: 'Dual Suit\n(1 AP)', x: 640, y: 500, color: 0xe67e22 },
      { text: 'Face→A\n(1 AP)', x: 770, y: 500, color: 0xe74c3c },
      { text: 'Copy\n(1 AP)', x: 900, y: 500, color: 0x16a085 }
    ];
    
    apButtons.forEach(btn => {
      const buttonBg = this.add.graphics();
      buttonBg.fillStyle(btn.color, 0.85);
      buttonBg.fillRoundedRect(btn.x - 40, btn.y - 22, 80, 45, 6);
      buttonBg.lineStyle(2, btn.color, 1);
      buttonBg.strokeRoundedRect(btn.x - 40, btn.y - 22, 80, 45, 6);
      
      const buttonHitArea = this.add.rectangle(btn.x, btn.y, 80, 45, 0x000000, 0);
      buttonHitArea.setInteractive({ useHandCursor: true });
      
      const buttonText = this.add.text(btn.x, btn.y, btn.text, {
        fontSize: '11px',
        color: '#ffffff',
        align: 'center',
        fontFamily: 'Arial, sans-serif'
      }).setOrigin(0.5);
      
      buttonHitArea.on('pointerover', () => {
        buttonBg.y = buttonBg.y - 2;  // 2ピクセル上に移動
        buttonText.y = btn.y - 2;
      });
      
      buttonHitArea.on('pointerout', () => {
        buttonBg.y = buttonBg.y + 2;  // 元の位置に戻す
        buttonText.y = btn.y;
      });
    });
    
    // マナアクションエリア（画面幅いっぱいに）
    const manaAreaBg = this.add.graphics();
    manaAreaBg.fillStyle(0x4a148c, 0.4);
    manaAreaBg.fillRoundedRect(100, 550, 900, 60, 10);
    manaAreaBg.lineStyle(2, 0x9c27b0, 0.6);
    manaAreaBg.strokeRoundedRect(100, 550, 900, 60, 10);
    
    // Mana表示（左側に配置）
    const manaDisplay = this.add.graphics();
    manaDisplay.fillStyle(0x9c27b0, 0.85);
    manaDisplay.fillRoundedRect(120, 570, 70, 30, 6);
    const manaText = this.add.text(155, 585, 'Mana: 2', {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5);
    
    // 現在選択中のキャラクターのマナアクション表示
    this.createManaActions();
  }
  
  private createManaActions() {
    // 現在選択中のジョブのマナアクションを表示
    // 例: Seerが選択されている場合
    const currentJob = 'Seer'; // ゲームステートから取得
    
    // Peekボタンの場合、クリックでPeek状態を切り替え
    if (currentJob === 'Seer') {
      this.createPeekButton();
    }
    
    // ジョブ名表示
    const jobLabel = this.add.text(250, 585, `現在のジョブ: ${currentJob}`, {
      fontSize: '14px',
      color: '#e1bee7',
      fontStyle: 'bold',
      fontFamily: 'Segoe UI, system-ui, sans-serif'
    }).setOrigin(0.5);
    
    // ジョブ固有アクションボタン
    const actionButton = this.add.graphics();
    actionButton.fillStyle(0x00bcd4, 0.85);
    actionButton.fillRoundedRect(400, 565, 120, 40, 6);
    actionButton.lineStyle(2, 0x4dd0e1, 0.9);
    actionButton.strokeRoundedRect(400, 565, 120, 40, 6);
    
    const actionText = this.add.text(460, 585, this.isPeeking ? 'Peeking...' : 'Peek (1 Mana)', {
      fontSize: '12px',
      color: '#ffffff',
      align: 'center',
      fontFamily: 'Segoe UI, system-ui, sans-serif'
    }).setOrigin(0.5);
    
    const actionHitArea = this.add.rectangle(460, 585, 120, 40, 0x000000, 0);
    actionHitArea.setInteractive({ useHandCursor: true });
    
    actionHitArea.on('pointerover', () => {
      actionButton.y = actionButton.y - 2;  // 2ピクセル上に移動
      actionText.y = 583;
    });
    
    actionHitArea.on('pointerout', () => {
      actionButton.y = actionButton.y + 2;  // 元の位置に戻す
      actionText.y = 585;
    });
    
    // Peekボタンのクリック処理
    actionHitArea.on('pointerdown', () => {
      this.isPeeking = !this.isPeeking;
      actionText.setText(this.isPeeking ? 'Peeking...' : 'Peek (1 Mana)');
      if (this.isPeeking) {
        actionButton.clear();
        actionButton.fillStyle(0xffc019, 0.9);
        actionButton.fillRoundedRect(400, 565, 120, 40, 6);
        actionButton.lineStyle(2, 0xffd54f, 1);
        actionButton.strokeRoundedRect(400, 565, 120, 40, 6);
      } else {
        actionButton.clear();
        actionButton.fillStyle(0x00bcd4, 0.85);
        actionButton.fillRoundedRect(400, 565, 120, 40, 6);
        actionButton.lineStyle(2, 0x4dd0e1, 0.9);
        actionButton.strokeRoundedRect(400, 565, 120, 40, 6);
      }
    });
    
    // その他のマナアクション（アイテム使用など）
    const itemButton = this.add.graphics();
    itemButton.fillStyle(0x9c27b0, 0.85);
    itemButton.fillRoundedRect(550, 565, 120, 40, 6);
    itemButton.lineStyle(2, 0xba68c8, 0.9);
    itemButton.strokeRoundedRect(550, 565, 120, 40, 6);
    
    const itemText = this.add.text(610, 585, 'Use Item (1 Mana)', {
      fontSize: '12px',
      color: '#ffffff',
      align: 'center',
      fontFamily: 'Segoe UI, system-ui, sans-serif'
    }).setOrigin(0.5);
    
    const itemHitArea = this.add.rectangle(610, 585, 120, 40, 0x000000, 0);
    itemHitArea.setInteractive({ useHandCursor: true });
    
    itemHitArea.on('pointerover', () => {
      itemButton.y = itemButton.y - 2;  // 2ピクセル上に移動
      itemText.y = 583;
    });
    
    itemHitArea.on('pointerout', () => {
      itemButton.y = itemButton.y + 2;  // 元の位置に戻す
      itemText.y = 585;
    });
  }

  private createCharacterPanel() {
    // キャラクターパネル: 右側
    const panelBg = this.add.rectangle(925, 400, 230, 560, 0x2c3e50);
    panelBg.setStrokeStyle(2, 0x34495e);
    
    // キャラクター選択（タイトルなし、位置を上に調整）
    const characters = [
      { name: 'Seer', desc: '山札を覗く\nPeek (1マナ)', y: 180 },
      { name: 'Rigger', desc: '山札を操作\nStack (2マナ)', y: 310 },
      { name: 'Monarch', desc: '王の赦免\nPardon (2マナ+K)', y: 440 }
    ];
    
    characters.forEach((char, index) => {
      const isActive = index === 0;
      const charBg = this.add.rectangle(925, char.y, 200, 90, isActive ? 0x3498db : 0x34495e, isActive ? 0.8 : 0.5);
      charBg.setStrokeStyle(2, isActive ? 0x2980b9 : 0x2c3e50);
      charBg.setInteractive({ useHandCursor: true });
      
      const charName = this.add.text(925, char.y - 25, char.name, {
        fontSize: '20px',
        color: isActive ? '#ffffff' : '#95a5a6',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      
      const charDesc = this.add.text(925, char.y + 5, char.desc, {
        fontSize: '12px',
        color: isActive ? '#ecf0f1' : '#7f8c8d',
        align: 'center',
        lineSpacing: 3
      }).setOrigin(0.5);
      
      // クリックでキャラクター切り替え
      charBg.on('pointerdown', () => {
        // キャラクター切り替え処理（将来実装）
        console.log(`Selected: ${char.name}`);
      });
      
      charBg.on('pointerover', () => {
        if (!isActive) {
          charBg.setFillStyle(0x34495e, 0.7);
        }
      });
      
      charBg.on('pointerout', () => {
        if (!isActive) {
          charBg.setFillStyle(0x34495e, 0.5);
        }
      });
    });
    
    // 統計情報
    const statsTitle = this.add.text(925, 580, 'Stats', {
      fontSize: '16px',
      color: '#bdc3c7',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    const stats = this.add.text(925, 630, 'Games: 42\nWins: 18\nBest: 2150', {
      fontSize: '13px',
      color: '#95a5a6',
      align: 'center'
    }).setOrigin(0.5);
  }

  private createDeckArea() {
    // デッキエリア: 右側に配置（位置調整）
    const deckX = 920;
    const deckY = 230;
    
    const deckLabel = this.add.text(deckX, deckY - 80, 'Deck', {
      fontSize: '16px',
      color: '#b0bec5',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    // 重なったカード表現（改善されたデザイン）
    const deckCards: Phaser.GameObjects.Graphics[] = [];
    for (let i = 0; i < 5; i++) {
      const cardBack = this.add.graphics();
      // グラデーション効果で裏面を描画
      cardBack.fillGradientStyle(0x1a237e, 0x1a237e, 0x283593, 0x283593, 1);
      cardBack.fillRoundedRect(
        deckX + i * 2 - 35,
        deckY - i * 2 - 52,
        70,
        105,
        6
      );
      cardBack.lineStyle(2, 0x5c6bc0, 0.8);
      cardBack.strokeRoundedRect(
        deckX + i * 2 - 35,
        deckY - i * 2 - 52,
        70,
        105,
        6
      );
      deckCards.push(cardBack);
      
      // 裏面パターン
      if (i === 4) {
        const pattern = this.add.graphics();
        pattern.fillStyle(0x3949ab, 0.3);
        // ダイヤモンドパターンを追加
        for (let j = 0; j < 3; j++) {
          for (let k = 0; k < 4; k++) {
            pattern.fillRect(
              deckX + 8 - 25 + j * 20,
              deckY - 42 + k * 25,
              10,
              10
            );
          }
        }
      }
    }
    
    // デッキクリックエリア
    const deckHitArea = this.add.rectangle(deckX, deckY, 80, 115, 0x000000, 0);
    deckHitArea.setInteractive({ useHandCursor: true });
    
    // デッキ情報ポップアップ
    let deckPopup: Phaser.GameObjects.Container | null = null;
    
    deckHitArea.on('pointerdown', () => {
      if (deckPopup) {
        deckPopup.destroy();
        deckPopup = null;
        return;
      }
      
      // ポップアップ作成
      deckPopup = this.add.container(deckX - 150, deckY);
      
      const popupBg = this.add.graphics();
      popupBg.fillStyle(0x21262d, 0.95);
      popupBg.fillRoundedRect(-100, -120, 200, 240, 10);
      popupBg.lineStyle(1, 0x30363d, 1);
      popupBg.strokeRoundedRect(-100, -120, 200, 240, 10);
      
      let title: string;
      let deckContent: string[];
      
      if (this.isPeeking) {
        // Peek中の場合、上からN枚を表示
        title = `山札の上${this.peekCount}枚`;
        deckContent = [
          '1枚目: A♠',
          '2枚目: K♥',
          '3枚目: 7♦',
          '',
          '以降は不明'
        ];
      } else {
        // 通常時は統計情報
        title = 'デッキ内容';
        deckContent = [
          'A♠ x2', 'K♥ x3', 'Q♣ x2',
          '10♦ x4', '7♠ x3', '5♥ x2',
          '3♣ x2', '2♦ x3', '',
          '合計: 38枚'
        ];
      }
      
      const titleText = this.add.text(0, -100, title, {
        fontSize: '14px',
        color: this.isPeeking ? '#ffc019' : '#f0f6fc',
        fontFamily: 'Segoe UI, system-ui, sans-serif',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      
      const contentText = this.add.text(0, -20, deckContent.join('\n'), {
        fontSize: '11px',
        color: '#8b949e',
        fontFamily: 'Consolas, monospace',
        align: 'center',
        lineSpacing: 5
      }).setOrigin(0.5);
      
      // Peek状態の表示
      if (this.isPeeking) {
        const peekIndicator = this.add.text(0, 50, '[Peek中]', {
          fontSize: '12px',
          color: '#ffc019',
          fontFamily: 'Segoe UI, system-ui, sans-serif'
        }).setOrigin(0.5);
        deckPopup.add(peekIndicator);
      }
      
      const closeBtn = this.add.text(0, 100, '[閉じる]', {
        fontSize: '12px',
        color: '#58a6ff',
        fontFamily: 'Segoe UI, system-ui, sans-serif'
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      
      closeBtn.on('pointerdown', () => {
        if (deckPopup) {
          deckPopup.destroy();
          deckPopup = null;
        }
      });
      
      deckPopup.add([popupBg, titleText, contentText, closeBtn]);
    });
    
    deckHitArea.on('pointerover', () => {
      deckCards.forEach(card => card.setAlpha(0.9));
    });
    
    deckHitArea.on('pointerout', () => {
      deckCards.forEach(card => card.setAlpha(1));
    });
    
    // デッキ枚数表示（バッジスタイル）
    const countBg = this.add.graphics();
    countBg.fillStyle(0x263238, 0.8);
    countBg.fillRoundedRect(deckX - 30, deckY + 55, 60, 20, 4);
    const deckCount = this.add.text(deckX, deckY + 65, '38 cards', {
      fontSize: '12px',
      color: '#eceff1',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5);
    
    // 捨て札エリア: デッキの下に配置
    const discardX = 920;
    const discardY = 350;
    
    const discardLabel = this.add.text(discardX, discardY + 60, 'Discard', {
      fontSize: '16px',
      color: '#b0bec5',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    // 捨て札パイル（点線ボーダー）
    const discardPile = this.add.graphics();
    discardPile.fillStyle(0x263238, 0.3);
    discardPile.fillRoundedRect(discardX - 35, discardY - 52, 70, 105, 6);
    discardPile.lineStyle(2, 0x546e7a, 0.5);
    // 点線で描画
    const dashLength = 5;
    const gapLength = 5;
    const rect = { x: discardX - 35, y: discardY - 52, width: 70, height: 105 };
    
    // 上辺
    for (let x = rect.x; x < rect.x + rect.width; x += dashLength + gapLength) {
      discardPile.strokeLineShape(new Phaser.Geom.Line(x, rect.y, Math.min(x + dashLength, rect.x + rect.width), rect.y));
    }
    // 下辺
    for (let x = rect.x; x < rect.x + rect.width; x += dashLength + gapLength) {
      discardPile.strokeLineShape(new Phaser.Geom.Line(x, rect.y + rect.height, Math.min(x + dashLength, rect.x + rect.width), rect.y + rect.height));
    }
    // 左辺
    for (let y = rect.y; y < rect.y + rect.height; y += dashLength + gapLength) {
      discardPile.strokeLineShape(new Phaser.Geom.Line(rect.x, y, rect.x, Math.min(y + dashLength, rect.y + rect.height)));
    }
    // 右辺
    for (let y = rect.y; y < rect.y + rect.height; y += dashLength + gapLength) {
      discardPile.strokeLineShape(new Phaser.Geom.Line(rect.x + rect.width, y, rect.x + rect.width, Math.min(y + dashLength, rect.y + rect.height)));
    }
    
    const discardCount = this.add.text(discardX, discardY, '14', {
      fontSize: '28px',
      color: '#607d8b',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    // 捨て札クリックエリア
    const discardHitArea = this.add.rectangle(discardX, discardY, 80, 115, 0x000000, 0);
    discardHitArea.setInteractive({ useHandCursor: true });
    
    // 捨て札情報ポップアップ
    let discardPopup: Phaser.GameObjects.Container | null = null;
    
    discardHitArea.on('pointerdown', () => {
      if (discardPopup) {
        discardPopup.destroy();
        discardPopup = null;
        return;
      }
      
      // ポップアップ作成
      discardPopup = this.add.container(discardX - 150, discardY);
      
      const popupBg = this.add.graphics();
      popupBg.fillStyle(0x21262d, 0.95);
      popupBg.fillRoundedRect(-100, -100, 200, 200, 10);
      popupBg.lineStyle(1, 0x30363d, 1);
      popupBg.strokeRoundedRect(-100, -100, 200, 200, 10);
      
      const title = this.add.text(0, -80, '捨て札', {
        fontSize: '14px',
        color: '#f0f6fc',
        fontFamily: 'Segoe UI, system-ui, sans-serif',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      
      // 捨て札サンプルデータ（最新順）
      const discardContent = [
        '[最新] J♣',
        '9♥', '4♠', 'A♦',
        '6♣', '8♥', 'K♠',
        '3♦', '5♣', '...ほか5枚'
      ];
      
      const contentText = this.add.text(0, -20, discardContent.join('\n'), {
        fontSize: '11px',
        color: '#8b949e',
        fontFamily: 'Consolas, monospace',
        align: 'center',
        lineSpacing: 5
      }).setOrigin(0.5);
      
      const closeBtn = this.add.text(0, 80, '[閉じる]', {
        fontSize: '12px',
        color: '#58a6ff',
        fontFamily: 'Segoe UI, system-ui, sans-serif'
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      
      closeBtn.on('pointerdown', () => {
        if (discardPopup) {
          discardPopup.destroy();
          discardPopup = null;
        }
      });
      
      discardPopup.add([popupBg, title, contentText, closeBtn]);
    });
    
    discardHitArea.on('pointerover', () => {
      discardPile.setAlpha(0.7);
      discardCount.setAlpha(0.9);
    });
    
    discardHitArea.on('pointerout', () => {
      discardPile.setAlpha(1);
      discardCount.setAlpha(1);
    });
  }
  
  private createPeekButton() {
    // Peek状態管理用のボタン（既にcreateActionButtonsで作成済み）
  }
  
  private createRelicArea() {
    // レリック表示エリア: 画面下部
    const relicAreaBg = this.add.graphics();
    relicAreaBg.fillStyle(0x161b22, 0.4);
    relicAreaBg.fillRoundedRect(100, 630, 900, 50, 10);
    relicAreaBg.lineStyle(1, 0x30363d, 0.3);
    relicAreaBg.strokeRoundedRect(100, 630, 900, 50, 10);
    
    const relicLabel = this.add.text(120, 655, 'Relics:', {
      fontSize: '13px',
      color: '#8b949e',
      fontFamily: 'Segoe UI, system-ui, sans-serif',
      fontStyle: 'bold'
    }).setOrigin(0, 0.5);
    
    // サンプルレリック
    const relics = [
      { name: 'Lucky Coin', icon: '🪙', color: 0xffd700, tooltip: 'ラウンド開始時に+1コイン' },
      { name: 'Marked Deck', icon: '🎴', color: 0x9c27b0, tooltip: 'デッキのカード3枚にマーク' },
      { name: 'Crystal Ball', icon: '🔮', color: 0x00bcd4, tooltip: 'Peek時に+2枚見える' },
      { name: 'Golden Die', icon: '🎲', color: 0xffc107, tooltip: '確率効果が10%向上' },
      { name: 'Shadow Cloak', icon: '🌑', color: 0x424242, tooltip: 'Phantom成功率+20%' },
      { name: 'Ruby Ring', icon: '💍', color: 0xe91e63, tooltip: '赤スートのカード強化' }
    ];
    
    // レリックアイコン配置
    relics.forEach((relic, index) => {
      const x = 200 + index * 55;
      const y = 655;
      
      // レリック背景
      const relicBg = this.add.graphics();
      relicBg.fillStyle(relic.color, 0.2);
      relicBg.fillRoundedRect(x - 18, y - 18, 36, 36, 6);
      relicBg.lineStyle(1, relic.color, 0.6);
      relicBg.strokeRoundedRect(x - 18, y - 18, 36, 36, 6);
      
      // レリックアイコン（絵文字の代わりにシンボル）
      const iconBg = this.add.graphics();
      iconBg.fillStyle(relic.color, 0.8);
      iconBg.fillCircle(x, y, 12);
      
      const iconText = this.add.text(x, y, index.toString(), {
        fontSize: '14px',
        color: '#ffffff',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      
      // ホバーエリア
      const hoverArea = this.add.rectangle(x, y, 36, 36, 0x000000, 0);
      hoverArea.setInteractive({ useHandCursor: true });
      
      // ツールチップ用のコンテナ
      let tooltip: Phaser.GameObjects.Container | null = null;
      
      hoverArea.on('pointerover', () => {
        relicBg.y = relicBg.y - 2;  // 2ピクセル上に移動
        iconBg.y = y - 2;
        iconText.y = y - 2;
        
        // ツールチップ表示
        tooltip = this.add.container(x, y - 45);
        const tipBg = this.add.graphics();
        tipBg.fillStyle(0x21262d, 0.95);
        tipBg.fillRoundedRect(-60, -15, 120, 30, 5);
        tipBg.lineStyle(1, 0x30363d, 1);
        tipBg.strokeRoundedRect(-60, -15, 120, 30, 5);
        
        const tipText = this.add.text(0, 0, relic.name, {
          fontSize: '11px',
          color: '#f0f6fc',
          fontFamily: 'Segoe UI, system-ui, sans-serif'
        }).setOrigin(0.5);
        
        tooltip.add([tipBg, tipText]);
      });
      
      hoverArea.on('pointerout', () => {
        relicBg.y = relicBg.y + 2;  // 元の位置に戻す
        iconBg.y = y;
        iconText.y = y;
        
        if (tooltip) {
          tooltip.destroy();
          tooltip = null;
        }
      });
    });
    
    // レベルアップ時のスキル選択モーダル例
    // this.showLevelUpModal();
  }
  
  private showLevelUpModal() {
    // レベルアップ時のスキル選択画面
    const modalBg = this.add.graphics();
    modalBg.fillStyle(0x000000, 0.8);
    modalBg.fillRect(0, 0, 1100, 720);
    
    const modalContainer = this.add.container(550, 360);
    
    const modal = this.add.graphics();
    modal.fillStyle(0x21262d, 0.95);
    modal.fillRoundedRect(-250, -200, 500, 400, 20);
    modal.lineStyle(2, 0xfbbf24, 1);
    modal.strokeRoundedRect(-250, -200, 500, 400, 20);
    
    const levelUpText = this.add.text(0, -150, 'LEVEL UP!', {
      fontSize: '32px',
      color: '#fbbf24',
      fontFamily: 'Segoe UI, system-ui, sans-serif',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    const chooseText = this.add.text(0, -100, 'スキルを選択してください', {
      fontSize: '16px',
      color: '#f0f6fc',
      fontFamily: 'Segoe UI, system-ui, sans-serif'
    }).setOrigin(0.5);
    
    // スキル選択肢例
    const skills = [
      { name: 'Extra Draw', desc: 'カードを+1枚引く' },
      { name: 'Mana Boost', desc: 'マナ上限+1' },
      { name: 'Lucky Seven', desc: '7のカードが強化' }
    ];
    
    skills.forEach((skill, index) => {
      const y = -30 + index * 70;
      
      const skillBg = this.add.graphics();
      skillBg.fillStyle(0x1f6feb, 0.2);
      skillBg.fillRoundedRect(-200, y - 25, 400, 50, 10);
      skillBg.lineStyle(1, 0x388bfd, 0.5);
      skillBg.strokeRoundedRect(-200, y - 25, 400, 50, 10);
      
      const skillName = this.add.text(-180, y - 10, skill.name, {
        fontSize: '18px',
        color: '#f0f6fc',
        fontFamily: 'Segoe UI, system-ui, sans-serif',
        fontStyle: 'bold'
      });
      
      const skillDesc = this.add.text(-180, y + 10, skill.desc, {
        fontSize: '14px',
        color: '#8b949e',
        fontFamily: 'Segoe UI, system-ui, sans-serif'
      });
      
      const selectBtn = this.add.rectangle(150, y, 60, 30, 0x10b981, 0.8);
      selectBtn.setInteractive({ useHandCursor: true });
      
      const selectText = this.add.text(150, y, '選択', {
        fontSize: '14px',
        color: '#ffffff',
        fontFamily: 'Segoe UI, system-ui, sans-serif'
      }).setOrigin(0.5);
      
      modalContainer.add([skillBg, skillName, skillDesc, selectBtn, selectText]);
    });
    
    modalContainer.add([modal, levelUpText, chooseText]);
    modalContainer.setVisible(false); // 初期状態では非表示
  }

}