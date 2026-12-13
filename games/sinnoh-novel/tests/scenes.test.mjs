import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildEpisodes,advance,back,validState} from "../src/story.mjs";
import {sceneFor} from "../data/scenes.mjs";
const data=JSON.parse(readFileSync(new URL("../data/episodes.json",import.meta.url),"utf8"));
const episodes=buildEpisodes(data);
test("第0話7・8ページのみ召喚演出、原典と進行位置を維持",()=>{
 const ep=episodes[0];
 assert.deepEqual(ep.pages.flatMap((p,i)=>sceneFor(ep.id,p)?[i+1]:[]),[7,8]);
 assert.equal(sceneFor(0,ep.pages[6]).effect,"arrival");
 assert.equal(sceneFor(0,ep.pages[7]).effect,"reveal");
 assert.equal(sceneFor(0,ep.pages[8]),null);
 assert.match(ep.pages[8].text,/よくきてくれました/);
 assert.equal(episodes.slice(1).some(e=>e.pages.some(p=>sceneFor(e.id,p))),false);
 const s={v:3,chapter:0,page:6,finished:false};assert.ok(validState(episodes,s));
 assert.deepEqual(back(episodes,advance(episodes,s)),s);
});
