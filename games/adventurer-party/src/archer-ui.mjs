import {W,H,DT,SKILLS,createBattle,step,finish} from './archer-engine.mjs?v=1';
const $=id=>document.getElementById(id),c=$('field'),ctx=c.getContext('2d'),S=20;
let state=createBattle(),running=false,speed=1,last=0,acc=0;
const cfg=()=>({pierceMin:+$('pierceMin').value,scatterMin:+$('scatterMin').value,priority:$('priority').value});
function reset(){state=createBattle(cfg());running=false;last=0;acc=0;draw();}
function line(x,y,xx,yy,color,width=1.5){ctx.beginPath();ctx.moveTo(x*S,y*S);ctx.lineTo(xx*S,yy*S);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function circle(x,y,r,fill,stroke){ctx.beginPath();ctx.arc(x*S,y*S,r*S,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
function actor(a,color,label){circle(a.x,a.y,.6,color,'#fff8');ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(label,a.x*S,a.y*S+6);ctx.fillStyle='#111a18';ctx.fillRect(a.x*S-20,a.y*S-23,40,5);ctx.fillStyle='#83d894';ctx.fillRect(a.x*S-20,a.y*S-23,40*a.hp/a.maxHP,5);}
const colors={pierce:'#91dcff',scatter:'#ffdf87',attack:'#e8ece6'};
function draw(){
 const s=state,a=s.archer;
 ctx.fillStyle='#21382d';ctx.fillRect(0,0,800,600);
 for(let x=0;x<=W;x+=5)line(x,0,x,H,'#ffffff12');for(let y=0;y<=H;y+=5)line(0,y,W,y,'#ffffff12');
 circle(a.x,a.y,7,null,'#b8e5a322');circle(a.x,a.y,12,null,'#b8e5a333');
 const lastCast=s.events.filter(e=>e.type==='cast'&&e.key!=='attack').at(-1);
 if(lastCast&&s.tick-lastCast.tick<20){
  const k=SKILLS[lastCast.key];ctx.save();ctx.globalAlpha=.18;ctx.fillStyle=colors[lastCast.key];ctx.beginPath();ctx.moveTo(a.x*S,a.y*S);ctx.arc(a.x*S,a.y*S,k.range*S,lastCast.aim-k.half,lastCast.aim+k.half);ctx.closePath();ctx.fill();ctx.restore();
  ctx.fillStyle='#14201eeb';ctx.fillRect(195,12,410,46);ctx.fillStyle=colors[lastCast.key];ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.fillText(k.name+'！',400,43);
 }
 for(const e of s.enemies.filter(e=>e.hp>0))actor(e,'#c95f53',String(e.id));
 for(const p of s.arrows){const color=colors[p.key];line(p.x-p.ux*1.2,p.y-p.uy*1.2,p.x,p.y,color,p.key==='pierce'?5:3);circle(p.x,p.y,.12,color);}
 for(const f of s.effects){ctx.save();ctx.globalAlpha=Math.max(0,1-(s.tick-f.tick)*DT/.65)*.5;line(f.x,f.y,f.x+Math.cos(f.aim)*1.6,f.y+Math.sin(f.aim)*1.6,colors[f.key],2);ctx.restore();}
 actor(a,'#4d9b68','弓');
 $('time').textContent=(s.tick*DT).toFixed(1)+'秒';$('hp').textContent=a.hp+'/'+a.maxHP;$('foes').textContent=s.enemies.filter(e=>e.hp>0).length;
 $('state').textContent=s.result?({victory:'勝利',defeat:'戦闘不能',timeout:'30秒終了'}[s.result]):running?'戦闘中':'開始待ち / 停止中';
 $('play').textContent=running?'一時停止':s.result?'再戦':'開始 / 再開';
 $('pierceCount').textContent=s.events.filter(e=>e.type==='cast'&&e.key==='pierce').length;
 $('scatterCount').textContent=s.events.filter(e=>e.type==='cast'&&e.key==='scatter').length;
 $('shots').textContent=s.events.filter(e=>e.type==='fire').length;$('hits').textContent=s.events.filter(e=>e.type==='hit').length;$('pending').textContent=s.pending.length;
 for(const [key,id,max] of [['global','gp',1.4],['pierce','pp',6],['scatter','sp',8]]){const r=Math.max(0,((key==='global'?a.ready:a.cd[key])-s.tick)*DT);$(key).textContent=r?r.toFixed(2)+'秒':'使用可能';$(id).value=max-r;}
 $('log').textContent=s.events.slice().reverse().map(e=>(e.tick*DT).toFixed(2)+'秒 '+SKILLS[e.key].name+' '+(e.type==='cast'?'発動':e.type==='fire'?'発射':'敵'+e.target+'に'+e.damage+'ダメージ')).join('\n')||'まだ行動していません';
}
$('play').onclick=()=>{if(state.result||state.tick===0)reset();running=!running;last=0;draw();};$('reset').onclick=reset;$('finish').onclick=()=>{if(state.tick===0)reset();finish(state);running=false;draw();};
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{speed=+b.dataset.speed;document.querySelectorAll('[data-speed]').forEach(c=>c.classList.toggle('active',c===b));});
function frame(now){if(running){if(last)acc+=Math.min(.2,(now-last)/1000)*speed;while(acc>=DT&&!state.result){step(state);acc-=DT;}if(state.result)running=false;draw();}last=now;requestAnimationFrame(frame);}
$('pierceMin').value='2';$('scatterMin').value='2';$('priority').value='pierce';draw();requestAnimationFrame(frame);
