import Phaser from 'phaser';
import { GamePlayScene } from './scenes/GamePlayScene';
import { LayoutTestScene } from './scenes/LayoutTestScene';
import { LayoutDebugScene } from './scenes/LayoutDebugScene';
import { HelpOverlay } from './scenes/HelpOverlay';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1100,
  height: 720,
  parent: 'game-container',
  backgroundColor: '#1a1a2e',
  scene: [GamePlayScene, LayoutTestScene, LayoutDebugScene, HelpOverlay]
};

new Phaser.Game(config);