import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, palette } from '../style/palette';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(palette.nightDeep);

    // soft atmospheric blobs
    for (let i = 0; i < 18; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const r = Phaser.Math.Between(20, 80);
      const c = this.add.circle(x, y, r, 0x1a8a7a, 0.08);
      this.tweens.add({
        targets: c,
        alpha: { from: 0.04, to: 0.14 },
        duration: Phaser.Math.Between(1800, 3600),
        yoyo: true,
        repeat: -1,
      });
    }

    const title = this.add
      .text(width / 2, height * 0.32, '流光林', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '64px',
        fontStyle: '800',
        color: palette.uiText,
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.32 + 52, 'LUMEN GROVE', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '18px',
        fontStyle: '700',
        color: palette.tealGlow,
        letterSpacing: 6,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: title,
      y: title.y - 6,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add
      .text(width / 2, height * 0.52, '收集光球 · 踩扁敌人 · 抵达灯笼', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '16px',
        color: palette.uiMuted,
      })
      .setOrigin(0.5);

    const hint = [
      '移动  ← →  或  A D',
      '跳跃  空格  /  ↑  /  W',
      '重开  R',
    ].join('\n');

    this.add
      .text(width / 2, height * 0.64, hint, {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '15px',
        color: palette.uiText,
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    const cta = this.add
      .text(width / 2, height * 0.82, '按 空格 或 Enter 开始', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '20px',
        fontStyle: '700',
        color: palette.lantern,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: cta,
      alpha: { from: 0.45, to: 1 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    const start = () => {
      this.scene.launch('UI');
      this.scene.start('Play');
    };

    this.input.keyboard?.once('keydown-SPACE', start);
    this.input.keyboard?.once('keydown-ENTER', start);
    this.input.once('pointerdown', start);

    // decorative lanterns
    this.add.image(120, GAME_HEIGHT - 80, 'lantern').setScale(1.4).setAlpha(0.9);
    this.add.image(GAME_WIDTH - 120, GAME_HEIGHT - 100, 'lantern').setScale(1.2).setAlpha(0.85);
  }
}
