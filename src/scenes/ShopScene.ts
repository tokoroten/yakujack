import * as Phaser from 'phaser';
import { JobType } from '../types';
import { createMuteButton } from '../ui/MuteButton';
import { SoundManager } from '../systems/SoundManager';
import { GameManager } from '../systems/GameManager';

interface ShopItem {
  id: string;
  type: 'card' | 'relic' | 'upgrade' | 'remove';
  name: string;
  description: string;
  price: number;
  icon: string;
  color: number;
  data?: any;
  purchased: boolean;
}

export class ShopScene extends Phaser.Scene {
  private gameManager!: GameManager;
  private playerMoney: number = 0;
  private shopItems: ShopItem[] = [];
  private itemContainers: Phaser.GameObjects.Container[] = [];
  private selectedItem: ShopItem | null = null;
  private moneyText!: Phaser.GameObjects.Text;
  private detailPanel!: Phaser.GameObjects.Container;
  private buyButton!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'ShopScene' });
  }

  init(data?: { job?: JobType; money?: number }) {
    this.gameManager = GameManager.getInstance();
    this.playerMoney = data?.money || this.gameManager.getPlayerStats().coins;
  }

  create() {
    // サウンドマネージャー初期化
    const soundManager = SoundManager.getInstance();
    soundManager.init(this);
    soundManager.playShopBGM().catch(() => {});
    
    // 背景
    this.createBackground();
    
    // ミュートボタンを追加（右上隅）
    createMuteButton(this, 'top-right');
    
    // タイトル
    this.createHeader();
    
    // ショップアイテム
    this.createShopItems();
    
    // 詳細パネル
    this.createDetailPanel();
    
    // ボタン
    this.createButtons();
    
    // フェードイン
    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  private createBackground() {
    // 暖かい色調の背景
    const graphics = this.add.graphics();
    const colors = [0x2c1810, 0x3d2817, 0x4a3420];
    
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
    
    // 装飾的な要素
    graphics.lineStyle(2, 0x8B4513, 0.3);
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * 1100;
      const y = Math.random() * 720;
      const radius = 50 + Math.random() * 100;
      graphics.strokeCircle(x, y, radius);
    }
  }

  private createHeader() {
    // ショップ看板
    const signBg = this.add.rectangle(550, 60, 400, 80, 0x8B4513);
    signBg.setStrokeStyle(4, 0xFFD700);
    
    const title = this.add.text(550, 50, 'MYSTERIOUS SHOP', {
      fontSize: '36px',
      fontFamily: 'Arial Black',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);
    
    this.add.text(550, 85, 'Take your time and choose wisely', {
      fontSize: '16px',
      color: '#ecf0f1',
      fontStyle: 'italic'
    }).setOrigin(0.5);
    
    // 所持金表示
    const moneyContainer = this.add.container(950, 60);
    const moneyBg = this.add.rectangle(0, 0, 150, 50, 0x2c3e50);
    moneyBg.setStrokeStyle(2, 0xFFD700);
    
    this.moneyText = this.add.text(0, 0, `💰 ${this.playerMoney}`, {
      fontSize: '24px',
      color: '#FFD700',
      fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    moneyContainer.add([moneyBg, this.moneyText]);
    
    // アニメーション
    this.tweens.add({
      targets: title,
      y: 55,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  private createShopItems() {
    // ショップアイテムを生成
    this.shopItems = this.generateShopItems();
    
    // アイテムを3行に配置
    const itemsPerRow = 3;
    const rows = 3;
    const itemWidth = 200;
    const itemHeight = 140;
    const spacingX = 50;
    const spacingY = 20;
    const startX = 300;
    const startY = 200;
    
    let itemIndex = 0;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < itemsPerRow; col++) {
        if (itemIndex >= this.shopItems.length) break;
        
        const x = startX + col * (itemWidth + spacingX);
        const y = startY + row * (itemHeight + spacingY);
        const item = this.shopItems[itemIndex];
        const container = this.createItemCard(x, y, item, itemWidth, itemHeight);
        this.itemContainers.push(container);
        
        // 順次表示アニメーション
        container.setScale(0);
        container.setAlpha(0);
        this.tweens.add({
          targets: container,
          scale: 1,
          alpha: 1,
          delay: 300 + itemIndex * 50,
          duration: 500,
          ease: 'Back.easeOut'
        });
        
        itemIndex++;
      }
    }
  }

  private createItemCard(
    x: number,
    y: number,
    item: ShopItem,
    width: number,
    height: number
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    
    // カード背景
    const bg = this.add.rectangle(0, 0, width, height, item.color, 0.9);
    bg.setStrokeStyle(3, item.purchased ? 0x555555 : 0xffffff);
    
    if (item.purchased) {
      // 購入済み
      bg.setFillStyle(0x333333, 0.9);
      const soldOut = this.add.text(0, 0, 'SOLD OUT', {
        fontSize: '24px',
        color: '#e74c3c',
        fontFamily: 'Arial Black'
      }).setOrigin(0.5);
      container.add([bg, soldOut]);
      return container;
    }
    
    // アイコン
    const icon = this.add.text(0, -height/2 + 25, item.icon, {
      fontSize: '36px'
    }).setOrigin(0.5);
    
    // 名前
    const name = this.add.text(0, -10, item.name, {
      fontSize: '16px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: width - 20 }
    }).setOrigin(0.5);
    
    // 価格
    const priceBg = this.add.rectangle(0, height/2 - 20, 80, 30, 0xFFD700);
    const price = this.add.text(0, height/2 - 20, `💰 ${item.price}`, {
      fontSize: '18px',
      color: '#000000',
      fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    container.add([bg, icon, name, priceBg, price]);
    
    // インタラクション
    if (!item.purchased && this.playerMoney >= item.price) {
      bg.setInteractive({ useHandCursor: true });
      
      bg.on('pointerover', () => {
        container.setScale(1.05);
        bg.setStrokeStyle(3, 0xFFD700);
        this.showItemDetails(item);
      });
      
      bg.on('pointerout', () => {
        container.setScale(1);
        bg.setStrokeStyle(3, 0xffffff);
        if (this.selectedItem !== item) {
          this.hideItemDetails();
        }
      });
      
      bg.on('pointerdown', () => {
        this.selectItem(item, container);
      });
    } else if (this.playerMoney < item.price) {
      // 買えない場合は半透明に
      container.setAlpha(0.5);
    }
    
    return container;
  }

  private generateShopItems(): ShopItem[] {
    // ランダムなショップアイテムを生成
    const items: ShopItem[] = [
      // カード
      {
        id: 'card_ace_power',
        type: 'card',
        name: 'Ace of Power',
        description: 'A powerful Ace that counts as 1 or 11 with bonus effects',
        price: 150,
        icon: 'A♠',
        color: 0x3498db,
        purchased: false
      },
      {
        id: 'card_lucky_seven',
        type: 'card',
        name: 'Lucky Seven',
        description: 'When drawn, gain +1 AP',
        price: 200,
        icon: '7♣',
        color: 0x3498db,
        purchased: false
      },
      {
        id: 'card_wild',
        type: 'card',
        name: 'Wild Card',
        description: 'Can be any rank when scoring',
        price: 300,
        icon: '🃏',
        color: 0x3498db,
        purchased: false
      },
      
      // レリック
      {
        id: 'relic_golden_deck',
        type: 'relic',
        name: 'Golden Deck',
        description: 'Start each round with +2 AP',
        price: 400,
        icon: '🎴',
        color: 0x9b59b6,
        purchased: false
      },
      {
        id: 'relic_lucky_charm',
        type: 'relic',
        name: 'Lucky Charm',
        description: '+10% score on all hands',
        price: 350,
        icon: '🍀',
        color: 0x9b59b6,
        purchased: false
      },
      
      // アップグレード
      {
        id: 'upgrade_skill',
        type: 'upgrade',
        name: 'Skill Upgrade',
        description: 'Reduce skill mana cost by 1',
        price: 250,
        icon: '⬆️',
        color: 0x27ae60,
        purchased: false
      },
      
      // カード除去
      {
        id: 'remove_card',
        type: 'remove',
        name: 'Card Removal',
        description: 'Remove a card from your deck',
        price: 100,
        icon: '🗑️',
        color: 0xe74c3c,
        purchased: false
      },
      
      // 回復
      {
        id: 'heal',
        type: 'upgrade',
        name: 'Rest',
        description: 'Restore HP to full',
        price: 80,
        icon: '❤️',
        color: 0x27ae60,
        purchased: false
      },
      
      // ミステリー
      {
        id: 'mystery',
        type: 'card',
        name: '???',
        description: 'A mysterious item. What could it be?',
        price: 250,
        icon: '❓',
        color: 0x95a5a6,
        purchased: false
      }
    ];
    
    // ランダムに並び替えて返す
    return items.sort(() => Math.random() - 0.5);
  }

  private createDetailPanel() {
    this.detailPanel = this.add.container(550, 580);
    
    // パネル背景
    const bg = this.add.rectangle(0, 0, 900, 100, 0x2c3e50, 0.9);
    bg.setStrokeStyle(2, 0x95a5a6);
    
    const infoText = this.add.text(0, 0, 'Select an item to see details', {
      fontSize: '18px',
      color: '#95a5a6',
      align: 'center'
    }).setOrigin(0.5);
    
    this.detailPanel.add([bg, infoText]);
    this.detailPanel.setAlpha(0);
  }

  private showItemDetails(item: ShopItem) {
    this.detailPanel.removeAll(true);
    
    const bg = this.add.rectangle(0, 0, 900, 100, 0x2c3e50, 0.9);
    bg.setStrokeStyle(2, 0xFFD700);
    
    const icon = this.add.text(-400, 0, item.icon, {
      fontSize: '48px'
    }).setOrigin(0.5);
    
    const name = this.add.text(-300, -20, item.name, {
      fontSize: '20px',
      color: '#FFD700',
      fontFamily: 'Arial Black'
    });
    
    const desc = this.add.text(-300, 5, item.description, {
      fontSize: '16px',
      color: '#ffffff',
      wordWrap: { width: 500 }
    });
    
    const price = this.add.text(350, 0, `💰 ${item.price}`, {
      fontSize: '28px',
      color: this.playerMoney >= item.price ? '#27ae60' : '#e74c3c',
      fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    this.detailPanel.add([bg, icon, name, desc, price]);
    
    this.tweens.add({
      targets: this.detailPanel,
      alpha: 1,
      duration: 200
    });
  }

  private hideItemDetails() {
    if (this.selectedItem) return;
    
    this.tweens.add({
      targets: this.detailPanel,
      alpha: 0,
      duration: 200
    });
  }

  private selectItem(item: ShopItem, container: Phaser.GameObjects.Container) {
    // 前の選択を解除
    this.itemContainers.forEach(c => {
      const bg = c.list[0] as Phaser.GameObjects.Rectangle;
      if (!this.getItemFromContainer(c)?.purchased) {
        bg.setStrokeStyle(3, 0xffffff);
      }
    });
    
    // 新しい選択
    this.selectedItem = item;
    (container.list[0] as Phaser.GameObjects.Rectangle).setStrokeStyle(4, 0xFFD700);
    
    this.showItemDetails(item);
    this.enableBuyButton();
  }

  private getItemFromContainer(container: Phaser.GameObjects.Container): ShopItem | null {
    const index = this.itemContainers.indexOf(container);
    return index >= 0 ? this.shopItems[index] : null;
  }

  private createButtons() {
    // 購入ボタン
    this.buyButton = this.createButton(
      750, 660, 'BUY', 0x27ae60,
      () => this.buyItem(),
      true // 初期状態は無効
    );
    
    // 続行ボタン
    this.createButton(
      900, 660, 'CONTINUE', 0x3498db,
      () => this.continue()
    );
    
    // スキップボタン
    this.createButton(
      200, 660, 'SKIP', 0xe74c3c,
      () => this.skipShop()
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

  private enableBuyButton() {
    if (!this.selectedItem || this.playerMoney < this.selectedItem.price) return;
    
    if (this.buyButton.getData('disabled')) {
      this.buyButton.setData('disabled', false);
      
      const bg = this.buyButton.list[0] as Phaser.GameObjects.Rectangle;
      const label = this.buyButton.list[1] as Phaser.GameObjects.Text;
      
      bg.setFillStyle(0x27ae60, 1);
      bg.setStrokeStyle(2, 0xffffff);
      label.setColor('#ffffff');
      
      this.setupButtonInteraction(this.buyButton);
      
      // アニメーション
      this.tweens.add({
        targets: this.buyButton,
        scale: { from: 0.9, to: 1 },
        duration: 300,
        ease: 'Back.easeOut'
      });
    }
  }

  private buyItem() {
    if (!this.selectedItem || this.playerMoney < this.selectedItem.price) return;
    
    // 購入処理
    this.playerMoney -= this.selectedItem.price;
    this.selectedItem.purchased = true;
    
    // GameManagerを更新
    this.gameManager.spendCoins(this.selectedItem.price);
    
    // アイテムの効果を適用
    this.applyItemEffect(this.selectedItem);
    
    // UI更新
    this.moneyText.setText(`💰 ${this.playerMoney}`);
    
    // 購入エフェクト
    const index = this.shopItems.indexOf(this.selectedItem);
    if (index >= 0) {
      const container = this.itemContainers[index];
      
      // SOLD OUTに変更
      container.removeAll(true);
      const bg = this.add.rectangle(0, 0, 200, 140, 0x333333, 0.9);
      bg.setStrokeStyle(3, 0x555555);
      const soldOut = this.add.text(0, 0, 'SOLD OUT', {
        fontSize: '24px',
        color: '#e74c3c',
        fontFamily: 'Arial Black'
      }).setOrigin(0.5);
      container.add([bg, soldOut]);
      
      // アニメーション
      this.tweens.add({
        targets: container,
        scale: { from: 1.2, to: 1 },
        duration: 500,
        ease: 'Bounce.easeOut'
      });
    }
    
    // メッセージ表示
    this.showPurchaseMessage(this.selectedItem.name);
    
    // 選択をリセット
    this.selectedItem = null;
    this.hideItemDetails();
    this.disableBuyButton();
  }

  private disableBuyButton() {
    this.buyButton.setData('disabled', true);
    
    const bg = this.buyButton.list[0] as Phaser.GameObjects.Rectangle;
    const label = this.buyButton.list[1] as Phaser.GameObjects.Text;
    
    bg.setFillStyle(0x27ae60, 0.3);
    bg.setStrokeStyle(2, 0x555555);
    bg.disableInteractive();
    label.setColor('#888888');
  }

  private showPurchaseMessage(itemName: string) {
    const message = this.add.text(550, 360, `Purchased: ${itemName}!`, {
      fontSize: '32px',
      color: '#FFD700',
      backgroundColor: '#000000cc',
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setAlpha(0);
    
    this.tweens.add({
      targets: message,
      alpha: 1,
      y: 340,
      duration: 500,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.time.delayedCall(1500, () => {
          this.tweens.add({
            targets: message,
            alpha: 0,
            duration: 500,
            onComplete: () => message.destroy()
          });
        });
      }
    });
  }

  private continue() {
    // 進行状況を保存
    this.gameManager.saveGame();
    
    this.cameras.main.fadeOut(500, 0, 0, 0);
    
    this.cameras.main.once('camerafadeoutcomplete', () => {
      // 次のステージへ
      this.scene.start('StageSelectScene');
    });
  }

  private skipShop() {
    // ショップをスキップして次へ
    this.continue();
  }
  
  /**
   * 購入したアイテムの効果を適用
   */
  private applyItemEffect(item: ShopItem): void {
    const soundManager = SoundManager.getInstance();
    
    switch (item.type) {
      case 'card':
        // カードをデッキに追加
        if (item.data) {
          // TODO: デッキ管理システムにカードを追加
          console.log(`Added card to deck: ${item.name}`);
        }
        soundManager.playCardSelect();
        break;
        
      case 'relic':
        // レリックを追加
        if (item.data?.relicId) {
          // TODO: レリックマネージャーに追加
          console.log(`Added relic: ${item.name}`);
        }
        soundManager.playPerfect();
        break;
        
      case 'upgrade':
        // アップグレード効果を適用
        if (item.id === 'heal') {
          // HP回復（今後実装）
          console.log('HP restored to full');
        } else if (item.id === 'upgrade_skill') {
          // スキルアップグレード
          console.log('Skill upgraded');
        }
        soundManager.playWin();
        break;
        
      case 'remove':
        // カード除去
        // TODO: カード選択画面を表示
        console.log('Card removal selected');
        soundManager.playClick();
        break;
    }
  }
}