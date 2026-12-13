'use strict';
(() => {
 const API='https://cyberscot-progress-api.iain-shand.workers.dev';
 const $=id=>document.getElementById(id);
 let mode='login',linkToken='',session='',busy=false;
 const status=message=>{$('status').textContent=message;};
 const config={
  login:['Sign in','Enter your CyberScot account details. This is not your Glow password.','Sign in'],
  register:['Create an account','We will email a verification link to your approved address. You will choose your password after opening it.','Send verification link'],
  'reset-request':['Reset your password','Enter your account email address to request a reset link.','Send reset link'],
  complete:['Choose your password','Use 15–128 characters. A few unrelated words make a memorable passphrase.','Save password']
 };
 function setMode(next){
  mode=next;const [title,instructions,button]=config[mode];
  $('form-title').textContent=title;$('instructions').textContent=instructions;$('submit').textContent=button;
  $('email-field').hidden=mode==='complete';$('email').required=mode!=='complete';
  const needsPassword=['login','complete'].includes(mode);
  $('password-field').hidden=!needsPassword;$('password').required=needsPassword;
  $('password').autocomplete=mode==='complete'?'new-password':'current-password';$('password').value='';
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 }
 async function api(path,body,method='POST'){
  const response=await fetch(API+path,{method,headers:{'Content-Type':'application/json',...(session?{Authorization:`Bearer ${session}`}:{})},
   ...(method==='POST'?{body:JSON.stringify(body)}:{}),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
  if(response.status===404)throw new Error('Teacher accounts are not connected yet. The Cloudflare account service still needs to be deployed.');
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Please try again.');return data;
 }
 document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{if(busy)return;setMode(button.dataset.mode);status('');}));
 $('account-form').addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;
  if(mode==='complete'&&([...$('password').value].length<15||[...$('password').value].length>128)){status('Choose a password of 15–128 characters.');return;}
  busy=true;$('submit').disabled=true;status('Please wait…');
  const body=mode==='complete'?{token:linkToken,password:$('password').value}:{email:$('email').value,...(mode==='login'?{password:$('password').value}:{})};
  try{
   const data=await api('/staff/'+mode,body);
   if(mode==='login'){
    session=data.token;const me=await api('/staff/me',null,'GET');
    $('identity').textContent=me.email;$('schools').replaceChildren();
    for(const school of me.schools){const li=document.createElement('li');li.textContent=school.name;$('schools').append(li);}
    $('no-schools').hidden=me.schools.length>0;$('signed-in').hidden=false;$('account-form').hidden=true;$('choices').hidden=true;
    status('You are signed in. For privacy, refreshing this page will sign you out.');
   }else if(mode==='complete'){linkToken='';setMode('login');status(data.message);}
   else status(data.message);
  }catch(error){status(error.name==='TimeoutError'||error instanceof TypeError?'Connection interrupted. Please try again.':error.message);}
  finally{$('password').value='';busy=false;$('submit').disabled=false;}
 });
 $('logout').addEventListener('click',async()=>{
  $('logout').disabled=true;try{await api('/staff/logout',{});status('Signed out.');}
  catch{status('Signed out on this page. The server could not be reached; its session will expire automatically.');}
  finally{session='';$('signed-in').hidden=true;$('account-form').hidden=false;$('choices').hidden=false;$('logout').disabled=false;setMode('login');}
 });
 const fragment=new URLSearchParams(location.hash.slice(1));
 if(fragment.has('token')){
  const value=fragment.get('token');history.replaceState(null,'',location.pathname+location.search);
  if(/^[A-Za-z0-9_-]{43}$/.test(value)&&['verify','reset'].includes(fragment.get('purpose'))){linkToken=value;setMode('complete');}
  else status('This link is invalid. Request a new verification or reset link.');
 }
})();
