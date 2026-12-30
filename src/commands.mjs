// ASL transcript -> Lille command layer. Deterministic, confirm-before-act.
const RULES=[
 [/\b(?:send|sent) \$?(\d+(?:\.\d+)?)\s*(dollars?|usdc|bitcoin|btc)? to (\w+)/i,(m)=>({action:'wallet.send.prepare',label:`Prepare send ${m[1]} ${m[2]||'dollars'} to ${m[3]}`,risk:'confirm',amount:m[1],asset:m[2]||'dollars',to:m[3]})],
 [/open(ed)? (the |my )?wallet|show (my )?balance/i,{action:'wallet.balance',label:'Show wallet balance',risk:'read'}],
 [/remind me (to )?(.+)/i,(m)=>({action:'reminder.create',label:`Reminder: ${m[2]}`,risk:'write'})],
 [/what('s| is) the weather|weather/i,{action:'info.weather',label:'Get weather',risk:'read'}],
 [/call (.+)/i,(m)=>({action:'call.prepare',label:`Prepare call to ${m[1]}`,risk:'confirm'})],
 [/help|emergency/i,{action:'safety.help',label:'Show help options',risk:'read'}],
];
export function parseCommand(text){
 const t=(text||'').trim(); if(!t) return {action:'none',label:'No transcript',risk:'read',transcript:t};
 for(const [re,out] of RULES){const m=t.match(re); if(m){const c=typeof out==='function'?out(m):{...out}; return {...c,transcript:t,needsConfirmation:c.risk!=='read'};}}
 return {action:'lille.ask',label:`Ask Lille: ${t}`,risk:'read',transcript:t,needsConfirmation:false};
}
