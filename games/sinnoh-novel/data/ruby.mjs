// Explicit, source-checked AA annotations. Never discard arbitrary sound effects.
const RULES=[
 {reading:"ｶﾞﾁｬ",prefix:"勇敢な少年少女を",base:"召喚",display:"ガチャ"},
 {reading:"ｱｸｱ",prefix:"",base:"腐れ縁",display:"アクア"},
 {reading:"ｴﾘｽ",prefix:"まあいいでしょう、異教徒をも優しく包み込みましょうって",base:"後輩",display:"エリス"},
];
export function rubyParts(text){
 const lines=text.split("\n"),parts=[];
 const append=text=>{if(text)parts.push({text});};
 for(let i=0;i<lines.length;i++){
  const rule=RULES.find(r=>lines[i]===r.reading&&lines[i+1]?.startsWith(r.prefix+r.base));
  if(rule){
   if(i>0)append("\n");
   append(rule.prefix);
   parts.push({text:rule.base,reading:rule.display});
   append(lines[++i].slice(rule.prefix.length+rule.base.length));
  }else{if(i>0)append("\n");append(lines[i]);}
 }
 return parts;
}
