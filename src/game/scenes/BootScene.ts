import Phaser from 'phaser';
import { generateTextures } from '../style/textures';
import { palette } from '../style/palette';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    this.cameras.main.setBackgroundColor(palette.nightDeep);
    generateTextures(this);
    this.scene.start('Menu');
  }
}
