import assert from 'node:assert/strict';
import {webkit,devices} from 'playwright';
const base=process.env.GAME_FORGE_URL??'http://127.0.0.1:8765/';
const browser=await webkit.launch();
try{
  const context=await browser.newContext({...devices['iPhone 13']});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto(base);
  await page.locator('#test').tap();
  assert.match(await page.locator('#result').innerText(),/JavaScript・ボタン操作：正常 \/ localStorage：正常/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home horizontal overflow');
  await page.getByRole('link',{name:/詳細診断/}).tap();
  await page.locator('#run').tap();
  const report=await page.locator('#output').innerText();
  assert.equal(report.split('\n').filter(s=>s.startsWith('PASS ')).length,4);
  assert.ok(!report.includes('FAIL '));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'diagnostic horizontal overflow');
  // Exercise the actual shield demo UI, not just its engine.
  await page.goto(new URL('games/adventurer-party/',base).href);
  await page.locator('#play').tap();
  await page.waitForFunction(()=>Number(document.getElementById('bashCount').textContent)>0,{},{timeout:15000});
  const remaining=await page.locator('#bash').innerText();
  assert.match(remaining,/^[0-9.]+秒$/,'Bash must enter cooldown in the actual UI');
  assert.ok(parseFloat(remaining)>0);
  await page.locator('#finish').tap();
  assert.equal(await page.locator('#bashCount').innerText(),'5');
  assert.equal(await page.locator('#tauntCount').innerText(),'3');
  await page.locator('#reset').tap();
  await page.locator('#bashMin').selectOption('0');
  await page.locator('#finish').tap();
  assert.equal(await page.locator('#bashCount').innerText(),'0');
  console.log('Shield UI: actual cooldown, auto battle counts and disabled rule verified');
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('WebKit mobile smoke: PASS');
}finally{await browser.close();}
