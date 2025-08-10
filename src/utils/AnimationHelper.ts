import * as Phaser from 'phaser';

/**
 * アニメーション効果を提供するヘルパークラス
 */
export class AnimationHelper {
  
  /**
   * カードが配られるアニメーション
   */
  static dealCard(
    scene: Phaser.Scene,
    card: Phaser.GameObjects.Container | Phaser.GameObjects.Sprite,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    delay: number = 0,
    onComplete?: () => void
  ): void {
    card.setPosition(fromX, fromY);
    card.setScale(0.1);
    card.setAlpha(0);
    
    scene.tweens.add({
      targets: card,
      x: toX,
      y: toY,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 500,
      delay: delay,
      ease: 'Back.easeOut',
      onComplete: onComplete
    });
  }
  
  /**
   * カードを捨てるアニメーション
   */
  static discardCard(
    scene: Phaser.Scene,
    card: Phaser.GameObjects.Container | Phaser.GameObjects.Sprite,
    toX: number,
    toY: number,
    onComplete?: () => void
  ): void {
    scene.tweens.add({
      targets: card,
      x: toX,
      y: toY,
      scaleX: 0.3,
      scaleY: 0.3,
      alpha: 0,
      duration: 400,
      ease: 'Power2',
      onComplete: () => {
        card.destroy();
        if (onComplete) onComplete();
      }
    });
  }
  
  /**
   * ボタンのホバーアニメーション
   */
  static addButtonHover(
    scene: Phaser.Scene,
    button: Phaser.GameObjects.Container | Phaser.GameObjects.Rectangle,
    scaleAmount: number = 1.05
  ): void {
    button.setInteractive({ useHandCursor: true });
    
    button.on('pointerover', () => {
      scene.tweens.add({
        targets: button,
        scaleX: scaleAmount,
        scaleY: scaleAmount,
        duration: 100,
        ease: 'Power1'
      });
    });
    
    button.on('pointerout', () => {
      scene.tweens.add({
        targets: button,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
        ease: 'Power1'
      });
    });
    
    button.on('pointerdown', () => {
      scene.tweens.add({
        targets: button,
        scaleX: 0.95,
        scaleY: 0.95,
        duration: 50
      });
    });
    
    button.on('pointerup', () => {
      scene.tweens.add({
        targets: button,
        scaleX: scaleAmount,
        scaleY: scaleAmount,
        duration: 50
      });
    });
  }
  
