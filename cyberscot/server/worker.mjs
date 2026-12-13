import pupilAPI from './pupil-api.mjs';
import { handleStaff } from './staff-auth.mjs';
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
