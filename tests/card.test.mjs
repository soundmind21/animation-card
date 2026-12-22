import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanName, parseNames, buildShareUrl } from '../card.js';

test('cleanName trims, strips control characters, keeps 20 code points', () => {
  assert.equal(cleanName('  지민\n '), '지민');
  assert.equal(cleanName('😀'.repeat(25)), '😀'.repeat(20));
});
test('parseNames handles empty and broken links', () => {
  assert.deepEqual(parseNames(''), { to: '', from: '' });
  assert.deepEqual(parseNames('#to=%E0'), { to: '', from: '' });
});
test('share link round trip', () => {
  const names = { to: 'a&b=#', from: '<b>민</b>' };
  const url = buildShareUrl('https://x.test/c/#to=old', names);
  assert.deepEqual(parseNames(new URL(url).hash), names);
  assert.equal(buildShareUrl('https://x.test/c/', { to: '', from: '' }), 'https://x.test/c/');
});
