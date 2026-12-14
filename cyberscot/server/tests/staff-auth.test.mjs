import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handleStaff, sha, isGlowEmail } from '../staff-auth.mjs';
import { D1 } from './d1-local.mjs';
async function setup() {
 const DB=new D1();
 DB.db.exec("PRAGMA foreign_keys=ON; CREATE TABLE pupil_progress(code_hash TEXT PRIMARY KEY,data TEXT,version INTEGER,updated_at TEXT); INSERT INTO pupil_progress VALUES('legacy','{}',8,'before');");
 for(const name of ['0001_teacher_foundation.sql','0002_staff_auth.sql']) DB.db.exec(readFileSync(new URL(`../migrations/${name}`,import.meta.url),'utf8'));
 const email='teacher@example.org';
 await DB.prepare('INSERT INTO staff_allowlist VALUES(?,?,?,NULL)').bind(await sha(email),'test','now').run();
 const env={DB,RESEND_API_KEY:'test-only',STAFF_AUTH_ENABLED:'true'},outbox=[];
 let now=2000000000;
 const send=async(_,message)=>{outbox.push(message);return {accepted:true,id:'test'};};
 async function call(path,body={},token='',extra={}) {
   const method=path==='/staff/me'?'GET':'POST';
   const headers={'Content-Type':'application/json',Origin:'https://cybercloud9.com',Authorization:`Bearer ${token}`,...extra};
   const response=await handleStaff(new Request(`https://api.example.org${path}`,{method,headers,...(method==='POST'?{body:JSON.stringify(body)}:{})}),env,{now,send});
   return {status:response.status,body:await response.json()};
 }
 return {env,outbox,call,email,advance:s=>{now+=s;},DB};
}
const password='A unique long test passphrase 123';
test('Glow eligibility matches exact domains, not names or lookalike suffixes',()=>{
 for(const domain of ['glow.sch.uk','glow.ac.uk','glow.gov.uk','glowmail.org.uk','glow.ea.glasgow.sch.uk','glow.orkneyschools.org.uk'])
  assert.equal(isGlowEmail(` Person@${domain.toUpperCase()} `),true);
 for(const email of ['glow@example.org','a@glow.sch.uk.evil.org','a@fakeglow.sch.uk','a@sub.glow.sch.uk','a@@glow.sch.uk','a@northlan.org.uk','@glow.sch.uk'])
  assert.equal(isGlowEmail(email),false);
});
test('new Glow mailbox registers without approval, still verifies, and revocation persists',async()=>{
 const t=await setup();t.email='new.user@glow.sch.uk';
 await register(t);
 const login=await t.call('/staff/login',{email:t.email,password});
 assert.equal(login.status,200);
 assert.deepEqual((await t.call('/staff/me',{},login.body.token)).body.schools,[]);
 t.DB.db.exec("UPDATE staff_allowlist SET revoked_at='now'");
 assert.equal((await t.call('/staff/me',{},login.body.token)).status,401);
 const before=t.outbox.length;t.advance(901);
 await t.call('/staff/register',{email:t.email});
 assert.equal(t.outbox.length,before);
 // Even a revoked mailbox with no account must not be re-enabled by self-registration.
 const blocked='blocked@glow.sch.uk';
 await t.DB.prepare('INSERT INTO staff_allowlist VALUES(?,?,?,?)').bind(await sha(blocked),'test','now','now').run();
 await t.call('/staff/register',{email:blocked});
 assert.equal(t.outbox.length,before);
});
async function register(t) {
 assert.equal((await t.call('/staff/register',{email:t.email})).status,202);
 assert.equal((await t.call('/staff/complete',{token:t.outbox.at(-1).token,password})).status,200);
}
test('verification gates creation; links expire and cannot be reused; no legacy pupil changes',async()=>{
 const t=await setup();
 await t.call('/staff/register',{email:t.email});
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_accounts').get().n,0);
 const first=t.outbox[0].token;
 t.advance(1801);
 assert.equal((await t.call('/staff/complete',{token:first,password})).status,400);
 await t.call('/staff/register',{email:t.email});
 const current=t.outbox.at(-1).token;
 assert.equal((await t.call('/staff/complete',{token:current,password})).status,200);
 assert.equal((await t.call('/staff/complete',{token:current,password})).status,400);
 assert.equal(t.DB.db.prepare('SELECT version FROM pupil_progress').get().version,8);
 const login=await t.call('/staff/login',{email:t.email,password});
 assert.equal(login.status,200);
 assert.deepEqual((await t.call('/staff/me',{},login.body.token)).body.schools,[]);
 assert.equal((await t.call('/staff/login',{email:t.email,password:'wrong'})).status,401);
});
test('reset revokes sessions and older reset links; logout and allowlist revocation deny access',async()=>{
 const t=await setup();await register(t);t.advance(901);
 const old=(await t.call('/staff/login',{email:t.email,password})).body.token;
 await t.call('/staff/reset-request',{email:t.email});const first=t.outbox.at(-1).token;
 t.advance(61);await t.call('/staff/reset-request',{email:t.email});const second=t.outbox.at(-1).token;
 const updated='Another unique long passphrase 456';
 assert.equal((await t.call('/staff/complete',{token:first,password:updated})).status,200);
 assert.equal((await t.call('/staff/me',{},old)).status,401);
 assert.equal((await t.call('/staff/complete',{token:second,password})).status,400);
 t.advance(901);
 const current=(await t.call('/staff/login',{email:t.email,password:updated})).body.token;
 assert.equal((await t.call('/staff/me',{},current)).status,200);
 await t.call('/staff/logout',{},current);
 assert.equal((await t.call('/staff/me',{},current)).status,401);
 const next=(await t.call('/staff/login',{email:t.email,password:updated})).body.token;
 t.DB.db.exec("UPDATE staff_allowlist SET revoked_at='now'");
 assert.equal((await t.call('/staff/me',{},next)).status,401);
});
test('generic registration response, origin guard, rate limits and feature switch',async()=>{
 const t=await setup();
 const known=await t.call('/staff/register',{email:t.email});
 const unknown=await t.call('/staff/register',{email:'unknown@example.org'});
 assert.deepEqual(known,unknown);assert.equal(t.outbox.length,1);
 assert.equal((await t.call('/staff/login',{email:t.email,password},'',{Origin:'https://evil.example'})).status,403);
 for(let i=0;i<5;i++) await t.call('/staff/login',{email:'unknown@example.org',password:'bad'});
 assert.equal((await t.call('/staff/login',{email:'unknown@example.org',password:'bad'})).status,429);
 t.env.STAFF_AUTH_ENABLED='false';assert.equal((await t.call('/staff/register',{email:t.email})).status,503);
});
test('concurrent redemption permits only one account write',async()=>{
 const t=await setup();await t.call('/staff/register',{email:t.email});
 const body={token:t.outbox[0].token,password};
 const results=await Promise.all([t.call('/staff/complete',body),t.call('/staff/complete',body)]);
 assert.deepEqual(results.map(x=>x.status).sort(),[200,400]);
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_accounts').get().n,1);
});
test('provider failure removes undeliverable token and does not claim success',async()=>{
 const t=await setup();
 const response=await handleStaff(new Request('https://api.example.org/staff/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:t.email})}),t.env,
 {now:2000000000,send:async()=>{throw new Error('synthetic failure');}});
 assert.equal(response.status,503);
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_tokens').get().n,0);
});
