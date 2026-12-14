import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildEpisodes,advance,back,validState,newState,normalizeState} from "../src/story.mjs";
import {sceneFor,isSkippedPage} from "../data/scenes.mjs";
const data=JSON.parse(readFileSync(new URL("../data/episodes.json",import.meta.url),"utf8"));
const episodes=buildEpisodes(data);
test("第0話1・5・7・8ページの演出、原典と進行位置を維持",()=>{
 const ep=episodes[0];
 assert.deepEqual(ep.pages.flatMap((p,i)=>sceneFor(ep.id,p)?[i+1]:[]),[1,5,7,8]);
 assert.equal(sceneFor(0,ep.pages[0]).effect,"divine-entry");
 assert.equal(sceneFor(0,ep.pages[0]).portrait,"arceus");
 assert.equal(sceneFor(0,ep.pages[4]).effect,"magic-circle");
 assert.equal(sceneFor(0,ep.pages[4]).portrait,null);
 assert.equal(sceneFor(0,ep.pages[6]).effect,"arrival");
 assert.equal(sceneFor(0,ep.pages[7]).effect,"reveal");
 assert.equal(sceneFor(0,ep.pages[8]),null);
 assert.match(ep.pages[8].text,/よくきてくれました/);
 assert.equal(episodes.slice(1).some(e=>e.pages.some(p=>sceneFor(e.id,p))),false);
 const s={v:3,chapter:0,page:6,finished:false};assert.ok(validState(episodes,s));
 assert.deepEqual(back(episodes,advance(episodes,s)),s);
});
test("2ページ目の重複説明を前後ともスキップ、旧セーブは1へ復帰",()=>{
 const ep=episodes[0];
 assert.deepEqual(ep.pages.flatMap((p,i)=>isSkippedPage(ep.id,p)?[i+1]:[]),[2,10,12,14,16,18,26,28]);
 assert.equal(episodes.slice(1).some(e=>e.pages.some(p=>isSkippedPage(e.id,p))),false);
 const start=newState(),next=advance(episodes,start);
 assert.equal(next.page,2);
 assert.match(ep.pages[next.page].text,/^【アルセウス】/);
 assert.deepEqual(back(episodes,next),start);
 assert.deepEqual(normalizeState(episodes,{...start,page:1}),start);
});

test("カズマの驚きの説明を省略し会話を直接つなぐ",()=>{
 const before={v:3,chapter:0,page:8,finished:false},after=advance(episodes,before);
 assert.equal(after.page,10);
 assert.match(episodes[0].pages[after.page].text,/^【カズマ】/);
 assert.deepEqual(back(episodes,after),before);
 assert.deepEqual(normalizeState(episodes,{...before,page:9}),before);
});

test("アルセウスの沈黙とコモン発言の説明を省略、原典の無言の間は保持",()=>{
 const kazuma={v:3,chapter:0,page:10,finished:false};
 const silence=advance(episodes,kazuma),common=advance(episodes,silence);
 assert.equal(silence.page,12);
 assert.match(episodes[0].pages[silence.page].text,/^【アルセウス】\s*『』$/u);
 assert.equal(common.page,14);
 assert.match(episodes[0].pages[common.page].text,/コモン/);
 assert.deepEqual(back(episodes,common),silence);
 assert.deepEqual(back(episodes,silence),kazuma);
 assert.deepEqual(normalizeState(episodes,{...silence,page:13}),silence);
});

test("カズマの困惑説明を省略しコモン発言から返答へ直接進む",()=>{
 const before={v:3,chapter:0,page:14,finished:false},after=advance(episodes,before);
 assert.equal(after.page,16);
 assert.match(episodes[0].pages[after.page].text,/^【カズマ】\s*えっ、コモンってもしかして俺のこと？/u);
 assert.deepEqual(back(episodes,after),before);
 assert.deepEqual(normalizeState(episodes,{...before,page:15}),before);
});

test("アルセウスの再考の説明を省略し台詞へ直接進む",()=>{
 const before={v:3,chapter:0,page:16,finished:false},after=advance(episodes,before);
 assert.equal(after.page,18);
 assert.match(episodes[0].pages[after.page].text,/^【アルセウス】\s*『いえ、しかしもしかしたら優秀な人材かもしれません/u);
 assert.deepEqual(back(episodes,after),before);
 assert.deepEqual(normalizeState(episodes,{...before,page:17}),before);
});

test("激怒と狼狽の説明を省略し台詞を直接つなぐ",()=>{
 const before={v:3,chapter:0,page:24,finished:false},angry=advance(episodes,before),reply=advance(episodes,angry);
 assert.equal(angry.page,26);
 assert.match(episodes[0].pages[angry.page].text,/ギルティ/);
 assert.equal(reply.page,28);
 assert.match(episodes[0].pages[reply.page].text,/俺なんかやっちゃいました/);
 assert.deepEqual(back(episodes,reply),angry);
 assert.deepEqual(back(episodes,angry),before);
 assert.deepEqual(normalizeState(episodes,{...before,page:25}),before);
 assert.deepEqual(normalizeState(episodes,{...angry,page:27}),angry);
});
