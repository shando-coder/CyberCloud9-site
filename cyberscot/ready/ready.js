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
  el.textContent=message||(localOK?'Progress for '+code+'. See the saving status above.':'Browser storage is unavailable. Keep this page open.');
}
function missionCards(onlyFestival=false){
  const all=[...missions,{id:'inbox',number:2,title:'The Festival Inbox',intro:'Four messages reach the box office. Check what each one says, spot the clues and advise the crew what to trust, check or report.'}].sort((a,b)=>a.number-b.number);
  return all.filter(m=>!onlyFestival||['community','inbox'].includes(m.id)).map(m=>'<article class="card'+(m.id==='community'?' harbour-card':'')+'"><span class="kicker">Mission '+m.number+'</span><h2>'+m.title+'</h2><p>'+m.intro+'</p>'+(m.steps?'<p>'+count(m)+' of 4 steps complete</p>':'<p>4 message steps, then a final check</p>')+'<a class="btn" href="'+(m.steps?'#'+m.id:'../demo/')+'">'+(m.steps&&count(m)?'Resume or review':'Start Step 1')+'</a></article>').join('');
}
function townMap(){
 const marker=(x,y,label,href,art)=>'<a class="town-pin" href="'+href+'" aria-label="'+label+'"><g transform="translate('+x+' '+y+')"><rect x="-83" y="-60" width="166" height="120" rx="18" fill="#fff" stroke="#57436b" stroke-width="2"/>'+art+'<text y="44" text-anchor="middle" font-size="14" font-weight="750" fill="#30243d">'+label+'</text></g></a>';
 const school='<path d="M-58 -12L0 -44L58 -12V25H-58Z" fill="#d3ad81" stroke="#654b55" stroke-width="2"/><path d="M-64 -10L0 -46L64 -10" fill="none" stroke="#784765" stroke-width="7"/><rect x="-10" y="0" width="20" height="25" fill="#785280"/><g fill="#d4f2ed"><rect x="-45" y="-4" width="20" height="17"/><rect x="25" y="-4" width="20" height="17"/></g>';
 const festival='<path d="M-58 26V-18L0 -45L58 -18V26Z" fill="#f4bc64" stroke="#6d4f73" stroke-width="2"/><path d="M-58 -18L0 -45L58 -18" fill="none" stroke="#a84f7a" stroke-width="8"/><rect x="-36" y="-13" width="72" height="34" rx="4" fill="#49365f"/><g fill="#f4de8a"><circle cx="-20" cy="1" r="5"/><circle cx="0" cy="-4" r="5"/><circle cx="20" cy="1" r="5"/></g>';
 const house='<path d="M-49 -12L0 -43L49 -12V26H-49Z" fill="#e9bead" stroke="#654b55" stroke-width="2"/><path d="M-55 -10L0 -46L55 -10" fill="none" stroke="#a44d55" stroke-width="7"/><rect x="-9" y="3" width="18" height="23" fill="#6d567e"/><rect x="-34" y="-5" width="18" height="17" fill="#dbf2e9"/><rect x="16" y="-5" width="18" height="17" fill="#dbf2e9"/>';
 const shop='<rect x="-54" y="-36" width="108" height="62" rx="4" fill="#aeb1df" stroke="#55426e" stroke-width="2"/><path d="M-58 -15H58L47 -33H-47Z" fill="#705391"/><rect x="-44" y="-9" width="55" height="29" rx="4" fill="#40325a"/><path d="M-33 8l7-12h17l7 12-7 2-4-6h-9l-4 6z" fill="#8ce4c7"/><rect x="23" y="-9" width="20" height="35" fill="#e6edf7"/>';
 return '<section class="town-section"><span class="kicker">YOUR ADVENTURE</span><h2>Explore Port Clyde</h2><p>Choose a place on the map or use the mission list below. Revisit any location to review your work.</p><svg class="town-map" viewBox="0 0 780 420" role="group" aria-label="Interactive Port Clyde town map"><rect width="780" height="420" rx="20" fill="#b9dec9"/><path d="M0 0H780V62Q680 105 780 164V420H695Q640 360 700 300Q730 260 650 190Q570 100 650 0Z" fill="#84bfcf"/><path d="M0 196Q180 160 375 205T690 193M375 0Q350 110 375 205T370 420M0 330Q180 300 370 330T680 328" stroke="#e8d7b9" stroke-width="37" fill="none"/><path d="M0 196Q180 160 375 205T690 193M375 0Q350 110 375 205T370 420M0 330Q180 300 370 330T680 328" stroke="#fff8e7" stroke-width="3" stroke-dasharray="9 10" fill="none"/><g fill="#6fa980"><circle cx="47" cy="43" r="24"/><circle cx="300" cy="49" r="17"/><circle cx="570" cy="53" r="20"/><circle cx="42" cy="360" r="24"/><circle cx="303" cy="378" r="18"/><circle cx="602" cy="378" r="21"/></g><text x="38" y="27" font-size="18" font-weight="800" fill="#244b49">PORT CLYDE</text><text x="735" y="120" transform="rotate(90 735 120)" fill="#24576e" font-weight="650">THE CLYDE</text>'+marker(178,105,'Clydebeat Festival','#festival',festival)+marker(482,105,'High School','#vault',school)+marker(178,263,'Home','#footprint',house)+marker(482,263,'Game Shop','#shop',shop)+'<text x="395" y="397" text-anchor="middle" font-size="13" fill="#365748">More town locations to discover in Cyber Investigator</text></svg><nav class="town-links" aria-label="Town locations"><a href="#festival">Festival · 2 missions</a><a href="#vault">High School · '+count(missions.find(m=>m.id==='vault'))+'/4 steps</a><a href="#footprint">Home · '+count(missions.find(m=>m.id==='footprint'))+'/4 steps</a><a href="#shop">Game Shop · bonus arcade</a></nav></section>';
}
function townFestival(){view.innerHTML='<a href="#home">Back to town map</a><section class="hero"><small>PORT CLYDE · CLYDEBEAT FESTIVAL</small><h1>Festival missions</h1><p>Help the ticket desk and investigate suspicious messages.</p></section><div class="cards">'+missionCards(true)+'</div>';topOfLearningPage();}
function townShop(){view.innerHTML='<a href="#home">Back to town map</a><section class="hero"><small>PORT CLYDE · OPTIONAL PRACTICE</small><h1>The Game Shop</h1><p>Three quick arcade cases. Play as often as you like. These do not count towards mission completion.</p></section>'+cyberBonusGames.shop.map((_,i)=>'<div data-bonus-mission="shop" data-bonus-step="'+i+'">'+bonusGamePanel('shop',i)+'</div>').join('')+'<a class="btn" href="#home">Return to Port Clyde</a>';bindBonusGames(view);topOfLearningPage();}
function home(){
  view.innerHTML=pupilEntry(code)+'<section class="hero"><small>Port Clyde · Clydebeat Festival</small><h1>Cyber Ready missions</h1><p>Help the Clydebeat crew prepare for opening day by spotting risks in festival tickets, messages, accounts and online posts.</p></section>'+townMap()+'<section class="briefing" aria-labelledby="briefing-title"><span class="kicker">Your festival briefing</span><h2 id="briefing-title">Help get Clydebeat ready!</h2><p class="briefing-lead">Port Clyde’s music festival opens soon. Leila and the crew are checking the ticket scanners, accounts and festival posts. Visitors buy tickets on the festival website and get a QR code to show at the gate. The code works like a digital ticket.</p><div class="briefing-grid"><article><h3>Your role</h3><p>Join the crew. Try the scanner, investigate messages and help everyone share the day safely. You do not need any cyber experience. Festival staff will make any changes to the real accounts and systems.</p></article><article><h3>What you will do</h3><p>Read the crew note and try the made-up example. Look for clues, then choose what to do next. You can use hints and try again as you learn.</p></article></div><p class="briefing-note"><strong>How to use the missions:</strong> Each mission has four steps. Start at Step 1 and follow the instructions. Answer all four questions before selecting Check my decisions. Then read the page feedback and try again if needed. After the four practice missions, you will get a fresh final challenge to complete with less guidance.</p><p class="briefing-note safety"><strong>Practice only:</strong> Every person, message, account and ticket here is made up. Never enter a real password, share a real ticket QR code, or use anyone’s private details.</p></section><div class="cards">'+missionCards()+'</div><p id="sync" role="status"></p>';
  document.querySelector('#join').onsubmit=e=>{e.preventDefault();const v=document.querySelector('#code').value.trim().toUpperCase();if(!validCode.test(v)){document.querySelector('#code-msg').textContent='Use DEMO-001 or the practice code supplied by your teacher.';return}readCode(v)};document.getElementById('try-demo').onclick=()=>readCode('DEMO-001');status();
}
function ordered(q,si,qi){
  const indexes=q.options.map((_,i)=>i);const offset=(si+qi+1)%indexes.length;
  return indexes.slice(offset).concat(indexes.slice(0,offset));
}
function control(m,s,q,qi,r){
  const values=ordered(q,activeStep,qi),selected=r.choices[qi],locked=r.passed?' disabled':'';
  if(((m.id==='vault'&&activeStep===1)||s.preview)&&qi<3)return '<label class="setting"><b>Question '+(qi+1)+' of 4 · '+q.prompt+'</b><select data-q="'+qi+'"'+locked+'><option value="">Choose one option</option>'+values.map(i=>'<option value="'+i+'"'+(selected===i?' selected':'')+'>'+q.options[i]+'</option>').join('')+'</select></label>';
  return '<fieldset><legend>Question '+(qi+1)+' of 4 · '+q.prompt+'</legend><p class="nav-help">Choose one answer. Submit all four for page feedback.</p>'+values.map(i=>'<label class="choice"><input type="radio" name="q'+qi+'" data-q="'+qi+'" value="'+i+'"'+(selected===i?' checked':'')+locked+'>'+q.options[i]+'</label>').join('')+'</fieldset>';
}
function pageFeedback(m,s,r){
 if(r.passed)return '<b>Well done — all four decisions are correct!</b><br>'+(m.id==='community'?shiftNotes[activeStep]:lessonTakeaway[m.id][activeStep]);
 if(!hints.length)return 'Read the situation and choose all four answers. Select Check my decisions when you are ready for feedback.';
 const complete=s.questions.every((q,i)=>Number.isInteger(r.choices[i]));
 if(!complete)return '<b>Have a go at all four questions.</b> Your choices are saved; answer the remaining questions before checking this page.';
 return '<b>You have '+(4-hints.length)+' of 4 decisions right. Keep going!</b><br>Review the situation using these prompts: '+[...new Set(hints.map(i=>s.questions[i].hint))].join(' ')+' Then submit the whole page again.';
}
function activity(m,focus=false){
  const rs=records(m),s=m.steps[activeStep],r=rs[activeStep],done=count(m)===4;
  const harbour=m.id==='community';
  const overview=harbour
    ? '<section class="harbour-hero"><div><span class="mission-sign">CYBER READY / MISSION 1</span><h1>Port Clyde<br>Goes Online</h1><p>'+m.intro+'</p></div></section>'
    : '<section class="hero"><small>Mission '+m.number+' · Lessons '+m.lessons+'</small><h1>'+m.title+'</h1><p>'+m.intro+'</p><progress max="4" value="'+count(m)+'"></progress> '+count(m)+' / 4 steps</section>';
  view.innerHTML='<a href="#home">All Cyber Ready missions</a>'+overview+'<nav class="activity-nav" aria-label="Mission '+m.number+' steps">'+m.steps.map((step,i)=>'<button type="button" data-step="'+i+'"'+(i===activeStep?' aria-current="step"':'')+'><span>'+(rs[i].passed?'✓ '+(i+1):i+1)+'</span>Step '+(i+1)+' · '+step.title+'</button>').join('')+'</nav><p class="nav-help">Each mission has four steps. Start with Step 1 and work through them in order. You can return to any step to review it. Your saved decisions stay in place.</p><section class="activity'+(harbour?' shift-work':'')+'" tabindex="-1"><div class="kicker">Lesson '+m.lessons.split('–')[activeStep<2?0:1]+' · Step '+(activeStep+1)+' of 4 · Planned '+s.time+' min</div><h2>'+s.title+'</h2><p>'+s.brief+'</p>'+teachingPanel(m.id,activeStep)+taskPanel(m.id,activeStep)+(harbour?shiftEvidence(activeStep):missionExhibit(m.id,activeStep,s,r))+s.questions.map((q,i)=>harbour&&activeStep===1&&i<3?'<div class="job-and-answer">'+crewJob(i)+control(m,s,q,i,r)+'</div>':control(m,s,q,i,r)).join('')+'<p id="decision-summary" tabindex="-1" role="status" class="'+(r.passed?'result':'hint')+'">'+pageFeedback(m,s,r)+'</p><div class="bar">'+(activeStep?'<button class="subtle" id="back">Previous step</button>':'')+(r.passed?(activeStep<3?'<button id="next">Go to Step '+(activeStep+2)+'</button>':''):'<button id="check">Check my decisions</button>')+(code==='DEMO-001'?'<button type="button" class="subtle" id="reset">Reset demo progress</button>':'')+'</div>'+(r.passed?'<p class="nav-help">'+(done?'You have finished this mission. Select Choose another mission below.':activeStep<3?'This step is complete. Use the Go to Step button below to continue.':'This step is complete. Use the step buttons above to finish any step without a tick.')+'</p>':'')+(code==='DEMO-001'?'<p class="nav-help">Reset is for the demo only. Pupils can use the step buttons to go back without resetting.</p>':'')+extensionPanel(m.id,activeStep,r.extension||'')+'</section>'+(done?'<section class="card"><span class="kicker">Mission complete</span><h2>'+m.badge+'</h2><p>You completed all four steps. You can review your answers below.</p><details><summary>Review mission record</summary>'+rs.map((v,i)=>'<h3>'+m.steps[i].title+'</h3><p>Checks: '+v.attempts+'</p><ul>'+m.steps[i].questions.map((q,j)=>'<li>'+q.prompt+' — '+q.options[v.choices[j]]+'</li>').join('')+'</ul>').join('')+'</details><a href="#home">Choose another mission</a></section>':'')+'<p id="sync" role="status"></p>';
  view.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{activeStep=Number(button.dataset.step);hints=[];activity(m,true)});
  view.onchange=e=>{if(e.target.dataset.q===undefined||r.passed)return;const idx=Number(e.target.dataset.q);r.choices[idx]=e.target.value===''?null:Number(e.target.value);persist();status();hints=[];document.getElementById('decision-summary').textContent='Choices saved. Submit all four answers for page feedback.';if(activeStep===1&&!harbour)view.querySelector('.exhibit-preview').innerHTML=m.id==='vault'?accountPreview(s,r):socialPreview(s,r)};
  const check=document.querySelector('#check');if(check)check.onclick=()=>{hints=s.questions.flatMap((q,i)=>r.choices[i]===q.answer?[]:[i]);if(s.questions.every((q,i)=>Number.isInteger(r.choices[i])))r.attempts++;r.passed=!hints.length;persist();activity(m);document.querySelector('#decision-summary').focus();};
  const reset=document.querySelector('#reset');if(reset)reset.onclick=()=>{if(!window.confirm('Are you sure you want to reset the DEMO-001 demo progress in this browser? This is only for the demo. Pupils can use the step buttons to go back without resetting.'))return;state={};for(const item of missions){try{localStorage.removeItem(prefix+'record/'+code+'/'+item.id)}catch{}}activeStep=0;hints=[];message='DEMO-001 demo progress reset in this browser.';persist();activity(m,true)};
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
  if(opening)return;
  const key=/^#record=([a-f0-9]{48})$/.exec(location.hash);
  if(key){openRecord(key[1]);return}
  hints=[];view.onchange=null;if(location.hash==='#festival'){townFestival();return}if(location.hash==='#shop'){townShop();return}const m=missions.find(x=>x.id===location.hash.slice(1));
  if(!m){home();topOfLearningPage();return}activeStep=records(m).findIndex(x=>!x.passed);if(activeStep<0)activeStep=3;activity(m);topOfLearningPage();
}
const queryCode=new URLSearchParams(location.search).get('code');let remembered=validCode.test(queryCode)?queryCode:'DEMO-001';if(!queryCode){try{const value=localStorage.getItem('cyberscot-active-code');if(validCode.test(value))remembered=value;}catch{}}readCode(remembered);window.addEventListener('hashchange',route);route();
