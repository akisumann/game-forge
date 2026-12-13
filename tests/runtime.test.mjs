import test from 'node:test';
import assert from 'node:assert/strict';
import {createRng,createSaveStore,createDebugLog} from '../shared/runtime.mjs';

const memory = () => {
  const m=new Map();
  return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
};
const store = (storage,gameId='demo',version=1) =>
  createSaveStore({storage,gameId,version,validate:x=>Number.isInteger(x?.turn)&&x.turn>=0});

test('seed gives same results, state can resume, range is valid',()=>{
  for(const seed of [0,1,42,4294967295]){
    const a=createRng(seed),b=createRng(seed);
    for(let i=0;i<1000;i++){const x=a.next();assert.equal(x,b.next());assert.ok(x>=0&&x<1);}
    assert.equal(a.next(),createRng(b.getState()).next());
  }
  assert.throws(()=>createRng(-1));
});
test('save round-trip and game isolation',()=>{
  const m=memory(),a=store(m),b=store(m,'other');
  assert.equal(a.load().status,'empty');
  assert.equal(a.save({turn:3}).ok,true);
  assert.deepEqual(a.load().data,{turn:3});
  assert.equal(b.load().status,'empty');
});
test('invalid input does not destroy save',()=>{
  const a=store(memory());a.save({turn:2});
  assert.equal(a.save({turn:-1}).ok,false);
  assert.deepEqual(a.load().data,{turn:2});
});
test('unknown version and corrupt save are not overwritten',()=>{
  const m=memory(),a=store(m);a.save({turn:3});
  const original=m.getItem(a.key);
  assert.equal(store(m,'demo',2).save({turn:4}).status,'version-mismatch');
  assert.equal(m.getItem(a.key),original);
  m.setItem(a.key,'broken');
  assert.equal(a.save({turn:1}).ok,false);
  assert.equal(m.getItem(a.key),'broken');
});
test('storage failures are handled',()=>{
  const a=store({getItem:()=>null,setItem:()=>{throw Error('quota');}});
  assert.equal(a.save({turn:1}).status,'write-error');
  const b=store({getItem:()=>{throw Error('blocked');}});
  assert.equal(b.load().status,'read-error');
});
test('debug log bounded, copy isolated and clear works',()=>{
  const log=createDebugLog(2);
  log.add('one');log.add('two');log.add('three');
  const copy=log.snapshot();assert.deepEqual(copy.map(x=>x.code),['two','three']);
  copy[0].code='changed';assert.equal(log.snapshot()[0].code,'two');
  assert.throws(()=>log.add('unstructured message'));
  log.clear();assert.equal(log.snapshot().length,0);
});
