export function pagesFromText(text) {
  return text.replace(/\r\n/g,"\n").trim().split(/\n[ \t　]*\n/).map(x=>x.trim()).filter(Boolean).map(text=>({kind:"novel",text}));
}
export function buildEpisodes(data) {
  return data.episodes.map(ep=>({id:ep.id,title:ep.title,pages:pagesFromText(ep.text)}));
}
export const newState=()=>({v:2,chapter:0,page:0,finished:false});
export function current(episodes,s){return episodes[s.chapter].pages[s.page];}
export function validState(episodes,s){
  if(!s||s.v!==2||!Number.isInteger(s.chapter)||!Number.isInteger(s.page)||typeof s.finished!=="boolean")return false;
  const p=episodes[s.chapter]?.pages[s.page];
  return !!p&&(!s.finished||(s.chapter===episodes.length-1&&s.page===episodes[s.chapter].pages.length-1));
}
export function advance(episodes,s){
  if(!validState(episodes,s)||s.finished)return s;
  if(s.page+1<episodes[s.chapter].pages.length)return {...s,page:s.page+1};
  if(s.chapter+1<episodes.length)return {...s,chapter:s.chapter+1,page:0};
  return {...s,finished:true};
}
export function back(episodes,s){
  if(!validState(episodes,s))return s;
  if(s.finished)return {...s,finished:false};
  if(s.page>0)return {...s,page:s.page-1};
  if(s.chapter>0)return {...s,chapter:s.chapter-1,page:episodes[s.chapter-1].pages.length-1};
  return s;
}
