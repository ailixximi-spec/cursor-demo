import Phaser from 'phaser';

export class Orb extends Phaser.Physics.Arcade.Sprite {
  private baseY: number;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'orb');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.baseY = y;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setCircle(8, 4, 4);

    this.setDepth(6);
    this.setBlendMode(Phaser.BlendModes.ADD);

    scene.tweens.add({
      targets: this,
      scale: { from: 0.85, to: 1.15 },
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  update(time: number) {
    if (!this.active) return;
    this.y = this.baseY + Math.sin(time / 400 + this.x * 0.01) * 6;
  }

  collect() {
    this.scene.tweens.add({
      targets: this,
      scale: 2,
      alpha: 0,
      duration: 180,
      onComplete: () => this.destroy(),
    });
    (this.body as Phaser.Physics.Arcade.Body).enable = false;
  }
}
