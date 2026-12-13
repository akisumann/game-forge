import {W,H,DT,SHIELD,ARCHER,createBattle,step,finish,targetFor} from './duo-engine.mjs?v=1';
const $=id=>document.getElementById(id),ctx=$('field').getContext('2d'),S=20;
let s=createBattle(),running=false,speed=1,last=0,acc=0;
const cfg=()=>({tauntMin:+$('tauntMin').value,bashMin:+$('bashMin').value,pierceMin:+$('pierceMin').value,scatterMin:+$('scatterMin').value,priority:$('priority').value,shieldPriority:$('shieldPriority').value});
function reset(){s=createBattle(cfg());running=false;last=0;acc=0;draw();}
function line(x,y,xx,yy,color,width=1.5){ctx.beginPath();ctx.moveTo(x*S,y*S);ctx.lineTo(xx*S,yy*S);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function circle(x,y,r,fill,stroke){ctx.beginPath();ctx.arc(x*S,y*S,r*S,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
function actor(a,color,label){if(!a.hp){circle(a.x,a.y,.6,'#4d5754','#aaa');return;}circle(a.x,a.y,.6,color,'#fff8');ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(label,a.x*S,a.y*S+6);ctx.fillStyle='#111a18';ctx.fillRect(a.x*S-20,a.y*S-23,40,5);ctx.fillStyle='#83d894';ctx.fillRect(a.x*S-20,a.y*S-23,40*a.hp/a.maxHP,5);}
const colors={pierce:'#91dcff',scatter:'#ffdf87',attack:'#e8ece6'};
const name=e=>e.actor==='shield'?SHIELD[e.key]?.name:ARCHER[e.key]?.name;
function draw(){
 const a=s.shield,b=s.archer,foes=s.enemies.filter(e=>e.hp>0);
 ctx.fillStyle='#21382d';ctx.fillRect(0,0,800,600);
 for(let x=0;x<=W;x+=5)line(x,0,x,H,'#ffffff12');for(let y=0;y<=H;y+=5)line(0,y,W,y,'#ffffff12');
 if(a.hp)circle(a.x,a.y,SHIELD.taunt.range,null,'#e5c85b44');
 if(b.hp)circle(b.x,b.y,7,null,'#b8e5a322');
 for(const e of foes){const target=s[targetFor(s,e)];line(e.x,e.y,target.x,target.y,e.tauntedUntil>s.tick&&a.hp?'#f5ca5e99':target===b?'#a6e0a844':'#a5c8ff33');}
 for(const f of s.effects){
  ctx.save();ctx.globalAlpha=Math.max(0,1-(s.tick-f.tick)*DT/(f.actor==='shield'?1.3:.65));
  if(f.actor==='shield'){
   if(f.key==='taunt')circle(f.x,f.y,SHIELD.taunt.range,'#e6c14e33','#f5d36a');
   else if(f.key==='bash'){ctx.translate(f.x*S,f.y*S);ctx.rotate(Math.atan2(f.uy,f.ux));ctx.fillStyle='#76baff66';ctx.strokeStyle='#addefe';ctx.lineWidth=3;ctx.fillRect(0,-SHIELD.bash.width*S/2,SHIELD.bash.range*S,SHIELD.bash.width*S);ctx.strokeRect(0,-SHIELD.bash.width*S/2,SHIELD.bash.range*S,SHIELD.bash.width*S);}
   else circle(f.x,f.y,.9,null,'#fff');
  }else line(f.x,f.y,f.x+Math.cos(f.aim)*1.6,f.y+Math.sin(f.aim)*1.6,colors[f.key],2);
  ctx.restore();
 }
 for(const e of foes){if(e.tauntedUntil>s.tick&&a.hp)circle(e.x,e.y,.85,null,'#f5d36a');if(e.knockback){line(e.x-1.6,e.y-.35,e.x-.75,e.y-.35,'#a8dbff');line(e.x-1.4,e.y+.35,e.x-.75,e.y+.35,'#a8dbff');}actor(e,'#c95f53',String(e.id));}
 for(const p of s.arrows){line(p.x-p.ux*1.2,p.y-p.uy*1.2,p.x,p.y,colors[p.key],p.key==='pierce'?5:3);circle(p.x,p.y,.12,colors[p.key]);}
 actor(a,'#4a9dde','盾');actor(b,'#4d9b68','弓');
 const casts=s.events.filter(e=>e.type==='cast'&&e.key!=='attack'),lastCast=casts.at(-1);
 if(lastCast&&s.tick-lastCast.tick<20){ctx.fillStyle='#14201eeb';ctx.fillRect(195,12,410,46);ctx.fillStyle=lastCast.actor==='shield'?'#a8dbff':'#ffdf87';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.fillText(name(lastCast)+'！',400,43);}
 $('time').textContent=(s.tick*DT).toFixed(1)+'秒';$('shieldHp').textContent=a.hp+'/'+a.maxHP;$('archerHp').textContent=b.hp+'/'+b.maxHP;$('foes').textContent=foes.length;
 $('shieldTargets').textContent=foes.filter(e=>targetFor(s,e)==='shield').length;$('archerTargets').textContent=foes.filter(e=>targetFor(s,e)==='archer').length;
 $('shieldDamage').textContent=s.damage.shield;$('archerDamage').textContent=s.damage.archer;
 for(const key of ['bash','taunt','pierce','scatter'])$(key+'Count').textContent=casts.filter(e=>e.key===key).length;
 for(const [key,id,max,who] of [['bash','bp',5,a],['taunt','tp',10,a],['pierce','pp',6,b],['scatter','sp',8,b]]){const r=Math.max(0,(who.cd[key]-s.tick)*DT);$(key).textContent=r?r.toFixed(1)+'秒':'使用可能';$(id).value=max-r;}
 $('shieldReady').textContent=Math.max(0,(a.ready-s.tick)*DT).toFixed(1)+'秒';$('archerReady').textContent=Math.max(0,(b.ready-s.tick)*DT).toFixed(1)+'秒';
 $('state').textContent=s.result?({victory:'勝利',defeat:'全滅',timeout:'30秒終了'}[s.result]):running?'戦闘中':'開始待ち / 停止中';$('play').textContent=running?'一時停止':s.result?'再戦':'開始 / 再開';
 $('log').textContent=s.events.slice().reverse().map(e=>(e.tick*DT).toFixed(2)+'秒 '+(e.type==='enemyHit'?'敵'+e.id+' → '+(e.target==='shield'?'盾':'弓')+' '+e.damage+'ダメージ':(e.actor==='shield'?'盾 ':'弓 ')+name(e)+' '+(e.type==='cast'?'発動'+(e.count?'（'+e.count+'体）':''):e.type==='fire'?'発射':'敵'+e.target+'に'+e.damage+'ダメージ'))).join('\n')||'まだ行動していません';
}
$('play').onclick=()=>{if(s.result||s.tick===0)reset();running=!running;last=0;draw();};$('reset').onclick=reset;$('finish').onclick=()=>{if(s.tick===0)reset();finish(s);running=false;draw();};
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{speed=+b.dataset.speed;document.querySelectorAll('[data-speed]').forEach(c=>c.classList.toggle('active',c===b));});
function frame(now){if(running){if(last)acc+=Math.min(.2,(now-last)/1000)*speed;while(acc>=DT&&!s.result){step(s);acc-=DT;}if(s.result)running=false;draw();}last=now;requestAnimationFrame(frame);}
for(const [id,val] of Object.entries({tauntMin:2,bashMin:1,pierceMin:2,scatterMin:2,priority:'pierce',shieldPriority:'taunt'}))$(id).value=String(val);
draw();requestAnimationFrame(frame);
