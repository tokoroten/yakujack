import Phaser from 'phaser';
import { LayoutTestScene } from './scenes/LayoutTestScene';
import { LayoutDebugScene } from './scenes/LayoutDebugScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1100,
  height: 720,
  parent: 'game-container',
  backgroundColor: '#1a1a2e',
  scene: [LayoutTestScene, LayoutDebugScene]
};

new Phaser.Game(config);