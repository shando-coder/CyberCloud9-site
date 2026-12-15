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
test('email links remove token from URL, do not submit automatically, and ask for a new password',()=>{
 const p=page('#purpose=verify&token='+'a'.repeat(43));
 assert.equal(p.dom.window.location.hash,'');assert.equal(p.requests.length,0);
 assert.equal(p.doc.getElementById('password').autocomplete,'new-password');
 assert.equal(p.doc.getElementById('email-field').hidden,true);
 assert.equal(p.dom.window.localStorage.length,0);p.dom.window.close();
});
test('registration sends email only and does not collect a password',async()=>{
 const p=page();p.doc.querySelector('[data-mode=register]').click();
 assert.equal(p.doc.getElementById('password').required,false);
 p.doc.getElementById('email').value='teacher@example.org';
 p.doc.getElementById('account-form').dispatchEvent(new p.dom.window.Event('submit',{cancelable:true}));
 await new Promise(resolve=>setTimeout(resolve,20));
 assert.equal(p.requests[0].url.endsWith('/staff/register'),true);
 assert.deepEqual(JSON.parse(p.requests[0].options.body),{email:'teacher@example.org'});
 assert.equal(p.doc.getElementById('status').textContent,'Check your email.');p.dom.window.close();
});
test('registration wording distinguishes CyberFirst approved members from staff needing approval',()=>{
 const p=page();
 assert.match(p.doc.querySelector('.development').textContent,/Your email address is already on the approved list/);
 assert.match(p.doc.querySelector('.development').textContent,/not a member of the CyberFirst Group, you will need administrator approval before you can register/i);
 p.doc.querySelector('[data-mode=register]').click();
 assert.match(p.doc.getElementById('instructions').textContent,/your email address is already on the approved list/);
 p.doc.querySelector('[data-mode=request-approval]').click();
 assert.match(p.doc.getElementById('instructions').textContent,/cannot register until your request is approved/i);
 p.dom.window.close();
});
test('malformed link is removed and does not trigger a request',()=>{
 const p=page('#purpose=verify&token=bad');
 assert.equal(p.dom.window.location.hash,'');assert.equal(p.requests.length,0);
 assert.match(p.doc.getElementById('status').textContent,/invalid/);p.dom.window.close();
});
