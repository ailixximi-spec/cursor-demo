import Phaser from 'phaser';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  private startX: number;
  private patrol: number;
  private dir = 1;
  private crushed = false;

  constructor(scene: Phaser.Scene, x: number, y: number, patrol: number) {
    super(scene, x, y, 'enemy');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.startX = x;
    this.patrol = patrol;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(28, 22);
    body.setOffset(4, 5);
    body.setAllowGravity(true);
    body.setVelocityX(60);
    body.setBounce(0, 0);
    body.setCollideWorldBounds(false);

    this.setDepth(8);
  }

  get isCrushed() {
    return this.crushed;
  }

  crush() {
    if (this.crushed) return;
    this.crushed = true;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;
    this.scene.tweens.add({
      targets: this,
      scaleY: 0.2,
      scaleX: 1.3,
      alpha: 0,
      duration: 220,
      onComplete: () => this.destroy(),
    });
  }

  update() {
    if (this.crushed || !this.body) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    if (this.x > this.startX + this.patrol) {
      this.dir = -1;
    } else if (this.x < this.startX - this.patrol) {
      this.dir = 1;
    }
    body.setVelocityX(60 * this.dir);
    this.setFlipX(this.dir < 0);
  }
}
