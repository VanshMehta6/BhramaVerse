const test = require('node:test');
const assert = require('node:assert/strict');
const { createOpaqueToken, hashOpaqueToken } = require('../../utils/opaqueToken');

test('opaque tokens are 256-bit hex values and differ between calls', () => {
  const a = createOpaqueToken(); const b = createOpaqueToken();
  assert.match(a, /^[a-f0-9]{64}$/); assert.notEqual(a, b);
});

test('token hash is deterministic, fixed length and does not equal raw token', () => {
  const token = createOpaqueToken(); const hash = hashOpaqueToken(token);
  assert.match(hash, /^[a-f0-9]{64}$/); assert.equal(hashOpaqueToken(token), hash); assert.notEqual(hash, token);
});
