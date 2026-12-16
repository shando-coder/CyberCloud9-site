// Run with an installed Miniflare module path as argv[2], or install miniflare locally.
import { pathToFileURL, fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const {Miniflare,convertV4MiniflareOptions}=await import(process.argv[2] ? pathToFileURL(process.argv[2]).href : 'miniflare');
const root=fileURLToPath(new URL('../',import.meta.url));
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:"cyberscot-test",modules:['worker.mjs','pupil-api.mjs','staff-auth.mjs','dashboard.mjs','email.mjs','passwords.mjs'].map(name=>({type:'ESModule',path:root+name,contents:readFileSync(root+name,'utf8')})),modulesRoot:root,
 compatibilityDate:'2026-12-13',compatibilityFlags:['nodejs_compat'],
 d1Databases:['DB'],bindings:{STAFF_AUTH_ENABLED:'true',RESEND_API_KEY:'synthetic-unused',ADMIN_TOKEN:'synthetic-admin-token-'.repeat(4)}}]}));
try {
 const db=await mf.getD1Database('DB');
 await db.prepare("CREATE TABLE pupil_progress(code_hash TEXT PRIMARY KEY,data TEXT NOT NULL DEFAULT '{}',version INTEGER NOT NULL DEFAULT 0,updated_at TEXT NOT NULL)").run();
 for(const name of ['0001_teacher_foundation.sql','0002_staff_auth.sql','0003_staff_approval.sql','0004-teacher-dashboard.sql']){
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
 const staffHeaders={Authorization:'Bearer '+data.token,Origin:'https://cybercloud9.com'};
 response=await mf.dispatchFetch('https://api.example.org/staff/demo/setup',{method:'POST',headers:{...staffHeaders,'Content-Type':'application/json'},body:'{}'});
 assert.equal(response.status,201);const demo=await response.json();
 response=await mf.dispatchFetch('https://api.example.org/staff/dashboard?schoolId='+encodeURIComponent(demo.school.id),{headers:staffHeaders});
 assert.equal(response.status,200);let dash=await response.json();assert.equal(dash.summary.registeredPupils,4);assert.equal(dash.summary.started,3);assert.equal(dash.summary.completed,1);
 response=await mf.dispatchFetch('https://api.example.org/staff/dashboard?schoolId=another-school',{headers:staffHeaders});assert.equal(response.status,403,'school isolation');
 const code=demo.sampleCodes[0].code,full=Object.fromEntries(['community','vault','footprint','inbox'].map(id=>[id,Array.from({length:4},()=>({choices:[0],attempts:1,passed:true}))]));
 response=await mf.dispatchFetch('https://api.example.org/progress',{headers:{Authorization:'Bearer '+code,Origin:'https://cybercloud9.com'}});assert.equal(response.status,200);const current=await response.json();
 response=await mf.dispatchFetch('https://api.example.org/progress',{method:'PUT',headers:{Authorization:'Bearer '+code,Origin:'https://cybercloud9.com','Content-Type':'application/json'},body:JSON.stringify({version:current.version,data:full})});assert.equal(response.status,200,await response.text());
 response=await mf.dispatchFetch('https://api.example.org/staff/dashboard?schoolId='+encodeURIComponent(demo.school.id),{headers:staffHeaders});dash=await response.json();assert.equal(dash.summary.completed,2,'saved pupil progress updates dashboard');
 const created=await mf.dispatchFetch('https://api.example.org/staff/classes',{method:'POST',headers:{...staffHeaders,'Content-Type':'application/json'},body:JSON.stringify({schoolId:demo.school.id,name:'S1 test class'})});assert.equal(created.status,201);const newClass=await created.json();
 const generated=await mf.dispatchFetch('https://api.example.org/staff/pupils/generate',{method:'POST',headers:{...staffHeaders,'Content-Type':'application/json'},body:JSON.stringify({schoolId:demo.school.id,classId:newClass.id,count:2})});assert.equal(generated.status,201);const generatedCodes=await generated.json();assert.equal(generatedCodes.codes.length,2);
 const slips=await mf.dispatchFetch('https://api.example.org/staff/slips?schoolId='+encodeURIComponent(demo.school.id)+'&classId='+encodeURIComponent(newClass.id),{headers:staffHeaders});assert.equal(slips.status,200);assert.equal((await slips.json()).slips[0].code,generatedCodes.codes[0].code);
 console.log('Cloudflare local runtime: migrations, staff auth, tenant isolation, demo data, class creation and pupil save reflected in dashboard PASS. No live email requests.');
}finally{await mf.dispose();}
