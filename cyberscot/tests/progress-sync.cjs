// Run with PUPIL_TEST_CODE and LIVE_PROGRESS_TEST=1 only against an allocated test record.
const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const code=process.env.PUPIL_TEST_CODE||'CS-0000-0000-0001';
const live=process.env.LIVE_PROGRESS_TEST==='1';
const endpoint='https://cyberscot-progress-api.iain-shand.workers.dev/progress';
let database={data:{connectionTest:'preserve unrelated data'},version:1},offline=false;
const clone=x=>JSON.parse(JSON.stringify(x));
async function transport(url,opts={}){
 if(offline)throw Error('offline');
 if(live)return fetch(url,opts);
 if(opts.headers.Authorization!=='Bearer '+code)return new Response('{}',{status:401});
 if(opts.method==='PUT'){
  const body=JSON.parse(opts.body);
  if(body.version!==database.version)return new Response('{}',{status:409});
  database={data:body.data,version:database.version+1,updatedAt:new Date().toISOString()};
 }
 return Response.json(database);
}
async function api(method='GET',body){const r=await transport(endpoint,{method,headers:{Authorization:'Bearer '+code,'Content-Type':'application/json',Origin:'https://cybercloud9.com'},...(body?{body:JSON.stringify(body)}:{})});assert(r.ok);return r.json();}
async function boot(kind,storage={}){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const original=read(kind==='ready'?'ready/index.html':'demo/index.html');
 const dom=new JSDOM(original.replace(/<script[\s\S]*?<\/script>/g,''),{url:'https://cybercloud9.com/cyberscot/'+(kind==='ready'?'ready/':'demo/'),runScripts:'dangerously',virtualConsole:vc,beforeParse(w){w.scrollTo=()=>{};w.confirm=()=>true;w.fetch=transport;w.AbortSignal=AbortSignal;w.localStorage.setItem('cyberscot-active-code',code);Object.entries(storage).forEach(([k,v])=>w.localStorage.setItem(k,v));}});
 const w=dom.window,d=w.document;
 const files=kind==='ready'?['ready/missions.js','ready/harbour.js','ready/teaching.js','ready/exhibits.js','learning-support.js','pupil-entry.js','progress-sync.js','ready/ready.js']:['learning-support.js','pupil-entry.js','progress-sync.js'];
 files.forEach(f=>{const el=d.createElement('script');el.textContent=read(f);d.body.append(el);});
 if(kind==='inbox'){const el=d.createElement('script');el.textContent=original.match(/<script>'use strict';([\s\S]*?)<\/script>/)[1];d.body.append(el);}
 for(let i=0;i<300&&!d.querySelector(kind==='ready'?'#join':'#candidate');i++)await new Promise(r=>setTimeout(r,50));
 assert.deepEqual(errors,[]);assert(d.querySelector(kind==='ready'?'#join':'#candidate'),'Page opened');
 const cloud=w.eval('cloud');
 return {w,d,cloud,input(selector,value){const el=d.querySelector(selector);assert(el,selector);if(el.type==='radio'||el.type==='checkbox')el.checked=value;else el.value=value;el.dispatchEvent(new w.Event('change',{bubbles:true}));el.dispatchEvent(new w.Event('input',{bubbles:true}));},async flush(){clearTimeout(cloud.timer);await cloud.flush();},snapshot(){return Object.fromEntries(Array.from({length:w.localStorage.length},(_,i)=>{const k=w.localStorage.key(i);return[k,w.localStorage.getItem(k)];}));},close(){clearTimeout(cloud.timer);w.close();}};
}
(async()=>{
 const original=await api(),sessions=[];let expectedData;
 try{
  // Start with two independent storage jars, as on two devices.
  const a=await boot('ready'),b=await boot('ready');sessions.push(a,b);
  for(const x of [a,b]){x.w.location.hash='#vault';x.w.dispatchEvent(new x.w.Event('hashchange'));}
  a.input('input[data-q="0"][value="0"]',true);await a.flush();assert.match(a.cloud.label.textContent,/Saved online/);
  expectedData=(await api()).data;assert.equal(expectedData.connectionTest,original.data.connectionTest);
  b.input('input[data-q="0"][value="1"]',true);await b.flush();assert.equal(b.cloud.conflict,true);assert.deepEqual((await api()).data,expectedData);
  // Reloading a conflicted browser must not turn the stale draft into a valid save.
  const conflicted=await boot('ready',b.snapshot());sessions.push(conflicted);assert.equal(conflicted.cloud.conflict,true);await conflicted.flush();assert.deepEqual((await api()).data,expectedData);
  await b.cloud.recover();assert.equal(b.cloud.conflict,false);assert.equal(b.w.eval('state.vault[0].choices[0]'),0);
  const c=await boot('ready');sessions.push(c);assert.equal(c.w.eval('state.vault[0].choices[0]'),0);
  // Inbox uses a separate namespace and preserves Ready state and unrelated test data.
  const inbox=await boot('inbox');sessions.push(inbox);inbox.input('#classification','suspicious');await inbox.flush();assert.match(inbox.cloud.label.textContent,/Saved online/);
  expectedData=(await api()).data;assert.equal(expectedData.cyberscotV02.ready.vault[0].choices[0],0);
  const inbox2=await boot('inbox');sessions.push(inbox2);assert.equal(inbox2.d.querySelector('#classification').value,'suspicious');
  // Connection loss: leave pending work in browser storage, then retry after connection returns.
  offline=true;inbox2.input('#route','known');await inbox2.flush();assert(inbox2.cloud.pending);assert.match(inbox2.cloud.label.textContent,/Not saved online/);offline=false;await inbox2.flush();assert.equal(inbox2.cloud.pending,null);
  expectedData=(await api()).data;
  const inbox3=await boot('inbox');sessions.push(inbox3);assert.equal(inbox3.d.querySelector('#route').value,'known');
  console.log(JSON.stringify({mode:live?'LIVE API with independent browser storage':'mock API',readyRestore:'PASS',inboxRestore:'PASS',conflictingSaves:'PASS (409, no overwrite)',conflictAcrossReload:'PASS',offlineRetry:'PASS',unrelatedDataPreserved:'PASS',adminSecretUsed:false},null,2));
 }finally{
  offline=false;sessions.forEach(x=>x.close());
  // Restore only when the record is still the exact test state we last observed.
  const latest=await api();if(expectedData&&JSON.stringify(latest.data)===JSON.stringify(expectedData)){await api('PUT',{data:original.data,version:latest.version});console.log('Original test data restored; version advanced.');}
  else if(live)console.log('Record changed externally or test stopped early; original not automatically restored.');
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
