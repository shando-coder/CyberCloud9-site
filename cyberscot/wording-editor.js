'use strict';
(async()=>{
 const $=id=>document.getElementById(id),store='cyberscot-wording-v1',frame=$('page');
 const read=async file=>{const r=await fetch(file,{cache:'no-store'});if(!r.ok)throw Error('Could not load '+file);return r.json()};
 const [catalog,live]=await Promise.all([read('wording-scenes.json'),read('wording.json')]);
 const {scenes,fields,roots}=catalog;
 const validate=x=>x?.format===1&&x.pages&&Object.entries(x.pages).every(([scope,edits])=>Object.hasOwn(roots,scope)&&edits&&typeof edits==='object'&&Object.values(edits).every(v=>typeof v==='string'&&v.trim()&&v.length<=700));
 if(!validate(live))throw Error('The published wording file needs checking.');
 const values=x=>fields.map(f=>x.pages[f.scope]?.[f.value]??f.value),published=values(live);
 let draft=published.slice(),scene=0,id=0,preview=false,ready=false,changed=[],invalid=false;
 const index=fields.map((f,n)=>scenes.filter(s=>s.keys.includes(n)));
 const toFile=()=>{
  const file=JSON.parse(JSON.stringify(live));
  fields.forEach(({scope,value},n)=>{
   if(draft[n]===value){if(file.pages[scope])delete file.pages[scope][value]}
   else (file.pages[scope]??={})[value]=draft[n].trim()
  });
  return JSON.stringify(file,null,2)+'\n'
 };
 const matches=()=>live.format===1&&JSON.stringify(published);
 let conflict=false;
 try{
  const data=JSON.parse(localStorage.getItem(store));
  if(data?.base===matches()&&data.keys===JSON.stringify(fields)&&data.text.length===fields.length)draft=data.text;
  else if(data?.text&&JSON.stringify(published)!==JSON.stringify(data.text)){
   localStorage.setItem(store+'-old',JSON.stringify(data));conflict=true
  }
 }catch{}
 function persist(){
  changed=fields.map((f,n)=>n).filter(n=>draft[n]!==published[n]);
  invalid=changed.some(n=>!draft[n].trim());
  let msg=invalid?'Fill in the empty wording or undo it.':changed.length?changed.length+' edits saved in this browser':'No unpublished changes';
  try{
   if(changed.length)localStorage.setItem(store,JSON.stringify({base:matches(),keys:JSON.stringify(fields),text:draft}));
   else localStorage.removeItem(store)
  }catch{msg='Storage unavailable. Download your draft before leaving.'}
  $('saved').textContent=msg;$('review').disabled=invalid||!changed.length;$('backup').disabled=invalid;
  $('discard').disabled=!changed.length;$('undo').disabled=published[id]===draft[id];$('reset').disabled=draft[id]===fields[id].value;
 }
 function option(parent,value,text){const opt=document.createElement('option');opt.value=value;opt.textContent=text;parent.append(opt)}
 const groups=new Map();
 scenes.forEach((s,n)=>{if(!groups.has(s.group)){const group=document.createElement('optgroup');group.label=s.group;groups.set(s.group,group);$('scene').append(group)}option(groups.get(s.group),n,s.title)});
 const marks=()=>ready?[...frame.contentDocument.querySelectorAll('[data-word]')]:[];
 function paint(scroll){
  if(!ready)return;
  frame.contentDocument.body.classList.toggle('editing',!preview);
  for(const node of marks()){
   const key=+node.dataset.word;
   node.textContent=draft[key]||'…';node.classList.toggle('current',key===id);
   node.classList.toggle('edited',changed.includes(key));
   if(key===id&&scroll)node.scrollIntoView({block:'nearest'});
  }
 }
 function select(n,scroll=true){
  id=n;$('field').value=n;$('name').textContent=fields[n].role;$('draft').value=draft[n];$('original').textContent=published[n];
  $('shared').textContent=index[n].length>1?'Also used on '+(index[n].length-1)+' other screen(s). This edit updates them too.':'';
  persist();paint(scroll)
 }
 function show(n,key=scenes[n].keys[0]){
  scene=n;ready=false;const s=scenes[n];$('scene').value=n;
  $('field').replaceChildren();s.keys.forEach(j=>option($('field'),j,fields[j].role+' · '+published[j].slice(0,52)));
  select(key,false);
  frame.onload=()=>{
   const doc=frame.contentDocument;if(!doc?.body||doc.body.dataset.scene!==String(scene))return;
   ready=true;
   doc.addEventListener('click',e=>{
    e.preventDefault();const mark=e.target.closest('[data-word]');
    if(mark&&!preview){select(+mark.dataset.word,false);$('draft').focus({preventScroll:true});if(innerWidth<850)$('draft').scrollIntoView({block:'center'})}
   });
   paint(key!==s.keys[0])
  };
  frame.srcdoc='<!doctype html><html lang="en"><head><meta charset="utf-8">'+roots[s.scope].map(url=>'<link rel="stylesheet" href="'+url+'">').join('')+
   '<style>body{margin:0}main{padding:14px}body:not(.editing) details>summary{pointer-events:none}body.editing [data-word]{cursor:text;text-decoration:underline dotted #2588a7;text-underline-offset:4px}body.editing [data-word].edited{box-shadow:0 3px #2ba282}body.editing [data-word]:hover,body.editing [data-word].current{background:#ffdf83;color:#132f4c;outline:2px solid #ffdf83}*{overflow-wrap:anywhere}</style></head><body data-scene="'+n+'" class="'+s.scope+'">'+s.html+'</body></html>'
 }
 function change(v){draft[id]=v;persist();paint(false)}
 $('draft').oninput=e=>change(e.target.value);
 $('draft').onchange=()=>{change(draft[id].trim());$('draft').value=draft[id]};
 $('undo').onclick=()=>{change(published[id]);select(id)};
 $('reset').onclick=()=>{change(fields[id].value);select(id)};
 $('field').onchange=e=>select(+e.target.value);
 $('scene').onchange=e=>{clearSearch();show(+e.target.value)};
 function clearSearch(){$('search').value='';$('results').hidden=true}
 $('search').oninput=e=>{
  const q=e.target.value.trim().toLowerCase(),result=$('results');result.replaceChildren();result.hidden=!q;if(!q)return;
  fields.forEach((f,n)=>{
   const s=index[n][0];if(![s.group,s.title,draft[n],published[n],f.value].join(' ').toLowerCase().includes(q))return;
   const b=document.createElement('button'),t=document.createElement('strong');t.textContent=s.group+' / '+s.title+' · '+f.role;b.append(t,draft[n]);
   b.onclick=()=>{clearSearch();show(scenes.indexOf(s),n)};result.append(b)
  });
  if(!result.children.length)result.textContent='No matching text. Try a shorter phrase.'
 };
 $('toggle').onclick=()=>{
  preview=!preview;$('toggle').setAttribute('aria-pressed',String(preview));$('toggle').textContent=preview?'Return to editing':'Preview without highlights';
  $('guide').textContent=preview?'Read-only preview. Use the page menu to move between screens.':'Choose any underlined text to edit it. The other controls in this preview are examples.';
  $('editor').hidden=preview;document.querySelector('.desk').style.gridTemplateColumns=preview?'1fr':'';paint(false)
 };
 $('review').onclick=()=>{
  $('diff').replaceChildren();$('github').hidden=true;$('reviewStatus').textContent='';$('fallback').hidden=true;$('copy').disabled=false;
  for(const n of changed){
   const a=document.createElement('article'),title=document.createElement('strong'),s=index[n][0];title.textContent=s.group+' / '+s.title+' · '+fields[n].role;a.append(title);
   for(const line of ['Before · '+published[n],'After · '+draft[n]]){const p=document.createElement('p');p.textContent=line;a.append(p)}
   $('diff').append(a)
  }
  $('check').showModal()
 };
 $('close').onclick=()=>$('check').close();
 $('copy').onclick=async()=>{
  $('copy').disabled=true;$('github').hidden=true;
  try{
   const other=await read('wording.json');
   if(JSON.stringify(other)!==JSON.stringify(live))throw Error('The live wording changed. Download your draft before reloading and comparing edits.');
   const text=toFile();
   try{await navigator.clipboard.writeText(text);$('reviewStatus').textContent='Copied. Open GitHub and replace the file contents.'}
   catch{$('fallback').hidden=false;$('fallback').value=text;$('fallback').select();$('reviewStatus').textContent='Copy the selected text with Ctrl+C or Command+C first.'}
   $('github').hidden=false
  }catch(e){$('reviewStatus').textContent=e.message}finally{$('copy').disabled=false}
 };
 function download(text){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download='wording.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 $('backup').onclick=()=>download(toFile());
 $('load').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const obj=JSON.parse(await file.text());if(!validate(obj))throw Error();
   if(confirm('Load this file instead of your current draft? Check every change before publishing.')){draft=values(obj);show(scene,id)}
  }catch{alert('Choose a valid CyberScot wording.json file.')}finally{e.target.value=''}
 };
 $('discard').onclick=()=>{if(confirm('Discard all unpublished edits in this browser?')){draft=published.slice();show(scene,id)}};
 $('app').hidden=false;show(scenes.findIndex(s=>s.title==='Meet Katie'));
 if(conflict&&confirm('The website changed since your last draft. Download the old draft for comparison?')){
  const prior=JSON.parse(localStorage.getItem(store+'-old')),file={format:1,pages:{}};
  JSON.parse(prior.keys).forEach(({scope,value},n)=>{if(prior.text[n]!==value)(file.pages[scope]??={})[value]=prior.text[n]});download(JSON.stringify(file,null,2))
 }
})().catch(e=>{document.getElementById('saved').textContent='Editor unavailable. '+e.message});
