import {R,K,F} from "./data.mjs";
import {save,restore,clear} from "./storage.mjs";

(()=>{
const $=id=>document.getElementById(id),app=$('app'),art=$('picture').innerHTML;
window.addEventListener('error',e=>$('notice').textContent='起動エラー '+e.message);
let s,e,h,d,q,a,t,m,b,f,u,r,z,j,y,k,l,n,v,msg,active,screen;
const has=i=>+s.R.includes(i),king=i=>s.K.filter(x=>x===i).length,shuffle=x=>{for(let i=x.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x},heal=x=>s.hp=Math.min(s.max,s.hp+x),direct=x=>e.hp-=x,hit=x=>{direct(Math.max(0,x+f+2*has(11)-(special(1)&&!v?5:0)));v=true},multi=(x,num)=>{while(num--)hit(x)},special=i=>s.L>1&&s.i===i,draw=num=>{while(num--&&h.length<12){if(!d.length)d=shuffle(q.splice(0));if(!d.length)break;h.push(d.pop())}},ash=id=>{a.push(id);direct(3*has(0));b+=5*has(13)};
const C=[
['斬撃',1,0,'6ダメージ',()=>hit(6)],
['防壁',1,1,'防御＋6',()=>b+=6],
['火球',2,2,'14ダメージ',()=>hit(14)],
['血刃',1,0,'4ダメージ 出血＋3',()=>{hit(4);e.w+=3}],
['猛毒',1,3,'毒＋5',()=>e.p+=5],
['連撃',1,0,'3ダメージ×3',()=>multi(3,3)],
['鉄壁',2,1,'防御＋15',()=>b+=15],
['魔力抽出',0,4,'魔力＋1 1枚引く',()=>{m++;draw(1)},1],
['灰の槍',1,2,'5＋灰×4 ダメージ',()=>hit(5+a.length*4)],
['吸血',2,0,'9ダメージ HP＋4',()=>{hit(9);heal(4)}],
['戦意',1,4,'筋力＋2',()=>f+=2,1],
['盾撃',1,1,'防御分の攻撃',()=>hit(b)],
['毒霧',2,3,'毒＋9 防御＋5',()=>{e.p+=9;b+=5}],
['解放',0,4,'2枚引く',()=>draw(2),1],
['血の契約',0,0,'HP−3 魔力＋2',()=>{s.hp-=3;m+=2},1],
['大剣',3,0,'28ダメージ',()=>hit(28)],
['残火',0,2,'灰×3 ダメージ',()=>hit(a.length*3)],
['予見',1,4,'防御＋5 2枚引く',()=>{b+=5;draw(2)}],
['処刑',2,0,'12ダメージ 敵HP半分以下で倍',()=>hit(e.hp<=e.max/2?24:12)],
['毒の牙',1,3,'5ダメージ 毒＋3',()=>{hit(5);e.p+=3}],
['紅蓮',2,2,'8＋灰×7 ダメージ',()=>hit(8+a.length*7)],
['腐食',1,3,'毒を2倍',()=>e.p*=2,1],
['血の雨',2,0,'出血＋8 即座に出血分ダメージ',()=>{e.w+=8;direct(e.w)}],
['不落',2,1,'防御＋12 次ターンに維持',()=>{b+=12;y=true}],
['魔剣乱舞',2,0,'4ダメージ×5',()=>multi(4,5)],
['灰の再生',1,2,'灰×2回復 上限10',()=>heal(Math.min(10,a.length*2)),1],
['加速',1,4,'次ターン 魔力とドロー＋2',()=>j+=2],
['影縫い',1,4,'5ダメージ 敵攻撃−6',()=>{hit(5);e.weak+=6}],
['城塞',3,1,'防御＋24 筋力＋2',()=>{b+=24;f+=2}],
['焼き尽くす',0,2,'残り手札を焼却 1枚につき9攻撃',()=>{let x=h.length;while(h.length)ash(h.pop());hit(x*9)}],
['切り返し',0,0,'4攻撃 防御中1枚引く',()=>{hit(4);if(b)draw(1)},1],
['血の追撃',1,0,'6攻撃＋出血分',()=>{hit(6);direct(e.w)}],
['毒鎧',1,3,'防御＋5＋毒の半分',()=>b+=5+Math.floor(e.p/2)],
['聖印',1,1,'防御＋8 HP＋3',()=>{b+=8;heal(3)},1],
['灰の祝福',1,2,'灰の数だけ筋力＋',()=>f+=a.length,1],
['終焉の炎',3,2,'30＋灰×12 攻撃',()=>hit(30+a.length*12)],
['無限魔導',1,4,'次から毎ターン魔力＋1',()=>l++,1],
['絶対防壁',2,1,'防御＋30 次ターンに維持',()=>{b+=30;y=true}],
['死毒の王',2,3,'毒＋15 即座に毒分ダメージ',()=>{e.p+=15;direct(e.p)}],
['千刃',3,0,'3ダメージ×10',()=>multi(3,10)],
['血の戴冠',1,0,'出血を3倍 即座に出血分攻撃',()=>{e.w*=3;direct(e.w)},1],
['時間停止',2,4,'敵の攻撃を無効化',()=>e.weak=Infinity,1],
['灰の輪廻',0,2,'灰を山札へ 1枚につき魔力＋1',()=>{m+=a.length;d=shuffle(d.concat(a));a=[]},1],
['神殺し',3,0,'敵最大HPの25％ダメージ',()=>direct(Math.ceil(e.max/4)),1],
['鋼の巨神',2,1,'防御を2倍にして防御分攻撃',()=>{b*=2;hit(b)}],
['暴走する力',0,4,'筋力＋6 HP−5',()=>{f+=6;s.hp-=5},1],
['禁書開放',0,4,'4枚引く 魔力＋1',()=>{draw(4);m++},1]];
function page(title,html=''){active=false;app.innerHTML='<article><h2>'+title+'</h2>'+html+'</article>';screen=app.firstChild;window.scrollTo(0,0)}
function btn(text,fn,primary=false,parent=screen){let x=document.createElement('button');x.innerHTML=text;x.addEventListener('click',fn);if(primary)x.className='primary';parent.append(x);return x}
function choices(arr,fn){arr.forEach((x,i)=>btn('<b>'+x.replace('｜','</b><small>')+'</small>',()=>fn(i)))}
function cost(id){return Math.max(0,C[id][1]-(r?0:has(16)))}
function card(id,fn,parent,inHand=false){let [name,c,type,desc,,ex]=C[id];if(inHand)c=cost(id);let x=btn('<em>'+c+'</em><span>'+['⚔','♜','♨','☠','✧'][type]+'</span><b>'+name+'</b>'+desc+(ex?'<i>自己焼却</i>':''),fn,false,parent);x.className='card '+(id>=35?'legend':id>=20&&![26,27,30,31,32,33].includes(id)?'rare':'');x.style.setProperty('--c',['#813c46','#30537c','#904a24','#27644f','#643e86'][type]);x.disabled=inHand&&!z&&c>m}

function home(){location.href='./index.html'}
function init(sample){s={hp:48,max:48,D:[0,0,0,0,1,1,1,1,2,3],R:[],K:[],L:1,i:1,hard:false};if(!sample)return fight();
page('継承する魔導書');[['剣聖｜筋力と多段攻撃',[0,1,1,3,5,5,6,10,13,17,24,24,27,33],[1,2,11,6]],['灰の魔術師｜焼却と紅蓮',[1,1,7,7,8,8,13,16,17,20,25,29,34],[0,8,13,6]],['毒の錬金術師｜毒の倍増',[1,1,4,4,6,12,13,17,19,21,23,32,33],[4,5,15,6]],['鉄壁の守護者｜防御と盾撃',[1,1,6,6,11,11,13,17,23,23,28,33],[5,2,6,3]],['鮮血の騎士｜出血と追撃',[1,1,3,3,5,9,13,17,22,22,31,31,33],[7,14,1,3]]].forEach(([name,D,R])=>btn(name,()=>{s.D=D;s.R=R;inherit()}));btn('戻る',home)}
function inherit(){s.L++;s.i=1;s.hard=false;page(s.L+'周目　王の遺産','<p>ひとつ選択。周回を超えて効果が重複します。</p>');choices(K,i=>{s.K.push(i);if(i===2)s.max+=30;s.hp=s.max;reward(true,fight)})}
function fight(){save(s);
let A=F[s.i-1],max=Math.ceil(A[1]*(s.L===1?1:2.5*1.6**(s.L-2))*(s.hard?1.28:1));e={max,hp:max,p:0,w:0,A};t=b=m=j=l=0;k=king(2);y=false;f=2*has(1)+5*king(0);d=shuffle([...s.D]);h=[];q=[];a=[];begin('手札をタップして使用。焼却で魔力を補充できます。')}
function begin(text){msg=text;t++;z=v=false;r=u=e.weak=0;if(!y)b=0;y=false;b+=4*has(5)+10*king(4);e.p+=2*has(4)+6*king(5);e.w+=3*king(5);heal(2*has(17));m=3+has(10)+(t===1?2*has(2):0)+j+king(1)+l+has(12)*Math.min(3,m)-(special(7)&&t%2===0?1:0);draw(4+has(6)+king(1)+j);j=0;if(!h.length)return lose();render()}
function attack(){let A=e.A[2],x=Math.round((A[(t-1)%A.length]+2*s.hard+2*Math.floor((t-1)/4))*(1+.45*(s.L-1)));if(special(2)&&e.hp<=e.max/2)x+=6;if(special(4)&&s.hp<=s.max/2)x+=8;if(special(5)&&t%3===0)x+=12;if(e.rev)x+=5;return Math.max(0,x-e.weak)}
function meter(x,max){return '<meter value="'+x+'" max="'+max+'"></meter>'}
function render(){active=true;app.innerHTML='<section><b>'+s.L+'周目　'+s.i+' / 8戦</b><button id=rel>遺物 '+s.R.length+'　♛ '+s.K.length+'</button><small>TURN '+t+'</small></section><aside><section><b>'+(s.hard?'精鋭・':'')+e.A[0]+'</b><i>攻撃予定 '+attack()+'</i></section><div style="filter:hue-rotate('+((s.i-1)*31)+'deg)">'+art+'</div><section><i>HP '+e.hp+' / '+e.max+'</i><small>毒 '+e.p+'　出血 '+e.w+'</small></section>'+meter(e.hp,e.max)+'<div id=info>'+(s.L>1?(e.rev?'再臨済み　攻撃＋5':e.A[3]):'')+'</div></aside><section><i>♥ '+s.hp+' / '+s.max+'</i><strong>防御 '+b+'</strong><b>魔力 '+m+'</b></section>'+meter(s.hp,s.max)+'<small>筋力 '+f+'　灰 '+a.length+'　被ダメ予測 '+Math.max(0,attack()-b)+(y?'　防御維持':'')+'</small><div id=log>'+msg+'</div><div id=hand class="grid '+(z?'burn':'')+'"></div><nav></nav><small>山札 '+d.length+'　捨札 '+q.length+'　手札 '+h.length+' / 12</small>';
h.forEach((id,i)=>card(id,()=>play(i),$('hand'),true));let bar=app.querySelector('nav');btn('魔導書',()=>list(false),false,bar);btn(z?'選択取消':'焼却 ＋'+(1+king(3)),()=>{z=!z;msg=z?'燃やすカードを選択。戦闘終了まで戻りません。':'焼却を取り消しました。';render()},false,bar).disabled=!h.length||u>=1+has(8)+king(3);btn('ターン終了',end,true,bar);$('rel').onclick=()=>list(true)}
function check(){if(s.hp<=0){if(k>0){k--;s.hp=15}else if(has(9)){s.R.splice(s.R.indexOf(9),1);s.hp=20}else{lose();return true}}
if(e.hp<=0){if(special(8)&&!e.rev){e.rev=true;e.hp=Math.ceil(.35*e.max);msg='王が復活した！'}else{win();return true}}
if(!h.length&&!q.length&&!d.length){lose();return true}return false}
function play(i){let id=h[i],A=C[id],old=e.hp;h.splice(i,1);if(z){ash(id);u++;z=false;m+=1+king(3);msg=A[0]+'を焼却。'}else{m-=cost(id);r++;if(r===3)m+=has(19);if(!A[2])e.w+=2*has(7);if(special(6)&&r>=4)s.hp-=2;A[4]();if(A[5])ash(id);else q.push(id);msg=A[0]+'を使用。'}if(old>e.hp)msg+=(old-e.hp)+'ダメージ。';if(!check())render()}
function end(){let dot=e.p+e.w;direct(dot);e.p=Math.max(0,e.p-1+has(15));e.w=Math.floor(e.w*(has(14)?0.75:0.5));if(check())return;let x=Math.max(0,attack()-b);s.hp-=x;if(check())return;if(special(3))e.hp=Math.min(e.max,e.hp+Math.ceil(e.max*.06));q.push(...h);h=[];begin('毒・出血 '+dot+'ダメージ。被ダメージ '+x+'。')}

function lose(){clear();page('魔導書は灰となった','<p>'+s.L+'周目 第'+s.i+'戦　'+(s.hp<=0?'HPが尽きた。':'カードが尽きた。')+'</p>');btn('タイトルへ',home,true)}
function win(){heal(6*has(3));if(s.i===8){clear();page('灰燼王、討滅','<p>第'+s.L+'周 踏破　魔導書'+s.D.length+'枚、遺物'+s.R.length+'個を継承できます。</p>');btn('第'+(s.L+1)+'周へ進む',inherit,true);btn('冒険を終える',home);return}reward(false,()=>s.hard||[2,5].includes(s.i)?relic():route())}
function reward(legend,next){page(legend?'伝説の魔導書':'戦闘勝利','<p>追加するカードを1枚選択。</p><div class=grid id=pick></div>');let pool=rank=>shuffle(C.map((_,i)=>i).filter(i=>i>=3&&(i>=35?2:i>=20&&![26,27,30,31,32,33].includes(i)?1:0)===rank)),low=pool(0),rare=pool(1),leg=pool(2);
let ids=legend?leg.slice(0,3):[low.pop(),s.L>1?rare.pop():low.pop(),s.L>1&&(s.hard||Math.random()<.5)?leg.pop():s.hard||Math.random()<.45?rare.pop():low.pop()];
ids.forEach(i=>card(i,()=>{s.D.push(i);next()},$('pick')));btn(legend?'追加せずに進む':'追加せずHP＋4',()=>{if(!legend)heal(4);next()})}
function relic(){let ids=shuffle(R.map((_,i)=>i).filter(i=>!has(i)&&(i<12||s.L>1))).slice(0,3);if(!ids.length){s.max+=5;heal(5);return route()}page('遺物を選択');choices(ids.map(i=>R[i]),x=>{let i=ids[x];s.R.push(i);if(i===10){s.max-=8;heal(0)}if(i===18){s.max+=20;heal(20)}route()})}
function route(){page('分かれ道','<p>次は第'+(s.i+1)+'戦　HP '+s.hp+' / '+s.max+'</p>');function go(hard=false){s.i++;s.hard=hard;fight()}
if(s.i===7){btn('王の間　HP＋15',()=>{heal(15);go()});btn(has(1)?'儀式　最大HPとHP＋10':'儀式　古びた篭手で筋力＋2',()=>{if(has(1)){s.max+=10;heal(10)}else s.R.push(1);go()});return}
btn('古い街道　HP＋7',()=>{heal(7);go()});btn('血塗られた祭壇　強敵に挑む<small>追加の遺物と、レア以上のカード候補</small>',()=>go(true));btn('焚き火　HP＋16とカード削除',()=>{heal(16);page('削除するカード');btn('削除せず進む',()=>go());if(s.D.length>5)[...new Set(s.D)].forEach(i=>btn(C[i][0]+'　'+C[i][3],()=>{s.D.splice(s.D.indexOf(i),1);go()}))});if(s.L>1)btn('禁書の祭壇　HP−8で伝説カード',()=>{s.hp-=8;reward(true,()=>go())}).disabled=s.hp<=8}
function list(items){page(items?'遺物と王の遺産':'魔導書 '+s.D.length+'枚');btn('戻る',render,true);let data=items?s.K.map(i=>'♛ '+K[i]).concat(s.R.map(i=>R[i])):[...new Set(s.D)].map(i=>C[i][0]+' ×'+s.D.filter(x=>x===i).length+'　'+C[i][3]);screen.insertAdjacentHTML('beforeend','<p>'+(data.join('<hr>')||'未入手')+'</p>')}
$('help').onclick=()=>{if($('guide'))return;let el=document.createElement('article');el.id='guide';app.hidden=true;app.before(el);el.innerHTML='<h2>遊び方</h2><p>全8戦。手札をタップすると左上の魔力を消費して発動。ターン終了時に敵が攻撃します。防御で軽減し、次のターンに防御は消えます。</p><p>残り手札は捨札へ。山札が尽きると捨札を再利用します。焼却で手札1枚を灰にして魔力を補充。基本は毎ターン1回。自己焼却札は使用後に灰になります。灰は次の戦闘で復活。全札を失うと敗北。</p><p>毒・出血は敵の行動前に数値分のダメージを与え、毒は1減り、出血は半減。筋力は攻撃1発ごとに加算。</p><p>2周目から敵に固有能力が付き、紫枠の伝説カードが解禁。デッキと遺物を持ち越せます。保存可能な場合は戦闘開始時に自動保存。</p>';function closeGuide(){el.remove();app.hidden=false}btn('戻る',closeGuide,true,el);if(active)btn('タイトルへ戻る',()=>{closeGuide();home()},false,el)};
const old=restore();
let entry=document.body.dataset.entry;
if(entry==='second')init(true);
else if(entry==='first')init(false);
else if(old){btn('続きから　'+old.L+'周目 第'+old.i+'戦',()=>{s=old;fight()},true,$('resume'));$('resume').insertAdjacentHTML('beforeend','<small>新しく戦闘を始めると保存データを上書きします。</small>')}
$('notice').textContent='';
})();
