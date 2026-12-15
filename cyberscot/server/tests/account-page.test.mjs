import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require=createRequire(new URL('../../tests/package.json',import.meta.url));
const {JSDOM}=require('jsdom');
const html=readFileSync(new URL('../../teacher-account.html',import.meta.url),'utf8');
const script=readFileSync(new URL('../../teacher-account.js',import.meta.url),'utf8');
function page(hash=''){
 const dom=new JSDOM(html,{url:'https://cybercloud9.com/cyberscot/teacher-account.html'+hash,runScripts:'outside-only'});
 dom.window.AbortSignal=AbortSignal;
 const requests=[];
 dom.window.fetch=async(url,options)=>{requests.push({url,options});return Response.json({message:'Check your email.'},{status:202});};
 dom.window.eval(script);return {dom,requests,doc:dom.window.document};
}
test('teacher account starts with one guided card and a responsive two-by-two action grid',()=>{
 const p=page();
 assert.ok(p.doc.querySelector('.account-card'));
 assert.equal(p.doc.querySelectorAll('.account-guidance section').length,3);
 assert.equal(p.doc.getElementById('account-form').hidden,true);
 assert.match(p.doc.querySelector('.account-intro').textContent,/Welcome to CyberScot. Teacher accounts are available to school and college staff./);
 assert.match(p.doc.querySelector('.account-guidance section:nth-child(1)').textContent,/Your email address should already be approved/);
 assert.match(p.doc.querySelector('.account-guidance section:nth-child(2)').textContent,/Request staff approval.*An administrator will review your request/);
 assert.match(p.doc.querySelector('.account-guidance section:nth-child(3)').textContent,/Already registered with CyberScot.*Sign in/);
 assert.match(p.doc.querySelector('.account-password-note').textContent,/separate CyberScot password, not your school or college password/);
 assert.equal(p.doc.querySelectorAll('.choices button[aria-pressed=true]').length,0);
 assert.equal(p.doc.querySelector('.development'),null);
 assert.doesNotMatch(p.doc.querySelector('.account-card').textContent,/testing is open/i);
 p.dom.window.close();
});
test('email links remove token from URL, do not submit automatically, and ask for a new password',()=>{
 const p=page('#purpose=verify&token='+'a'.repeat(43));
 assert.equal(p.dom.window.location.hash,'');assert.equal(p.requests.length,0);
 assert.equal(p.doc.getElementById('password').autocomplete,'new-password');
 assert.equal(p.doc.getElementById('email-field').hidden,true);
 assert.equal(p.doc.getElementById('account-form').hidden,false);
 assert.equal(p.dom.window.localStorage.length,0);p.dom.window.close();
});
test('registration sends email only and does not collect a password',async()=>{
 const p=page();p.doc.querySelector('[data-mode=register]').click();
 assert.equal(p.doc.getElementById('account-form').hidden,false);
 assert.equal(p.doc.getElementById('password').required,false);
 assert.match(p.doc.getElementById('instructions').textContent,/email address should already be approved/);
 assert.match(p.doc.getElementById('instructions').textContent,/If your email is not approved yet, request staff approval/);
 p.doc.getElementById('email').value='teacher@example.org';
 p.doc.getElementById('account-form').dispatchEvent(new p.dom.window.Event('submit',{cancelable:true}));
 await new Promise(resolve=>setTimeout(resolve,20));
 assert.equal(p.requests[0].url.endsWith('/staff/register'),true);
 assert.deepEqual(JSON.parse(p.requests[0].options.body),{email:'teacher@example.org'});
 assert.equal(p.doc.getElementById('status').textContent,'Check your email.');p.dom.window.close();
});
test('request approval asks staff member to confirm their school details',()=>{
 const p=page();p.doc.querySelector('[data-mode=request-approval]').click();
 assert.equal(p.doc.getElementById('approval-fields').hidden,false);
 assert.equal(p.doc.getElementById('approval-school').required,true);
 assert.equal(p.doc.getElementById('approval-confirm').required,true);
 assert.match(p.doc.getElementById('instructions').textContent,/administrator will check that you are a member of staff/);
 p.dom.window.close();
});
test('malformed link is removed and does not trigger a request',()=>{
 const p=page('#purpose=verify&token=bad');
 assert.equal(p.dom.window.location.hash,'');assert.equal(p.requests.length,0);
 assert.match(p.doc.getElementById('status').textContent,/invalid/);p.dom.window.close();
});
