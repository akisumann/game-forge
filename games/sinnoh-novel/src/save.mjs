import {validState,newState,pagesFromText,normalizeState} from "./story.mjs?v=08-dialogue";
export const SAVE_KEY="game-forge:sinnoh-novel:v3";
const V2_KEY="game-forge:sinnoh-novel:v2";
const OLD_KEY="game-forge:sinnoh-novel:v1";
function legacyToV2(s,episodes,data){
  if(!s||s.v!==1||!Number.isInteger(s.chapter)||!Number.isInteger(s.page)||s.page<0||!Number.isInteger(s.step)||s.step<0||typeof s.finished!=="boolean")return null;
  let page=s.page;
  if(s.chapter===4){
    const raw=data?.episodes.find(e=>e.id===4)?.text;
    if(!raw)return null;
    const move='◎ガッシュの「10まんボルト」！';
    const first=raw.indexOf(move),second=raw.indexOf(move,first+1),marker='◎―――――ルサルカは倒れた！';
    const end=raw.indexOf(marker,second)+marker.length;
    const before=pagesFromText(raw.slice(0,first)),after=pagesFromText(raw.slice(end));
    const pages=pagesFromText(raw);
    if(first<0||second<=first||s.page>before.length+after.length)return null;
    if(s.page===before.length){
      const hits=pages.flatMap((p,i)=>p.text.includes(move)?[i]:[]);
      page=s.step>=2?pages.findIndex(p=>p.text.includes(marker)):hits[Math.min(s.step,1)];
    }else if(s.page>before.length)page=pages.length-after.length+s.page-before.length-1;
  }
  const migrated={v:2,chapter:s.chapter,page,finished:s.finished};
  return migrated;
}
export function migrateV2(s,episodes){
  if(!s||s.v!==2||!Number.isInteger(s.chapter)||!Number.isInteger(s.page)||typeof s.finished!=="boolean")return null;
  const page=episodes[s.chapter]?.pages.findIndex(p=>p.sourceStart<=s.page&&p.sourceEnd>=s.page)??-1;
  const migrated={v:3,chapter:s.chapter,page,finished:s.finished};
  return validState(episodes,migrated)?migrated:null;
}
export function migrateLegacy(s,episodes,data){
  return migrateV2(legacyToV2(s,episodes,data),episodes);
}
export function restore(storage,episodes,data){
  try {const s=JSON.parse(storage.getItem(SAVE_KEY) ?? 'null');if(validState(episodes,s))return normalizeState(episodes,s);
    return normalizeState(episodes,migrateV2(JSON.parse(storage.getItem(V2_KEY) ?? 'null'),episodes)||migrateLegacy(JSON.parse(storage.getItem(OLD_KEY) ?? 'null'),episodes,data)||newState());
  }catch{return newState();}
}
export function persist(storage,s){try{storage.setItem(SAVE_KEY,JSON.stringify(s));return true;}catch{return false;}}
