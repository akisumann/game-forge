// キャラクターIDと原典の話者名の対応。画像は原寸のPNG。
export const PORTRAITS = Object.freeze({
  arceus: {name:"アルセウス",file:"assets/portraits/arceus.png"},
  kazuma: {name:"カズマ",file:"assets/portraits/kazuma.png"},
});
export function portraitFor(speaker){
  const name=speaker.replace(/（AA内）$/u,"").trim();
  return Object.values(PORTRAITS).find(p=>p.name===name)??null;
}
// AA alignment spaces are presentation artifacts, not dialogue.
export function readableText(text){
  return text.split("\n").map(line=>line.trim().replace(/[ \t　]{3,}/gu," ").replace(/''([^'\n]+)''/gu,"$1")).join("\n").replace(/\n{3,}/g,"\n\n").trim();
}
export function dialogueFor(text){
  const m=text.match(/^【([^】\n]+)】[ \t　]*(?:\n)?([\s\S]*)$/u);
  const speaker=m?m[1]:"";
  return {speaker,text:readableText(m?m[2]:text),portrait:portraitFor(speaker)};
}
