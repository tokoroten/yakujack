import Phaser from 'phaser';

export class LayoutDebugScene extends Phaser.Scene {
  private debugGraphics!: Phaser.GameObjects.Graphics;
  private debugTexts: Phaser.GameObjects.Text[] = [];

  constructor() {
    super({ key: 'LayoutDebugScene' });
  }

  create() {
    this.debugGraphics = this.add.graphics();
    
    // 画面全体のグリッド表示
    this.drawGrid();
    
    // 主要エリアの境界線表示
    this.drawAreas();
    
    // デバッグ情報表示
    this.showDebugInfo();
  }

  private drawGrid() {
    this.debugGraphics.lineStyle(1, 0x333333, 0.3);
    
    // 100px間隔のグリッド
    for (let x = 0; x <= 1100; x += 100) {
      this.debugGraphics.moveTo(x, 0);
      this.debugGraphics.lineTo(x, 720);
      
      if (x % 200 === 0) {
        this.add.text(x + 2, 2, `${x}`, {
          fontSize: '10px',
          color: '#666666'
        });
      }
    }
    
    for (let y = 0; y <= 720; y += 100) {
      this.debugGraphics.moveTo(0, y);
      this.debugGraphics.lineTo(1100, y);
      
      if (y % 200 === 0) {
        this.add.text(2, y + 2, `${y}`, {
          fontSize: '10px',
          color: '#666666'
        });
      }
    }
    
    this.debugGraphics.strokePath();
  }

  private drawAreas() {
    // HUDエリア (0, 0, 1100, 80)
    this.drawArea(0, 0, 1100, 80, 0xff0000, 'HUD Area');
    
    // カードエリア (50, 160, 700, 280)
    this.drawArea(50, 160, 700, 280, 0x00ff00, 'Card Area');
    
    // アクションボタンエリア (50, 490, 700, 140)
    this.drawArea(50, 490, 700, 140, 0x0000ff, 'Action Buttons');
    
    // キャラクターパネル (825, 110, 250, 580)
    this.drawArea(825, 110, 250, 580, 0xff00ff, 'Character Panel');
    
    // デッキエリア (660, 160, 160, 180)
    this.drawArea(660, 160, 160, 180, 0xffff00, 'Deck Area');
    
    // 捨て札エリア (660, 340, 160, 100)
    this.drawArea(660, 340, 160, 100, 0x00ffff, 'Discard Area');
    
    // メッセージエリア (50, 630, 700, 60)
    this.drawArea(50, 630, 700, 60, 0xffa500, 'Message Area');
  }

  private drawArea(x: number, y: number, width: number, height: number, color: number, label: string) {
    // 境界線
    this.debugGraphics.lineStyle(2, color, 0.8);
    this.debugGraphics.strokeRect(x, y, width, height);
    
    // 半透明の塗りつぶし
    this.debugGraphics.fillStyle(color, 0.1);
    this.debugGraphics.fillRect(x, y, width, height);
    
    // ラベル
    const labelText = this.add.text(x + 5, y + 5, label, {
      fontSize: '12px',
      color: `#${color.toString(16).padStart(6, '0')}`,
      backgroundColor: '#000000',
      padding: { x: 2, y: 2 }
    });
    
    // サイズ情報
    const sizeText = this.add.text(x + 5, y + 25, `${width}×${height}`, {
      fontSize: '10px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 2, y: 2 }
    });
    
    this.debugTexts.push(labelText, sizeText);
  }

  private showDebugInfo() {
    // 画面情報
    const screenInfo = this.add.text(10, 690, 
      `Screen: 1100×720 | Grid: 100px | Click to toggle areas`, {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 5, y: 5 }
    });
    
    // クリックで表示切り替え
    this.input.on('pointerdown', () => {
      this.debugGraphics.visible = !this.debugGraphics.visible;
      this.debugTexts.forEach(text => {
        text.visible = !text.visible;
      });
    });
  }
}