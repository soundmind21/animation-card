import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanName, parseNames, buildShareUrl, shareLink } from '../snow/card.js';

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
const reject = (name) => async () => { throw Object.assign(new Error(name), { name }); };
test('shareLink: share sheet, cancel, copy fallback, manual fallback', async () => {
  const copied = [];
  const clipboard = { writeText: async (t) => { copied.push(t); } };
  assert.equal(await shareLink('u', { share: async () => {}, clipboard }), 'shared');
  assert.equal(await shareLink('u', { share: reject('AbortError'), clipboard }), 'cancelled');
  assert.deepEqual(copied, []);
  assert.equal(await shareLink('u', { share: reject('NotAllowedError'), clipboard }), 'copied');
  assert.equal(await shareLink('u', { clipboard }), 'copied');
  assert.equal(await shareLink('u', {}), 'manual');
});
test('share link keeps names where URLSearchParams has no size', () => {
  const original = Object.getOwnPropertyDescriptor(URLSearchParams.prototype, 'size');
  Object.defineProperty(URLSearchParams.prototype, 'size', { configurable: true, get: () => undefined });
  try {
    assert.equal(buildShareUrl('https://x.test/c/', { to: 'a', from: 'b' }), 'https://x.test/c/#to=a&from=b');
  } finally {
    Object.defineProperty(URLSearchParams.prototype, 'size', original);
  }
});
test('shareLink: a second tap while the sheet is open does not copy', async () => {
  const copied = [];
  const clipboard = { writeText: async (t) => { copied.push(t); } };
  assert.equal(await shareLink('u', { share: reject('InvalidStateError'), clipboard }), 'cancelled');
  assert.deepEqual(copied, []);
});
