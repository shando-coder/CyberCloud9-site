// CyberScot v0.4-test.4 production Worker. Generated from cyberscot/server modules.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
// OWASP scrypt option: N=2^14,r=8,p=5 (~16 MiB). Benchmark in Workers before release.
const options = { N: 16384, r: 8, p: 5, maxmem: 32 * 1024 * 1024 };
export function validPassword(value) {
  return typeof value === 'string' && [...value].length >= 15 && [...value].length <= 128;
}
export function hashPassword(password) {
  if (!validPassword(password)) throw new Error('PASSWORD_POLICY');
  const salt = randomBytes(16).toString('hex');
  return `scrypt-v1$${salt}$${scryptSync(password, salt, 32, options).toString('hex')}`;
}
export function verifyPassword(password, encoded) {
  if (typeof password !== 'string' || [...password].length > 128) return false;
  const match = /^scrypt-v1\$([a-f0-9]{32})\$([a-f0-9]{64})$/.exec(encoded || '');
  const salt = match?.[1] || '0'.repeat(32);
  const actual = scryptSync(password, salt, 32, options);
  return timingSafeEqual(actual, Buffer.from(match?.[2] || '0'.repeat(64), 'hex')) && !!match;
}

// Server-only adapter. Do not import this module in browser code.
const FROM = 'CyberScot <no-reply@notifications.cybercloud9.com>';
const ORIGIN = 'https://cybercloud9.com';
const PATH = '/cyberscot/teacher-account.html';
const SUBJECTS = {
  verify: 'Verify your CyberScot teacher email',
  reset: 'Reset your CyberScot password'
};

async function sendAccountEmail(env, { email, purpose, token, requestId, invitation = false }, fetcher = fetch) {
  if (!env.RESEND_API_KEY) throw new Error('EMAIL_NOT_CONFIGURED');
  if ((invitation && purpose !== 'verify') || !Object.hasOwn(SUBJECTS, purpose) ||
      typeof email !== 'string' || email.length > 254 ||
      !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
      typeof token !== 'string' || !/^[A-Za-z0-9_-]{43,128}$/.test(token) ||
      typeof requestId !== 'string' || !/^[A-Za-z0-9_-]{16,128}$/.test(requestId)) {
    throw new Error('INVALID_EMAIL_REQUEST');
  }
  const url = new URL(PATH, ORIGIN);
  // Fragment keeps bearer tokens out of web server request URLs/referrer headers.
  url.hash = new URLSearchParams({ purpose, token }).toString();
  const action = purpose === 'verify' ? 'verify your email address' : 'reset your password';
  const text = `Use this link to ${action} for CyberScot:\n\n${url.href}\n\n` +
    `The link expires in ${invitation ? 'seven days' : '30 minutes'} and can be used once.\n\n` +
    'If you did not request this, ignore this email. Do not share this link.\n\nCyberScot';
  let response;
  try {
    response = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      // Manual mode is supported at our compatibility date and never follows redirects.
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `cyberscot-${purpose}-${requestId}`
      },
      body: JSON.stringify({ from: FROM, to: [email.trim().toLowerCase()], subject: invitation ? 'You have been invited to CyberScot' : SUBJECTS[purpose], text })
    });
  } catch {
    // Never bubble up request URLs, provider bodies, email addresses or secrets.
    throw new Error('EMAIL_UNAVAILABLE');
  }
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(response.status === 429 ? 'EMAIL_RATE_LIMITED' : 'EMAIL_UNAVAILABLE');
  }
  let result;
  try { result = await response.json(); } catch { throw new Error('EMAIL_UNAVAILABLE'); }
  if (typeof result.id !== 'string' || !result.id) throw new Error('EMAIL_UNAVAILABLE');
  return { accepted: true, id: result.id }; // Accepted by provider, not proof of delivery.
}

const ORIGINS = new Set(['https://cybercloud9.com','https://www.cybercloud9.com']);
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
// Educational domains identify eligible request addresses, NOT staff roles.
const GLOW_DOMAINS = new Set(['glow.sch.uk','glow.ac.uk','glow.gov.uk',
  'glowmail.org.uk','glow.ea.glasgow.sch.uk','glow.orkneyschools.org.uk']);
