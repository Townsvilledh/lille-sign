import test from 'node:test'; import assert from 'node:assert';
import { transcribe } from '../src/signspeak.mjs';
test('demo mode without key', async () => {
  const r = await transcribe({ videoUrl: 'https://x/y.mp4', apiKey: '' });
  assert.equal(r.mode, 'demo');
});
test('live async job polls to text', async () => {
  const calls = [];
  const fetchImpl = async (url, opts = {}) => {
    calls.push([url, opts.method || 'GET', opts.body]);
    if ((opts.method || 'GET') === 'POST') return { ok: true, status: 202, json: async () => ({ id: 'job1', status: 'queued' }) };
    return { ok: true, status: 200, json: async () => ({ id: 'job1', status: 'completed', text: 'send 5 dollars to Ameachi', segments: [], usage: { credits: 1 } }) };
  };
  const r = await transcribe({ videoUrl: 'https://x/y.mp4', apiKey: 'test', fetchImpl, pollMs: 1 });
  assert.equal(r.text, 'send 5 dollars to Ameachi');
  assert.match(calls[0][0], /\/v1\/sign\/translations$/);
  assert.equal(JSON.parse(calls[0][2]).model, 'iris.5.glance');
  assert.equal(JSON.parse(calls[0][2]).input.url, 'https://x/y.mp4');
});
