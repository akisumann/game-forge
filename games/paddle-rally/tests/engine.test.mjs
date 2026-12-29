import test from 'node:test';
import assert from 'node:assert/strict';
import {W, H, DT, PADDLE, BALL, PLAYER_Y, CPU_Y, WIN_SCORE, SERVE_WAIT, MAX_RATIO, createGame, step, speedRatio, isMaxSpeed} from '../src/engine.mjs';

const half = PADDLE.w / 2;
const steps = (g, n, tx = null) => { for (let i = 0; i < n; i++) step(g, tx); };
const live = (seed = 1) => { const g = createGame(seed); steps(g, Math.ceil(SERVE_WAIT / DT) + 1); return g; };

test('PR-001: first serve waits, then heads toward the player', () => {
  const g = createGame(1);
  steps(g, Math.ceil(SERVE_WAIT / DT) - 2);
  assert.equal(g.ball.vy, 0);
  steps(g, 3);
  assert.ok(g.ball.vy > 0);
  assert.ok(Math.abs(Math.hypot(g.ball.vx, g.ball.vy) - BALL.serveSpeed) < 1e-9);
});

test('PR-002: player paddle follows the finger with a speed cap and stays in the court', () => {
  const g = createGame(1);
  step(g, 0);
  assert.ok(Math.abs(g.player.x - (W / 2 - PADDLE.playerSpeed * DT)) < 1e-9);
  steps(g, 120, -5);
  assert.equal(g.player.x, half);
  steps(g, 120, 99);
  assert.equal(g.player.x, W - half);
  const x = g.player.x;
  step(g, null);
  assert.equal(g.player.x, x);
});

test('PR-003: side walls reflect the ball', () => {
  const g = live();
  Object.assign(g.ball, {x: BALL.r + 0.01, y: 8, vx: -6, vy: 1});
  step(g);
  assert.ok(g.ball.vx > 0 && g.ball.x >= BALL.r);
  assert.ok(g.events.includes('wall'));
});

test('PR-004: hitting the center returns straight; the edge returns at an angle and faster', () => {
  const g = live();
  g.player.x = 4;
  Object.assign(g.ball, {x: 4, y: PLAYER_Y - 1, vx: 0, vy: 8});
  steps(g, 10, 4);
  assert.ok(g.events.length || g.ball.vy < 0);
  assert.ok(g.ball.vy < 0);
  assert.ok(Math.abs(g.ball.vx) < 1e-9);
  assert.ok(Math.abs(Math.hypot(g.ball.vx, g.ball.vy) - 8 * BALL.speedUp) < 1e-9);

  const h = live();
  h.player.x = 4;
  Object.assign(h.ball, {x: 4 + half, y: PLAYER_Y - 1, vx: 0, vy: 8});
  steps(h, 10, 4);
  assert.ok(h.ball.vy < 0 && h.ball.vx > 2);
});

test('PR-004: ball speed is capped', () => {
  const g = live();
  g.player.x = 4;
  Object.assign(g.ball, {x: 4, y: PLAYER_Y - 1, vx: 0, vy: 20});
  steps(g, 5, 4);
  assert.ok(Math.hypot(g.ball.vx, g.ball.vy) <= BALL.maxSpeed + 1e-9);
});

test('PR-005: missing the ball gives CPU a point and the next serve comes to the player', () => {
  const g = live();
  g.player.x = half;
  Object.assign(g.ball, {x: W - 1, y: H - 0.5, vx: 0, vy: 8});
  steps(g, 10, half);
  assert.deepEqual(g.score, {player: 0, cpu: 1});
  assert.equal(g.serveTo, 'player');
});

test('PR-005: passing the CPU gives the player a point and the next serve goes to CPU', () => {
  const g = live();
  g.cpu.x = half;
  Object.assign(g.ball, {x: W - 0.4, y: 0.5, vx: 0, vy: -8});
  steps(g, 10);
  assert.deepEqual(g.score, {player: 1, cpu: 0});
  assert.equal(g.serveTo, 'cpu');
  steps(g, Math.ceil(SERVE_WAIT / DT) + 1);
  assert.ok(g.ball.vy < 0);
});

