const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ctx={module:{exports:{}}};vm.runInNewContext(read('ready/missions.js'),ctx);const missions=ctx.module.exports;
function boot(kind,storage={}){
 const errors=[],calls=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 let html=read(kind==='ready'?'ready/index.html':'demo/index.html');html=html.replace(/<script[\s\S]*?<\/script>/g,'');
 const dom=new JSDOM(html,{url:'https://test.example/cyberscot/'+(kind==='ready'?'ready/':'demo/'),runScripts:'dangerously',virtualConsole:vc,beforeParse(w){w.scrollTo=o=>calls.push(o);w.HTMLElement.prototype.scrollIntoView=()=>{};w.confirm=()=>true;for(const [k,v]of Object.entries(storage))w.localStorage.setItem(k,v);}});
 const w=dom.window,d=w.document;const files=kind==='ready'?['ready/missions.js','ready/harbour.js','ready/teaching.js','ready/exhibits.js','learning-support.js','pupil-entry.js','progress-sync.js','ready/ready.js']:['learning-support.js','pupil-entry.js','progress-sync.js'];
 for(const f of files){const el=d.createElement('script');el.textContent=read(f);d.body.append(el);}
 if(kind==='inbox'){const el=d.createElement('script');el.textContent=read('demo/index.html').match(/<script>'use strict';([\s\S]*?)<\/script>/)[1];d.body.append(el);}
 const get=s=>d.querySelector(s);function input(s,value){const el=get(s);assert(el,'Missing '+s);if(el.type==='radio'||el.type==='checkbox')el.checked=value;else el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}));el.dispatchEvent(new w.Event('change',{bubbles:true}));}
 function submit(s){get(s).dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));}
 function snapshot(){return Object.fromEntries(Array.from({length:w.localStorage.length},(_,i)=>{const k=w.localStorage.key(i);return[k,w.localStorage.getItem(k)];}));}
 return{w,d,get,input,submit,snapshot,calls,errors,close(){assert.deepEqual(errors,[]);dom.window.close();}};
}
(async()=>{
let ready=boot('ready');await new Promise(r=>setTimeout(r,0));
// Map routes and arcade play leave the core progress record unchanged.
assert.equal(ready.d.querySelectorAll('.town-pin').length,4);
assert.equal(ready.d.querySelectorAll('.town-links a').length,4);
ready.w.location.hash='#festival';ready.w.dispatchEvent(new ready.w.Event('hashchange'));
assert.equal(ready.d.querySelectorAll('.cards .card').length,2);
ready.w.location.hash='#shop';ready.w.dispatchEvent(new ready.w.Event('hashchange'));
assert.equal(ready.d.querySelectorAll('[data-bonus-game]').length,3);
const initialArcade=ready.snapshot();
const firstArcade=ready.get('[data-bonus-mission="shop"][data-bonus-step="0"]');
firstArcade.querySelector('[data-bonus-check]').click();
assert.match(firstArcade.querySelector('.bonus-result').textContent,/Keep investigating/);
for(const i of [0,1,3])firstArcade.querySelector('[data-evidence="'+i+'"]').click();
firstArcade.querySelector('[data-bonus-check]').click();
assert.match(firstArcade.querySelector('.bonus-result').textContent,/Prize trap exposed/);
firstArcade.querySelector('[data-bonus-replay]').click();
assert.equal(firstArcade.querySelectorAll('[aria-pressed=true]').length,0);
assert.deepEqual(ready.snapshot(),initialArcade);
for(const m of missions){
 assert.equal(m.steps.length,4);
 ready.w.location.hash='#'+m.id;ready.w.dispatchEvent(new ready.w.Event('hashchange'));
 for(let si=0;si<4;si++){
  const step=m.steps[si];assert.equal(step.questions.length,4);
  const before=ready.calls.length;ready.get('[data-step="'+si+'"]').click();assert(ready.calls.length>before);assert.equal(ready.calls.at(-1).top,0);
  assert.equal(ready.d.querySelectorAll('.extension').length,1);
  if(m.id==='community'&&si===0){const p=ready.get('.extension');const beforeBonus=ready.snapshot();for(const i of [0,2])p.querySelector('[data-evidence="'+i+'"]').click();p.querySelector('[data-bonus-check]').click();assert.match(p.querySelector('.bonus-result').textContent,/Ticket rescue complete/);assert.deepEqual(ready.snapshot(),beforeBonus);}
  ready.input('#extension-notes','Optional discussion only.');assert(!ready.get('#decision-summary').textContent.includes('Well done'));
  ready.get('#check').click();assert(ready.get('#decision-summary').textContent.includes('all four questions'));
  function choose(qi,val){const select=ready.get('select[data-q="'+qi+'"]');ready.input(select?'select[data-q="'+qi+'"]':'input[data-q="'+qi+'"][value="'+val+'"]',select?String(val):true);}
  step.questions.forEach((q,i)=>choose(i,(q.answer+1)%3));assert(!ready.get('#decision-summary').textContent.includes('0 of 4'));assert.equal(ready.d.querySelectorAll('.answer-feedback.correct').length,0);
  ready.get('#check').click();assert(ready.get('#decision-summary').textContent.includes('0 of 4'));
  step.questions.forEach((q,i)=>choose(i,q.answer));assert(!ready.get('#decision-summary').textContent.includes('Well done'));
  ready.get('#check').click();assert(ready.get('#decision-summary').textContent.includes('all four decisions are correct'));
 }
}
const readyStorage=ready.snapshot();ready.close();
ready=boot('ready',readyStorage);await new Promise(r=>setTimeout(r,0));ready.w.location.hash='#community';ready.w.dispatchEvent(new ready.w.Event('hashchange'));assert.equal(ready.d.querySelectorAll('[data-step]').length,4);assert(ready.get('#decision-summary').textContent.includes('Well done'));ready.close();
// A new browser/device has separate storage; the same code cannot recover progress.
ready=boot('ready');await new Promise(r=>setTimeout(r,0));assert(ready.get('#view').textContent.includes('0 of 4'));ready.close();
let inbox=boot('inbox',readyStorage);await new Promise(r=>setTimeout(r,0));assert.equal(inbox.get('#candidate').value,'DEMO-001');
const answers=[['suspicious',['destination','secret']],['plausible',['expected','route']],['uncertain',['unexpected','secret']],['plausible',['route','impact']]];
answers.forEach(([kind,clues],i)=>{
 const before=inbox.calls.length;inbox.get('[data-message="'+i+'"]').click();assert(inbox.calls.length>before);assert.equal(inbox.calls.at(-1).top,0);
 assert(!inbox.get('#finalForm'));assert(!inbox.get('#reason'));assert.equal(inbox.d.querySelectorAll('.extension').length,1);
 inbox.input('#extension-notes','Teacher-directed extra');inbox.submit('#answer');assert(inbox.get('#feedback').textContent.includes('all four questions'));
 inbox.input('#classification',kind);clues.forEach(c=>inbox.input('[name="clues"][value="'+c+'"]',true));inbox.input('[name="action"][value="click"]',true);inbox.input('#route','known');assert.equal(inbox.get('#feedback').textContent,'');
 inbox.submit('#answer');assert(inbox.get('#feedback').textContent.includes('3 of 4'));
 inbox.input('[name="action"][value="safe"]',true);assert.equal(inbox.get('#feedback').textContent,'');inbox.submit('#answer');assert(inbox.get('#feedback').textContent.includes('Well done'));
});
const before=inbox.calls.length;inbox.get('#reflect').click();assert(inbox.calls.length>before);assert.equal(inbox.d.querySelectorAll('#finalForm select').length,4);assert.equal(inbox.d.querySelectorAll('.extension').length,1);
for(const k of ['finalClue','finalWhy','finalAction','finalReport'])inbox.input('#'+k,'b');assert.equal(inbox.get('#badge').textContent,'');inbox.submit('#finalForm');assert(inbox.get('#badge').textContent.includes('Re-read the case'));
for(const k of ['finalClue','finalWhy','finalAction','finalReport'])inbox.input('#'+k,'a');assert.equal(inbox.get('#badge').textContent,'');inbox.get('[data-review="0"]').click();inbox.get('#open-final').click();assert.equal(inbox.get('#finalClue').value,'a');inbox.submit('#finalForm');assert(inbox.get('#badge').textContent.includes('Well done'));
const saved=inbox.snapshot();inbox.close();inbox=boot('inbox',saved);await new Promise(r=>setTimeout(r,0));assert.equal(inbox.get('#step-count').textContent,'4 / 4 steps completed');inbox.close();
inbox=boot('inbox');await new Promise(r=>setTimeout(r,0));assert.equal(inbox.get('#step-count').textContent,'0 / 4 steps completed');inbox.close();
// Option lengths: prevent correct choices standing out just by being longer.
let groups=0,correctLongest=0,maxRatio=0;
for(const m of missions)for(const step of m.steps)for(const q of step.questions){const lengths=q.options.map(x=>x.split(/\s+/).length);const ratio=Math.max(...lengths)/Math.min(...lengths);assert(ratio<=1.6,JSON.stringify({q:q.prompt,lengths}));groups++;if(lengths[q.answer]>Math.max(...lengths.filter((_,i)=>i!==q.answer)))correctLongest++;maxRatio=Math.max(maxRatio,ratio);}
console.log(JSON.stringify({readySteps:12,inboxSteps:4,finalQuestions:4,extensions:17,pageFeedback:'PASS',navigationTop:'PASS',sameBrowserResume:'PASS',demoIsolation:'PASS (online restore covered by progress-sync.cjs)',readyAnswerGroups:groups,uniquelyLongestCorrect:correctLongest,maxOptionWordRatio:maxRatio},null,2));

})().catch(e=>{console.error(e);process.exitCode=1;});
