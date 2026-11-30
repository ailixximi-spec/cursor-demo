import Phaser from 'phaser';
import { palette } from './palette';

function fillRoundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + radius, y);
  g.arcTo(x + w, y, x + w, y + h, radius);
  g.arcTo(x + w, y + h, x, y + h, radius);
  g.arcTo(x, y + h, x, y, radius);
  g.arcTo(x, y, x + w, y, radius);
  g.closePath();
  g.fill();
}

export function generateTextures(scene: Phaser.Scene) {
  // Player frames: idle0, idle1, run0-3, jump, fall
  makePlayerFrame(scene, 'player-idle-0', 0);
  makePlayerFrame(scene, 'player-idle-1', 1);
  makePlayerFrame(scene, 'player-run-0', 2);
  makePlayerFrame(scene, 'player-run-1', 3);
  makePlayerFrame(scene, 'player-run-2', 4);
  makePlayerFrame(scene, 'player-run-3', 5);
  makePlayerFrame(scene, 'player-jump', 6);
  makePlayerFrame(scene, 'player-fall', 7);

  makePlatform(scene);
  makeEnemy(scene);
  makeOrb(scene);
  makeGoal(scene);
  makeParticle(scene);
  makeLantern(scene);
}

function makePlayerFrame(scene: Phaser.Scene, key: string, frame: number) {
  const w = 36;
  const h = 44;
  const g = scene.make.graphics({ x: 0, y: 0 });
  // Use canvas texture for softer look
  const canvas = scene.textures.createCanvas(key, w, h);
  if (!canvas) return;
  const ctx = canvas.getContext();
  ctx.clearRect(0, 0, w, h);

  const bob = frame === 1 ? 1 : 0;
  const legPhase = frame >= 2 && frame <= 5 ? frame - 2 : 0;
  const isJump = frame === 6;
  const isFall = frame === 7;

  // glow aura
  ctx.fillStyle = 'rgba(61, 255, 240, 0.18)';
  ctx.beginPath();
  ctx.ellipse(18, 24 + bob, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  ctx.fillStyle = palette.tealDim;
  if (isJump) {
    fillRoundRect(ctx, 10, 30, 6, 10, 2);
    fillRoundRect(ctx, 20, 30, 6, 10, 2);
  } else if (isFall) {
    fillRoundRect(ctx, 11, 32, 6, 8, 2);
    fillRoundRect(ctx, 19, 32, 6, 8, 2);
  } else {
    const offset = [0, 2, 0, -2][legPhase] ?? 0;
    fillRoundRect(ctx, 11, 32 + bob, 6, 10 - Math.abs(offset), 2);
    fillRoundRect(ctx, 19, 32 + bob - offset, 6, 10 + Math.abs(offset), 2);
  }

  // body
  ctx.fillStyle = palette.playerBody;
  fillRoundRect(ctx, 9, 12 + bob, 18, 22, 7);

  // accent scarf / chest
  ctx.fillStyle = palette.playerAccent;
  fillRoundRect(ctx, 9, 16 + bob, 18, 6, 2);

  // head
  ctx.fillStyle = palette.playerBody;
  ctx.beginPath();
  ctx.arc(18, 10 + bob, 9, 0, Math.PI * 2);
  ctx.fill();

  // eyes
  ctx.fillStyle = palette.nightDeep;
  ctx.beginPath();
  ctx.arc(15, 10 + bob, 2, 0, Math.PI * 2);
  ctx.arc(22, 10 + bob, 2, 0, Math.PI * 2);
  ctx.fill();

  // teal ear tufts
  ctx.fillStyle = palette.tealGlow;
  fillRoundRect(ctx, 8, 2 + bob, 5, 7, 2);
  fillRoundRect(ctx, 23, 2 + bob, 5, 7, 2);

  canvas.refresh();
  g.destroy();
}

function makePlatform(scene: Phaser.Scene) {
  const w = 64;
  const h = 28;
  const canvas = scene.textures.createCanvas('platform', w, h);
  if (!canvas) return;
  const ctx = canvas.getContext();

  ctx.fillStyle = palette.mossDark;
  fillRoundRect(ctx, 0, 6, w, h - 6, 4);

  ctx.fillStyle = palette.moss;
  fillRoundRect(ctx, 0, 0, w, 12, 4);

  ctx.fillStyle = palette.mossLight;
  ctx.fillRect(4, 3, w - 8, 3);

  // tiny glow mushrooms
  ctx.fillStyle = palette.tealGlow;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.arc(14, 4, 2.5, 0, Math.PI * 2);
  ctx.arc(40, 3, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  canvas.refresh();
}

function makeEnemy(scene: Phaser.Scene) {
  const w = 36;
  const h = 28;
  const canvas = scene.textures.createCanvas('enemy', w, h);
  if (!canvas) return;
  const ctx = canvas.getContext();

  ctx.fillStyle = 'rgba(196, 90, 138, 0.25)';
  ctx.beginPath();
  ctx.ellipse(18, 16, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.enemy;
  fillRoundRect(ctx, 4, 6, 28, 18, 9);

  // eyes
  ctx.fillStyle = palette.enemyEye;
  ctx.beginPath();
  ctx.arc(13, 14, 4, 0, Math.PI * 2);
  ctx.arc(23, 14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.nightDeep;
  ctx.beginPath();
  ctx.arc(14, 14, 2, 0, Math.PI * 2);
  ctx.arc(24, 14, 2, 0, Math.PI * 2);
  ctx.fill();

  // feet
  ctx.fillStyle = '#8a3a5a';
  fillRoundRect(ctx, 6, 22, 8, 5, 2);
  fillRoundRect(ctx, 22, 22, 8, 5, 2);

  canvas.refresh();
}

function makeOrb(scene: Phaser.Scene) {
  const size = 24;
  const canvas = scene.textures.createCanvas('orb', size, size);
  if (!canvas) return;
  const ctx = canvas.getContext();

  const grad = ctx.createRadialGradient(12, 12, 1, 12, 12, 12);
  grad.addColorStop(0, palette.orbCore);
  grad.addColorStop(0.35, palette.orb);
  grad.addColorStop(1, 'rgba(122, 255, 239, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(12, 12, 12, 0, Math.PI * 2);
  ctx.fill();

  canvas.refresh();
}

function makeGoal(scene: Phaser.Scene) {
  const w = 40;
  const h = 80;
  const canvas = scene.textures.createCanvas('goal', w, h);
  if (!canvas) return;
  const ctx = canvas.getContext();

  // pole
  ctx.fillStyle = palette.mossLight;
  fillRoundRect(ctx, 16, 8, 6, 72, 2);

  // lantern
  ctx.fillStyle = palette.lantern;
  fillRoundRect(ctx, 6, 4, 28, 26, 6);
  ctx.fillStyle = palette.lanternCore;
  fillRoundRect(ctx, 12, 10, 16, 14, 4);

  // glow
  ctx.fillStyle = 'rgba(255, 180, 90, 0.35)';
  ctx.beginPath();
  ctx.arc(20, 18, 18, 0, Math.PI * 2);
  ctx.fill();

  canvas.refresh();
}

function makeParticle(scene: Phaser.Scene) {
  const canvas = scene.textures.createCanvas('spark', 8, 8);
  if (!canvas) return;
  const ctx = canvas.getContext();
  const grad = ctx.createRadialGradient(4, 4, 0, 4, 4, 4);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.4, palette.tealGlow);
  grad.addColorStop(1, 'rgba(61, 255, 240, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 8, 8);
  canvas.refresh();
}

function makeLantern(scene: Phaser.Scene) {
  const canvas = scene.textures.createCanvas('lantern', 20, 28);
  if (!canvas) return;
  const ctx = canvas.getContext();
  ctx.fillStyle = palette.mossDark;
  fillRoundRect(ctx, 8, 0, 4, 8, 1);
  ctx.fillStyle = palette.lantern;
  fillRoundRect(ctx, 2, 6, 16, 18, 4);
  ctx.fillStyle = palette.lanternCore;
  fillRoundRect(ctx, 5, 10, 10, 10, 3);
  canvas.refresh();
}
