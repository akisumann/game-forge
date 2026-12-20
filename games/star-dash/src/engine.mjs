// スターダッシュ ゲームロジック。DOM・保存に依存しない。
import {createRng} from '../../../shared/runtime.mjs';

export const W = 9;               // 画面の横幅（マス）
export const H = 16;              // 画面の縦幅（マス）
export const DT = 1 / 60;         // 1ステップの秒数
export const TIME_LIMIT = 60;     // 制限時間（秒）
export const ROCKET = {w: 0.6, h: 0.9, speed: 4, stun: 0.6};
export const START_Y = H - 1;     // ロケットの出発位置（中心y）
export const GOAL_Y = 0.5;        // ここまで上がれば1点
export const LANES = {player: 2.5, cpu: 6.5};
export const METEOR = {r: 0.3, count: 12, minSpeed: 1.8, maxSpeed: 4.2, top: 1.8, bottom: H - 2.4};
export const CPU = {lookAhead: 0.45, slipChance: 0.25, decideEvery: 0.15};

export function createGame(seed = 1) {
  const g = {
    rng: createRng(seed),
    time: 0,
    over: false,
    winner: null,                 // 'player' | 'cpu' | 'draw' | null
    score: {player: 0, cpu: 0},
    rockets: {
      player: {x: LANES.player, y: START_Y, stun: 0},
      cpu: {x: LANES.cpu, y: START_Y, stun: 0},
    },
    meteors: [],
    cpuMove: false,
    cpuTimer: 0,
    events: [],                   // 'goal-player' | 'crash-cpu' など
  };
  for (let i = 0; i < METEOR.count; i++) g.meteors.push(newMeteor(g, true));
  return g;
}

function newMeteor(g, anywhere) {
  const r = g.rng;
  const dir = r.next() < 0.5 ? 1 : -1;
  const speed = METEOR.minSpeed + r.next() * (METEOR.maxSpeed - METEOR.minSpeed);
  const y = METEOR.top + r.next() * (METEOR.bottom - METEOR.top);
  const x = anywhere ? r.next() * W : (dir > 0 ? -METEOR.r : W + METEOR.r);
  return {x, y, vx: dir * speed};
}

function hits(rocket, m, dt = 0) {
  const mx = m.x + m.vx * dt;
  const nx = Math.max(rocket.x - ROCKET.w / 2, Math.min(mx, rocket.x + ROCKET.w / 2));
  const ny = Math.max(rocket.y - ROCKET.h / 2, Math.min(m.y, rocket.y + ROCKET.h / 2));
  return (mx - nx) ** 2 + (m.y - ny) ** 2 < METEOR.r ** 2;
}

// CPU：少し先に上へ進んだ位置で隕石に当たりそうなら止まる。時々判断を誤る。
export function cpuWantsToMove(g) {
  const c = g.rockets.cpu;
  const ahead = {x: c.x, y: c.y - ROCKET.speed * CPU.lookAhead};
  const danger = g.meteors.some(m => {
    for (let t = 0; t <= CPU.lookAhead; t += 0.05) {
      const probe = {x: c.x, y: c.y - ROCKET.speed * t};
      if (hits(probe, m, t)) return true;
    }
    return hits(ahead, m, CPU.lookAhead);
  });
  if (!danger) return true;
  return g.rng.next() < CPU.slipChance;
}

function moveRocket(g, who, up) {
  const k = g.rockets[who];
  if (k.stun > 0) { k.stun = Math.max(0, k.stun - DT); return; }
  if (up) k.y -= ROCKET.speed * DT;
  if (k.y <= GOAL_Y) {
    g.score[who]++;
    k.y = START_Y;
    g.events.push('goal-' + who);
  }
}

// up: 自分のロケットを上へ進めるか（押している間 true）
export function step(g, up = false) {
  if (g.over) return g;
  g.events = [];
  g.time += DT;

  g.cpuTimer -= DT;
  if (g.cpuTimer <= 0) { g.cpuMove = cpuWantsToMove(g); g.cpuTimer = CPU.decideEvery; }
  moveRocket(g, 'player', !!up);
  moveRocket(g, 'cpu', g.cpuMove);

  for (let i = 0; i < g.meteors.length; i++) {
    const m = g.meteors[i];
    m.x += m.vx * DT;
    if (m.x < -METEOR.r - 0.01 || m.x > W + METEOR.r + 0.01) g.meteors[i] = newMeteor(g, false);
  }

  for (const who of ['player', 'cpu']) {
    const k = g.rockets[who];
    if (k.stun === 0 && k.y < START_Y && g.meteors.some(m => hits(k, m))) {
      k.y = START_Y;            // ぶつかったらスタート地点へ戻る
      k.stun = ROCKET.stun;
      g.events.push('crash-' + who);
    }
  }

  if (g.time >= TIME_LIMIT - 1e-9) {
    g.over = true;
    const {player, cpu} = g.score;
    g.winner = player > cpu ? 'player' : cpu > player ? 'cpu' : 'draw';
  }
  return g;
}

export function timeLeft(g) {
  return Math.max(0, Math.ceil(TIME_LIMIT - g.time - 1e-9));
}
