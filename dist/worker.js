// ASL transcript -> Lille command layer. Deterministic, confirm-before-act.
const RULES=[
 [/\b(?:send|sent) \$?(\d+(?:\.\d+)?)\s*(dollars?|usdc|bitcoin|btc)? to (\w+)/i,(m)=>({action:'wallet.send.prepare',label:`Prepare send ${m[1]} ${m[2]||'dollars'} to ${m[3]}`,risk:'confirm',amount:m[1],asset:m[2]||'dollars',to:m[3]})],
 [/open(ed)? (the |my )?wallet|show (my )?balance/i,{action:'wallet.balance',label:'Show wallet balance',risk:'read'}],
 [/remind me (to )?(.+)/i,(m)=>({action:'reminder.create',label:`Reminder: ${m[2]}`,risk:'write'})],
 [/what('s| is) the weather|weather/i,{action:'info.weather',label:'Get weather',risk:'read'}],
 [/call (.+)/i,(m)=>({action:'call.prepare',label:`Prepare call to ${m[1]}`,risk:'confirm'})],
 [/help|emergency/i,{action:'safety.help',label:'Show help options',risk:'read'}],
];
function parseCommand(text){
 const t=(text||'').trim(); if(!t) return {action:'none',label:'No transcript',risk:'read',transcript:t};
 for(const [re,out] of RULES){const m=t.match(re); if(m){const c=typeof out==='function'?out(m):{...out}; return {...c,transcript:t,needsConfirmation:c.risk!=='read'};}}
 return {action:'lille.ask',label:`Ask Lille: ${t}`,risk:'read',transcript:t,needsConfirmation:false};
}

const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lille Sign — sign to your phone, Lille acts</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}
body{background:#000;color:#f5f5f5;font-family:Inter,system-ui,-apple-system,sans-serif;margin:0;padding:28px 18px 60px}
main{max-width:760px;margin:auto}
.badge{display:inline-block;border:1px solid #f97316;color:#fb923c;border-radius:999px;padding:4px 12px;font-size:13px;font-weight:700;letter-spacing:.04em}
h1{font-size:44px;margin:14px 0 6px;letter-spacing:-.02em}h1 span{color:#f97316}
.lede{font-size:19px;line-height:1.5;color:#d4d4d4;margin:0 0 22px}
.card{background:#111;border:1px solid #262626;border-radius:18px;padding:20px;margin:16px 0}
.card h2{margin:0 0 8px;font-size:20px}.card p{color:#c9c9c9;line-height:1.55;margin:6px 0}
label{display:block;font-weight:700;margin:14px 0 6px}
input,textarea{width:100%;padding:13px;background:#000;color:#fff;border:1px solid #333;border-radius:12px;font-size:16px}
button{background:#f97316;color:#000;border:0;padding:13px 20px;border-radius:12px;font-weight:800;font-size:16px;cursor:pointer;margin-top:12px}
button.ghost{background:#1c1c1c;color:#fff;border:1px solid #333;font-weight:600;padding:9px 14px;font-size:14px;margin:6px 6px 0 0}
.out{margin-top:16px;background:#000;border:1px solid #262626;border-radius:14px;padding:16px;display:none}
.out.show{display:block}
.risk{display:inline-block;border-radius:999px;padding:3px 11px;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.05em}
.risk.read{background:#14532d;color:#86efac}.risk.write{background:#713f12;color:#fde68a}.risk.confirm{background:#7c2d12;color:#fdba74}
.big{font-size:21px;font-weight:750;margin:10px 0 4px}
.mono{font-family:ui-monospace,monospace;font-size:13.5px;color:#a3a3a3;white-space:pre-wrap;word-break:break-word}
.live{border-color:#f97316}
a{color:#fb923c}footer{color:#737373;font-size:14px;line-height:1.6;margin-top:28px}
</style></head><body><main>
<span class="badge">IRIS 5 · Sign-Speak</span>
<h1>Lille <span>Sign</span></h1>
<p class="lede">Deaf users sign to their phone. Lille — a free, open-source agent — turns ASL into confirmed actions: wallet, reminders, calls, help. <strong>Nothing moves without explicit confirmation.</strong></p>

<section class="card live"><h2>Live IRIS 5 result (29 Dec 2026)</h2>
<p>A synthetic signing-avatar clip for “Open my wallet. Send five dollars to Ameachi.” was translated back by <strong>iris.5.glance</strong>:</p>
<p class="big">“I opened my wallet and sent $5 to Ameschi.”</p>
<p class="mono">job slrtx_d0c3c009523f4cd39962b19b2eeaa059 · confidence 0.999 · segment 0.3–3.6s · usage 3.7 input seconds</p>
<p>Try that exact transcript below — the command layer catches the money action and demands confirmation before anything is sent.</p></section>

<section class="card"><h2>1 · Signed transcript → command</h2>
<label for="t">What was signed (transcript)</label>
<textarea id="t" rows="2">I opened my wallet and sent $5 to Ameschi.</textarea>
<div>
<button class="ghost" data-ex="open my wallet">open my wallet</button>
<button class="ghost" data-ex="send 5 dollars to Ameachi">send 5 dollars to Ameachi</button>
<button class="ghost" data-ex="remind me to call the clinic at nine">remind me…</button>
<button class="ghost" data-ex="call Ameachi">call Ameachi</button>
</div>
<button id="parse">Parse command</button>
<div class="out" id="out" aria-live="polite"></div></section>

<section class="card"><h2>2 · Signing video → transcript → command</h2>
<label for="v">ASL video URL (https, direct file)</label>
<input id="v" placeholder="https://…/signing.mp4">
<button id="go">Transcribe &amp; command</button>
<p class="mono" id="note">Live transcription runs server-side with the Sign-Speak API key (never shipped to the browser). This public demo runs in demo mode without a key; the live result above is the real 29 Dec run.</p>
<div class="out" id="out2" aria-live="polite"></div></section>

<section class="card"><h2>How it works</h2>
<p><strong>Adapter</strong> — async Sign-Speak translation: POST /v1/sign/translations (iris.5.glance), poll the job, map text + timed segments into a command.</p>
<p><strong>Command layer</strong> — deterministic, confirm-before-act. Risk tiers: <span class="risk read">read</span> runs, <span class="risk write">write</span> is shown back, <span class="risk confirm">confirm</span> (money, calls) is prepare-only until the user explicitly confirms.</p>
<p><strong>Privacy</strong> — video goes to Sign-Speak only when the user submits it; this prototype stores no video.</p></section>

<footer>Lille Sign is new for IRIS 5; Lille and Fluid wallet are earlier work — only this sign-to-command layer is the entry. AGPL-3.0-or-later. Source: <a href="https://github.com/Townsvilledh/lille-sign">github.com/Townsvilledh/lille-sign</a></footer>
</main>
<script>
const $=id=>document.getElementById(id);
function render(el,data){
  const c=data.command||data;
  el.className='out show';
  el.innerHTML='<span class="risk '+c.risk+'">'+c.risk+'</span> '+
    (c.needsConfirmation?'<strong>Confirmation required — nothing has been sent or done.</strong>':'<strong>Safe to run.</strong>')+
    '<div class="big">'+c.label+'</div>'+
    '<div class="mono">'+JSON.stringify(data,null,2)+'</div>';
}
async function post(path,body,el){
  el.className='out show';el.textContent='Working…';
  try{const r=await fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  render(el,await r.json());}catch(e){el.textContent='Error: '+e}
}
$('parse').onclick=()=>post('/api/parse',{text:$('t').value},$('out'));
$('go').onclick=()=>post('/api/transcribe',{videoUrl:$('v').value},$('out2'));
document.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{$('t').value=b.dataset.ex;$('parse').click()});
</script></body></html>`;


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
