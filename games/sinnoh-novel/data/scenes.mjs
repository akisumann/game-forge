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

// A cut-in already conveys this narration; keep the original source and save index.
export function isSkippedPage(episode,page){
  if(episode!==0||!page||page.sourceStart!==page.sourceEnd)return false;
  const text=page.text.trim().replace(/\s+/g,"");
  return (page.sourceStart===1&&text==="【場面】何もない異空間。光が瞬き、その中央にアルセウスが現れる。")||
    (page.sourceStart===12&&text==="召喚されたカズマが、突然の状況に驚く。")||
    (page.sourceStart===15&&text==="アルセウスが無言になる。")||
    (page.sourceStart===17&&text==="アルセウスはカズマを低レア扱いして落胆する。")||
    (page.sourceStart===20&&text==="カズマがアルセウスを見て困惑する。")||
    (page.sourceStart===23&&text==="アルセウスは考え直し、カズマに何らかの価値がないか確かめることにする。")||
    (page.sourceStart===31&&text==="その答えを聞いたアルセウスが激怒する。")||
    (page.sourceStart===33&&text==="カズマが狼狽する。")||
    (page.sourceStart===35&&text==="アルセウスはカズマを元の世界へ帰そうとするが、途中で彼がすでに死亡していることに気づく。")||
    (page.sourceStart===38&&text==="カズマが絶句する。")||
    (page.sourceStart===40&&text==="アルセウスは少し考え、カズマを転生させることにする。")||
    (page.sourceStart===43&&text==="カズマの表情が明るくなり、転生特典に期待する。")||
    (page.sourceStart===47&&text==="カズマが激しく突っ込む。")||
    (page.sourceStart===49&&text==="カズマは、アルセウスが先ほどからポケモンの話ばかりしていることに気づく。")||
    (page.sourceStart===52&&text==="アルセウスが当然のように行き先を告げる。")||
    (page.sourceStart===58&&text==="カズマがポケモン世界の危険性を思い出し、不安そうにする。");
}
