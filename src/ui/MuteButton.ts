import * as Phaser from 'phaser';
import { SoundManager } from '../systems/SoundManager';

/**
 * 全画面共通のミュートボタン
 */
export class MuteButton extends Phaser.GameObjects.Container {
  private background: Phaser.GameObjects.Rectangle;
  private icon: Phaser.GameObjects.Text;
  private soundManager: SoundManager;
  private isMuted: boolean = false;
  
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    
    this.soundManager = SoundManager.getInstance();
    this.isMuted = this.soundManager.getIsMuted();
    
    // 背景（半透明の円形ボタン）
    this.background = scene.add.rectangle(0, 0, 50, 50, 0x000000, 0.6);
    this.background.setStrokeStyle(2, 0xffffff);
    this.background.setInteractive({ useHandCursor: true });
    
    // アイコン（スピーカー絵文字）
    this.icon = scene.add.text(0, 0, this.isMuted ? '🔇' : '🔊', {
      fontSize: '24px'
    }).setOrigin(0.5);
    
    this.add([this.background, this.icon]);
    
    // ホバー効果
    this.background.on('pointerover', () => {
      this.background.setScale(1.1);
      this.background.setFillStyle(0x222222, 0.8);
    });
    
    this.background.on('pointerout', () => {
      this.background.setScale(1);
      this.background.setFillStyle(0x000000, 0.6);
    });
    
    // クリック処理
    this.background.on('pointerdown', () => {
      this.background.setScale(0.95);
    });
    
    this.background.on('pointerup', () => {
      this.background.setScale(1.1);
      this.toggleMute();
    });
    
    // 常に最前面に表示
    this.setDepth(10000);
    
    // シーンに追加
    scene.add.existing(this);
  }
  
  /**
   * ミュート状態を切り替え
   */
  private toggleMute(): void {
    this.soundManager.toggleMute();
    this.isMuted = !this.isMuted;
    this.updateIcon();
    
    // アニメーション
    this.scene.tweens.add({
      targets: this,
      scale: { from: 1.2, to: 1 },
      duration: 200,
      ease: 'Back.easeOut'
    });
  }
  
  /**
   * アイコンを更新
   */
  private updateIcon(): void {
    this.icon.setText(this.isMuted ? '🔇' : '🔊');
  }
  
  /**
   * ミュート状態を取得
   */
  public getIsMuted(): boolean {
    return this.isMuted;
  }
  
  /**
   * ミュート状態を設定
   */
  public setMuted(muted: boolean): void {
    if (this.isMuted !== muted) {
      this.toggleMute();
    }
  }
}

/**
 * ミュートボタンを作成するヘルパー関数
 */
export function createMuteButton(scene: Phaser.Scene, corner: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' = 'top-right'): MuteButton {
  let x: number;
  let y: number;
  
  const margin = 40;
  const width = scene.cameras.main.width;
  const height = scene.cameras.main.height;
  
  switch (corner) {
    case 'top-left':
      x = margin;
      y = margin;
      break;
    case 'top-right':
      x = width - margin;
      y = margin;
      break;
    case 'bottom-left':
      x = margin;
      y = height - margin;
      break;
    case 'bottom-right':
      x = width - margin;
      y = height - margin;
      break;
  }
  
  return new MuteButton(scene, x, y);
}