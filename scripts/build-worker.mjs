// Bundle commands + page into one Cloudflare Worker file (demo mode, no API key).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const commands = readFileSync(new URL('../src/commands.mjs', import.meta.url), 'utf8').replace('export function parseCommand', 'function parseCommand');
const page = readFileSync(new URL('../src/page.mjs', import.meta.url), 'utf8').replace('export const PAGE', 'const PAGE');
const handler = `
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/') return new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    const j = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    if (url.pathname === '/api/parse') return Response.json(parseCommand(j.text));
    if (url.pathname === '/api/transcribe') {
      if (!env || !env.SIGNSPEAK_API_KEY) {
        const t = { mode: 'demo', text: 'open my wallet', note: 'Public demo mode: no API key on this deployment. Live IRIS 5 result is shown on the home page.' };
        return Response.json({ ...t, command: parseCommand(t.text) });
      }
      return Response.json({ error: 'live key configured: use the Node server build' }, { status: 501 });
    }
    return new Response('not found', { status: 404 });
  }
};
`;
mkdirSync(new URL('../dist', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/worker.js', import.meta.url), commands + '\n' + page + '\n' + handler);
console.log('dist/worker.js written');
