import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.mjs';
import {D1} from './d1-local.mjs';
const admin='synthetic-admin-token-at-least-32-characters';
async function call(env,path,method='GET',body,token='') {
 return worker.fetch(new Request('https://api.example.org'+path,{method,headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},...(body?{body:JSON.stringify(body)}:{})}),env);
}
test('existing pupil API keeps atomic conflicts, normalised codes and configurable 1,000 record boundary',async()=>{
 const env={DB:new D1(),ADMIN_TOKEN:admin,PUPIL_CAPACITY:1000};
 assert.equal((await call(env,'/admin/create','POST')).status,401);
 const created=await call(env,'/admin/create','POST',null,admin);assert.equal(created.status,201);
 const {code}=await created.json();
 const restore=await (await call(env,'/progress','GET',null,code.toLowerCase())).json();
 assert.equal(restore.version,0);
 const results=await Promise.all([
  call(env,'/progress','PUT',{data:{device:'one'},version:0},code),
  call(env,'/progress','PUT',{data:{device:'two'},version:0},code)
 ]);
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 const saved=await (await call(env,'/progress','GET',null,code)).json();assert.equal(saved.version,1);
 for(let i=1;i<1000;i++)env.DB.db.prepare("INSERT INTO pupil_progress VALUES(?,'{}',0,'test')").run('synthetic-'+i);
 assert.equal((await call(env,'/admin/create','POST',null,admin)).status,409);
 assert.equal((await call(env,'/progress','GET',null,code)).status,200);
 assert.equal((await call(env,'/progress','PUT',{data:{atCapacity:true},version:1},code)).status,200);
 assert.equal((await call(env,'/staff/login','POST',{email:'teacher@example.org',password:'test'})).status,503);
 assert.equal((await call(env,'/progress','PUT',{data:[],version:2},code)).status,400);
 assert.equal((await call(env,'/progress','GET',null,'CS-0000-0000-0000')).status,401);
});
