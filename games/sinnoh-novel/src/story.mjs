import {isSkippedPage} from "../data/scenes.mjs?v=07-reaction";
export function pagesFromText(text) {
  return text.replace(/\r\n/g,"\n").trim().split(/\n[ \t　]*\n/).map(x=>x.trim()).filter(Boolean).map(text=>({kind:"novel",text}));
}
// Original block indices are stable across the v2 -> v3 display conversion.
export function displayPages(text) {
  const blocks=text.replace(/\r\n/g,"\n").trim().split(/\n[ \t　]*\n/).filter(x=>x.trim());
  const pages=[];
  for(const [i,raw] of blocks.entries()){
    const body=raw.trim(),prev=pages.at(-1);
    const named=/^【[^】\n]+】/.test(body);
    const previousSpeaker=prev&&/^【([^】\n]+)】/.exec(prev.text);
    const indented=/^[ \t　]{2,}\S/u.test(raw);
    const unclosed=previousSpeaker&&((prev.text.match(/『/g)||[]).length>(prev.text.match(/』/g)||[]).length);
    if(!named&&previousSpeaker&&(indented||unclosed)&&!/^【|^◎|^※|^#/.test(body)){
      prev.text+="\n"+body;
      prev.sourceEnd=i;
    }else pages.push({kind:"novel",text:body,sourceStart:i,sourceEnd:i});
  }
  return pages;
}
export function buildEpisodes(data) {
  return data.episodes.map(ep=>({id:ep.id,title:ep.title,pages:displayPages(ep.text)}));
}
export const newState=()=>({v:3,chapter:0,page:0,finished:false});
export function current(episodes,s){return episodes[s.chapter].pages[s.page];}
export function validState(episodes,s){
  if(!s||s.v!==3||!Number.isInteger(s.chapter)||!Number.isInteger(s.page)||typeof s.finished!=="boolean")return false;
  const p=episodes[s.chapter]?.pages[s.page];
  return !!p&&(!s.finished||(s.chapter===episodes.length-1&&s.page===episodes[s.chapter].pages.length-1));
}
// Historical page numbers stay stable. The cut-in substitutes for skipped narration.
export function normalizeState(episodes,s){
  if(!validState(episodes,s))return newState();
  const ep=episodes[s.chapter];
  let page=s.page;
  while(page>0&&isSkippedPage(ep.id,ep.pages[page]))page--;
  return page===s.page?s:{...s,page};
}
export function advance(episodes,s){
  if(!validState(episodes,s)||s.finished)return s;
  const ep=episodes[s.chapter];
  let page=s.page+1;
  while(page<ep.pages.length&&isSkippedPage(ep.id,ep.pages[page]))page++;
  if(page<ep.pages.length)return {...s,page};
  if(s.chapter+1<episodes.length)return {...s,chapter:s.chapter+1,page:0};
  return {...s,finished:true};
}
export function back(episodes,s){
  if(!validState(episodes,s))return s;
  if(s.finished)return {...s,finished:false};
  const ep=episodes[s.chapter];
  let page=s.page-1;
  while(page>=0&&isSkippedPage(ep.id,ep.pages[page]))page--;
  if(page>=0)return {...s,page};
  if(s.chapter>0)return {...s,chapter:s.chapter-1,page:episodes[s.chapter-1].pages.length-1};
  return s;
}
