export const W=40,H=30,DT=.05,LIMIT=30;
export const SKILLS={
 bash:{name:'盾バッシュ',power:.5,range:3,width:6,delay:1,ct:5,knockback:9,knockbackTime:.6},
 taunt:{name:'挑発',power:0,range:7,delay:.6,ct:10,duration:5},
 attack:{name:'通常攻撃',power:1,range:2,delay:1,ct:0}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const quantize=v=>Math.round(v*1e6)/1e6;
export const distance=(a,b)=>quantize(Math.hypot(a.x-b.x,a.y-b.y));
const alive=e=>e.hp>0;
const ticks=s=>Math.round(s/DT);
const ready=(s,key)=>s.tick>=s.shield.ready&&s.tick>=s.shield.cd[key];
function move(a,b,amount,stop=0){
 const d=distance(a,b);if(d<=stop||!d)return;
 const v=Math.min(amount,d-stop)/d;
 a.x=quantize(clamp(a.x+(b.x-a.x)*v,.5,W-.5));a.y=quantize(clamp(a.y+(b.y-a.y)*v,.5,H-.5));
}
export function createBattle(config={}){
 const enemies=[[27,10],[28,12],[27,15],[28,18],[27,20]].map(([x,y],i)=>({id:i+1,x,y,hp:70,maxHP:70,speed:2.5,attack:5,ready:0,tauntedUntil:0,knockback:null}));
 return {tick:0,shield:{x:12,y:15,hp:180,maxHP:180,attack:10,speed:3,ready:0,cd:{bash:0,taunt:0,attack:0}},beacon:{x:7,y:15,hits:0},enemies,events:[],effects:[],result:null,config:{tauntMin:2,bashMin:1,priority:'taunt',...config}};
}
export function bashTargets(s,target){
 const a=s.shield,d=distance(a,target);
 const ux=d?(target.x-a.x)/d:1,uy=d?(target.y-a.y)/d:0;
 const {range,width}=SKILLS.bash;
 return {ux,uy,targets:s.enemies.filter(e=>{
  const x=e.x-a.x,y=e.y-a.y,along=x*ux+y*uy,side=-x*uy+y*ux;
  return alive(e)&&along>=-1e-6&&along<=range+1e-6&&Math.abs(side)<=width/2+1e-6;
 })};
}
function log(s,key,count){s.events.push({tick:s.tick,key,count});}
export function useSkill(s,key,target){
 if(s.result||!alive(s.shield)||!ready(s,key))return false;
 const a=s.shield,k=SKILLS[key];let hit=[];
 if(key==='taunt'){
  hit=s.enemies.filter(e=>alive(e)&&distance(a,e)<=k.range);
  if(!hit.length)return false;
  for(const e of hit)e.tauntedUntil=s.tick+ticks(k.duration);
  s.effects.push({key,x:a.x,y:a.y,tick:s.tick});
 }else if(key==='bash'){
  if(!target||!alive(target)||distance(a,target)>k.range)return false;
  const {ux,uy,targets}=bashTargets(s,target);hit=targets;if(!hit.length)return false;
  for(const e of hit){
   e.hp=Math.max(0,e.hp-a.attack*k.power);
   // Enemy territory is on the right in this prototype, regardless of the shield's facing.
   if(alive(e))e.knockback={fromX:e.x,toX:clamp(e.x+k.knockback,.5,W-.5),elapsed:0,total:ticks(k.knockbackTime)};
  }
  s.effects.push({key,x:a.x,y:a.y,ux,uy,tick:s.tick});
 }else{
  if(!target||!alive(target)||distance(a,target)>k.range)return false;
  hit=[target];target.hp=Math.max(0,target.hp-a.attack*k.power);
  s.effects.push({key,x:target.x,y:target.y,tick:s.tick});
 }
 a.ready=s.tick+ticks(k.delay);a.cd[key]=s.tick+ticks(k.ct);log(s,key,hit.length);return true;
}
export function step(s){
 if(s.result)return s;
 const a=s.shield, foes=s.enemies.filter(alive);
 if(!foes.length){s.result='victory';return s;}
 if(!alive(a)){s.result='defeat';return s;}
 const nearest=[...foes].sort((b,c)=>distance(a,b)-distance(a,c)||b.id-c.id)[0];
 // Movement is independent of all skill timers.
 move(a,nearest,a.speed*DT,1.7);
 for(const e of foes){
  if(e.knockback){
   const k=e.knockback; k.elapsed++;
   const p=Math.min(1,k.elapsed/k.total);
   e.x=quantize(k.fromX+(k.toX-k.fromX)*(1-(1-p)*(1-p)));
   if(p===1)e.knockback=null;
   continue;
  }
  const target=e.tauntedUntil>s.tick?a:s.beacon;
  move(e,target,e.speed*DT,1.4);
 }
 const near=[...foes].sort((b,c)=>distance(a,b)-distance(a,c)||b.id-c.id);
 const best=near.filter(e=>distance(a,e)<=SKILLS.bash.range).map(e=>({e,n:bashTargets(s,e).targets.length})).sort((b,c)=>c.n-b.n||b.e.id-c.e.id)[0];
 const taunt=()=>s.config.tauntMin>0&&foes.filter(e=>distance(a,e)<=SKILLS.taunt.range&&e.tauntedUntil<=s.tick).length>=s.config.tauntMin&&useSkill(s,'taunt');
 const bash=()=>s.config.bashMin>0&&best&&best.n>=s.config.bashMin&&useSkill(s,'bash',best.e);
 if(!(s.config.priority==='bash'?(bash()||taunt()):(taunt()||bash())))useSkill(s,'attack',near[0]);
 for(const e of foes.filter(alive)){
  if(e.knockback)continue;
  const target=e.tauntedUntil>s.tick?a:s.beacon;
  if(distance(e,target)<=1.5&&s.tick>=e.ready){
   e.ready=s.tick+ticks(1.4);
   if(target===a){a.hp=Math.max(0,a.hp-e.attack);}else{s.beacon.hits++;}
  }
 }
 s.tick++;s.effects=s.effects.filter(e=>s.tick-e.tick<=ticks(1.25));
 if(!alive(a))s.result='defeat';else if(!s.enemies.some(alive))s.result='victory';else if(s.tick>=ticks(LIMIT))s.result='timeout';
 return s;
}
export function finish(s){while(!s.result)step(s);return s;}
