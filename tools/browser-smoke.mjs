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
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('WebKit mobile smoke: PASS');
}finally{await browser.close();}
