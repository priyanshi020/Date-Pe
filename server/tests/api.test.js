import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const post = (path, body) =>
  fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('GET /api/health', () => {
  it('reports whether AI vision is configured', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(typeof body.ai, 'boolean');
  });
});

describe('POST /api/analyze', () => {
  it('rejects a request with no image (400)', async () => {
    const response = await post('/api/analyze', { metrics: {} });
    assert.equal(response.status, 400);
    assert.ok((await response.json()).error);
  });

  it('rejects something that is not an image data URL (400)', async () => {
    const response = await post('/api/analyze', { image: 'hello', metrics: {} });
    assert.equal(response.status, 400);
  });
});

describe('unknown API routes', () => {
  it('answer 404 as JSON', async () => {
    const response = await fetch(`${baseUrl}/api/nope`);
    assert.equal(response.status, 404);
    assert.ok((await response.json()).error);
  });
});
