import pupilAPI from './pupil-api.mjs';
import { handleStaff, sha, createApprovalReviewToken } from './staff-auth.mjs';
import { sendApprovalDigest } from './email.mjs';

const LONDON='Europe/London';
function londonParts(epochMs) {
 const values=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{
  timeZone:LONDON,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
 }).formatToParts(new Date(epochMs)).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 return {year:Number(values.year),month:Number(values.month),day:Number(values.day),hour:Number(values.hour),minute:Number(values.minute)};
}
function localEpoch(date,hour,minute) {
 const target=Date.UTC(date.year,date.month-1,date.day,hour,minute,0);
 let guess=target;
 for(let i=0;i<4;i++) {
  const p=londonParts(guess);
  const represented=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,0);
  const delta=target-represented;
  if(delta===0)break;
  guess+=delta;
 }
 return Math.floor(guess/1000);
}
function dateKey(date) { return date.year+'-'+String(date.month).padStart(2,'0')+'-'+String(date.day).padStart(2,'0'); }
function nextDate(date) { const d=new Date(Date.UTC(date.year,date.month-1,date.day+1)); return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()}; }
export async function runScheduled(event,env,{send=sendApprovalDigest}={}) {
 if(env.STAFF_AUTH_ENABLED!=='true'||!env.DB)return;
 const scheduledAt=Math.floor((event&&event.scheduledTime||Date.now())/1000);
 await env.DB.batch([
  env.DB.prepare('DELETE FROM staff_tokens WHERE expires_at<=?').bind(scheduledAt),
  env.DB.prepare('DELETE FROM staff_sessions WHERE expires_at<=?').bind(scheduledAt),
  env.DB.prepare('DELETE FROM staff_rate_limits WHERE expires_at<=?').bind(scheduledAt)
 ]);
 const today=londonParts(scheduledAt*1000);
 if(today.hour!==9||today.minute!==0)return;
 if(!env.APPROVAL_REVIEW_EMAIL||!env.RESEND_API_KEY||!env.ADMIN_TOKEN) {
  console.error('CyberScot approval digest skipped: required configuration is missing.');
  return;
 }
 // Include requests received before midnight at the start of this UK day.
 const cutoff=localEpoch(today,0,0)-1;
 const rows=await env.DB.prepare('SELECT email_hash,email,school_name,requested_at FROM staff_approval_requests WHERE status=? AND requested_at<=? ORDER BY requested_at,email_hash')
  .bind('pending',cutoff).all();
 if(!rows.results.length)return;
 const tomorrow=nextDate(today);
 const expiresAt=localEpoch(tomorrow,9,0);
 const digestDate=dateKey(today);
 const dedupeKey=await sha('approval-digest:'+digestDate);
 const claim=await env.DB.prepare('INSERT INTO staff_rate_limits(key,count,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO NOTHING RETURNING key')
  .bind(dedupeKey,expiresAt+86400).first();
 if(!claim)return;
 try {
  const token=await createApprovalReviewToken(cutoff,expiresAt,env.ADMIN_TOKEN);
  const reviewUrl=new URL('/staff/approval-review','https://cyberscot-progress-api.iain-shand.workers.dev');
  reviewUrl.searchParams.set('token',token);
  await send(env,{email:env.APPROVAL_REVIEW_EMAIL,date:digestDate,count:rows.results.length,reviewUrl:reviewUrl.href,idempotencyKey:digestDate});
 } catch {
  await env.DB.prepare('DELETE FROM staff_rate_limits WHERE key=?').bind(dedupeKey).run();
  console.error('CyberScot approval digest delivery failed.');
 }
}
export default {
 fetch(request,env) {
  return new URL(request.url).pathname.startsWith('/staff/') ? handleStaff(request,env) : pupilAPI.fetch(request,env);
 },
 scheduled(event,env) { return runScheduled(event,env); }
};
