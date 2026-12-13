import {createBattle as createShield,useSkill as shieldSkill,bashTargets,SKILLS as SHIELD} from './shield-engine.mjs';
import {createBattle as createArcher,moveArcher,actArcher,advanceArrows,SKILLS as ARCHER,W,H,DT,LIMIT} from './archer-engine.mjs';
export {W,H,DT,LIMIT,SHIELD,ARCHER};
const q=x=>Math.round(x*1e6)/1e6,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ticks=x=>Math.round(x/DT);
const alive=e=>e.hp>0,dist=(a,b)=>q(Math.hypot(a.x-b.x,a.y-b.y));
function move(a,b,amount,stop=0){const d=dist(a,b);if(d<=stop||!d)return;const v=Math.min(d-stop,amount)/d;a.x=q(clamp(a.x+(b.x-a.x)*v,.5,W-.5));a.y=q(clamp(a.y+(b.y-a.y)*v,.5,H-.5));}
export function createBattle(config={}){
 const s=createArcher(config);s.shield=createShield().shield;
 s.config={pierceMin:2,scatterMin:2,priority:'pierce',tauntMin:2,bashMin:1,shieldPriority:'taunt',...config};
 s.enemies=[[23,15],[28,15],[33,15],[25,10],[25,20],[30,11],[30,19],[25,5],[25,25]].map(([x,y],i)=>({id:i+1,x,y,hp:70,maxHP:70,speed:2,attack:5,ready:0,tauntedUntil:0,knockback:null,target:null}));
 s.damage={shield:0,archer:0};return s;
}
export function targetFor(s,e){
 if(alive(s.shield)&&e.tauntedUntil>s.tick)return 'shield';
 if(!alive(s.shield))return 'archer';
 if(!alive(s.archer))return 'shield';
 return dist(e,s.shield)<=dist(e,s.archer)?'shield':'archer';
}
export function castShield(s,key,target){
 const start=s.events.length,fx=s.effects.length,hp=s.enemies.reduce((n,e)=>n+e.hp,0);
 if(!shieldSkill(s,key,target))return false;
 for(const e of s.events.slice(start))Object.assign(e,{actor:'shield',type:'cast'});
 for(const f of s.effects.slice(fx))f.actor='shield';
 s.damage.shield+=hp-s.enemies.reduce((n,e)=>n+e.hp,0);
 return true;
}
function shieldAct(s){
 if(!alive(s.shield))return;
 const a=s.shield,foes=s.enemies.filter(alive),near=foes.slice().sort((b,c)=>dist(a,b)-dist(a,c)||b.id-c.id);
 const best=near.filter(e=>dist(a,e)<=SHIELD.bash.range).map(e=>({e,n:bashTargets(s,e).targets.length})).sort((b,c)=>c.n-b.n||b.e.id-c.e.id)[0];
 const taunt=()=>s.config.tauntMin>0&&foes.filter(e=>dist(a,e)<=SHIELD.taunt.range&&e.tauntedUntil<=s.tick).length>=s.config.tauntMin&&castShield(s,'taunt');
 const bash=()=>s.config.bashMin>0&&best&&best.n>=s.config.bashMin&&castShield(s,'bash',best.e);
 if(!(s.config.shieldPriority==='bash'?(bash()||taunt()):(taunt()||bash())))castShield(s,'attack',near[0]);
}
export function step(s){
 if(s.result)return s;
 const a=s.shield,b=s.archer,foes=s.enemies.filter(alive);
 if(!foes.length){s.result='victory';return s;}
 if(!alive(a)&&!alive(b)){s.result='defeat';return s;}
 if(alive(a)){
  const near=foes.slice().sort((x,y)=>dist(a,x)-dist(a,y)||x.id-y.id)[0];
  move(a,near,a.speed*DT,1.7);
 }
 moveArcher(s);
 for(const e of foes){
  e.target=targetFor(s,e);
  if(e.knockback){const k=e.knockback;k.elapsed++;const p=Math.min(1,k.elapsed/k.total);e.x=q(k.fromX+(k.toX-k.fromX)*(1-(1-p)*(1-p)));if(p===1)e.knockback=null;continue;}
  move(e,s[e.target],e.speed*DT,1.4);
 }
 shieldAct(s);
 actArcher(s);
 const hp=s.enemies.reduce((n,e)=>n+e.hp,0);
 advanceArrows(s);
 s.damage.archer+=hp-s.enemies.reduce((n,e)=>n+e.hp,0);
 for(const e of foes.filter(alive)){
  e.target=targetFor(s,e);
  if(e.knockback)continue;
  const target=s[e.target];
  if(dist(e,target)<=1.5&&s.tick>=e.ready){
   e.ready=s.tick+ticks(1.4);target.hp=Math.max(0,target.hp-e.attack);
   s.events.push({tick:s.tick,actor:'enemy',type:'enemyHit',target:e.target,id:e.id,damage:e.attack});
  }
 }
 s.tick++;s.effects=s.effects.filter(e=>s.tick-e.tick<=ticks(e.actor==='shield'?1.25:.65));
 if(!s.enemies.some(alive))s.result='victory';else if(!alive(a)&&!alive(b))s.result='defeat';else if(s.tick>=ticks(LIMIT))s.result='timeout';
 return s;
}
export function finish(s){while(!s.result)step(s);return s;}
