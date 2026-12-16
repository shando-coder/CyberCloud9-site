// Recovered from owner-supplied pilot v0.1 source. Preserve existing pupil contract.
const ALLOWED_ORIGINS = new Set(['https://cybercloud9.com','https://www.cybercloud9.com']);
const DEFAULT_MAX_RECORDS = 1000;
function maxRecords(env) { const value=Number(env.PUPIL_CAPACITY); return Number.isSafeInteger(value)&&value>=100&&value<=10000?value:DEFAULT_MAX_RECORDS; }
const MAX_BYTES = 128 * 1024;
const CODE_PATTERN = /^CS-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/;
async function hash(value) {
 const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
}
function newCode() {
 const hex=Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
 return `CS-${hex.slice(0,4)}-${hex.slice(4,8)}-${hex.slice(8)}`;
}
async function initialise(db) {
 await db.prepare(`CREATE TABLE IF NOT EXISTS pupil_progress (
 code_hash TEXT PRIMARY KEY,data TEXT NOT NULL DEFAULT '{}',version INTEGER NOT NULL DEFAULT 0,updated_at TEXT NOT NULL)`).run();
}
async function readJSON(request) {
 if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) throw new Error('JSON_REQUIRED');
 if(!request.body) throw new Error('INVALID_JSON');
 const reader=request.body.getReader(),chunks=[];let length=0;
 while(true) {
  const {value,done}=await reader.read();if(done) break;length+=value.byteLength;
  if(length>MAX_BYTES){await reader.cancel();throw new Error('TOO_LARGE');}chunks.push(value);
 }
 const bytes=new Uint8Array(length);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 try{return JSON.parse(new TextDecoder().decode(bytes));}catch{throw new Error('INVALID_JSON');}
}
export default {
 async fetch(request,env) {
  const origin=request.headers.get('Origin');
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  if(origin&&ALLOWED_ORIGINS.has(origin)) Object.assign(headers,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, PUT, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type'});
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
  if(origin&&!ALLOWED_ORIGINS.has(origin))return reply({error:'Origin not allowed'},403);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  const path=new URL(request.url).pathname,token=request.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1]||'';
  try {
   if(!env.DB)return reply({error:'DB database binding is missing'},503);
   if(request.method==='GET'&&(path==='/'||path==='/health')){
    await env.DB.prepare('SELECT 1').first();return reply({ok:true,service:'CyberScot progress API',version:'0.1',databaseConnected:true});
   }
   if(request.method==='POST'&&path==='/admin/create'){
    if(!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<32)return reply({error:'Admin secret is not configured'},503);
    if(await hash(token)!==await hash(env.ADMIN_TOKEN))return reply({error:'Unauthorised'},401);
    await initialise(env.DB);const code=newCode(),codeHash=await hash(code),updatedAt=new Date().toISOString();
    const result=await env.DB.prepare(`INSERT INTO pupil_progress(code_hash,data,version,updated_at)
     SELECT ?, '{}',0,? WHERE (SELECT COUNT(*) FROM pupil_progress) < ?`).bind(codeHash,updatedAt,maxRecords(env)).run();
    if(result.meta.changes!==1)return reply({error:'Pilot record limit reached'},409);
    return reply({code,version:0,updatedAt},201);
   }
   if(path!=='/progress')return reply({error:'Not found'},404);
   if(!['GET','PUT'].includes(request.method))return reply({error:'Method not allowed'},405);
   const code=token.trim().toUpperCase();
   if(!CODE_PATTERN.test(code))return reply({error:'Valid pupil code required'},401);
   await initialise(env.DB);const codeHash=await hash(code);
   if(request.method==='GET'){
    const row=await env.DB.prepare('SELECT data,version,updated_at FROM pupil_progress WHERE code_hash=?').bind(codeHash).first();
    if(!row)return reply({error:'Pupil code not recognised'},401);
    return reply({data:JSON.parse(row.data),version:row.version,updatedAt:row.updated_at});
   }
   const body=await readJSON(request);
   if(!body||!Number.isSafeInteger(body.version)||body.version<0||!body.data||typeof body.data!=='object'||Array.isArray(body.data))return reply({error:'Expected data object and version number'},400);
   const updatedAt=new Date().toISOString();
   const result=await env.DB.prepare(`UPDATE pupil_progress SET data=?,version=version+1,updated_at=? WHERE code_hash=? AND version=?`)
    .bind(JSON.stringify(body.data),updatedAt,codeHash,body.version).run();
   if(result.meta.changes!==1){
    const existing=await env.DB.prepare('SELECT version FROM pupil_progress WHERE code_hash=?').bind(codeHash).first();
    if(!existing)return reply({error:'Pupil code not recognised'},401);
    return reply({error:'Newer progress exists. Reload before saving.',version:existing.version},409);
   }
   return reply({ok:true,version:body.version+1,updatedAt});
  }catch(error){
   const known={JSON_REQUIRED:[415,'Send application/json'],INVALID_JSON:[400,'Invalid JSON'],TOO_LARGE:[413,'Record exceeds the size limit']}[error.message];
   if(known)return reply({error:known[1]},known[0]);
   return reply({error:'Service temporarily unavailable'},503);
  }
 }
};
