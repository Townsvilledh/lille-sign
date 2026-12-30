import { createServer } from 'node:http';
import { parseCommand } from './commands.mjs';
import { transcribe } from './signspeak.mjs';
import { PAGE } from './page.mjs';

createServer(async (req, res) => {
  if (req.url === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(PAGE); }
  let b = ''; for await (const c of req) b += c;
  const j = b ? JSON.parse(b) : {};
  if (req.url === '/api/parse') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(parseCommand(j.text))); }
  if (req.url === '/api/transcribe') {
    try {
      const t = await transcribe({ videoUrl: j.videoUrl });
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ...t, command: parseCommand(t.text) }));
    } catch (e) { res.writeHead(502, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ error: String(e) })); }
  }
  res.writeHead(404); res.end('not found');
}).listen(process.env.PORT || 8787, () => console.log('Lille Sign on', process.env.PORT || 8787));
