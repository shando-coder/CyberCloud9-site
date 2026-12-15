'use strict';
(() => {
 const API='https://cyberscot-progress-api.iain-shand.workers.dev';
 const $=id=>document.getElementById(id);
 let mode='',linkToken='',session='',busy=false;
 const status=message=>{$('status').textContent=message;};
 const config={
  login:['Sign in','Enter your CyberScot account details. This is not your Glow password.','Sign in'],
  register:['Create an account','If you are a CyberFirst Group member, your email address should already be approved. Select Create an account to register using your educational email address. If your email is not approved yet, request staff approval and an administrator will review your request.','Send verification link'],
  'request-approval':['Request staff approval','Enter your school details. An administrator will check that you are a member of staff. You cannot register until your request is approved.','Request approval'],
  'reset-request':['Reset your password','Enter your account email address to request a reset link.','Send reset link'],
  complete:['Choose your password','Use 15–128 characters. A few unrelated words make a memorable passphrase.','Save password']
 };
 function setMode(next){
  mode=next;const [title,instructions,button]=config[mode];
  $('form-title').textContent=title;$('instructions').textContent=instructions;$('submit').textContent=button;
  $('account-form').hidden=false;
  $('email-field').hidden=mode==='complete';$('email').required=mode!=='complete';
  const approval=mode==='request-approval';
  $('approval-fields').hidden=!approval;$('approval-school').disabled=!approval;$('approval-school').required=approval;$('approval-confirm').disabled=!approval;$('approval-confirm').required=approval;
  const needsPassword=['login','complete'].includes(mode);
  $('password-field').hidden=!needsPassword;$('password').required=needsPassword;
  $('password').autocomplete=mode==='complete'?'new-password':'current-password';$('password').value='';
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 }
 async function api(path,body,method='POST'){
  const response=await fetch(API+path,{method,headers:{'Content-Type':'application/json',...(session?{Authorization:`Bearer ${session}`}:{})},
   ...(method==='POST'?{body:JSON.stringify(body)}:{}),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
  if(response.status===404)throw new Error('The account service could not be reached. Please try again shortly.');
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Please try again.');return data;
 }
 document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{
  if(busy)return;setMode(button.dataset.mode);status('');$('form-title').focus();
 }));
 $('account-form').addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;
  if(mode==='complete'&&([...$('password').value].length<15||[...$('password').value].length>128)){status('Choose a password of 15–128 characters.');return;}
  busy=true;$('submit').disabled=true;status('Please wait…');
  const body=mode==='complete'?{token:linkToken,password:$('password').value}:{email:$('email').value,...(mode==='login'?{password:$('password').value}:mode==='request-approval'?{schoolName:$('approval-school').value,confirmStaff:$('approval-confirm').checked}:{})};
  try{
   const data=await api('/staff/'+mode,body);
   if(mode==='login'){
    session=data.token;const me=await api('/staff/me',null,'GET');
    $('identity').textContent=me.email;$('schools').replaceChildren();
    for(const school of me.schools){const li=document.createElement('li');li.textContent=school.name;$('schools').append(li);}
    const authorised=me.schools.filter(s=>s.role==='school_admin');
    $('invite-school').replaceChildren();
    for(const school of authorised){const option=document.createElement('option');option.value=school.id;option.textContent=school.name;$('invite-school').append(option);}
    $('invite-form').hidden=authorised.length===0;
    $('no-schools').hidden=me.schools.length>0;$('signed-in').hidden=false;$('account-form').hidden=true;$('choices').hidden=true;
    status('You are signed in. For privacy, refreshing this page will sign you out.');
   }else if(mode==='complete'){linkToken='';setMode('login');status(data.message);}
   else status(data.message);
  }catch(error){status(error.name==='TimeoutError'||error instanceof TypeError?'Connection interrupted. Please try again.':error.message);}
  finally{$('password').value='';busy=false;$('submit').disabled=false;}
 });
 $('invite-form').addEventListener('submit',async event=>{
  event.preventDefault();if(busy||!session)return;
  busy=true;$('invite-submit').disabled=true;status('Sending invitation…');
  try{const data=await api('/staff/invite',{email:$('invite-email').value,schoolId:$('invite-school').value,confirmStaff:$('invite-confirm').checked});status(data.message);$('invite-email').value='';$('invite-confirm').checked=false;}
  catch(error){status(error.message);}
  finally{busy=false;$('invite-submit').disabled=false;}
 });
 $('logout').addEventListener('click',async()=>{
  if(busy)return;$('logout').disabled=true;try{await api('/staff/logout',{});status('Signed out.');}
  catch{status('Signed out on this page. The server could not be reached; its session will expire automatically.');}
  finally{session='';$('invite-form').hidden=true;$('invite-email').value='';$('invite-confirm').checked=false;$('signed-in').hidden=true;$('account-form').hidden=false;$('choices').hidden=false;$('logout').disabled=false;setMode('login');}
 });
 const fragment=new URLSearchParams(location.hash.slice(1));
 if(fragment.has('token')){
  const value=fragment.get('token');history.replaceState(null,'',location.pathname+location.search);
  if(/^[A-Za-z0-9_-]{43}$/.test(value)&&['verify','reset'].includes(fragment.get('purpose'))){linkToken=value;setMode('complete');}
  else status('This link is invalid. Request a new verification or reset link.');
 }
})();
