import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Orb } from '../entities/Orb';
import { level1 } from '../level/LevelData';
import { GAME_HEIGHT, palette } from '../style/palette';

type PlatformSprite = Phaser.Physics.Arcade.Sprite & {
  moveData?: { originX: number; originY: number; dx: number; dy: number; duration: number; start: number };
};

export class PlayScene extends Phaser.Scene {
  private player!: Player;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private movingPlatforms: PlatformSprite[] = [];
  private enemies: Enemy[] = [];
  private orbs: Orb[] = [];
  private goal!: Phaser.Physics.Arcade.Sprite;
  private keyR!: Phaser.Input.Keyboard.Key;
  private ended = false;
  private collected = 0;
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;
  private bgLayers: Phaser.GameObjects.TileSprite[] = [];

  constructor() {
    super('Play');
  }

  create() {
    this.ended = false;
    this.collected = 0;
    this.movingPlatforms = [];
    this.enemies = [];
    this.orbs = [];
    this.bgLayers = [];

    const level = level1;
    this.physics.world.setBounds(0, 0, level.width, level.height);
    this.cameras.main.setBounds(0, 0, level.width, level.height);
    this.cameras.main.setBackgroundColor(palette.nightDeep);

    this.createParallax(level.width);
    this.createAmbientLights(level.width);

    this.platforms = this.physics.add.staticGroup();

    for (const p of level.platforms) {
      if (p.moving) {
        const tile = this.add
          .tileSprite(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, 'platform')
          .setDepth(5) as unknown as PlatformSprite;
        this.physics.add.existing(tile, false);
        const body = tile.body as Phaser.Physics.Arcade.Body;
        body.setAllowGravity(false);
        body.setImmovable(true);
        body.setSize(p.w, p.h);
        tile.moveData = {
          originX: p.x + p.w / 2,
          originY: p.y + p.h / 2,
          dx: p.moving.dx,
          dy: p.moving.dy,
          duration: p.moving.duration,
          start: this.time.now,
        };
        this.movingPlatforms.push(tile);
      } else {
        const tile = this.add
          .tileSprite(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, 'platform')
          .setDepth(5);
        this.platforms.add(tile);
        const body = tile.body as Phaser.Physics.Arcade.StaticBody;
        body.updateFromGameObject();
      }
    }

    this.player = new Player(this, level.spawn.x, level.spawn.y);
    this.physics.add.collider(this.player, this.platforms);
    for (const mp of this.movingPlatforms) {
      this.physics.add.collider(this.player, mp);
    }

    for (const e of level.enemies) {
      const enemy = new Enemy(this, e.x, e.y, e.patrol);
      this.enemies.push(enemy);
      this.physics.add.collider(enemy, this.platforms);
      for (const mp of this.movingPlatforms) {
        this.physics.add.collider(enemy, mp);
      }
      this.physics.add.overlap(this.player, enemy, () => this.onEnemyHit(enemy), undefined, this);
    }

    for (const o of level.orbs) {
      const orb = new Orb(this, o.x, o.y);
      this.orbs.push(orb);
      this.physics.add.overlap(this.player, orb, () => this.onOrbCollect(orb), undefined, this);
    }
    this.registry.set('orbTotal', level.orbs.length);
    this.registry.set('orbCollected', 0);
    this.time.delayedCall(0, () => {
      this.events.emit('orb-total', level.orbs.length);
    });

    this.goal = this.physics.add.sprite(level.goal.x, level.goal.y, 'goal');
    const goalBody = this.goal.body as Phaser.Physics.Arcade.Body;
    goalBody.setAllowGravity(false);
    goalBody.setImmovable(true);
    goalBody.setSize(28, 70);
    goalBody.setOffset(6, 5);
    this.goal.setDepth(7);
    this.tweens.add({
      targets: this.goal,
      y: level.goal.y - 8,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.physics.add.overlap(this.player, this.goal, () => this.onWin(), undefined, this);

    this.particles = this.add.particles(0, 0, 'spark', {
      lifespan: 1200,
      speed: { min: 8, max: 40 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.7, end: 0 },
      frequency: 80,
      blendMode: 'ADD',
      emitting: false,
    });
    this.particles.setDepth(3);

    // floating ambient sparks across the grove
    this.add.particles(0, 0, 'spark', {
      x: { min: 0, max: level.width },
      y: { min: 40, max: GAME_HEIGHT - 40 },
      lifespan: 4000,
      speedY: { min: -18, max: -4 },
      speedX: { min: -10, max: 10 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.45, end: 0 },
      frequency: 180,
      blendMode: 'ADD',
      quantity: 1,
    }).setDepth(2);

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(80, 60);

    this.keyR = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.R);
  }

  private createParallax(levelWidth: number) {
    // far fog hills
    const far = this.add
      .tileSprite(0, GAME_HEIGHT - 120, levelWidth, 200, 'platform')
      .setOrigin(0, 0)
      .setScrollFactor(0.15)
      .setAlpha(0.12)
      .setTint(0x1a3a4a)
      .setDepth(0);
    this.bgLayers.push(far);

    const mid = this.add
      .tileSprite(0, GAME_HEIGHT - 90, levelWidth, 160, 'platform')
      .setOrigin(0, 0)
      .setScrollFactor(0.35)
      .setAlpha(0.18)
      .setTint(0x2d4a38)
      .setDepth(1);
    this.bgLayers.push(mid);

    // silhouettes via graphics
    const g = this.add.graphics().setScrollFactor(0.25).setDepth(0).setAlpha(0.35);
    g.fillStyle(0x122536, 1);
    for (let x = 0; x < levelWidth; x += 180) {
      const h = 80 + ((x * 17) % 90);
      g.fillTriangle(x, GAME_HEIGHT, x + 90, GAME_HEIGHT - h, x + 180, GAME_HEIGHT);
    }

    // soft vignette-like top gradient bars
    this.add
      .rectangle(levelWidth / 2, 30, levelWidth, 80, 0x0a1620, 0.35)
      .setScrollFactor(0.05)
      .setDepth(0);
  }

  private createAmbientLights(levelWidth: number) {
    for (let x = 200; x < levelWidth; x += 320) {
      const lx = x + (x % 70);
      const ly = 90 + (x % 120);
      const lantern = this.add.image(lx, ly, 'lantern').setDepth(2).setScrollFactor(0.55).setAlpha(0.75);
      this.tweens.add({
        targets: lantern,
        alpha: { from: 0.45, to: 0.9 },
        duration: 1600 + (x % 800),
        yoyo: true,
        repeat: -1,
      });
      const glow = this.add
        .circle(lx, ly + 8, 28, 0xffb45a, 0.12)
        .setDepth(1)
        .setScrollFactor(0.55);
      this.tweens.add({
        targets: glow,
        alpha: { from: 0.06, to: 0.18 },
        scale: { from: 0.9, to: 1.15 },
        duration: 1600 + (x % 800),
        yoyo: true,
        repeat: -1,
      });
    }
  }

  private onOrbCollect(orb: Orb) {
    if (!orb.active || this.ended) return;
    orb.collect();
    this.collected += 1;
    this.registry.set('orbCollected', this.collected);
    this.events.emit('orb-collected');
    this.particles.emitParticleAt(orb.x, orb.y, 12);
  }

  private onEnemyHit(enemy: Enemy) {
    if (this.ended || enemy.isCrushed || this.player.isDead) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const stomping = body.velocity.y > 40 && this.player.y < enemy.y - 6;
    if (stomping) {
      enemy.crush();
      body.setVelocityY(-320);
      this.particles.emitParticleAt(enemy.x, enemy.y, 10);
    } else {
      this.killPlayer();
    }
  }

  private killPlayer() {
    if (this.ended) return;
    if (!this.player.kill()) return;
    this.ended = true;
    this.cameras.main.shake(180, 0.01);
    this.events.emit('player-died');
  }

  private onWin() {
    if (this.ended || this.player.isDead) return;
    this.ended = true;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.setAllowGravity(false);
    this.particles.emitParticleAt(this.goal.x, this.goal.y, 28);
    this.events.emit('level-won', this.collected, level1.orbs.length);
  }

  private restart() {
    this.registry.set('orbCollected', 0);
    this.scene.stop('UI');
    this.scene.launch('UI');
    this.scene.start('Play');
  }

  update(_time: number, delta: number) {
    if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
      this.restart();
      return;
    }

    if (!this.ended) {
      this.player.update(delta);
    }

    for (const enemy of this.enemies) {
      if (enemy.active) enemy.update();
    }
    for (const orb of this.orbs) {
      if (orb.active) orb.update(this.time.now);
    }

    // moving platforms
    for (const mp of this.movingPlatforms) {
      const d = mp.moveData;
      if (!d) continue;
      const t = ((this.time.now - d.start) % (d.duration * 2)) / d.duration;
      const pingpong = t < 1 ? t : 2 - t;
      const eased = Phaser.Math.Easing.Sine.InOut(pingpong);
      const prevX = mp.x;
      const prevY = mp.y;
      mp.x = d.originX + d.dx * eased;
      mp.y = d.originY + d.dy * eased;
      const body = mp.body as Phaser.Physics.Arcade.Body;
      body.reset(mp.x, mp.y);

      // carry player if standing on platform
      const pBody = this.player.body as Phaser.Physics.Arcade.Body;
      if (pBody.touching.down && this.player.body && Phaser.Geom.Intersects.RectangleToRectangle(
        this.player.getBounds(),
        new Phaser.Geom.Rectangle(mp.x - mp.width / 2, mp.y - mp.height / 2 - 4, mp.width, mp.height + 8),
      )) {
        this.player.x += mp.x - prevX;
        this.player.y += mp.y - prevY;
      }
    }

    // fall death
    if (!this.ended && this.player.y > GAME_HEIGHT + 40) {
      this.killPlayer();
    }
  }
}
