// Sign-Speak IRIS 5 adapter. Key from env only, never shipped.
// Documented API (docs.sign-speak.com, verified 26 Dec): async translation.
// POST /v1/sign/translations {model, input:{url}} -> 202 queued
// GET  /v1/sign/translations/<id> -> completed job carries text, segments, usage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function transcribe({
  videoUrl,
  apiKey = process.env.SIGNSPEAK_API_KEY,
  base = process.env.SIGNSPEAK_API_BASE || 'https://api.sign-speak.com',
  model = 'iris.5.glance',
  fetchImpl = fetch,
  pollMs = 3000,
  maxPolls = 40,
} = {}) {
  if (!apiKey) return { mode: 'demo', text: 'open my wallet', note: 'No API key configured — demo transcript. Set SIGNSPEAK_API_KEY after portal activation.' };
  if (!videoUrl) throw new Error('videoUrl required for live transcription');
  const headers = { 'content-type': 'application/json', authorization: `Bearer ${apiKey}`, 'idempotency-key': globalThis.crypto?.randomUUID ? crypto.randomUUID() : `lille-sign-${Date.now()}` };
  const start = await fetchImpl(`${base}/v1/sign/translations`, {
    method: 'POST', headers, redirect: 'manual',
    body: JSON.stringify({ model, input: { url: videoUrl } }),
  });
  if (!start.ok) throw new Error(`Sign-Speak API ${start.status}`);
  let job = await start.json();
  for (let i = 0; i < maxPolls && job.id && !job.text && job.status !== 'completed' && job.status !== 'failed' && job.status !== 'canceled'; i++) {
    await sleep(pollMs);
    const r = await fetchImpl(`${base}/v1/sign/translations/${job.id}`, { headers, redirect: 'manual' });
    if (!r.ok) throw new Error(`Sign-Speak API ${r.status}`);
    job = await r.json();
  }
  if (job.status === 'failed' || job.status === 'canceled') throw new Error(`Sign-Speak translation ${job.status}`);
  return { mode: 'live', text: job.text || job.transcript || '', segments: job.segments || [], usage: job.usage || null, jobId: job.id || null };
}
