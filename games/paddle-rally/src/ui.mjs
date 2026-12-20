import {W, H, DT, PADDLE, BALL, PLAYER_Y, CPU_Y, WIN_SCORE, MAX_RATIO, createGame, step, speedRatio, isMaxSpeed} from './engine.mjs?v=2';

const $ = id => document.getElementById(id);
const canvas = $('court'), ctx = canvas.getContext('2d');
const S = canvas.width / W;

let game = createGame(1), mode = 'ready', last = 0, acc = 0, target = null;
const trail = [];
const keys = {left: false, right: false};

function start() {
  game = createGame((Date.now() >>> 0) || 1);
  mode = 'play'; last = 0; acc = 0; target = null; trail.length = 0;
  $('msg').textContent = '';
}

function rounded(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x * S, y * S, w * S, h * S, r);
  ctx.fill();
}

function draw() {
  // コート
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#2a1f4d');
  grad.addColorStop(1, '#123a4a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#ffffff22';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(W / 2 * S, H / 2 * S, 1.6 * S, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, H / 2 * S); ctx.lineTo(canvas.width, H / 2 * S); ctx.stroke();

  // 大きな得点表示（コートの背景に）
  ctx.fillStyle = '#ffffff1f';
  ctx.font = `bold ${2.4 * S}px system-ui`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(game.score.cpu, W / 2 * S, H / 4 * S);
  ctx.fillText(game.score.player, W / 2 * S, H * 3 / 4 * S);

  // 球の残像
  const b = game.ball;
  if (mode === 'play' && game.serveTimer === 0) trail.push({x: b.x, y: b.y});
  if (trail.length > 8 || game.serveTimer > 0) trail.shift();
  trail.forEach((p, i) => {
    ctx.fillStyle = `rgba(255, 214, 102, ${(i + 1) / trail.length * 0.35})`;
    ctx.beginPath(); ctx.arc(p.x * S, p.y * S, BALL.r * S * 0.9, 0, Math.PI * 2); ctx.fill();
  });

  // パドル
  const half = PADDLE.w / 2;
  rounded(game.cpu.x - half, CPU_Y - PADDLE.h / 2, PADDLE.w, PADDLE.h, 10, '#ff7a8a');
  rounded(game.player.x - half, PLAYER_Y - PADDLE.h / 2, PADDLE.w, PADDLE.h, 10, '#5ee2c4');

  // 球
  ctx.fillStyle = '#ffd666';
  ctx.beginPath(); ctx.arc(b.x * S, b.y * S, BALL.r * S, 0, Math.PI * 2); ctx.fill();

  if (mode !== 'play') {
    ctx.fillStyle = '#000a';
    ctx.fillRect(0, H / 2 * S - 60, canvas.width, 120);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px system-ui';
    const title = mode === 'ready' ? 'パドルラリー' : (game.winner === 'player' ? 'あなたの勝ち！' : 'CPUの勝ち…');
    ctx.fillText(title, canvas.width / 2, H / 2 * S - 18);
    ctx.font = '18px system-ui';
    ctx.fillText(mode === 'ready' ? 'タップでスタート' : 'タップでもう一回', canvas.width / 2, H / 2 * S + 22);
  }
  $('score').textContent = `あなた ${game.score.player} - ${game.score.cpu} CPU`;
  // スピード表示：ラリー回数・倍率・メーター（黄色→赤）
  const ratio = speedRatio(game), max = isMaxSpeed(game);
  const frac = Math.min(1, (ratio - 1) / (MAX_RATIO - 1));
  $('rally').textContent = `ラリー ${game.rally}回`;
  $('speed').textContent = max ? 'スピード MAX' : `スピード ×${ratio.toFixed(2)}`;
  $('meterFill').style.width = (frac * 100) + '%';
  $('meterFill').style.background = `hsl(${50 - 50 * frac}, 95%, 55%)`;
  $('speed').classList.toggle('max', max);
}

function loop(t) {
  if (mode === 'play') {
    if (!last) last = t;
    acc += Math.min((t - last) / 1000, 0.25);
    last = t;
    while (acc >= DT && !game.winner) {
      const k = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const tx = k ? game.player.x + k * 3 : target;
      step(game, tx);
      acc -= DT;
    }
    if (game.winner) {
      mode = 'over';
      $('msg').textContent = game.winner === 'player' ? `${WIN_SCORE}点先取！ あなたの勝ち` : `CPUに${WIN_SCORE}点取られました`;
    }
  }
  draw();
  requestAnimationFrame(loop);
}

// 指を置いた・動かした位置へパドルが向かう。
function courtX(e) {
  const rect = canvas.getBoundingClientRect();
  return (e.clientX - rect.left) / rect.width * W;
}
canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (mode !== 'play') { start(); return; }
  canvas.setPointerCapture?.(e.pointerId);
  target = courtX(e);
});
canvas.addEventListener('pointermove', e => {
  if (mode === 'play' && (e.pointerType === 'mouse' || e.buttons || e.pressure > 0)) target = courtX(e);
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { target = null; });

addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') keys.left = true;
  else if (e.key === 'ArrowRight') keys.right = true;
  else if ((e.key === ' ' || e.key === 'Enter') && mode !== 'play') start();
});
addEventListener('keyup', e => {
  if (e.key === 'ArrowLeft') keys.left = false;
  if (e.key === 'ArrowRight') keys.right = false;
});

requestAnimationFrame(loop);
