import {runBatch,benchmark} from '../shared/simulation.mjs';
const scenario={runs:1000,seed:42,maxSteps:100,
 create:()=>({turn:0,value:0}),
 step:(s,{rng})=>({turn:s.turn+1,value:s.value+Math.floor(rng.next()*6)+1}),
 done:s=>s.turn===100,check:s=>Number.isSafeInteger(s.value)&&s.value>=0,
 measure:s=>({value:s.value})};
const result=runBatch(scenario);
console.log(JSON.stringify({scenario:'synthetic baseline, not a game',result,timing:benchmark(()=>runBatch(scenario),{samples:10})},null,2));
if(result.failed||result.capped)process.exitCode=1;
