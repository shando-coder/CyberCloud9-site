import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handleStaff, sha, isEducationEmail, createApprovalReviewToken } from '../staff-auth.mjs';
import { runScheduled } from '../worker.mjs';
import { D1 } from './d1-local.mjs';
async function setup() {
 const DB=new D1();
 DB.db.exec("PRAGMA foreign_keys=ON; CREATE TABLE pupil_progress(code_hash TEXT PRIMARY KEY,data TEXT,version INTEGER,updated_at TEXT); INSERT INTO pupil_progress VALUES('legacy','{}',8,'before');");
 for(const name of ['0001_teacher_foundation.sql','0002_staff_auth.sql','0003_staff_approval.sql']) DB.db.exec(readFileSync(new URL(`../migrations/${name}`,import.meta.url),'utf8'));
 const email='teacher@example.org';
 await DB.prepare('INSERT INTO staff_allowlist VALUES(?,?,?,NULL)').bind(await sha(email),'test','now').run();
 const env={DB,RESEND_API_KEY:'test-only',ADMIN_TOKEN:'test-admin-secret-with-more-than-thirty-two-characters',STAFF_AUTH_ENABLED:'true'},outbox=[];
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
test('Education eligibility accepts school and college suffixes and existing exact Glow domains',()=>{
 for(const domain of ['glow.sch.uk','glow.ac.uk','glow.gov.uk','glowmail.org.uk','glow.ea.glasgow.sch.uk','glow.orkneyschools.org.uk','ea365.n-ayrshire.sch.uk','college.ac.uk','sub.school.sch.uk','fakeglow.sch.uk','sub.glow.sch.uk'])
  assert.equal(isEducationEmail(` Person@${domain.toUpperCase()} `),true);
 for(const email of ['glow@example.org','a@glow.sch.uk.evil.org','a@evilac.uk','a@ac.uk','a@sch.uk','a@school.sch.uk.evil.org','a@.sch.uk','a@bad..ac.uk','a@-bad.ac.uk','a@hotmail.com','a@@glow.sch.uk','a@northlan.org.uk','@glow.sch.uk'])
  assert.equal(isEducationEmail(email),false);
});
test('unknown Glow and pupil domains do not confer eligibility; explicit request is pending',async()=>{
 const t=await setup(),email='new.pupil@school.sch.uk';
 assert.equal((await t.call('/staff/register',{email})).status,202);
 assert.equal(t.outbox.length,0);
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_allowlist').get().n,1);
 assert.equal((await t.call('/staff/request-approval',{email,schoolName:'Example school',confirmStaff:true})).status,202);
 assert.equal(t.DB.db.prepare('SELECT status FROM staff_approval_requests').get().status,'pending');
 assert.equal(t.outbox.length,0);
 assert.equal((await t.call('/staff/login',{email,password})).status,401);
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_accounts').get().n,0);
});
test('previous domain-only grant and outstanding token cannot confer eligibility',async()=>{
 const t=await setup(),email='previous@glow.sch.uk',token='x'.repeat(43),hash=await sha(email);
 await t.DB.prepare('INSERT INTO staff_allowlist VALUES(?,?,?,NULL)').bind(hash,'glow-domain-self-registration','now').run();
 await t.DB.prepare("INSERT INTO staff_tokens(token_hash,email,email_hash,purpose,expires_at,created_at) VALUES(?,?,?,'verify',?,?)").bind(await sha(token),email,hash,2000001800,2000000000).run();
 assert.equal((await t.call('/staff/complete',{token,password})).status,400);
 await t.call('/staff/register',{email});
 assert.equal(t.outbox.length,0);
 t.DB.db.exec(readFileSync(new URL('../migrations/0003_staff_approval.sql',import.meta.url),'utf8'));
 assert.ok(t.DB.db.prepare('SELECT revoked_at FROM staff_allowlist WHERE email_hash=?').get(hash).revoked_at);
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_tokens').get().n,0);
 assert.equal(t.DB.db.prepare('SELECT version FROM pupil_progress').get().version,8);
});
test('manually approved unknown staff still verify email before account creation',async()=>{
 const t=await setup(); t.email='new.teacher@college.ac.uk';
 await t.call('/staff/request-approval',{email:t.email,schoolName:'Example school',confirmStaff:true});
 await t.DB.prepare('INSERT INTO staff_allowlist VALUES(?,?,?,NULL)').bind(await sha(t.email),'administrator-approved','now').run();
 await register(t);
 assert.equal((await t.call('/staff/login',{email:t.email,password})).status,200);
});
async function schoolAdmin(t){
 await register(t);t.advance(901);
 const session=(await t.call('/staff/login',{email:t.email,password})).body.token;
 const id=t.DB.db.prepare('SELECT id FROM staff_accounts WHERE email=?').get(t.email).id;
 t.DB.db.exec("INSERT INTO schools(id,name,status,created_at) VALUES('a','School A','active','now'),('b','School B','active','now')");
 await t.DB.prepare("INSERT INTO school_staff(school_id,staff_id,role,granted_at) VALUES('a',?,'school_admin','now')").bind(id).run();
 return session;
}
test('only authorised school administrators can invite; redemption assigns teacher to correct school once',async()=>{
 const t=await setup(),session=await schoolAdmin(t),email='invited@school.sch.uk';
 const body={email,schoolId:'a',confirmStaff:true};
 assert.equal((await t.call('/staff/invite',body)).status,401);
 assert.equal((await t.call('/staff/invite',{...body,schoolId:'b'},session)).status,403);
 assert.equal((await t.call('/staff/invite',body,session)).status,202);
 assert.equal(t.outbox.at(-1).invitation,true);
 const token=t.outbox.at(-1).token;
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_accounts').get().n,1);
 assert.equal((await t.call('/staff/complete',{token,password})).status,200);
 assert.equal((await t.call('/staff/complete',{token,password})).status,400);
 const login=await t.call('/staff/login',{email,password});
 assert.equal(login.status,200);
 const me=await t.call('/staff/me',{},login.body.token);
 assert.equal(me.body.schools.length,1);
 assert.equal(me.body.schools[0].id,'a');
 assert.equal(me.body.schools[0].role,'teacher');
 assert.equal((await t.call('/staff/invite',{email:'other@glow.sch.uk',schoolId:'a',confirmStaff:true},login.body.token)).status,403);
});
test('invitation expires and cannot be redeemed after inviter membership revoked',async()=>{
 const t=await setup(),session=await schoolAdmin(t);
 await t.call('/staff/invite',{email:'expired@glow.sch.uk',schoolId:'a',confirmStaff:true},session);
 const expired=t.outbox.at(-1).token;
 await t.call('/staff/invite',{email:'revoked@glow.sch.uk',schoolId:'a',confirmStaff:true},session);
 const revoked=t.outbox.at(-1).token;
 t.DB.db.exec("UPDATE school_staff SET revoked_at='now'");
 assert.equal((await t.call('/staff/complete',{token:revoked,password})).status,400);
 t.DB.db.exec("UPDATE school_staff SET revoked_at=NULL");
 t.advance(7*86400+1);
 assert.equal((await t.call('/staff/complete',{token:expired,password})).status,400);
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_accounts').get().n,1);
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

test('approval email link is read-only until the single batch confirmation is submitted',async()=>{
 const t=await setup(),email='new.teacher@college.ac.uk';
 await t.call('/staff/request-approval',{email,schoolName:'Example school',confirmStaff:true});
 const token=await createApprovalReviewToken(2000000000,2000003600,t.env.ADMIN_TOKEN);
 const url='https://api.example.org/staff/approval-review?token='+encodeURIComponent(token);
 const get=await handleStaff(new Request(url),t.env,{now:2000000001});
 assert.equal(get.status,200);
 const page=await get.text();
 assert.match(page,/new.teacher@college\\.ac\\.uk/);
 assert.match(page,/Approve all 1 requests/);
 assert.equal(t.DB.db.prepare('SELECT status FROM staff_approval_requests').get().status,'pending');
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_allowlist').get().n,1);
 const post=await handleStaff(new Request(url,{method:'POST',headers:{Origin:'https://api.example.org','Content-Type':'application/x-www-form-urlencoded'},body:'approve_all=yes'}),t.env,{now:2000000020});
 assert.equal(post.status,200);
 assert.match(await post.text(),/1 staff request\\(s\\) approved/);
 assert.equal(t.DB.db.prepare('SELECT status FROM staff_approval_requests').get().status,'approved');
 assert.equal(t.DB.db.prepare('SELECT source FROM staff_allowlist WHERE email_hash=?').get(await sha(email)).source,'administrator-approved');
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_accounts').get().n,0);
 assert.equal((await t.call('/staff/register',{email})).status,202);
 assert.equal(t.outbox.length,1);
 const replay=await handleStaff(new Request(url,{method:'POST',headers:{Origin:'https://api.example.org','Content-Type':'application/x-www-form-urlencoded'},body:'approve_all=yes'}),t.env,{now:2000000030});
 assert.match(await replay.text(),/No pending requests remain/);
 assert.equal(t.DB.db.prepare('SELECT count(*) n FROM staff_allowlist WHERE email_hash=?').get(await sha(email)).n,1);
});
test('approval review links expire, reject tampering, and only accept same-origin form actions',async()=>{
 const t=await setup(),cutoff=2000000000,urlBase='https://api.example.org/staff/approval-review?token=';
 const token=await createApprovalReviewToken(cutoff,cutoff+3600,t.env.ADMIN_TOKEN);
 const expired=await handleStaff(new Request(urlBase+encodeURIComponent(token)),t.env,{now:cutoff+3600});
 assert.equal(expired.status,410);
 const valid=await createApprovalReviewToken(cutoff,cutoff+3600,t.env.ADMIN_TOKEN);
 const tampered=valid.slice(0,-1)+(valid.endsWith('A')?'B':'A');
 const invalid=await handleStaff(new Request(urlBase+encodeURIComponent(tampered)),t.env,{now:cutoff+1});
 assert.equal(invalid.status,410);
 const cross=await handleStaff(new Request(urlBase+encodeURIComponent(valid),{method:'POST',headers:{Origin:'https://cybercloud9.com','Content-Type':'application/x-www-form-urlencoded'},body:'approve_all=yes'}),t.env,{now:cutoff+1});
 assert.equal(cross.status,403);
});
test('daily digest runs at 9am London time and rolls post-midnight requests to the following morning',async()=>{
 const t=await setup(),sent=[];
 const stamp=value=>Math.floor(Date.parse(value)/1000);
 const before='before@school.sch.uk',after='after@college.ac.uk';
 await t.DB.prepare('INSERT INTO staff_approval_requests(email_hash,email,school_name,requested_at) VALUES(?,?,?,?)')
  .bind(await sha(before),before,'School Before Midnight',stamp('2026-07-09T22:59:00Z')).run();
 await t.DB.prepare('INSERT INTO staff_approval_requests(email_hash,email,school_name,requested_at) VALUES(?,?,?,?)')
  .bind(await sha(after),after,'College After Midnight',stamp('2026-07-09T23:01:00Z')).run();
 t.env.APPROVAL_REVIEW_EMAIL='iain_shand@hotmail.com';
 const send=async(_env,message)=>{sent.push(message);return {accepted:true,id:'test'};};
 await runScheduled({scheduledTime:Date.parse('2026-07-10T07:00:00Z')},t.env,{send});
 assert.equal(sent.length,0);
 await runScheduled({scheduledTime:Date.parse('2026-07-10T08:00:00Z')},t.env,{send});
 assert.equal(sent.length,1);
 assert.equal(sent[0].date,'2026-07-10');
 assert.equal(sent[0].count,1);
 await runScheduled({scheduledTime:Date.parse('2026-07-10T08:00:00Z')},t.env,{send});
 assert.equal(sent.length,1);
 await t.DB.prepare(\"UPDATE staff_approval_requests SET status='approved' WHERE email_hash=?\").bind(await sha(before)).run();
 await runScheduled({scheduledTime:Date.parse('2026-07-11T08:00:00Z')},t.env,{send});
 assert.equal(sent.length,2);
 assert.equal(sent[1].date,'2026-07-11');
 assert.equal(sent[1].count,1);
});
