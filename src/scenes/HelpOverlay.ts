import Phaser from 'phaser';

export class HelpOverlay {
  private scene: Phaser.Scene;
  private container!: Phaser.GameObjects.Container;
  private background!: Phaser.GameObjects.Rectangle;
  private isVisible: boolean = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    // createメソッドは外部から呼ぶようにする
  }

  public create() {
    if (!this.scene || !this.scene.cameras || !this.scene.cameras.main) {
      // Scene not ready for HelpOverlay - silently return
      return;
    }
    
    const { width, height } = this.scene.cameras.main;
    
    // コンテナ作成
    this.container = this.scene.add.container(width / 2, height / 2);
    
    // 半透明の背景（画面全体）
    this.background = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.8);
    this.background.setInteractive(); // 背景クリックでも閉じられるように
    
    // ヘルプウィンドウ本体
    const helpWindow = this.scene.add.rectangle(0, 0, 900, 600, 0x2c3e50);
    helpWindow.setStrokeStyle(3, 0x34495e);
    
    // タイトル背景
    const titleBg = this.scene.add.rectangle(0, -270, 900, 60, 0x34495e);
    
    // タイトル
    const title = this.scene.add.text(0, -270, 'ゲームルール & ステータス', {
      fontSize: '26px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    // 左側：ゲームルール
    const rulesTitle = this.scene.add.text(-220, -210, '【ゲームルール】', {
      fontSize: '20px',
      color: '#f1c40f',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    const sections = [
      {
        title: '基本ルール',
        content: '• スコア = BJ合計（≤21） × ポーカー役点\n• 5ラウンドでノルマ1200点を目指す',
        x: -420,
        y: -170
      },
      {
        title: 'カード値',
        content: 'A: 1/11　J: 10/11　Q/K: 10　6: 6/9',
        x: -420,
        y: -110
      },
      {
        title: 'ポーカー役',
        content: 'ペア(2) ツーペア(3) スリーカード(5)\nストレート/フラッシュ(8) フルハウス(12)\nフォーカード(20) ストフラ(40) ロイヤル(50)',
        x: -420,
        y: -50
      },
      {
        title: 'アクション',
        content: 'Draw(1AP) Stand(0AP) Phantom(1AP)\nDual Suit(1AP) Face→A(1AP) Copy(1AP)',
        x: -420,
        y: 30
      },
      {
        title: 'キャラクター',
        content: 'Seer: Peek(1マナ)\nRigger: Stack(2マナ)\nMonarch: Pardon(2マナ+K消費)',
        x: -420,
        y: 110
      }
    ];
    
    // 右側：現在のステータス
    const statusTitle = this.scene.add.text(220, -210, '【現在のステータス】', {
      fontSize: '20px',
      color: '#3498db',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    const statusSections = [
      {
        title: 'ラウンド進行',
        content: 'Round: 1/5\nScore: 420/1200\nAP: 3/6　Mana: 2',
        x: 20,
        y: -170
      },
      {
        title: '現在の手札',
        content: 'BJ合計: 18\n役: Pair (2点)\n期待スコア: 36点',
        x: 20,
        y: -90
      },
      {
        title: 'アクティブバフ',
        content: '• なし\n\n（今後のバフ例）\n• AP+1ボーナス\n• マナ生成+1',
        x: 20,
        y: -10
      },
      {
        title: '使用可能アビリティ',
        content: 'Seer - Peek: 使用可能\n（山札の上3枚を確認）',
        x: 20,
        y: 90
      },
      {
        title: 'ボーナス条件',
        content: '✓ BJ=21でAP+1\n✓ 役≥8でAP+1\n✓ ラウンドスコア>240でマナ+1',
        x: 20,
        y: 170
      }
    ];
    
    // 左側のルールセクション
    sections.forEach(section => {
      const sectionTitle = this.scene.add.text(section.x, section.y, section.title + ':', {
        fontSize: '16px',
        color: '#f39c12',
        fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      
      const sectionContent = this.scene.add.text(section.x, section.y + 25, section.content, {
        fontSize: '14px',
        color: '#ecf0f1',
        lineSpacing: 3
      }).setOrigin(0, 0.5);
      
      this.container.add([sectionTitle, sectionContent]);
    });
    
    // 右側のステータスセクション
    statusSections.forEach(section => {
      const sectionTitle = this.scene.add.text(section.x, section.y, section.title + ':', {
        fontSize: '16px',
        color: '#3498db',
        fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      
      const sectionContent = this.scene.add.text(section.x, section.y + 25, section.content, {
        fontSize: '14px',
        color: '#ecf0f1',
        lineSpacing: 3
      }).setOrigin(0, 0.5);
      
      this.container.add([sectionTitle, sectionContent]);
    });
    
    // 中央の縦線（セパレーター）
    const separator = this.scene.add.rectangle(0, 0, 2, 500, 0x34495e);
    this.container.add(separator);
    
    // 閉じるボタン
    const closeButton = this.scene.add.rectangle(380, -270, 80, 40, 0xe74c3c);
    closeButton.setStrokeStyle(2, 0xc0392b);
    closeButton.setInteractive({ useHandCursor: true });
    
    const closeText = this.scene.add.text(380, -270, '✕ 閉じる', {
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    // ショートカットヒント
    const shortcutHint = this.scene.add.text(0, 270, '[ESC]または[H]キーでも閉じることができます', {
      fontSize: '14px',
      color: '#95a5a6'
    }).setOrigin(0.5);
    
    // コンテナに追加
    this.container.add([
      this.background,
      helpWindow,
      titleBg,
      title,
      rulesTitle,
      statusTitle,
      closeButton,
      closeText,
      shortcutHint
    ]);
    
    // 初期状態は非表示
    this.container.setVisible(false);
    this.container.setDepth(1000); // 最前面に表示
    
    // イベントハンドラ
    closeButton.on('pointerdown', () => this.hide());
    this.background.on('pointerdown', () => this.hide());
    
    closeButton.on('pointerover', () => {
      closeButton.setScale(1.05);
    });
    
    closeButton.on('pointerout', () => {
      closeButton.setScale(1);
    });
  }

  show() {
    if (!this.isVisible) {
      this.isVisible = true;
      this.container.setVisible(true);
      
      // フェードインアニメーション
      this.container.setAlpha(0);
      this.scene.tweens.add({
        targets: this.container,
        alpha: 1,
        duration: 200,
        ease: 'Power2'
      });
    }
  }

  hide() {
    if (this.isVisible) {
      // フェードアウトアニメーション
      this.scene.tweens.add({
        targets: this.container,
        alpha: 0,
        duration: 200,
        ease: 'Power2',
        onComplete: () => {
          this.isVisible = false;
          this.container.setVisible(false);
        }
      });
    }
  }

  toggle() {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  getIsVisible(): boolean {
    return this.isVisible;
  }
}