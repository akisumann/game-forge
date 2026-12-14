import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildEpisodes} from "../src/story.mjs";
import {dialogueFor} from "../data/portraits.mjs";
import {rubyParts} from "../data/ruby.mjs";
const data=JSON.parse(readFileSync(new URL("../data/episodes.json",import.meta.url),"utf8"));
test("原典第0話のルビ3箇所を対応する語に結合",()=>{
 const pages=buildEpisodes(data)[0].pages;
 const rubies=pages.flatMap(p=>rubyParts(dialogueFor(p.text).text).filter(p=>p.reading));
 assert.deepEqual(rubies,[{text:"召喚",reading:"ガチャ"},{text:"腐れ縁",reading:"アクア"},{text:"後輩",reading:"エリス"}]);
});
test("効果音や未確認の読みを勝手に削除しない",()=>{
 for(const s of ["ガチャ\n扉が開く","ｶﾞﾁｬ\n扉が開く","ｱｸｱ\nこんにちは"])assert.equal(rubyParts(s).map(p=>p.text).join(""),s);
});
