import Phaser from 'phaser';

const MOVE_SPEED = 220;
const JUMP_VELOCITY = -460;
const COYOTE_MS = 110;
const JUMP_BUFFER_MS = 120;

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;

  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private dead = false;
  private invuln = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player-idle-0');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(22, 38);
    body.setOffset(7, 5);
    body.setCollideWorldBounds(false);
    body.setMaxVelocity(320, 900);
    body.setDragX(1400);

    this.setDepth(10);

    const kb = scene.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    this.createAnims();
    this.anims.play('player-idle');
  }

  private createAnims() {
    const anims = this.scene.anims;
    if (!anims.exists('player-idle')) {
      anims.create({
        key: 'player-idle',
        frames: [{ key: 'player-idle-0' }, { key: 'player-idle-1' }],
        frameRate: 3,
        repeat: -1,
      });
      anims.create({
        key: 'player-run',
        frames: [
          { key: 'player-run-0' },
          { key: 'player-run-1' },
          { key: 'player-run-2' },
          { key: 'player-run-3' },
        ],
        frameRate: 12,
        repeat: -1,
      });
      anims.create({
        key: 'player-jump',
        frames: [{ key: 'player-jump' }],
        frameRate: 1,
      });
      anims.create({
        key: 'player-fall',
        frames: [{ key: 'player-fall' }],
        frameRate: 1,
      });
    }
  }

  get isDead() {
    return this.dead;
  }

  kill() {
    if (this.dead || this.invuln > 0) return false;
    this.dead = true;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, -220);
    body.setAllowGravity(true);
    this.setTint(0xff7a6a);
    return true;
  }

  update(delta: number) {
    if (this.dead) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down || body.touching.down;

    if (onGround) {
      this.coyoteTimer = COYOTE_MS;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - delta);
    }

    const left = this.cursors.left.isDown || this.keyA.isDown;
    const right = this.cursors.right.isDown || this.keyD.isDown;
    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keyW) ||
      Phaser.Input.Keyboard.JustDown(this.keySpace) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space);

    if (jumpPressed) {
      this.jumpBufferTimer = JUMP_BUFFER_MS;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - delta);
    }

    if (left) {
      body.setVelocityX(-MOVE_SPEED);
      this.setFlipX(true);
    } else if (right) {
      body.setVelocityX(MOVE_SPEED);
      this.setFlipX(false);
    } else if (onGround) {
      body.setVelocityX(Phaser.Math.Linear(body.velocity.x, 0, 0.35));
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      body.setVelocityY(JUMP_VELOCITY);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }

    // variable jump height: release early cuts jump
    const jumpHeld =
      this.cursors.up.isDown ||
      this.keyW.isDown ||
      this.keySpace.isDown ||
      this.cursors.space.isDown;
    if (!jumpHeld && body.velocity.y < -120) {
      body.setVelocityY(body.velocity.y * 0.55);
    }

    this.updateAnimation(onGround, left || right);
    this.invuln = Math.max(0, this.invuln - delta);
  }

  private updateAnimation(onGround: boolean, moving: boolean) {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (!onGround) {
      if (body.velocity.y < 0) {
        this.anims.play('player-jump', true);
      } else {
        this.anims.play('player-fall', true);
      }
      return;
    }
    if (moving && Math.abs(body.velocity.x) > 20) {
      this.anims.play('player-run', true);
    } else {
      this.anims.play('player-idle', true);
    }
  }
}
