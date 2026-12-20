// パドルラリー ゲームロジック。DOM・保存に依存しない。
import {createRng} from '../../../shared/runtime.mjs';

export const W = 9;             // コートの横幅（マス）
export const H = 16;            // コートの縦幅（マス）
export const DT = 1 / 60;       // 1ステップの秒数
export const WIN_SCORE = 5;     // 先に取れば勝ち
export const PADDLE = {w: 2.2, h: 0.4, playerSpeed: 14, cpuSpeed: 5.5};
export const BALL = {r: 0.28, serveSpeed: 7, speedUp: 1.06, maxSpeed: 16, maxAngle: Math.PI / 3};
export const SERVE_WAIT = 1;    // 得点後、次のサーブまでの秒数
export const PLAYER_Y = H - 1.5; // 自分のパドル（下）の中心y
export const CPU_Y = 1.5;        // CPUのパドル（上）の中心y

export function createGame(seed = 1) {
  const g = {
    rng: createRng(seed),
    time: 0,
    score: {player: 0, cpu: 0},
    winner: null,              // 'player' | 'cpu' | null
    player: {x: W / 2},        // パドルの中心x
    cpu: {x: W / 2},
    ball: {x: W / 2, y: H / 2, vx: 0, vy: 0},
    serveTimer: SERVE_WAIT,
    serveTo: 'player',
    rally: 0,
    events: [],                // 'hit-player' | 'hit-cpu' | 'wall' | 'point-player' | 'point-cpu'
  };
  return g;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const moveToward = (x, target, maxStep) => x + clamp(target - x, -maxStep, maxStep);
const half = PADDLE.w / 2;

function serve(g) {
  const b = g.ball;
  const angle = (g.rng.next() - 0.5) * (Math.PI / 3); // ±30度
  const dirY = g.serveTo === 'player' ? 1 : -1;
  b.x = W / 2; b.y = H / 2;
  b.vx = BALL.serveSpeed * Math.sin(angle);
  b.vy = BALL.serveSpeed * Math.cos(angle) * dirY;
  g.rally = 0;
}

// パドルの中心からのずれで跳ね返る角度を決める。
function bounce(g, paddleX, dirY) {
  const b = g.ball;
  const speed = Math.min(Math.hypot(b.vx, b.vy) * BALL.speedUp, BALL.maxSpeed);
  const offset = clamp((b.x - paddleX) / (half + BALL.r), -1, 1);
  const angle = offset * BALL.maxAngle;
  b.vx = speed * Math.sin(angle);
  b.vy = speed * Math.cos(angle) * dirY;
  g.rally++;
}

// CPU：球が向かってくる時だけ球を追い、それ以外は中央へ戻る。
export function cpuTarget(g) {
  const b = g.ball;
  return b.vy < 0 ? b.x : W / 2;
}

function point(g, who) {
  g.score[who]++;
  g.events.push('point-' + who);
  const b = g.ball;
  b.vx = 0; b.vy = 0; b.x = W / 2; b.y = H / 2;
  if (g.score[who] >= WIN_SCORE) { g.winner = who; return; }
  g.serveTo = who === 'player' ? 'cpu' : 'player'; // 失点した側へサーブ
  g.serveTimer = SERVE_WAIT;
}

// targetX: 自分のパドルを動かしたい位置（指の位置）。null なら動かない。
export function step(g, targetX = null) {
  if (g.winner) return g;
  g.events = [];
  g.time += DT;
  const lo = half, hi = W - half;
  if (targetX !== null && Number.isFinite(targetX))
    g.player.x = clamp(moveToward(g.player.x, targetX, PADDLE.playerSpeed * DT), lo, hi);
  g.cpu.x = clamp(moveToward(g.cpu.x, cpuTarget(g), PADDLE.cpuSpeed * DT), lo, hi);

  if (g.serveTimer > 0) {
    g.serveTimer -= DT;
    if (g.serveTimer <= 0) { g.serveTimer = 0; serve(g); }
    return g;
  }

  const b = g.ball;
  const prevY = b.y;
  b.x += b.vx * DT;
  b.y += b.vy * DT;

  // 左右の壁
  if (b.x < BALL.r) { b.x = 2 * BALL.r - b.x; b.vx = Math.abs(b.vx); g.events.push('wall'); }
  if (b.x > W - BALL.r) { b.x = 2 * (W - BALL.r) - b.x; b.vx = -Math.abs(b.vx); g.events.push('wall'); }

  // 自分のパドル（下）。前の位置から線を越えたかで判定し、すり抜けを防ぐ。
  const pLine = PLAYER_Y - PADDLE.h / 2 - BALL.r;
  if (b.vy > 0 && prevY <= pLine && b.y >= pLine && Math.abs(b.x - g.player.x) <= half + BALL.r) {
    b.y = pLine; bounce(g, g.player.x, -1); g.events.push('hit-player');
  }
  const cLine = CPU_Y + PADDLE.h / 2 + BALL.r;
  if (b.vy < 0 && prevY >= cLine && b.y <= cLine && Math.abs(b.x - g.cpu.x) <= half + BALL.r) {
    b.y = cLine; bounce(g, g.cpu.x, 1); g.events.push('hit-cpu');
  }

  if (b.y > H + BALL.r) point(g, 'cpu');
  else if (b.y < -BALL.r) point(g, 'player');
  return g;
}

// 今の球速がサーブ時の何倍か。サーブ待ちの間は 1。
export const MAX_RATIO = BALL.maxSpeed / BALL.serveSpeed;
export function speedRatio(g) {
  const s = Math.hypot(g.ball.vx, g.ball.vy);
  return s > 0 ? s / BALL.serveSpeed : 1;
}
export function isMaxSpeed(g) {
  return Math.hypot(g.ball.vx, g.ball.vy) >= BALL.maxSpeed - 1e-9;
}
