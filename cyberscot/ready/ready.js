'use strict';
const view=document.querySelector('#view');
const prefix='cyberscot-ready-v02/';
const validCode=/^(DEMO-001|CS-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4})$/;
let code='DEMO-001', state={}, localOK=true, message='';
let activeStep=0,hints=[],opening=false;
const cloud=new CyberProgress('ready',value=>{state=value;route();});
const blank=()=>({choices:[],attempts:0,passed:false});
function records(m){return state[m.id]??=m.steps.map(blank)}
function count(m){return records(m).filter(x=>x.passed).length}
function persist(){
  try{localStorage.setItem(prefix+code,JSON.stringify(state));localOK=true}catch{localOK=false}
  cloud.save(state);
}
async function readCode(value){
  opening=true;
  code=value;state={};message='';
  try{const saved=localStorage.getItem(prefix+code);if(!saved&&localStorage.getItem('cyberscot-ready-v1/'+code))message='v0.2 has revised questions. Your earlier record is retained on this browser; complete the new practice pages for this revision.';state=JSON.parse(saved||'{}');if(!state||typeof state!=='object')state={};localStorage.setItem('cyberscot-active-code',code)}catch{localOK=false}
  view.innerHTML='<p role="status">Opening your progress…</p>';
  state=await cloud.open(code,state,()=>({}));
  try{localStorage.setItem(prefix+code,JSON.stringify(state));}catch{}
  opening=false;route();
}
function status(){
  const el=document.querySelector('#sync');if(!el)return;
  el.textContent=message||(localOK?'Check the save message above before you leave.':'Browser storage is unavailable. Keep this page open.');
}
function home(){
 if(state.bayIntro)return bayMap();
 welcome();
}
function bindEntry(){
  document.querySelector('#join').onsubmit=e=>{e.preventDefault();const v=document.querySelector('#code').value.trim().toUpperCase();if(!validCode.test(v)){document.querySelector('#code-msg').textContent='Use DEMO-001 or the practice code supplied by your teacher.';return}location.replace('#home');readCode(v)};document.getElementById('try-demo').onclick=()=>{location.replace('#home');readCode('DEMO-001')};status();
}
function ordered(q,si,qi){
  const indexes=q.options.map((_,i)=>i);const offset=(si+qi+1)%indexes.length;
  return indexes.slice(offset).concat(indexes.slice(0,offset));
}
function control(m,s,q,qi,r){
  const values=ordered(q,activeStep,qi),selected=r.choices[qi],locked=r.passed?' disabled':'';
  if(((m.id==='vault'&&activeStep===1)||s.preview)&&qi<3)return '<label class="setting"><b>Question '+(qi+1)+' of 4 · '+q.prompt+'</b><select data-q="'+qi+'"'+locked+'><option value="">Choose one option</option>'+values.map(i=>'<option value="'+i+'"'+(selected===i?' selected':'')+'>'+q.options[i]+'</option>').join('')+'</select></label>';
  return '<fieldset><legend>Question '+(qi+1)+' of 4 · '+q.prompt+'</legend><p class="nav-help">Choose one answer.</p>'+values.map(i=>'<label class="choice"><input type="radio" name="q'+qi+'" data-q="'+qi+'" value="'+i+'"'+(selected===i?' checked':'')+locked+'>'+q.options[i]+'</label>').join('')+'</fieldset>';
}
function clueText(m,step){return discoveries[m.number-1][step]}
function pageFeedback(m,s,r){
 if(r.passed)return '<b>All four right!</b> '+clueText(m,activeStep);
 if(!hints.length)return 'Answer all four questions. Then check your answers.';
 const complete=s.questions.every((q,i)=>Number.isInteger(r.choices[i]));
 if(!complete)return '<b>Have a go at all four questions.</b> Finish the questions you missed.';
 return '<b>You have '+(4-hints.length)+' of 4 decisions right. Keep going!</b><br>Try these clues. '+[...new Set(hints.map(i=>s.questions[i].hint))].join(' ')+' Then try again.';
}
function activity(m,focus=false){
  if(m.id==="vault"||m.id==="footprint")return playField(m.id);
  if(m.id==="community")return festivalGate(m);
  const rs=records(m),s=m.steps[activeStep],r=rs[activeStep],done=count(m)===4;
  const harbour=m.id==='community';
  const n=m.number-1;
  const overview='<section class="brief-bay"><small>MISSION '+m.number+' • '+stops[n][1]+' • '+count(m)+'/4</small><h1>'+s.title+'</h1><p>'+tasks[n][activeStep]+'</p></section>';
  view.innerHTML='<div class="bay-head"><a href="#map">← Town map</a><a href="#book">My clue book</a></div>'+overview+'<nav class="activity-nav" aria-label="Mission '+m.number+' steps">'+m.steps.map((step,i)=>'<button type="button" data-step="'+i+'"'+(rs.slice(0,i).every(v=>v.passed)?'':' disabled')+(i===activeStep?' aria-current="step"':'')+'><span>'+(rs[i].passed?'✓ '+(i+1):i+1)+'</span>Step '+(i+1)+' · '+step.title+'</button>').join('')+'</nav><section class="activity'+(harbour?' shift-work':'')+'" tabindex="-1"><div class="kicker">STEP '+(activeStep+1)+' OF 4</div>'+teachingPanel(m.id,activeStep)+'<details class="guide"><summary>Show me what to do</summary>'+taskPanel(m.id,activeStep)+'</details>'+(harbour?shiftEvidence(activeStep):missionExhibit(m.id,activeStep,s,r))+s.questions.map((q,i)=>harbour&&activeStep===1&&i<3?'<div class="job-and-answer">'+crewJob(i)+control(m,s,q,i,r)+'</div>':control(m,s,q,i,r)).join('')+'<p id="decision-summary" tabindex="-1" role="status" class="'+(r.passed?'result':'hint')+'">'+pageFeedback(m,s,r)+'</p><div class="bar">'+(activeStep?'<button class="subtle" id="back">Previous step</button>':'')+(r.passed?(activeStep<3?'<button id="next">Go to Step '+(activeStep+2)+'</button>':''):'<button id="check">Check my answers</button>')+(code==='DEMO-001'?'<button type="button" class="subtle" id="reset">Reset demo progress</button>':'')+'</div>'+(r.passed?'<p class="earned">★ Added to your clue book</p>'+(done?'<a class="btn" href="#map">Next stop on the map →</a>':''):'')+extensionPanel(m.id,activeStep,r.extension||'')+'</section>'+(done?'<section class="card"><span class="kicker">Mission complete</span><h2>'+stops[n][3]+'</h2><p>You completed all four steps. Your badge is in your clue book.</p><details><summary>Review mission record</summary>'+rs.map((v,i)=>'<h3>'+m.steps[i].title+'</h3><p>Checks: '+v.attempts+'</p><ul>'+m.steps[i].questions.map((q,j)=>'<li>'+q.prompt+' — '+q.options[v.choices[j]]+'</li>').join('')+'</ul>').join('')+'</details></section>':'')+'<p id="sync" role="status"></p>';
  view.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{if(button.disabled)return;activeStep=Number(button.dataset.step);hints=[];activity(m,true)});
  view.onchange=e=>{if(e.target.dataset.q===undefined||r.passed)return;const idx=Number(e.target.dataset.q);r.choices[idx]=e.target.value===''?null:Number(e.target.value);persist();status();hints=[];document.getElementById('decision-summary').textContent='Check your answers when you have picked all four.';if(activeStep===1&&!harbour)view.querySelector('.exhibit-preview').innerHTML=m.id==='vault'?accountPreview(s,r):socialPreview(s,r)};
  const check=document.querySelector('#check');if(check)check.onclick=()=>{hints=s.questions.flatMap((q,i)=>r.choices[i]===q.answer?[]:[i]);if(s.questions.every((q,i)=>Number.isInteger(r.choices[i])))r.attempts++;r.passed=!hints.length;persist();activity(m);document.querySelector('#decision-summary').focus();};
  const reset=document.querySelector('#reset');if(reset)reset.onclick=()=>{if(!window.confirm('Are you sure you want to reset the DEMO-001 demo progress in this browser? This is only for the demo. Pupils can use the step buttons to go back without resetting.'))return;state={};try{localStorage.removeItem('cyberscot-inbox-v02:'+code)}catch{}for(const item of missions){try{localStorage.removeItem(prefix+'record/'+code+'/'+item.id)}catch{}}activeStep=0;hints=[];message='DEMO-001 demo progress reset in this browser.';persist();location.replace('#home');route()};
  for(const [id,delta] of [['back',-1],['next',1]]){const b=document.getElementById(id);if(b)b.onclick=()=>{activeStep+=delta;hints=[];activity(m,true)}}
  bindExtension(value=>{r.extension=value;persist();});status();if(focus)topOfLearningPage();
}
async function openRecord(key){
  view.innerHTML='<h1>Saved mission record</h1><p role="status">Opening record…</p>';
  try{
    const response=await fetch('./api/record',{headers:{Authorization:'Bearer '+key},cache:'no-store'});
    if(!response.ok)throw Error();
    const saved=await response.json(),m=missions.find(x=>x.id===saved.mission);
    if(location.hash!=='#record='+key)return;
    if(!m||!validCode.test(saved.learner))throw Error();
    view.innerHTML='<a href="#home">All Cyber Ready missions</a><section class="hero"><small>'+m.badge+'</small><h1>'+m.title+'</h1><p>Completed · '+saved.learner+'</p></section><section class="activity"><h2>Marked decisions</h2>'+m.steps.map((s,i)=>'<h3>'+s.title+'</h3><p>Checks: '+Number(saved.steps[i].attempts)+'</p><ul>'+s.questions.map((q,j)=>'<li>'+q.prompt+' — '+q.options[saved.steps[i].choices[j]]+'</li>').join('')+'</ul>').join('')+'<p>Anyone with this record link can view it.</p></section>';
  }catch{if(location.hash==='#record='+key)view.innerHTML='<a href="#home">All missions</a><p>This record could not be opened. Check the link and connection.</p>'}
}
function route(){
  if(closeHarbour){closeHarbour();closeHarbour=null;}
  if(opening)return;
  const key=/^#record=([a-f0-9]{48})$/.exec(location.hash);
  if(key){openRecord(key[1]);return}
  hints=[];view.onchange=null;if(!state.bayIntro&&location.hash!=='#katie')return welcome();const page=new Map([['#map',bayMap],['#festival',bayMap],['#intro',welcome],['#katie',katie],['#book',book],['#harbour',arcade],['#final',finale]]).get(location.hash);if(page){page();return}const m=missions.find(x=>x.id===location.hash.slice(1));
  if(!m){home();topOfLearningPage();return}if(trail().findIndex(x=>!x.done)!==m.number-1)return bayMap();activeStep=records(m).findIndex(x=>!x.passed);if(activeStep<0)activeStep=3;activity(m);topOfLearningPage();
}
const queryCode=new URLSearchParams(location.search).get('code');
if(queryCode){const clean=new URL(location.href);clean.searchParams.delete('code');history.replaceState(null,'',clean);}let remembered=validCode.test(queryCode)?queryCode:'DEMO-001';if(!queryCode){try{const value=localStorage.getItem('cyberscot-active-code');if(validCode.test(value))remembered=value;}catch{}}readCode(remembered);window.addEventListener('hashchange',route);
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
route();
