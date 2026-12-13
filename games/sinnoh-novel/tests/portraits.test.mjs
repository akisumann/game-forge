import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PORTRAITS,portraitFor,dialogueFor} from "../data/portraits.mjs";
test("登録された画像は64×64のPNGで元画像のサイズを維持",()=>{
  for(const [id,size] of [["arceus",4836],["kazuma",6218]]){
    const b=readFileSync(new URL("../"+PORTRAITS[id].file,import.meta.url));
    assert.equal(b.length,size);assert.equal(b.subarray(1,4).toString(),"PNG");assert.equal(b.readUInt32BE(16),64);assert.equal(b.readUInt32BE(20),64);
  }
});
test("話者画像の対応と未登録時のフォールバック",()=>{
  assert.equal(portraitFor("アルセウス"),PORTRAITS.arceus);
  assert.equal(portraitFor("カズマ（AA内）"),PORTRAITS.kazuma);
  assert.equal(portraitFor("アカネ"),null);
  assert.equal(dialogueFor("【場面】\n光が瞬く。").portrait,null);
  assert.deepEqual(dialogueFor("【カズマ】\nえっ？"),{speaker:"カズマ",text:"えっ？",portrait:PORTRAITS.kazuma});
  assert.equal(dialogueFor("地の文").portrait,null);
});
test("AA用の空白と強調記号を表示上だけ整理",()=>{const d=dialogueFor("【アルセウス】\n『時は来ました、''ヒスイ地方''へ\n　　　　　　　　　　　　　　　　ｶﾞﾁｬ\n　　　　勇敢な少年少女を召喚する』");assert.equal(d.text,"『時は来ました、ヒスイ地方へ\nｶﾞﾁｬ\n勇敢な少年少女を召喚する』");assert.equal(d.portrait,PORTRAITS.arceus);});
