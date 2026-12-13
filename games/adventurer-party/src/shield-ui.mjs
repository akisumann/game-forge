import {W,H,DT,SKILLS,createBattle,step,finish} from './shield-engine.mjs?v=4';
const $=id=>document.getElementById(id),canvas=$('field'),ctx=canvas.getContext('2d'),S=20;
let state=createBattle(),running=false,speed=1,last=0,acc=0;
const cfg=()=>({tauntMin:+$('tauntMin').value,bashMin:+$('bashMin').value,priority:$('priority').value});
function reset(){state=createBattle(cfg());running=false;acc=0;last=0;draw();}
function circle(x,y,r,fill,stroke){ctx.beginPath();ctx.arc(x*S,y*S,r*S,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
function line(a,b,color){ctx.beginPath();ctx.moveTo(a.x*S,a.y*S);ctx.lineTo(b.x*S,b.y*S);ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();}
function actor(a,color,label){
 circle(a.x,a.y,.6,color,'#fff8');ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(label,a.x*S,a.y*S+6);
 ctx.fillStyle='#0c1516';ctx.fillRect(a.x*S-20,a.y*S-23,40,5);ctx.fillStyle='#83d894';ctx.fillRect(a.x*S-20,a.y*S-23,40*a.hp/a.maxHP,5);
}
function draw(){
 ctx.clearRect(0,0,800,600);ctx.fillStyle='#21382d';ctx.fillRect(0,0,800,600);
 for(let x=0;x<=W;x+=5)line({x,y:0},{x,y:H},'#ffffff12');
 for(let y=0;y<=H;y+=5)line({x:0,y},{x:W,y},'#ffffff12');
 const a=state.shield,b=state.beacon;
 circle(a.x,a.y,SKILLS.taunt.range,null,'#e5c85b44');
 for(const e of state.enemies.filter(e=>e.hp>0))line(e,e.tauntedUntil>state.tick?a:b,e.tauntedUntil>state.tick?'#f5ca5e99':'#e8e8e82b');
 for(const f of state.effects){
  const alpha=Math.max(0,1-(state.tick-f.tick)*DT/1.3);ctx.save();ctx.globalAlpha=alpha;
  if(f.key==='taunt')circle(f.x,f.y,SKILLS.taunt.range,'#e6c14e33','#f5d36a');
  else if(f.key==='bash'){ctx.translate(f.x*S,f.y*S);ctx.rotate(Math.atan2(f.uy,f.ux));ctx.fillStyle='#76baff66';ctx.strokeStyle='#addefe';ctx.lineWidth=3;ctx.fillRect(0,-SKILLS.bash.width*S/2,SKILLS.bash.range*S,SKILLS.bash.width*S);ctx.strokeRect(0,-SKILLS.bash.width*S/2,SKILLS.bash.range*S,SKILLS.bash.width*S);}
  else circle(f.x,f.y,.9,null,'#fff');
  ctx.restore();
 }
 circle(b.x,b.y,.65,'#e6bb5d','#fff');ctx.fillStyle='#fff';ctx.font='15px system-ui';ctx.textAlign='center';ctx.fillText('標的',b.x*S,b.y*S+30);
 for(const e of state.enemies.filter(e=>e.hp>0)){if(e.tauntedUntil>state.tick)circle(e.x,e.y,.85,null,'#f5d36a');if(e.knockback){line({x:e.x-1.6,y:e.y-.35},{x:e.x-.75,y:e.y-.35},'#a8dbff');line({x:e.x-1.4,y:e.y+.35},{x:e.x-.75,y:e.y+.35},'#a8dbff');}actor(e,'#c95f53',String(e.id));}
 actor(a,'#4a9dde','盾');
 const special=state.events.filter(e=>e.key!=='attack');
 const lastSpecial=special.at(-1);
 if(lastSpecial&&state.tick-lastSpecial.tick<=Math.round(1.5/DT)){
  ctx.fillStyle='#14201eeb';ctx.fillRect(195,12,410,46);ctx.fillStyle=lastSpecial.key==='bash'?'#a8dbff':'#ffe08b';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.fillText(SKILLS[lastSpecial.key].name+'！ '+lastSpecial.count+'体',400,43);
 }
 $('bashCount').textContent=special.filter(e=>e.key==='bash').length;
 $('tauntCount').textContent=special.filter(e=>e.key==='taunt').length;
 $('lastSpecial').textContent=lastSpecial?(lastSpecial.tick*DT).toFixed(1)+'秒 '+SKILLS[lastSpecial.key].name+'（'+lastSpecial.count+'体）':'まだ使用していません';
 $('time').textContent=(state.tick*DT).toFixed(1)+'秒';$('hp').textContent=a.hp+'/'+a.maxHP;$('hits').textContent=b.hits;
 $('state').textContent=state.result?({victory:'勝利',defeat:'盾役戦闘不能',timeout:'30秒終了'}[state.result]):running?'戦闘中':'一時停止 / 開始待ち';
 $('play').textContent=running?'一時停止':state.result?'再戦':'開始 / 再開';
 for(const [key,id,pid,max] of [['bash','bash','bp',5],['taunt','taunt','tp',10],['global','global','gp',1]]){
  const remain=Math.max(0,((key==='global'?a.ready:a.cd[key])-state.tick)*DT);
  $(id).textContent=remain?remain.toFixed(1)+'秒':'使用可能';$(pid).value=max-remain;
 }
 $('log').textContent=state.events.slice().reverse().map(e=>(e.tick*DT).toFixed(1)+'秒 '+SKILLS[e.key].name+'：'+e.count+'体').join('\n')||'まだ技を使用していません';
}
$('play').onclick=()=>{if(state.result||state.tick===0){reset();}running=!running;last=0;draw();};
$('reset').onclick=reset;
$('finish').onclick=()=>{if(state.tick===0)reset();finish(state);running=false;draw();};
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{speed=+b.dataset.speed;document.querySelectorAll('[data-speed]').forEach(c=>c.classList.toggle('active',c===b));});
function frame(now){if(running){if(last)acc+=Math.min(.2,(now-last)/1000)*speed;while(acc>=DT&&!state.result){step(state);acc-=DT;}if(state.result)running=false;draw();}last=now;requestAnimationFrame(frame);}
$('bashMin').value='1';$('tauntMin').value='2';$('priority').value='taunt';
draw();requestAnimationFrame(frame);
