import test from 'node:test';
import assert from 'node:assert/strict';
import {runBatch,benchmark} from '../shared/simulation.mjs';
const demo={
  runs:1000,seed:42,maxSteps:10,
  create:()=>({turn:0,value:0}),
  step:(s,{rng})=>({turn:s.turn+1,value:s.value+Math.floor(rng.next()*6)+1}),
  done:s=>s.turn===10,check:s=>s.value>=0,
  measure:s=>({value:s.value})
};
test('1000 deterministic trials and statistics',()=>{
  const a=runBatch(demo);assert.deepEqual(a,runBatch(demo));
  assert.equal(a.completed,1000);assert.equal(a.failed,0);assert.equal(a.totalSteps,10000);
  assert.equal(a.metrics.value.count,1000);assert.ok(a.metrics.value.min>=10&&a.metrics.value.max<=60);
});
test('failure seed and step are retained',()=>{
  const a=runBatch({...demo,runs:2,check:s=>s.turn<3});
  assert.equal(a.failed,2);assert.equal(a.failures[0].seed,42);assert.equal(a.failures[0].step,3);
});
test('step limit and invalid metric',()=>{
  assert.equal(runBatch({...demo,runs:3,maxSteps:1}).capped,3);
  assert.equal(runBatch({...demo,runs:3,measure:()=>({x:NaN})}).failed,3);
  assert.throws(()=>runBatch({...demo,runs:0}));
});
test('benchmark output is finite and ordered',()=>{
  const r=benchmark(()=>Math.sqrt(2),{warmup:1,samples:5});
  assert.equal(r.samples,5);assert.ok(r.minMs>=0&&r.minMs<=r.medianMs&&r.medianMs<=r.p95Ms&&r.p95Ms<=r.maxMs);
});
