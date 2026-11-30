export type PlatformDef = {
  x: number;
  y: number;
  w: number;
  h: number;
  moving?: { dx: number; dy: number; duration: number };
};

export type EnemyDef = {
  x: number;
  y: number;
  patrol: number;
};

export type OrbDef = { x: number; y: number };

export type LevelDef = {
  width: number;
  height: number;
  spawn: { x: number; y: number };
  goal: { x: number; y: number };
  platforms: PlatformDef[];
  enemies: EnemyDef[];
  orbs: OrbDef[];
};

/** 一关短关卡：平台、缺口、移动平台、敌人、光球、终点 */
export const level1: LevelDef = {
  width: 4200,
  height: 540,
  spawn: { x: 80, y: 360 },
  goal: { x: 4000, y: 300 },
  platforms: [
    // 起始地面
    { x: 0, y: 460, w: 420, h: 80 },
    { x: 480, y: 460, w: 180, h: 80 },
    // 上升台阶
    { x: 720, y: 400, w: 140, h: 28 },
    { x: 900, y: 340, w: 140, h: 28 },
    { x: 1080, y: 280, w: 160, h: 28 },
    // 中段平台 + 缺口
    { x: 1320, y: 360, w: 220, h: 28 },
    { x: 1620, y: 300, w: 120, h: 28 },
    // 移动平台
    { x: 1820, y: 260, w: 120, h: 24, moving: { dx: 0, dy: 100, duration: 2200 } },
    { x: 2040, y: 380, w: 200, h: 28 },
    // 浮动跳跃
    { x: 2320, y: 320, w: 100, h: 24 },
    { x: 2500, y: 250, w: 100, h: 24 },
    { x: 2680, y: 320, w: 100, h: 24 },
    // 水平移动平台
    { x: 2860, y: 380, w: 130, h: 24, moving: { dx: 160, dy: 0, duration: 2600 } },
    // 末段地面
    { x: 3120, y: 420, w: 280, h: 28 },
    { x: 3480, y: 360, w: 160, h: 28 },
    { x: 3720, y: 300, w: 200, h: 28 },
    { x: 3960, y: 380, w: 240, h: 80 },
  ],
  enemies: [
    { x: 560, y: 430, patrol: 70 },
    { x: 1400, y: 330, patrol: 80 },
    { x: 2140, y: 350, patrol: 70 },
    { x: 3240, y: 390, patrol: 90 },
  ],
  orbs: [
    { x: 300, y: 380 },
    { x: 780, y: 340 },
    { x: 960, y: 280 },
    { x: 1160, y: 220 },
    { x: 1420, y: 300 },
    { x: 1680, y: 240 },
    { x: 1880, y: 180 },
    { x: 2380, y: 260 },
    { x: 2560, y: 190 },
    { x: 2740, y: 260 },
    { x: 3200, y: 360 },
    { x: 3560, y: 300 },
    { x: 3820, y: 240 },
  ],
};
