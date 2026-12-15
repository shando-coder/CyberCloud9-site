// Run with an installed Miniflare module path as argv[2], or install miniflare locally.
import { pathToFileURL, fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const {Miniflare,convertV4MiniflareOptions}=await import(process.argv[2] ? pathToFileURL(process.argv[2]).href : 'miniflare');
const root=fileURLToPath(new URL('../',import.meta.url));
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:"cyberscot-test",modules:['worker.mjs','pupil-api.mjs','staff-auth.mjs','email.mjs','passwords.mjs'].map(name=>({type:'ESModule',path:root+name,contents:readFileSync(root+name,'utf8')})),modulesRoot:root,
 compatibilityDate:'2026-12-13',compatibilityFlags:['nodejs_compat'],
 d1Databases:['DB'],bindings:{STAFF_AUTH_ENABLED:'true',RESEND_API_KEY:'synthetic-unused'}}]}));
try {
 const db=await mf.getD1Database('DB');
 await db.prepare("CREATE TABLE pupil_progress(code_hash TEXT PRIMARY KEY,data TEXT NOT NULL DEFAULT '{}',version INTEGER NOT NULL DEFAULT 0,updated_at TEXT NOT NULL)").run();
 for(const name of ['0001_teacher_foundation.sql','0002_staff_auth.sql','0003_staff_approval.sql']){
  const sql=readFileSync(root+'migrations/'+name,'utf8').replace(/--[^\n]*/g,'');
  for(const statement of sql.split(';').map(s=>s.trim()).filter(Boolean)) await db.prepare(statement).run();
 }
 const email='runtime@example.org',token='x'.repeat(43),hash=s=>createHash('sha256').update(s).digest('hex'),now=Math.floor(Date.now()/1000);
 await db.prepare('INSERT INTO staff_allowlist VALUES(?,?,?,NULL)').bind(hash(email),'synthetic','now').run();
 await db.prepare('INSERT INTO staff_tokens VALUES(?,?,?,?,?,?,NULL,?)').bind(hash(token),email,hash(email),'verify',null,now+1800,now).run();
 const password='Runtime check long passphrase 123';
 const post=async(path,body)=>mf.dispatchFetch('https://api.example.org'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 let response=await post('/staff/complete',{token,password});
 assert.equal(response.status,200,await response.text());
 response=await post('/staff/login',{email,password});
 const data=await response.json();assert.equal(response.status,200,JSON.stringify(data));
 response=await mf.dispatchFetch('https://api.example.org/staff/me',{headers:{Authorization:`Bearer ${data.token}`}});
 assert.equal(response.status,200);assert.deepEqual((await response.json()).schools,[]);
 assert.equal((await post('/staff/complete',{token,password})).status,400);
 console.log('Cloudflare local runtime: migrations, scrypt, verification, login, session and replay checks PASS. No live network/email requests.');
}finally{await mf.dispose();}
