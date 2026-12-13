// Presentation overrides keyed by original source block, not mutable screen number.
export const SCENES=Object.freeze([
  {episode:0,source:0,expected:"# キャラ作成編オープニング",effect:"divine-entry",portrait:"arceus"},
  {episode:0,source:5,expected:"アルセウスが召喚を実行する。",effect:"magic-circle",portrait:null},
  {episode:0,source:8,expected:"異空間に人影が現れる。",effect:"arrival",portrait:"kazuma"},
  {episode:0,source:9,expected:"アルセウスは召喚された相手へ向き直る。",effect:"reveal",portrait:"kazuma"},
]);
export function sceneFor(episode,page){
  return SCENES.find(s=>s.episode===episode&&s.source===page.sourceStart&&s.source===page.sourceEnd&&s.expected===page.text)??null;
}
