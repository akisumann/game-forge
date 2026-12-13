import {validState,newState,pagesFromText} from "./story.mjs";
export const SAVE_KEY="game-forge:sinnoh-novel:v2";
const OLD_KEY="game-forge:sinnoh-novel:v1";
export function migrateLegacy(s,episodes,data){
  if(!s||s.v!==1||!Number.isInteger(s.chapter)||!Number.isInteger(s.page)||s.page<0||!Number.isInteger(s.step)||s.step<0||typeof s.finished!=="boolean")return null;
  let page=s.page;
  if(s.chapter===4){
    const raw=data?.episodes.find(e=>e.id===4)?.text;
    if(!raw)return null;
    const move='◎ガッシュの「10まんボルト」！';
    const first=raw.indexOf(move),second=raw.indexOf(move,first+1),marker='◎―――――ルサルカは倒れた！';
    const end=raw.indexOf(marker,second)+marker.length;
    const before=pagesFromText(raw.slice(0,first)),after=pagesFromText(raw.slice(end));
    const pages=episodes[4].pages;
    if(first<0||second<=first||s.page>before.length+after.length)return null;
    if(s.page===before.length){
      const hits=pages.flatMap((p,i)=>p.text.includes(move)?[i]:[]);
      page=s.step>=2?pages.findIndex(p=>p.text.includes(marker)):hits[Math.min(s.step,1)];
    }else if(s.page>before.length)page=pages.length-after.length+s.page-before.length-1;
  }
  const migrated={v:2,chapter:s.chapter,page,finished:s.finished};
  return validState(episodes,migrated)?migrated:null;
}
export function restore(storage,episodes,data){
  try {const s=JSON.parse(storage.getItem(SAVE_KEY) ?? 'null');if(validState(episodes,s))return s;
    return migrateLegacy(JSON.parse(storage.getItem(OLD_KEY) ?? 'null'),episodes,data)||newState();
  }catch{return newState();}
}
export function persist(storage,s){try{storage.setItem(SAVE_KEY,JSON.stringify(s));return true;}catch{return false;}}