  /**
   * パルスアニメーション（注目を集める）
   */
  static addPulse(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.GameObject,
    scale: number = 1.1,
    duration: number = 1000
  ): Phaser.Tweens.Tween {
    return scene.tweens.add({
      targets: target,
      scaleX: scale,
      scaleY: scale,
      duration: duration,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }
  
  /**
   * 光るエフェクト
   */
  static addGlow(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.GameObject,
    color: number = 0xFFFF00,
    _intensity: number = 2
  ): void {
    if ('setTint' in target) {
      scene.tweens.add({
        targets: target,
        duration: 500,
        yoyo: true,
        repeat: 2,
        onUpdate: (tween) => {
          const tweenValue = tween.getValue() ?? 0;
          const tintColor = Phaser.Display.Color.GetColor(
            Math.floor(255 - (255 - ((color >> 16) & 0xFF)) * tweenValue),
            Math.floor(255 - (255 - ((color >> 8) & 0xFF)) * tweenValue),
            Math.floor(255 - (255 - (color & 0xFF)) * tweenValue)
          );
          (target as any).setTint(tintColor);
        },
        onComplete: () => {
          (target as any).clearTint();
        }
      });
    }
  }
  
  /**
   * シェイクアニメーション（ダメージやエラー時）
   */
  static shake(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.GameObject,
    intensity: number = 5,
    duration: number = 100,
    repeat: number = 3
  ): void {
    const originalX = (target as any).x;
    
    scene.tweens.add({
      targets: target,
      x: originalX + intensity,
      duration: duration,
      yoyo: true,
      repeat: repeat,
      ease: 'Power1',
      onComplete: () => {
        (target as any).x = originalX;
      }
    });
  }
  
  /**
   * フェードイン
   */
  static fadeIn(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.GameObject,
    duration: number = 500,
    delay: number = 0,
    onComplete?: () => void
  ): void {
    (target as any).setAlpha(0);
    
    scene.tweens.add({
      targets: target,
      alpha: 1,
      duration: duration,
      delay: delay,
      ease: 'Power2',
      onComplete: onComplete
    });
  }
  
  /**
   * フェードアウト
   */
  static fadeOut(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.GameObject,
    duration: number = 500,
    destroy: boolean = false,
    onComplete?: () => void
  ): void {
    scene.tweens.add({
      targets: target,
      alpha: 0,
      duration: duration,
      ease: 'Power2',
      onComplete: () => {
        if (destroy && 'destroy' in target) {
          (target as any).destroy();
        }
        if (onComplete) onComplete();
      }
    });
  }
  
  /**
   * スライドイン（画面外から登場）
   */
  static slideIn(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.GameObject,
    from: 'left' | 'right' | 'top' | 'bottom',
    duration: number = 500,
    delay: number = 0,
    onComplete?: () => void
  ): void {
    const originalX = (target as any).x;
    const originalY = (target as any).y;
    
    switch (from) {
      case 'left':
        (target as any).x = -200;
        break;
      case 'right':
        (target as any).x = scene.cameras.main.width + 200;
        break;
      case 'top':
        (target as any).y = -200;
        break;
      case 'bottom':
        (target as any).y = scene.cameras.main.height + 200;
        break;
    }
    
    scene.tweens.add({
      targets: target,
      x: originalX,
      y: originalY,
      duration: duration,
      delay: delay,
      ease: 'Back.easeOut',
      onComplete: onComplete
    });
  }
  
  /**
   * ポップアップ（スケールアニメーション）
   */
  static popup(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.GameObject,
    duration: number = 300,
    onComplete?: () => void
  ): void {
    (target as any).setScale(0);
    
    scene.tweens.add({
      targets: target,
      scaleX: 1,
      scaleY: 1,
      duration: duration,
      ease: 'Back.easeOut',
      onComplete: onComplete
    });
  }
  
  /**
   * 回転アニメーション
   */
  static rotate(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.GameObject,
    angle: number = 360,
    duration: number = 1000,
    repeat: number = 0
  ): void {
    scene.tweens.add({
      targets: target,
      angle: angle,
      duration: duration,
      repeat: repeat,
      ease: 'Linear'
    });
  }
  
  /**
   * スコアカウントアップアニメーション
   */
  static countUp(
    scene: Phaser.Scene,
    textObject: Phaser.GameObjects.Text,
    from: number,
    to: number,
    duration: number = 1000,
    prefix: string = '',
    suffix: string = '',
    onComplete?: () => void
  ): void {
    const counter = { value: from };
    
    scene.tweens.add({
      targets: counter,
      value: to,
      duration: duration,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        textObject.setText(`${prefix}${Math.floor(counter.value)}${suffix}`);
      },
      onComplete: () => {
        textObject.setText(`${prefix}${to}${suffix}`);
        if (onComplete) onComplete();
      }
    });
  }
  
  /**
   * 勝利時のパーティクルエフェクト
   */
  static createVictoryParticles(
    scene: Phaser.Scene,
    x: number,
    y: number,
    duration: number = 3000
  ): void {
    // 色の配列
    const colors = [0xFFD700, 0xFFA500, 0xFF69B4, 0x00CED1, 0x98FB98];
    
    colors.forEach((color, index) => {
      const emitter = scene.add.particles(x, y, 'spark', {
        speed: { min: 200, max: 400 },
        scale: { start: 0.5, end: 0 },
        blendMode: 'ADD',
        lifespan: 1000,
        quantity: 2,
        tint: color,
        angle: { min: -30 + (index * 15), max: -150 + (index * 15) }
      });
      
      scene.time.delayedCall(duration, () => {
        emitter.destroy();
      });
    });
  }
}