export function isEducationEmail(value) {
  if (typeof value !== 'string') return false;
  const email=value.trim().toLowerCase();
  if(email.length>254 || !EMAIL.test(email)) return false;
  const domain=email.split('@')[1];
  const validLabels=domain.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
  return validLabels && (GLOW_DOMAINS.has(domain) || domain.endsWith('.ac.uk') || domain.endsWith('.sch.uk'));
}
const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const GENERIC = { message: 'If this email is eligible, a link will arrive shortly. Check your junk folder too.' };
const randomToken = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
};
export async function sha(value) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))), x=>x.toString(16).padStart(2,'0')).join('');
}
async function jsonBody(request) {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) throw new Error('BAD_REQUEST');
  if (!request.body) throw new Error('BAD_REQUEST');
  const reader = request.body.getReader();
  const decoder = new TextDecoder(); let result = ''; let count = 0;
  for (;;) {
    const {value,done} = await reader.read(); if (done) break;
    count += value.byteLength;
    if (count > 4096) { await reader.cancel(); throw new Error('BAD_REQUEST'); }
    result += decoder.decode(value,{stream:true});
  }
  result += decoder.decode();
  try { const body=JSON.parse(result); if (!body || Array.isArray(body) || typeof body!=='object') throw 0; return body; }
  catch { throw new Error('BAD_REQUEST'); }
}
async function limited(db,key,limit,seconds,now) {
  const bucket=Math.floor(now/seconds);
  const result=await db.prepare(`INSERT INTO staff_rate_limits(key,count,expires_at) VALUES(?,1,?)
    ON CONFLICT(key) DO UPDATE SET count=count+1 WHERE count < ? RETURNING count`)
    .bind(await sha(`${key}:${bucket}`),(bucket+1)*seconds,limit).first();
  return !result;
}
async function eligible(db,emailHash) {
  return !!await db.prepare('SELECT email_hash FROM staff_allowlist WHERE email_hash=? AND revoked_at IS NULL AND source<>\'glow-domain-self-registration\'').bind(emailHash).first();
}
// An invitation is redeemable only while its issuer remains a verified, approved
// school administrator in the active school. An existing eligibility decision
// (including a revocation) must never be silently overwritten by an invitation.
const CLAIMABLE = `(
 (NOT EXISTS(SELECT 1 FROM staff_invitations i WHERE i.token_hash=staff_tokens.token_hash)
  AND EXISTS(SELECT 1 FROM staff_allowlist a WHERE a.email_hash=staff_tokens.email_hash
    AND a.revoked_at IS NULL AND a.source<>'glow-domain-self-registration'))
 OR (staff_tokens.purpose='verify' AND EXISTS(
  SELECT 1 FROM staff_invitations i
  JOIN school_staff m ON m.school_id=i.school_id AND m.staff_id=i.inviter_id
  JOIN schools sc ON sc.id=i.school_id
  JOIN staff_accounts a ON a.id=i.inviter_id
  JOIN staff_allowlist al ON al.email_hash=i.inviter_email_hash
  WHERE i.token_hash=staff_tokens.token_hash AND i.email_hash=staff_tokens.email_hash
   AND i.expires_at>? AND i.revoked_at IS NULL AND i.redeemed_at IS NULL
   AND m.role='school_admin' AND m.revoked_at IS NULL AND sc.status='active'
   AND a.disabled_at IS NULL AND a.verified_at IS NOT NULL
   AND al.revoked_at IS NULL AND al.source<>'glow-domain-self-registration'
   AND NOT EXISTS(SELECT 1 FROM staff_allowlist e WHERE e.email_hash=i.email_hash)
  ))
)`;
export async function sessionAccount(db,bearer,now) {
  if (!TOKEN.test(bearer)) return null;
  const account=await db.prepare(`SELECT a.id,a.email FROM staff_sessions s JOIN staff_accounts a ON a.id=s.staff_id
    WHERE s.token_hash=? AND s.expires_at>? AND a.password_hash=s.credential_hash
    AND a.disabled_at IS NULL AND a.verified_at IS NOT NULL`)
    .bind(await sha(bearer),now).first();
  return account && await eligible(db,await sha(account.email)) ? account : null;
}
// Entrypoint for /staff/* only. No pupil routes or central admin secrets handled here.
export async function handleStaff(request,env,{send=sendAccountEmail,now=Math.floor(Date.now()/1000)}={}) {
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff','Vary':'Origin'};
  const origin=request.headers.get('Origin');
  if(ORIGINS.has(origin)) Object.assign(headers,{'Access-Control-Allow-Origin':origin,
    'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type'});
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
  if(origin && !ORIGINS.has(origin)) return reply({error:'Origin not allowed'},403);
  if(request.method==='OPTIONS') return new Response(null,{status:204,headers});
  if(env.STAFF_AUTH_ENABLED!=='true') return reply({error:'Teacher accounts are not available yet.'},503);
  if(!env.DB) return reply({error:'Service unavailable'},503);
  const db=env.DB;
  const path=new URL(request.url).pathname;
  const bearer=request.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1] || '';
  try {
    if(path==='/staff/me' && request.method==='GET') {
      const account=await sessionAccount(db,bearer,now);
      if(!account) return reply({error:'Please sign in again.'},401);
      const memberships=await db.prepare(`SELECT s.id,s.name,m.role FROM school_staff m JOIN schools s ON s.id=m.school_id
        WHERE m.staff_id=? AND m.revoked_at IS NULL AND s.status='active'`).bind(account.id).all();
      return reply({email:account.email,schools:memberships.results});
    }
    if(request.method!=='POST') return reply({error:'Method not allowed'},405);
    if(!['/staff/register','/staff/reset-request','/staff/complete','/staff/login','/staff/logout','/staff/request-approval','/staff/invite'].includes(path)) return reply({error:'Not found'},404);
    if(path==='/staff/logout') {
      if(TOKEN.test(bearer)) await db.prepare('DELETE FROM staff_sessions WHERE token_hash=?').bind(await sha(bearer)).run();
      return reply({ok:true});
    }
    // CF-Connecting-IP is supplied by Cloudflare; local tests share a fixed fallback.
    if(await limited(db,`ip:${request.headers.get('CF-Connecting-IP') || 'local'}`,30,900,now)) return reply({error:'Too many attempts. Try again in 15 minutes.'},429);
    const body=await jsonBody(request);
    if(path==='/staff/complete') {
      if(typeof body.token!=='string' || !TOKEN.test(body.token) || !validPassword(body.password)) return reply({error:'Use the email link and a password of 15–128 characters.'},400);
      const tokenHash=await sha(body.token);
      const row=await db.prepare(`SELECT * FROM staff_tokens WHERE token_hash=? AND claim_id IS NULL AND expires_at>? AND ${CLAIMABLE}`).bind(tokenHash,now,now).first();
      if(!row) return reply({error:'This link has expired or has already been used. Request a new link.'},400);
      const passwordHash=hashPassword(body.password),claim=randomToken(),accountId=crypto.randomUUID(),timestamp=new Date(now*1000).toISOString();
      const claimSQL=db.prepare(`UPDATE staff_tokens SET claim_id=? WHERE token_hash=? AND claim_id IS NULL AND expires_at>?
        AND ${CLAIMABLE}`)
        .bind(claim,tokenHash,now,now);
      const update=row.purpose==='verify'
        ? db.prepare(`INSERT INTO staff_accounts(id,email,password_hash,verified_at,created_at)
          SELECT ?,email,?,?,? FROM staff_tokens WHERE token_hash=? AND claim_id=?
          ON CONFLICT(email) DO NOTHING`).bind(accountId,passwordHash,timestamp,timestamp,tokenHash,claim)
        : db.prepare(`UPDATE staff_accounts SET password_hash=? WHERE email=? AND disabled_at IS NULL AND verified_at IS NOT NULL
          AND password_hash=(SELECT credential_hash FROM staff_tokens WHERE token_hash=? AND claim_id=?)`)
          .bind(passwordHash,row.email,tokenHash,claim);
      // D1 batch is transactional; unique claim prevents concurrent redemption/replay.
      const statements=[claimSQL,update];
      if(row.purpose==='verify') {
        // Grant eligibility and school membership only if this transaction actually
        // created the account and claimed its valid invitation.
        statements.push(db.prepare(`INSERT INTO staff_allowlist(email_hash,source,approved_at)
          SELECT i.email_hash,'school-invitation',? FROM staff_invitations i
          JOIN staff_tokens t ON t.token_hash=i.token_hash
          JOIN staff_accounts a ON a.id=? AND a.email=t.email
          WHERE t.token_hash=? AND t.claim_id=?`).bind(timestamp,accountId,tokenHash,claim));
        statements.push(db.prepare(`INSERT INTO school_staff(school_id,staff_id,role,granted_at)
          SELECT i.school_id,a.id,'teacher',? FROM staff_invitations i
          JOIN staff_tokens t ON t.token_hash=i.token_hash
          JOIN staff_accounts a ON a.id=? AND a.email=t.email
          WHERE t.token_hash=? AND t.claim_id=?`).bind(timestamp,accountId,tokenHash,claim));
        statements.push(db.prepare(`UPDATE staff_invitations SET redeemed_at=? WHERE token_hash=?
          AND EXISTS(SELECT 1 FROM staff_tokens t JOIN staff_accounts a ON a.id=? AND a.email=t.email
          WHERE t.token_hash=staff_invitations.token_hash AND t.claim_id=?)`).bind(now,tokenHash,accountId,claim));
      }
      const results=await db.batch(statements);
      if(results[1].meta.changes!==1) return reply({error:'This link is no longer valid. Request a new link.'},400);
      // Session queries compare their credential snapshot; reset invalidates old sessions immediately.
      await db.prepare('DELETE FROM staff_sessions WHERE staff_id IN (SELECT id FROM staff_accounts WHERE email=?)').bind(row.email).run();
      return reply({ok:true,message:'Password saved. You can now sign in.'});
    }
    const email=typeof body.email==='string' ? body.email.trim().toLowerCase() : '';
    if(email.length>254 || !EMAIL.test(email)) return reply({error:'Enter a valid email address.'},400);
    const emailHash=await sha(email);
    if(await limited(db,`account:${emailHash}`,5,900,now)) return reply({error:'Too many attempts. Try again in 15 minutes.'},429);
    const account=await db.prepare('SELECT * FROM staff_accounts WHERE email=?').bind(email).first();
    if(path==='/staff/login') {
      const matches=verifyPassword(body.password,account?.password_hash);
      if(!matches || !account?.verified_at || account.disabled_at || !await eligible(db,emailHash)) return reply({error:'Email or password not recognised.'},401);
      const session=randomToken();
      await db.prepare('INSERT INTO staff_sessions(token_hash,staff_id,credential_hash,expires_at) VALUES(?,?,?,?)')
        .bind(await sha(session),account.id,account.password_hash,now+8*3600).run();
      return reply({token:session,expiresAt:now+8*3600});
    }
    if(path==='/staff/request-approval') {
      // A request is not eligibility. No account, verification token or email is
      // created. Store only an explicit staff request for private operator review.
      const school=typeof body.schoolName==='string'?body.schoolName.trim():'';
      if(!school || school.length>160 || body.confirmStaff!==true)
        return reply({error:'Enter your school and confirm you are a member of staff.'},400);
      if(isEducationEmail(email) && !await eligible(db,emailHash)) {
        await db.prepare(`INSERT INTO staff_approval_requests(email_hash,email,school_name,requested_at)
          VALUES(?,?,?,?) ON CONFLICT(email_hash) DO NOTHING`).bind(emailHash,email,school,now).run();
      }
      return reply({message:'If your request is eligible, an administrator will review it. You cannot sign in until approved.'},202);
    }
    if(path==='/staff/invite') {
      const inviter=await sessionAccount(db,bearer,now);
      if(!inviter) return reply({error:'Please sign in again.'},401);
      const schoolId=typeof body.schoolId==='string'?body.schoolId:'';
      const membership=await db.prepare(`SELECT m.school_id FROM school_staff m JOIN schools s ON s.id=m.school_id
        WHERE m.staff_id=? AND m.school_id=? AND m.role='school_admin' AND m.revoked_at IS NULL AND s.status='active'`)
        .bind(inviter.id,schoolId).first();
      if(!membership) return reply({error:'Only authorised school administrators may invite staff.'},403);
      if(body.confirmStaff!==true || !isEducationEmail(email)) return reply({error:'Confirm the recipient is school staff and use their school or college email.'},400);
      if(!env.RESEND_API_KEY) return reply({error:'Email service is not available. Please try later.'},503);
      const generic={message:'If the colleague is eligible, an invitation will be sent. Existing or revoked accounts must be reviewed by an administrator.'};
      if(account || await db.prepare('SELECT email_hash FROM staff_allowlist WHERE email_hash=?').bind(emailHash).first()) return reply(generic,202);
      if(await limited(db,`invite:${inviter.id}`,10,86400,now)) return reply({error:'Daily invitation limit reached.'},429);
      if(await limited(db,`mail:${emailHash}`,1,60,now)) return reply(generic,202);
      if(await limited(db,'mail:global',90,86400,now)) return reply({error:'Email limit reached. Please try tomorrow.'},503);
      const token=randomToken(),tokenHash=await sha(token),expires=now+7*86400;
      await db.batch([
        db.prepare(`INSERT INTO staff_tokens(token_hash,email,email_hash,purpose,expires_at,created_at)
          VALUES(?,?,?,'verify',?,?)`).bind(tokenHash,email,emailHash,expires,now),
        db.prepare(`INSERT INTO staff_invitations(token_hash,email_hash,school_id,inviter_id,inviter_email_hash,expires_at,created_at)
          VALUES(?,?,?,?,?,?,?)`).bind(tokenHash,emailHash,schoolId,inviter.id,await sha(inviter.email),expires,now)
      ]);
      try { await send(env,{email,purpose:'verify',token,requestId:randomToken(),invitation:true}); }
      catch {
        await db.batch([db.prepare('DELETE FROM staff_tokens WHERE token_hash=?').bind(tokenHash),
          db.prepare('UPDATE staff_invitations SET revoked_at=? WHERE token_hash=?').bind(now,tokenHash)]);
        return reply({error:'Could not send the invitation. Please try again later.'},503);
      }
      return reply(generic,202);
    }
    if(!env.RESEND_API_KEY) return reply({error:'Email service is not available. Please try later.'},503);
    const purpose=path==='/staff/register'?'verify':'reset';
    if(!await eligible(db,emailHash) || account?.disabled_at || (purpose==='verify' ? !!account : !account?.verified_at)) return reply(GENERIC,202);
    if(await limited(db,`mail:${emailHash}`,1,60,now)) return reply(GENERIC,202);
    // Budget reserves headroom within Resend's current 100/day free tier.
    if(await limited(db,'mail:global',90,86400,now)) return reply({error:'Email limit reached. Please try tomorrow.'},503);
    const token=randomToken(), tokenHash=await sha(token), requestId=randomToken();
    await db.prepare(`INSERT INTO staff_tokens(token_hash,email,email_hash,purpose,credential_hash,expires_at,created_at)
      VALUES(?,?,?,?,?,?,?)`).bind(tokenHash,email,emailHash,purpose,account?.password_hash || null,now+1800,now).run();
    try { await send(env,{email,purpose,token,requestId}); }
    catch {
      await db.prepare('DELETE FROM staff_tokens WHERE token_hash=?').bind(tokenHash).run();
      return reply({error:'Could not send the email. Please wait a minute and try again.'},503);
    }
    return reply(GENERIC,202);
  } catch(error) {
    return reply({error:error.message==='BAD_REQUEST'?'Invalid request.':'Service temporarily unavailable.'},error.message==='BAD_REQUEST'?400:503);
  }
}

// Recovered from owner-supplied pilot v0.1 source. Preserve existing pupil contract.
const ALLOWED_ORIGINS = new Set(['https://cybercloud9.com','https://www.cybercloud9.com']);
const MAX_RECORDS = 400;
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
const pupilAPI = {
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
     SELECT ?, '{}',0,? WHERE (SELECT COUNT(*) FROM pupil_progress) < ?`).bind(codeHash,updatedAt,MAX_RECORDS).run();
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

export default {
 fetch(request,env) {
  return new URL(request.url).pathname.startsWith('/staff/')
   ? handleStaff(request,env) : pupilAPI.fetch(request,env);
 },
 async scheduled(_event,env) {
  if(env.STAFF_AUTH_ENABLED!=='true')return;
  const now=Math.floor(Date.now()/1000);
  await env.DB.batch([
   env.DB.prepare('DELETE FROM staff_tokens WHERE expires_at<=?').bind(now),
   env.DB.prepare('DELETE FROM staff_sessions WHERE expires_at<=?').bind(now),
   env.DB.prepare('DELETE FROM staff_rate_limits WHERE expires_at<=?').bind(now)
  ]);
 }
};

