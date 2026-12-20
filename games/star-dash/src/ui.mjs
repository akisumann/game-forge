import {W, H, DT, ROCKET, METEOR, TIME_LIMIT, createGame, step, timeLeft} from './engine.mjs';

const $ = id => document.getElementById(id);
const canvas = $('space'), ctx = canvas.getContext('2d');
const S = canvas.width / W;

// 背景の星（毎回同じ配置）
const stars = Array.from({length: 70}, (_, i) => ({
  x: (i * 73 % 97) / 97 * W, y: (i * 41 % 89) / 89 * H, r: (i % 3) * 0.4 + 0.6,
}));

let game = createGame(1), mode = 'ready', last = 0, acc = 0;
const pressed = new Set();
let keyUp = false;
const holding = () => pressed.size > 0 || keyUp;

function start() {
  game = createGame((Date.now() >>> 0) || 1);
  mode = 'play'; last = 0; acc = 0;
  $('msg').textContent = '';
}

function drawRocket(k, body, moving) {
  const x = k.x * S, y = k.y * S, w = ROCKET.w * S, h = ROCKET.h * S;
  ctx.save();
  if (k.stun > 0) ctx.globalAlpha = 0.4 + 0.4 * Math.sin(k.stun * 40);
  if (moving && k.stun === 0) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.3, y + h / 2);
    ctx.lineTo(x, y + h / 2 + h * (0.5 + Math.random() * 0.3));
    ctx.lineTo(x + w * 0.3, y + h / 2);
    ctx.fill();
  }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.quadraticCurveTo(x + w / 2, y - h * 0.1, x + w / 2, y + h / 2);
  ctx.lineTo(x - w / 2, y + h / 2);
  ctx.quadraticCurveTo(x - w / 2, y - h * 0.1, x, y - h / 2);
  ctx.fill();
  ctx.fillStyle = '#dff6ff';
  ctx.beginPath(); ctx.arc(x, y - h * 0.05, w * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function draw(playerUp) {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0b0f2e');
  grad.addColorStop(1, '#2b1240');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const s of stars) {
    ctx.fillStyle = '#ffffff88';
    ctx.beginPath(); ctx.arc(s.x * S, s.y * S, s.r, 0, Math.PI * 2); ctx.fill();
  }
  // ゴールライン
  ctx.strokeStyle = '#7ef0c655';
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0.5 * S); ctx.lineTo(canvas.width, 0.5 * S); ctx.stroke();
  ctx.setLineDash([]);

  // 隕石（尾つき）
  for (const m of game.meteors) {
    const tail = -Math.sign(m.vx) * 0.9 * S;
    const g2 = ctx.createLinearGradient(m.x * S, 0, m.x * S + tail, 0);
    g2.addColorStop(0, '#ff9a6b99');
    g2.addColorStop(1, '#ff9a6b00');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(m.x * S, m.y * S - METEOR.r * S);
    ctx.lineTo(m.x * S + tail, m.y * S);
    ctx.lineTo(m.x * S, m.y * S + METEOR.r * S);
    ctx.fill();
    ctx.fillStyle = '#c9b6a5';
    ctx.beginPath(); ctx.arc(m.x * S, m.y * S, METEOR.r * S, 0, Math.PI * 2); ctx.fill();
  }

  drawRocket(game.rockets.player, '#5ee2c4', playerUp);
  drawRocket(game.rockets.cpu, '#ff7a8a', game.cpuMove);

  ctx.font = 'bold 15px system-ui';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5ee2c4'; ctx.fillText('あなた', game.rockets.player.x * S, H * S - 4);
  ctx.fillStyle = '#ff7a8a'; ctx.fillText('CPU', game.rockets.cpu.x * S, H * S - 4);

  if (mode !== 'play') {
    ctx.fillStyle = '#000a';
    ctx.fillRect(0, H / 2 * S - 60, canvas.width, 120);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px system-ui';
    const title = mode === 'ready' ? 'スターダッシュ'
      : game.winner === 'player' ? 'あなたの勝ち！' : game.winner === 'cpu' ? 'CPUの勝ち…' : '引き分け';
    ctx.fillText(title, canvas.width / 2, H / 2 * S - 12);
    ctx.font = '18px system-ui';
    ctx.fillText(mode === 'ready' ? 'タップでスタート' : 'タップでもう一回', canvas.width / 2, H / 2 * S + 26);
  }
  $('score').textContent = `あなた ${game.score.player} - ${game.score.cpu} CPU`;
  $('time').textContent = `のこり ${timeLeft(game)}秒`;
  $('bar').style.width = (timeLeft(game) / TIME_LIMIT * 100) + '%';
}

function loop(t) {
  const up = mode === 'play' && holding();
  if (mode === 'play') {
    if (!last) last = t;
    acc += Math.min((t - last) / 1000, 0.25);
    last = t;
    while (acc >= DT && !game.over) { step(game, holding()); acc -= DT; }
    if (game.over) {
      mode = 'over';
      pressed.clear();
      const {player, cpu} = game.score;
      $('msg').textContent = game.winner === 'draw' ? `${player} 対 ${cpu} で引き分け` : `${player} 対 ${cpu} で${game.winner === 'player' ? 'あなた' : 'CPU'}の勝ち`;
    }
  }
  draw(up);
  updateButton();
  requestAnimationFrame(loop);
}

// 「すすむ」ボタンか画面のどこかを押している間、ロケットが上へ進む。
const goButton = $('go');
function updateButton() {
  goButton.classList.toggle('on', mode === 'play' && holding());
  goButton.textContent = mode === 'play' ? '▲ 押している間すすむ' : '▶ スタート';
}
for (const el of [canvas, goButton]) {
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (mode !== 'play') { start(); updateButton(); return; }
    el.setPointerCapture?.(e.pointerId);
    pressed.add(e.pointerId);
    updateButton();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    el.addEventListener(type, e => { pressed.delete(e.pointerId); updateButton(); });
  el.addEventListener('contextmenu', e => e.preventDefault());
}

addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); if (mode !== 'play') start(); else keyUp = true; }
});
addEventListener('keyup', e => { if (e.key === 'ArrowUp' || e.key === ' ') keyUp = false; });

updateButton();
requestAnimationFrame(loop);
