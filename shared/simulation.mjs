import {createRng} from './runtime.mjs';

// Each trial owns its state and RNG. No browser, save or network access.
export function runBatch({runs=1000,seed=1,maxSteps=1000,create,step,done,check=()=>true,measure=()=>({})}) {
  if(!Number.isSafeInteger(runs)||runs<1||runs>100000||!Number.isSafeInteger(maxSteps)||maxSteps<1||maxSteps>100000||runs*maxSteps>10000000||!Number.isInteger(seed)||seed<0||seed>0xffffffff) throw new RangeError('Invalid batch limits');
  const metrics=new Map(), failures=[], reasons={}; let completed=0,failed=0,capped=0,totalSteps=0;
  for(let i=0;i<runs;i++){
    const trialSeed=(seed+i)>>>0,rng=createRng(trialSeed);
    let n=0;
    try{
      let state=create({rng,seed:trialSeed});
      if(check(state)!==true)throw Error('initial invariant');
      while(!done(state)&&n<maxSteps){
        n++;state=step(state,{rng,seed:trialSeed,step:n});
        if(check(state)!==true)throw Error('invariant');
      }
      if(!done(state)){capped++;continue;}
      const values=Object.entries(measure(state));
      if(values.some(([,v])=>!Number.isFinite(v)))throw Error('invalid metric');
      for(const [key,value] of values){
        const m=metrics.get(key)??{count:0,min:Infinity,max:-Infinity,mean:0};
        m.count++;m.min=Math.min(m.min,value);m.max=Math.max(m.max,value);m.mean+= (value-m.mean)/m.count;metrics.set(key,m);
      }
      completed++;
    }catch(error){
      failed++; const reason=String(error?.message??error).slice(0,200);
      if(failures.length<20)failures.push({seed:trialSeed,step:n,reason});
    }finally{totalSteps+=n;}
  }
  return {runs,seed,maxSteps,completed,failed,capped,totalSteps,metrics:Object.fromEntries(metrics),failures};
}

// Timings are descriptive, not hard pass/fail thresholds.
export function benchmark(fn,{warmup=3,samples=20}={}){
  if(!Number.isInteger(warmup)||warmup<0||warmup>1000||!Number.isInteger(samples)||samples<1||samples>1000)throw new RangeError('Invalid benchmark limits');
  for(let i=0;i<warmup;i++)fn();
  const times=[];
  for(let i=0;i<samples;i++){const t=performance.now();fn();times.push(performance.now()-t);}
  times.sort((a,b)=>a-b);
  return {samples,minMs:times[0],medianMs:times[Math.ceil(samples*.5)-1],p95Ms:times[Math.ceil(samples*.95)-1],maxMs:times.at(-1)};
}