test('PR-006: reaching the win score ends the match and freezes it', () => {
  const g = live();
  g.score.player = WIN_SCORE - 1;
  g.cpu.x = half;
  Object.assign(g.ball, {x: W - 0.4, y: 0.5, vx: 0, vy: -8});
  steps(g, 10);
  assert.equal(g.winner, 'player');
  const t = g.time;
  step(g, 1);
  assert.equal(g.time, t);
});

test('PR-007: CPU chases an incoming ball and returns to center otherwise', () => {
  const g = live();
  Object.assign(g.ball, {x: 1, y: 8, vx: 0, vy: -1});
  g.cpu.x = W / 2;
  step(g);
  assert.ok(g.cpu.x < W / 2);
  Object.assign(g.ball, {vy: 1});
  g.cpu.x = 2;
  step(g);
  assert.ok(g.cpu.x > 2);
});

test('fast ball does not tunnel through the paddle', () => {
  const g = live();
  g.player.x = 4;
  const line = PLAYER_Y - PADDLE.h / 2 - BALL.r;
  Object.assign(g.ball, {x: 4, y: line - 0.1, vx: 0, vy: BALL.maxSpeed});
  step(g, 4);
  assert.ok(g.events.includes('hit-player'));
});

test('simulation: CPU is beatable with angled shots, matches end, state stays valid', () => {
  for (const seed of [1, 2, 3, 42, 777]) {
    const run = () => {
      const g = createGame(seed);
      for (let i = 0; i < 60 * 600 && !g.winner; i++) {
        const b = g.ball;
        // 球の少し内側で受けて角度をつける自動プレイ
        step(g, b.vy > 0 ? b.x + (b.x < W / 2 ? 0.9 : -0.9) : W / 2);
        assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y));
        assert.ok(b.x >= BALL.r - 1e-9 && b.x <= W - BALL.r + 1e-9);
        assert.ok(g.player.x >= half && g.player.x <= W - half);
        assert.ok(g.cpu.x >= half && g.cpu.x <= W - half);
      }
      return g;
    };
    const a = run(), b = run();
    assert.equal(a.winner, 'player', `seed ${seed}`);
    assert.deepEqual(a.score, b.score);
    assert.equal(a.time, b.time);
  }
});

test('simulation: doing nothing loses to CPU', () => {
  const g = createGame(5);
  for (let i = 0; i < 60 * 600 && !g.winner; i++) step(g, null);
  assert.equal(g.winner, 'cpu');
  assert.equal(g.score.cpu, WIN_SCORE);
});

test('PR-008: speed ratio starts at 1, rises with each hit, and reports MAX at the cap', () => {
  const g = createGame(1);
  assert.equal(speedRatio(g), 1);
  assert.equal(g.rally, 0);
  steps(g, Math.ceil(SERVE_WAIT / DT) + 1);
  assert.ok(Math.abs(speedRatio(g) - 1) < 1e-9);
  g.player.x = 4;
  Object.assign(g.ball, {x: 4, y: PLAYER_Y - 1, vx: 0, vy: BALL.serveSpeed});
  steps(g, 10, 4);
  assert.equal(g.rally, 1);
  assert.ok(Math.abs(speedRatio(g) - BALL.speedUp) < 1e-9);
  assert.equal(isMaxSpeed(g), false);
  Object.assign(g.ball, {x: 4, y: PLAYER_Y - 1, vx: 0, vy: BALL.maxSpeed});
  steps(g, 10, 4);
  assert.equal(isMaxSpeed(g), true);
  assert.ok(Math.abs(speedRatio(g) - MAX_RATIO) < 1e-9);
});

test('PR-008: speed display returns to x1 after a point while waiting for the serve', () => {
  const g = live();
  g.cpu.x = half;
  Object.assign(g.ball, {x: W - 0.4, y: 0.5, vx: 0, vy: -12});
  steps(g, 10);
  assert.equal(g.score.player, 1);
  assert.equal(speedRatio(g), 1);
});
