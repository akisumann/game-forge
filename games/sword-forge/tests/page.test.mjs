import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

test('inline game script has valid syntax', () => {
  assert.doesNotThrow(() => new Function(script));
});

test('save uses the game-specific key and format version', () => {
  assert.match(script, /SAVE_KEY='game-forge:save:sword-forge',SAVE_VERSION=1/);
  assert.match(script, /JSON\.stringify\(\{version:SAVE_VERSION,data:S\}\)/);
});

test('unreadable saves are backed up, not silently discarded', () => {
  assert.match(script, /SAVE_KEY\+':broken:'/);
});
