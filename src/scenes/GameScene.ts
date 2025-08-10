import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private score: number = 0;
  private scoreText!: Phaser.GameObjects.Text;
  private collectibles!: Phaser.Physics.Arcade.Group;

  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    this.cursors = this.input.keyboard!.createCursorKeys();
    
    this.player = this.add.rectangle(400, 300, 40, 40, 0x00ff00);
    this.physics.add.existing(this.player);
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    playerBody.setCollideWorldBounds(true);
    
    this.collectibles = this.physics.add.group({
      classType: Phaser.GameObjects.Arc
    });
    
    this.createCollectible();
    
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '24px',
      color: '#ffffff'
    });
    
    this.physics.add.overlap(
      this.player,
      this.collectibles,
      this.collectItem,
      undefined,
      this
    );
    
    this.time.addEvent({
      delay: 2000,
      callback: this.createCollectible,
      callbackScope: this,
      loop: true
    });
  }

  update() {
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    const speed = 200;
    
    if (this.cursors.left.isDown) {
      playerBody.setVelocityX(-speed);
    } else if (this.cursors.right.isDown) {
      playerBody.setVelocityX(speed);
    } else {
      playerBody.setVelocityX(0);
    }
    
    if (this.cursors.up.isDown) {
      playerBody.setVelocityY(-speed);
    } else if (this.cursors.down.isDown) {
      playerBody.setVelocityY(speed);
    } else {
      playerBody.setVelocityY(0);
    }
  }

  private createCollectible() {
    const x = Phaser.Math.Between(50, 750);
    const y = Phaser.Math.Between(50, 550);
    const collectible = this.add.circle(x, y, 15, 0xffff00);
    this.collectibles.add(collectible);
  }

  private collectItem(_player: any, collectible: any) {
    collectible.destroy();
    this.score += 10;
    this.scoreText.setText(`Score: ${this.score}`);
    
    if (this.score % 50 === 0) {
      this.player.fillColor = Phaser.Math.Between(0x000000, 0xffffff);
    }
  }
}