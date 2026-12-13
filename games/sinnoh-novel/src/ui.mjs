import {buildEpisodes,current,advance,command,back,newState} from "./story.mjs";
import {restore,persist} from "./save.mjs";
const $=id=>document.getElementById(id);
let episodes,state,storage;
try{storage=window.localStorage;}catch{}
function change(next){state=next;render();$("save").textContent=persist(storage,state)?"自動セーブ済み":"セーブ不可（この画面内のみ）";}
function render(){
  const ep=episodes[state.chapter],p=current(episodes,state);
  $("chapter").textContent="第"+ep.id+"話　"+ep.title;
  $("progress").textContent=(state.page+1)+" / "+ep.pages.length;
  $("meter").max=ep.pages.length;$("meter").value=state.page+1;
  $("novel").hidden=p.kind!=="novel"||state.finished;
  $("battle").hidden=p.kind!=="battle"||state.finished;
  $("complete").hidden=!state.finished;
  $("next").hidden=state.finished||(p.kind==="battle"&&state.step<p.steps.length);
  $("prev").disabled=!state.finished&&state.chapter===0&&state.page===0&&state.step===0;
  if(p.kind==="novel"){
    const m=p.text.match(/^【([^】\n]+)】[ \t　]*(?:\n)?([\s\S]*)$/);
    $("speaker").textContent=m?m[1]:"";
    $("line").textContent=m?m[2]:p.text;
  }else{
    $("stage").textContent=state.step===0?"バトル開始":state.step===1?"ルサルカはまだ戦える":"ルサルカは倒れた！";
    $("battlelog").textContent=state.step===0?"ガッシュに指示を出そう。":p.steps[state.step-1];
    $("attack").hidden=state.step>=p.steps.length;
  }
  window.scrollTo(0,0);
}
async function start(){
  const response=await fetch("./data/episodes.json");
  if(!response.ok)throw Error("物語データを読み込めません");
  episodes=buildEpisodes(await response.json());
  state=restore(storage,episodes);
  $("loading").hidden=true;$("game").hidden=false;
  $("next").onclick=()=>change(advance(episodes,state));
  $("prev").onclick=()=>change(back(episodes,state));
  $("attack").onclick=()=>change(command(episodes,state,"10まんボルト"));
  $("restart").onclick=()=>{if(confirm("このゲームの進行を第0話からやり直しますか？"))change(newState());};
  render();
}
start().catch(e=>{$("loading").textContent="起動エラー："+e.message;});
