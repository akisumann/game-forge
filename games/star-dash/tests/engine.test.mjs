import test from 'node:test';
import assert from 'node:assert/strict';
import {W, H, DT, ROCKET, METEOR, START_Y, GOAL_Y, TIME_LIMIT, LANES, CPU, createGame, step, timeLeft, cpuWantsToMove} from '../src/engine.mjs';

const clearSky = g => { for (const m of g.meteors) { m.y = -50; m.vx = 0.001; } };

test('SD-001: holding moves the rocket up, releasing stops it', () => {
  const g = createGame(1);
  clearSky(g);
  step(g, true);
  assert.ok(Math.abs(g.rockets.player.y - (START_Y - ROCKET.speed * DT)) < 1e-9);
  const y = g.rockets.player.y;
  step(g, false);
  assert.equal(g.rockets.player.y, y);
});

test('SD-002: reaching the goal line scores and returns to start', () => {
  const g = createGame(1);
  clearSky(g);
  g.rockets.player.y = GOAL_Y + ROCKET.speed * DT * 0.5;
  step(g, true);
  assert.equal(g.score.player, 1);
  assert.equal(g.rockets.player.y, START_Y);
  assert.ok(g.events.includes('goal-player'));
});

test('SD-003: hitting a meteor sends the rocket back and stuns it briefly', () => {
  const g = createGame(1);
  clearSky(g);
  const k = g.rockets.player;
  k.y = 8;
  Object.assign(g.meteors[0], {x: k.x, y: 8, vx: 0.001});
  step(g, true);
  assert.equal(k.y, START_Y);
  assert.ok(k.stun > 0);
  assert.ok(g.events.includes('crash-player'));
  g.meteors[0].y = -50;
  const n = Math.ceil(ROCKET.stun / DT) - 2;
  for (let i = 0; i < n; i++) step(g, true);
  assert.equal(k.y, START_Y, 'cannot move while stunned');
  for (let i = 0; i < 5; i++) step(g, true);
  assert.ok(k.y < START_Y);
});

test('SD-003: rocket at the start line is safe', () => {
  const g = createGame(1);
  clearSky(g);
  Object.assign(g.meteors[0], {x: LANES.player, y: START_Y, vx: 0.001});
  step(g, false);
  assert.equal(g.rockets.player.stun, 0);
});

test('SD-004: meteors fly sideways inside the band and respawn at an edge', () => {
  const g = createGame(3);
  for (let i = 0; i < 60 * 30; i++) {
    step(g, false);
    assert.equal(g.meteors.length, METEOR.count);
    for (const m of g.meteors) {
      assert.ok(m.y >= METEOR.top && m.y <= METEOR.bottom);
      assert.ok(Math.abs(m.vx) >= METEOR.minSpeed && Math.abs(m.vx) <= METEOR.maxSpeed);
      assert.ok(m.x >= -METEOR.r - 0.1 && m.x <= W + METEOR.r + 0.1);
    }
  }
});

test('SD-005: the match ends at the time limit with the right winner', () => {
  const g = createGame(1);
  assert.equal(timeLeft(g), TIME_LIMIT);
  g.score = {player: 3, cpu: 2};
  g.time = TIME_LIMIT - DT / 2;
  step(g, false);
  assert.equal(g.over, true);
  assert.equal(timeLeft(g), 0);
  assert.equal(g.winner, g.score.player > g.score.cpu ? 'player' : g.score.cpu > g.score.player ? 'cpu' : 'draw');
  const t = g.time;
  step(g, true);
  assert.equal(g.time, t, 'frozen after the end');
});

test('SD-006: CPU stops when a meteor is about to cross its path', () => {
  const g = createGame(1);
  clearSky(g);
  assert.equal(cpuWantsToMove(g), true);
  const c = g.rockets.cpu;
  c.y = 10;
  Object.assign(g.meteors[0], {x: c.x - 1, y: c.y - 1, vx: 3});
  const saved = CPU.slipChance;
  CPU.slipChance = 0;
  try { assert.equal(cpuWantsToMove(g), false); } finally { CPU.slipChance = saved; }
});

test('simulation: deterministic, bounded, careful play usually beats CPU', () => {
  let wins = 0;
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  for (const seed of seeds) {
    const run = () => {
      const g = createGame(seed);
      while (!g.over) {
        // CPUと同じ判断をミスなしで行う自動プレイ
        const cpu = g.rockets.cpu;
        g.rockets.cpu = g.rockets.player;
        const saved = CPU.slipChance;
        CPU.slipChance = 0;
        const up = cpuWantsToMove(g);
        CPU.slipChance = saved;
        g.rockets.cpu = cpu;
        step(g, up);
        for (const k of Object.values(g.rockets)) assert.ok(k.y >= GOAL_Y - 0.1 && k.y <= START_Y && Number.isFinite(k.y));
      }
      return g;
    };
    const a = run(), b = run();
    assert.deepEqual(a.score, b.score);
    assert.ok(a.score.cpu > 0, 'CPU should score');
    if (a.winner === 'player') wins++;
  }
  assert.ok(wins >= 7, `careful play won ${wins}/10`);
});

test('simulation: doing nothing loses', () => {
  const g = createGame(9);
  while (!g.over) step(g, false);
  assert.equal(g.score.player, 0);
  assert.equal(g.winner, 'cpu');
});
