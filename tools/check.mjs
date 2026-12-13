import {readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
    if(e.isSymbolicLink() || e.name.startsWith('.') || e.name==='node_modules') return [];
    const p=join(dir,e.name);
    return e.isDirectory()?walk(p):[p];
  });
}
const files=['shared','tools','tests','games'].flatMap(walk).sort();
for(const f of files.filter(f=>/\.(mjs|cjs|js)$/.test(f))){
  const r=spawnSync(process.execPath,['--check',f],{stdio:'inherit'});
  if(r.status!==0)process.exit(r.status??1);
}
const tests=files.filter(f=>/\.test\.(mjs|cjs|js)$/.test(f));
if(!tests.length)throw new Error('No tests found');
const r=spawnSync(process.execPath,['--test',...tests],{stdio:'inherit'});
process.exit(r.status??1);
