import Phaser from 'phaser';
import { TitleScene } from './scenes/TitleScene';
import { CharacterSelectScene } from './scenes/CharacterSelectScene';
import { StageSelectScene } from './scenes/StageSelectScene';
import { ShopScene } from './scenes/ShopScene';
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
  scene: [TitleScene, CharacterSelectScene, StageSelectScene, ShopScene, GamePlayScene, LayoutTestScene, LayoutDebugScene, HelpOverlay]
};

try {
  new Phaser.Game(config);
  // Game created successfully
} catch (error) {
  // Handle error silently in production
  throw error;
}