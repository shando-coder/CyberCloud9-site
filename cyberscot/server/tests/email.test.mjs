import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sendAccountEmail, sendApprovalDigest } from '../email.mjs';
const env = { RESEND_API_KEY: 'synthetic-secret' };
const request = { email: 'Teacher@example.org', purpose: 'verify', token: 'a'.repeat(43), requestId: 'b'.repeat(32) };

test('sends one recipient, fixed sender and origin, fragment token and idempotency key', async () => {
  const result = await sendAccountEmail(env, request, async (url, options) => {
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(options.redirect, 'manual');
    assert.equal(options.headers.Authorization, 'Bearer synthetic-secret');
    assert.equal(options.headers['Idempotency-Key'], `cyberscot-verify-${request.requestId}`);
    const payload = JSON.parse(options.body);
    assert.deepEqual(payload.to, ['teacher@example.org']);
    assert.equal(payload.from, 'CyberScot <no-reply@notifications.cybercloud9.com>');
    const link = new URL(payload.text.split('\n')[2]);
    assert.equal(link.origin, 'https://cybercloud9.com');
    assert.equal(link.search, '');
    assert.equal(new URLSearchParams(link.hash.slice(1)).get('token'), request.token);
    return Response.json({ id: 'test-message' });
  });
  assert.deepEqual(result, { accepted: true, id: 'test-message' });
});

test('rejects bad input and missing configuration without calling the provider', async () => {
  const forbidden = () => { throw new Error('Provider must not be called'); };
  await assert.rejects(sendAccountEmail({}, request, forbidden), /EMAIL_NOT_CONFIGURED/);
  for (const change of [{email:'a@example.org\nb@example.org'}, {purpose:'toString'}, {purpose:'invite'}, {token:'short'}, {requestId:''}]) {
    await assert.rejects(sendAccountEmail(env, {...request,...change}, forbidden), /INVALID_EMAIL_REQUEST/);
  }
});

test('provider failures never claim success or expose response details', async () => {
  for (const status of [401,403,422,429,500]) {
    await assert.rejects(sendAccountEmail(env, request, async () => new Response('sensitive-provider-detail', {status})),
      { message: status === 429 ? 'EMAIL_RATE_LIMITED' : 'EMAIL_UNAVAILABLE' });
  }
  await assert.rejects(sendAccountEmail(env, request, async () => {throw new Error('sensitive-network-detail');}), {message:'EMAIL_UNAVAILABLE'});
  await assert.rejects(sendAccountEmail(env, request, async () => Response.json({})), /EMAIL_UNAVAILABLE/);
});

test('password reset has a separate subject and idempotency namespace', async () => {
  await sendAccountEmail(env, {...request,purpose:'reset'}, async (_, options) => {
    assert.equal(JSON.parse(options.body).subject, 'Reset your CyberScot password');
    assert.match(options.headers['Idempotency-Key'], /^cyberscot-reset-/);
    return Response.json({id:'reset-test'});
  });
});

 test('rejects every redirect without following it or exposing provider details', async () => {
  for (const status of [301,302,303,307,308]) {
    let calls = 0;
    await assert.rejects(sendAccountEmail(env, request, async (_, options) => {
      calls++;
      assert.equal(options.redirect, 'manual');
      return new Response('private detail', {status, headers:{Location:'https://example.org/elsewhere'}});
    }), {message:'EMAIL_UNAVAILABLE'});
    assert.equal(calls, 1);
  }
});

test('staff invitation email has a seven-day expiry and verification fragment',async()=>{
 await sendAccountEmail(env,{...request,invitation:true},async(_,options)=>{
  const payload=JSON.parse(options.body);
  assert.equal(payload.subject,'You have been invited to CyberScot');
  assert.match(payload.text,/seven days/);
  const link=new URL(payload.text.split('\n')[2]);
  assert.equal(new URLSearchParams(link.hash.slice(1)).get('purpose'),'verify');
  return Response.json({id:'invitation-test'});
 });
});

test('approval digest email is sent to the configured reviewer with one batch review link',async()=>{
 let sent;
 const result=await sendApprovalDigest({RESEND_API_KEY:'test-key'},{
  email:'Iain_Shand@hotmail.com',date:'2026-07-10',count:3,
  reviewUrl:'https://cyberscot-progress-api.iain-shand.workers.dev/staff/approval-review?token=abc.def',
  idempotencyKey:'2026-07-10'
 },async(url,options)=>{sent={url,options};return Response.json({id:'email-test'});});
 assert.deepEqual(result,{accepted:true,id:'email-test'});
 assert.equal(sent.url,'https://api.resend.com/emails');
 assert.equal(sent.options.headers['Idempotency-Key'],'cyberscot-approval-digest-2026-07-10');
 const body=JSON.parse(sent.options.body);
 assert.deepEqual(body.to,['iain_shand@hotmail.com']);
 assert.match(body.subject,/2026-07-10/);
 assert.match(body.text,/3 pending CyberScot staff request/);
 assert.match(body.html,/Review and approve requests/);
 assert.match(body.html,/approval-review\\?token=abc\\.def/);
});
test('approval digest rejects a non-Worker review destination before sending',async()=>{
 let attempted=false;
 await assert.rejects(()=>sendApprovalDigest({RESEND_API_KEY:'test-key'},{
  email:'iain@example.org',date:'2026-07-10',count:1,
  reviewUrl:'https://evil.example/staff/approval-review?token=abc.def',
  idempotencyKey:'2026-07-10'
 },async()=>{attempted=true;return Response.json({id:'bad'});}),/INVALID_APPROVAL_DIGEST_URL/);
 assert.equal(attempted,false);
});
