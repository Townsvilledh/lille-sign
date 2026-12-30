import test from 'node:test';import assert from 'node:assert';import {parseCommand} from '../src/commands.mjs';
test('wallet read',()=>assert.equal(parseCommand('open my wallet').action,'wallet.balance'));
test('send needs confirmation',()=>{const c=parseCommand('send 5 dollars to Ameachi');assert.equal(c.needsConfirmation,true);assert.equal(c.amount,'5')});
test('fallback asks Lille',()=>assert.equal(parseCommand('tell me a story').action,'lille.ask'));
test('live transcript shape needs confirmation',()=>{const c=parseCommand('I opened my wallet and sent $5 to Ameschi.');assert.equal(c.action,'wallet.send.prepare');assert.equal(c.needsConfirmation,true);assert.equal(c.amount,'5')});
