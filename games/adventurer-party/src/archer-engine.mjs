export const W=40,H=30,DT=.05,LIMIT=30;
export const SKILLS={
 pierce:{name:'貫通弓',power:1.8,range:16,delay:1.4,ct:6,speed:24,radius:.65,half:8*Math.PI/180},
 scatter:{name:'ばら撒き弓',power:.8,range:15,delay:1.2,ct:8,speed:22,radius:.65,half:18*Math.PI/180},
 attack:{name:'通常攻撃',power:1,range:14,delay:1,ct:0,speed:22,radius:.55}
};
const q=x=>Math.round(x*1e6)/1e6, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), ticks=x=>Math.round(x/DT);
const dist=(a,b)=>q(Math.hypot(a.x-b.x,a.y-b.y)), alive=e=>e.hp>0;
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const offsets=[-1,-.5,0,.5,1];
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function createBattle(config={}){
 const enemies=[[20,15],[25,15],[30,15],[23,10],[23,20],[28,11],[28,19]].map(([x,y],i)=>({id:i+1,x,y,hp:55,maxHP:55,speed:1.5,attack:5,ready:0}));
 return {tick:0,archer:{x:8,y:15,hp:100,maxHP:100,attack:10,speed:3,ready:0,cd:{pierce:0,scatter:0,attack:0},aim:0},enemies,arrows:[],pending:[],events:[],effects:[],result:null,nextId:1,config:{pierceMin:2,scatterMin:2,priority:'pierce',...config}};
}
function move(a,b,amount,stop=0){
 const d=dist(a,b);if(!d||d<=stop)return;
 const v=Math.min(d-stop,amount)/d;
 a.x=q(clamp(a.x+(b.x-a.x)*v,.5,W-.5));a.y=q(clamp(a.y+(b.y-a.y)*v,.5,H-.5));
}
// Swept circle intersection: earliest distance along a finite ray, not just its endpoint.
export function rayHit(x,y,ux,uy,length,e,radius){
 const dx=e.x-x,dy=e.y-y,along=dx*ux+dy*uy,side=-dx*uy+dy*ux;
 if(Math.abs(side)>radius+1e-8)return null;
 const half=Math.sqrt(Math.max(0,radius*radius-side*side));
 if(along+half<0||along-half>length+1e-8)return null;
 return Math.max(0,along-half);
}
function hits(s,key,aim){
 const a=s.archer,k=SKILLS[key],foes=s.enemies.filter(alive),seen=new Set();
 for(const offset of key==='scatter'?offsets:[0]){
  const ang=aim+offset*(k.half||0),ux=Math.cos(ang),uy=Math.sin(ang);
  const found=foes.map(e=>({e,t:rayHit(a.x,a.y,ux,uy,k.range,e,k.radius)})).filter(h=>h.t!==null).sort((a,b)=>q(a.t)-q(b.t)||a.e.id-b.e.id);
  for(const h of key==='pierce'?found:found.slice(0,1))seen.add(h.e.id);
 }
 return seen.size;
}
function bestAim(s,key){
 const a=s.archer,k=SKILLS[key],candidates=s.enemies.filter(e=>alive(e)&&dist(a,e)<=k.range);
 const aims=candidates.flatMap(e=>{const ang=angle(a,e);return key==='scatter'?offsets.map(o=>ang-o*k.half):[ang]});
 return aims.map((aim,i)=>({aim,n:hits(s,key,aim),i})).sort((a,b)=>b.n-a.n||a.i-b.i)[0];
}
function fire(s,key,aim){
 const a=s.archer,k=SKILLS[key];
 s.arrows.push({id:s.nextId++,key,x:a.x,y:a.y,ux:Math.cos(aim),uy:Math.sin(aim),left:k.range,hit:[],damage:a.attack*k.power});
 s.events.push({tick:s.tick,type:'fire',key,aim,x:a.x,y:a.y});
 s.effects.push({tick:s.tick,key,x:a.x,y:a.y,aim});
}
export function activate(s,key,aim){
 const a=s.archer,k=SKILLS[key];
 if(!k||!alive(a)||s.result||s.tick<a.ready||s.tick<a.cd[key]||!Number.isFinite(aim))return false;
 a.aim=aim;a.ready=s.tick+ticks(k.delay);a.cd[key]=s.tick+ticks(k.ct);
 s.events.push({tick:s.tick,type:'cast',key,aim});
 if(key==='scatter'){
  // First arrow now, the next four are a timed effect. Heading locked, origin current.
  fire(s,key,aim+offsets[0]*k.half);
  for(let i=1;i<5;i++)s.pending.push({tick:s.tick+i*ticks(.1),key,aim:aim+offsets[i]*k.half});
 }else fire(s,key,aim);
 return true;
}
export function advanceArrows(s){
 for(const p of s.arrows){
  const k=SKILLS[p.key],length=Math.min(p.left,k.speed*DT);
  const found=s.enemies.filter(e=>alive(e)&&!p.hit.includes(e.id)).map(e=>({e,t:rayHit(p.x,p.y,p.ux,p.uy,length,e,k.radius)})).filter(h=>h.t!==null).sort((a,b)=>q(a.t)-q(b.t)||a.e.id-b.e.id);
  for(const {e} of p.key==='pierce'?found:found.slice(0,1)){
   e.hp=Math.max(0,q(e.hp-p.damage));p.hit.push(e.id);
   s.events.push({tick:s.tick,type:'hit',key:p.key,id:p.id,target:e.id,damage:p.damage});
   if(p.key!=='pierce'){p.left=0;break;}
  }
  if(p.left>0){p.x=q(p.x+p.ux*length);p.y=q(p.y+p.uy*length);p.left=q(p.left-length);}
 }
 s.arrows=s.arrows.filter(p=>p.left>1e-6&&p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H);
}
export function moveArcher(s){
 const a=s.archer,foes=s.enemies.filter(alive);
 if(!alive(a)||!foes.length)return;
 const nearest=foes.slice().sort((b,c)=>dist(a,b)-dist(a,c)||b.id-c.id)[0];
 const d=dist(a,nearest);
 if(d<7){const ang=angle(nearest,a);move(a,{x:a.x+Math.cos(ang)*10,y:a.y+Math.sin(ang)*10},a.speed*DT);}
 else if(d>12)move(a,nearest,a.speed*DT,11.5);
}
export function actArcher(s){
 const a=s.archer;
 if(!alive(a)){s.pending=[];return;}
 for(const p of s.pending.filter(p=>p.tick<=s.tick))fire(s,p.key,p.aim);
 s.pending=s.pending.filter(p=>p.tick>s.tick);
 if(s.tick>=a.ready){
  const trySkill=key=>{const n=s.config[key+'Min'];if(!n||s.tick<a.cd[key])return false;const best=bestAim(s,key);return !!best&&best.n>=n&&activate(s,key,best.aim);};
  const order=s.config.priority==='scatter'?['scatter','pierce']:['pierce','scatter'];
  if(!trySkill(order[0])&&!trySkill(order[1])){
   const best=bestAim(s,'attack');if(best&&best.n)activate(s,'attack',best.aim);
  }
 }
}
export function step(s){
 if(s.result)return s;
 const a=s.archer,foes=s.enemies.filter(alive);
 if(!alive(a)||!foes.length){s.result=alive(a)?'victory':'defeat';return s;}
 moveArcher(s);
 for(const e of foes)move(e,a,e.speed*DT,1.4);
 actArcher(s);
 advanceArrows(s);
 for(const e of foes.filter(alive))if(dist(e,a)<=1.5&&s.tick>=e.ready){e.ready=s.tick+ticks(1.4);a.hp=Math.max(0,a.hp-e.attack);}
 s.tick++;s.effects=s.effects.filter(e=>s.tick-e.tick<=ticks(.65));
 if(!alive(a))s.result='defeat';else if(!s.enemies.some(alive))s.result='victory';else if(s.tick>=ticks(LIMIT))s.result='timeout';
 return s;
}
export function finish(s){while(!s.result)step(s);return s;}
