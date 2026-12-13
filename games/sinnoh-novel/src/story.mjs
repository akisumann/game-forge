export function pagesFromText(text) {
  return text.replace(/\r\n/g,"\n").trim().split(/\n[ \t　]*\n/).map(x=>x.trim()).filter(Boolean).map(text=>({kind:"novel",text}));
}
export function buildEpisodes(data) {
  return data.episodes.map(ep=>{
    let pages;
    if(ep.id===4){
      const first=ep.text.indexOf('◎ガッシュの「10まんボルト」！');
      const second=ep.text.indexOf('◎ガッシュの「10まんボルト」！',first+1);
      const marker='◎―――――ルサルカは倒れた！';
      const endStart=ep.text.indexOf(marker,second);
      if(first<0||second<=first||endStart<second)throw Error("第4話の戦闘境界が見つかりません");
      const end=endStart+marker.length;
      pages=[...pagesFromText(ep.text.slice(0,first)),{kind:"battle",steps:[ep.text.slice(first,second).trim(),ep.text.slice(second,end).trim()]},...pagesFromText(ep.text.slice(end))];
    }else pages=pagesFromText(ep.text);
    return {id:ep.id,title:ep.title,pages};
  });
}
export const newState=()=>({v:1,chapter:0,page:0,step:0,finished:false});
export function current(episodes,s){return episodes[s.chapter].pages[s.page];}
export function validState(episodes,s){
  if(!s||s.v!==1||!Number.isInteger(s.chapter)||!Number.isInteger(s.page)||!Number.isInteger(s.step)||typeof s.finished!=="boolean")return false;
  const p=episodes[s.chapter]?.pages[s.page];
  return !!p&&s.step>=0&&s.step<=(p.kind==="battle"?p.steps.length:0)&&(!s.finished||(s.chapter===episodes.length-1&&s.page===episodes[s.chapter].pages.length-1));
}
export function advance(episodes,s){
  if(!validState(episodes,s)||s.finished)return s;
  const p=current(episodes,s);
  if(p.kind==="battle"&&s.step<p.steps.length)return s;
  if(s.page+1<episodes[s.chapter].pages.length)return {...s,page:s.page+1,step:0};
  if(s.chapter+1<episodes.length)return {...s,chapter:s.chapter+1,page:0,step:0};
  return {...s,finished:true};
}
export function command(episodes,s,move){
  const p=current(episodes,s);
  if(s.finished||p.kind!=="battle"||move!=="10まんボルト"||s.step>=p.steps.length)return s;
  return {...s,step:s.step+1};
}
export function back(episodes,s){
  if(s.finished)return {...s,finished:false};
  if(s.step>0)return {...s,step:s.step-1};
  let chapter=s.chapter,page=s.page;
  if(page>0)page--;
  else if(chapter>0){chapter--;page=episodes[chapter].pages.length-1;}
  else return s;
  const p=episodes[chapter].pages[page];
  return {...s,chapter,page,step:p.kind==="battle"?p.steps.length:0};
}
