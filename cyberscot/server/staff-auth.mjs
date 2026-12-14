import { sendAccountEmail } from './email.mjs';
import { hashPassword, validPassword, verifyPassword } from './passwords.mjs';
const ORIGINS = new Set(['https://cybercloud9.com','https://www.cybercloud9.com']);
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
// Exact Glow domains observed in the owner-provided Teams export. No wildcard matching.
const GLOW_DOMAINS = new Set(['glow.sch.uk','glow.ac.uk','glow.gov.uk',
  'glowmail.org.uk','glow.ea.glasgow.sch.uk','glow.orkneyschools.org.uk']);
export function isGlowEmail(value) {
  if (typeof value !== 'string') return false;
  const email=value.trim().toLowerCase();
  return email.length<=254 && EMAIL.test(email) && GLOW_DOMAINS.has(email.split('@')[1]);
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
  return !!await db.prepare('SELECT email_hash FROM staff_allowlist WHERE email_hash=? AND revoked_at IS NULL').bind(emailHash).first();
}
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
    if(!['/staff/register','/staff/reset-request','/staff/complete','/staff/login','/staff/logout'].includes(path)) return reply({error:'Not found'},404);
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
      const row=await db.prepare('SELECT * FROM staff_tokens WHERE token_hash=? AND claim_id IS NULL AND expires_at>?').bind(tokenHash,now).first();
      if(!row || !await eligible(db,row.email_hash)) return reply({error:'This link has expired or has already been used. Request a new link.'},400);
      const passwordHash=hashPassword(body.password),claim=randomToken(),accountId=crypto.randomUUID(),timestamp=new Date(now*1000).toISOString();
      const claimSQL=db.prepare(`UPDATE staff_tokens SET claim_id=? WHERE token_hash=? AND claim_id IS NULL AND expires_at>?
        AND EXISTS(SELECT 1 FROM staff_allowlist WHERE email_hash=staff_tokens.email_hash AND revoked_at IS NULL)`)
        .bind(claim,tokenHash,now);
      const update=row.purpose==='verify'
        ? db.prepare(`INSERT INTO staff_accounts(id,email,password_hash,verified_at,created_at)
          SELECT ?,email,?,?,? FROM staff_tokens WHERE token_hash=? AND claim_id=?
          ON CONFLICT(email) DO NOTHING`).bind(accountId,passwordHash,timestamp,timestamp,tokenHash,claim)
        : db.prepare(`UPDATE staff_accounts SET password_hash=? WHERE email=? AND disabled_at IS NULL AND verified_at IS NOT NULL
          AND password_hash=(SELECT credential_hash FROM staff_tokens WHERE token_hash=? AND claim_id=?)`)
          .bind(passwordHash,row.email,tokenHash,claim);
      // D1 batch is transactional; unique claim prevents concurrent redemption/replay.
      const results=await db.batch([claimSQL,update]);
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
    if(!env.RESEND_API_KEY) return reply({error:'Email service is not available. Please try later.'},503);
    const purpose=path==='/staff/register'?'verify':'reset';
    if(purpose==='verify' && isGlowEmail(email) && !account) {
      // Automatic eligibility only; account creation still requires mailbox verification.
      // Never overwrite an existing revocation or owner-approved entry.
      await db.prepare('INSERT INTO staff_allowlist(email_hash,source,approved_at) VALUES(?,?,?) ON CONFLICT(email_hash) DO NOTHING')
        .bind(emailHash,'glow-domain-self-registration',new Date(now*1000).toISOString()).run();
    }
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
