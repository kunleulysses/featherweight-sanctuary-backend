import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import { router } from '../src/api/v1.mjs';
import { rewriteTheDream } from '../src/services/fallback.mjs';
import { validatePackage } from '../src/validation/validator.mjs';

let server;
let base;
before(async () => {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/v1', router);
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});
after(() => new Promise(resolve => server.close(resolve)));

async function post(kind, payload) {
  const res = await fetch(`${base}/validate`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, payload }),
  });
  return { status: res.status, body: await res.json() };
}

for (const kind of ['quest', 'scene', 'persona']) {
  test(`accepts the ${kind} fixture and returns a valid fallback on a schema error`, async () => {
    assert.equal((await post(kind, rewriteTheDream(kind))).status, 200);
    const bad = await post(kind, {});
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error, 'schema');
    assert.equal(validatePackage(kind, bad.body.fallback).ok, true);
  });
}

test('recognized types only, including prototype names', async () => {
  for (const kind of ['unknown', '__proto__', 'constructor']) assert.equal((await post(kind, {})).status, 400);
});

test('rejects oversized UTF-8 input and blocked content', async () => {
  const large = await post('quest', { title: '🌲'.repeat(5100) });
  assert.equal(large.status, 429);
  assert.ok(large.body.details.bytes > large.body.details.limitBytes);
  const blocked = await post('quest', { title: 'racial slur' });
  assert.equal(blocked.status, 400);
  assert.equal(blocked.body.error, 'safety');
});

test('serves the authored scene and reports missing scene IDs', async () => {
  const found = await fetch(`${base}/scene/fixture/forest_of_hesitation`);
  assert.equal(found.status, 200);
  const { scene } = await found.json();
  assert.deepEqual(scene.nodes[0].pos, [6, 0, 12]);
  assert.equal((await fetch(`${base}/scene/fixture/missing`)).status, 404);
});
