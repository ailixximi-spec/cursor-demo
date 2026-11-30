import Phaser from 'phaser';
import { palette } from '../style/palette';

export class UIScene extends Phaser.Scene {
  private orbText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private overlay?: Phaser.GameObjects.Container;
  private orbCount = 0;
  private orbTotal = 0;

  constructor() {
    super('UI');
  }

  create() {
    this.orbCount = Number(this.registry.get('orbCollected') ?? 0);
    this.orbTotal = Number(this.registry.get('orbTotal') ?? 0);

    this.orbText = this.add
      .text(24, 18, this.formatOrbs(), {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '20px',
        fontStyle: '700',
        color: palette.tealSoft,
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.hintText = this.add
      .text(this.scale.width - 24, 18, 'A D 移动 · 空格跳跃 · R 重开', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '14px',
        color: palette.uiMuted,
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(100);

    this.time.delayedCall(5000, () => {
      this.tweens.add({
        targets: this.hintText,
        alpha: 0,
        duration: 800,
      });
    });

    const play = this.scene.get('Play');
    play.events.on('orb-collected', this.onOrb, this);
    play.events.on('orb-total', this.onTotal, this);
    play.events.on('player-died', this.showLose, this);
    play.events.on('level-won', this.showWin, this);
    play.events.on('level-restart', this.resetHud, this);

    this.events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
      play.events.off('orb-collected', this.onOrb, this);
      play.events.off('orb-total', this.onTotal, this);
      play.events.off('player-died', this.showLose, this);
      play.events.off('level-won', this.showWin, this);
      play.events.off('level-restart', this.resetHud, this);
    });
  }

  private formatOrbs() {
    if (this.orbTotal > 0) {
      return `光球  ${this.orbCount} / ${this.orbTotal}`;
    }
    return `光球  ${this.orbCount}`;
  }

  private onTotal(total: number) {
    this.orbTotal = total;
    this.orbText.setText(this.formatOrbs());
  }

  private onOrb() {
    this.orbCount += 1;
    this.orbText.setText(this.formatOrbs());
  }

  private resetHud() {
    this.orbCount = 0;
    this.orbTotal = Number(this.registry.get('orbTotal') ?? this.orbTotal);
    this.clearOverlay();
    this.orbText.setText(this.formatOrbs());
    this.hintText.setAlpha(1);
    this.time.delayedCall(4000, () => {
      this.tweens.add({ targets: this.hintText, alpha: 0, duration: 600 });
    });
  }

  private clearOverlay() {
    this.overlay?.destroy(true);
    this.overlay = undefined;
  }

  private showLose() {
    this.showOverlay('掉下去了…', '按 R 重试', palette.coral);
  }

  private showWin(orbs: number, total: number) {
    this.showOverlay('抵达流光灯笼！', `光球 ${orbs} / ${total}  ·  按 R 再玩一次`, palette.lantern);
  }

  private showOverlay(title: string, subtitle: string, color: string) {
    this.clearOverlay();
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x0a1620, 0.72);
    const t = this.add
      .text(width / 2, height / 2 - 24, title, {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '40px',
        fontStyle: '800',
        color,
      })
      .setOrigin(0.5);
    const s = this.add
      .text(width / 2, height / 2 + 28, subtitle, {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '18px',
        color: palette.uiText,
      })
      .setOrigin(0.5);

    this.overlay = this.add.container(0, 0, [bg, t, s]).setDepth(200).setScrollFactor(0);
    this.overlay.setAlpha(0);
    this.tweens.add({ targets: this.overlay, alpha: 1, duration: 280 });
  }
}
