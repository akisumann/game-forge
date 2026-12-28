import test from 'node:test';
import assert from 'node:assert/strict';
import { R,K,F } from './data.mjs';
import { save,restore,clear } from './storage.mjs';
test('ASH-03: eight encounters and inherited choices',()=>{
  assert.deepEqual([F.length,K.length,R.length],[8,6,20]);
  assert.ok(F.every(([,hp,hits,trait])=>hp>0 && hits.length && trait));
});
test('ASH-04: round trip, invalid save and unavailable storage',()=>{
  const map=new Map();
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  try {
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
      getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)
    }});
    const state={L:8,i:1,hp:105,max:105,D:[36,44,37,46,23],K:[4],R:[5],hard:false};
    save(state);
    assert.deepEqual(restore(),state);
    const key=[...map.keys()][0];
    map.set(key,JSON.stringify({version:2,state}));
    assert.equal(restore(),null);
    map.set(key,'{');
    assert.equal(restore(),null);
    clear();
    assert.equal(map.size,0);
    Object.defineProperty(globalThis,'localStorage',{get(){throw Error('disabled')}});
    save(state);
    assert.equal(restore(),null);
  } finally {
    if(original)Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  }
});
