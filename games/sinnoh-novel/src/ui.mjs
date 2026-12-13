import {buildEpisodes,current,advance,back,newState} from "./story.mjs?v=05-opening";
import {restore,persist} from "./save.mjs?v=05-opening";
import {dialogueFor,PORTRAITS} from "../data/portraits.mjs?v=05-opening";
import {sceneFor} from "../data/scenes.mjs?v=05-opening";
const $=id=>document.getElementById(id);
let episodes,state,storage;
try{storage=window.localStorage;}catch{}
function change(next){state=next;render();$("save").textContent=persist(storage,state)?"自動セーブ済み":"セーブ不可（この画面内のみ）";}
function render(){
  const ep=episodes[state.chapter],p=current(episodes,state);
  $("chapter").textContent="第"+ep.id+"話　"+ep.title;
  $("progress").textContent=(state.page+1)+" / "+ep.pages.length;
  $("meter").max=ep.pages.length;$("meter").value=state.page+1;
  const scene=state.finished?null:sceneFor(ep.id,p);
  $("novel").hidden=state.finished||!!scene;
  const stage=$("summon");
  stage.hidden=!scene;
  if(scene){
    const image=$("summon-portrait"),portrait=PORTRAITS[scene.portrait];
    image.hidden=!portrait;
    if(portrait){image.src=portrait.file;image.alt=portrait.name;}
    else{image.alt="";image.removeAttribute("src");}
    stage.removeAttribute("data-effect");
    // Restart animation on back/next; never delay navigation.
    void stage.offsetWidth;
    stage.dataset.effect=scene.effect;
  }else stage.removeAttribute("data-effect");
  $("complete").hidden=!state.finished;
  $("next").hidden=state.finished;
  $("prev").disabled=!state.finished&&state.chapter===0&&state.page===0;
  const d=dialogueFor(p.text),img=$("portrait");
  $("speaker").textContent=d.speaker;
  $("line").textContent=d.text;
  img.hidden=!d.portrait;
  if(d.portrait){if(img.getAttribute("src")!==d.portrait.file)img.setAttribute("src",d.portrait.file);}
  else img.removeAttribute("src");
  window.scrollTo(0,0);
}
async function start(){
  const response=await fetch("./data/episodes.json?v=05-opening",{cache:"no-cache"});
  if(!response.ok)throw Error("物語データを読み込めません");
  const data=await response.json();
  episodes=buildEpisodes(data);
  state=restore(storage,episodes,data);
  $("loading").hidden=true;$("game").hidden=false;
  $("portrait").onerror=()=>{$("portrait").hidden=true;};
  $("next").onclick=()=>change(advance(episodes,state));
  $("summon").onclick=()=>change(advance(episodes,state));
  $("prev").onclick=()=>change(back(episodes,state));
  $("restart").onclick=()=>{if(confirm("このゲームの進行を第0話からやり直しますか？"))change(newState());};
  render();
}
start().catch(e=>{$("loading").textContent="起動エラー："+e.message;});
