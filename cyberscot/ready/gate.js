function festivalGate(m){
 const rs=records(m),i=activeStep,r=rs[i],titles=['Scan the queue','Make a safe post','Issue crew passes','Reopen the gate'];
 const jobs=[
  'Drag each ticket onto the reader, or tap the reader. Check the result before you open the gate.',
  'Isla wants to share her ticket photo. Tap each private detail to cover it. Leave the festival, day and stage on show.',
  'Give each person only the tools their job needs. Drag a pass onto a person or tap a pass, then tap a name. Tap a worn pass to remove it.',
  'The main reader has stopped working. Leila says you can use the spare. Get it working without letting the same ticket in twice.'
 ];
 const tips=[
  'Only let someone in if the ticket is on today’s list and nobody has used it. If anything is wrong, send them to the help desk. They might have made an honest mistake.',
  'A stranger could copy the striped barcode or type the number below it. Hide both, and anything that identifies Isla or lets someone contact her.',
  'Read the job beside each name. A pass lets someone use one tool. A spare pass can stay on the hook. Never lend a login.',
  'A backup is a spare copy. Find the newest copy checked by the crew before the fault. Load it on the spare, connect to the gate and try a ticket that has already been used. It should be refused.'
 ];
 const extras=['What could the help desk check if two people turn up with the same code?','What else could a stranger learn from a photo taken outside your home?','Why might a shared staff account make it hard to find out who let a visitor in?','If no checked copy worked, how could Leila keep the queue safe?'];
 const d=r.gate??={v:11,log:[]};
 let note='',bad=false,selected=null,expanded=false;
 const button=(k,t,c='',attrs='')=>'<button type="button" data-job="'+k+'" class="'+c+'" '+attrs+'>'+t+'</button>';
 function check(value,ok,why){
  r.attempts++;d.log.push([value,ok]);if(d.log.length>20)d.log.shift();
  if(!ok){bad=true;note=why;d.mistakes=(d.mistakes||0)+1}
  return ok
 }
 function finish(){r.passed=true;d.firstTime=!d.mistakes}
 const tickets=[['Finn','K17','Saturday'],['Isla','B42','Saturday'],['Alex','T55','Sunday'],['Zara','P08','Saturday'],['Lewis','K17','Saturday']];
 const passNames=['Scan tickets','Change bookings','Run lights','Pay refunds'];
 const crew=[['Ava','Check tickets'],['Ben','Fix booking mistakes'],['Skye','Run the lights']];
 const fields=['Amplify Live','Isla Bell','Saturday','Main stage','isla@example.test','Barcode','B42'];
 const copies=[['10:00','Crew checked','32 visitors inside'],['10:15','Copy from an unknown phone','36 visitors inside'],['10:12','Crew checked','35 visitors inside']];
 function scan(k){
  const j=d.n||0,[name,id,day]=tickets[j],past=id==='B42'||(id==='K17'&&j>0),ok=!past&&day==='Saturday';
  const result=past?'Used at '+(id==='B42'?'09:52':'10:01'):day==='Sunday'?'Valid on Sunday only':'On today’s list · unused';
  if(k==='read')d.read=true;
  if(d.read&&['open','desk'].includes(k)){
   if(check(id+' / '+k,(k==='open')===ok,ok?'This ticket is unused and is for today. The visitor can go in.':past?'That code has already opened the gate. The help desk can check the booking privately.':'It’s Saturday. This pass is for tomorrow. Who can help?')){
    d.n=j+1;d.read=false;d.admit=(d.admit||0)+Number(ok);
    note=ok?name+' is in. The reader has marked '+id+' as used.':name+' is with the help desk. '+result+'.';
    if(d.n===tickets.length){finish();return ''}
    return scan('')
   }
  }
  return '<div class="fgline"><b>Saturday · Gate 1</b><span>'+j+' of 5 checked · '+(d.admit||0)+' inside</span></div><div class="fgpair"><div class="fgpass" draggable="true" data-carry="ticket"><small>AMPLIFY LIVE</small><strong>'+name+'</strong>'+day+'<i class="stripes"></i>'+id+'</div>'+
  '<div class="reader" data-drop="read">'+button('read',d.read?result:'Scan '+name+'’s ticket','screen')+'<small>'+(d.read?'Reader result':'Drop a ticket here')+'</small></div></div>'+
  (d.read?'<div class="fgactions">'+button('open','Open gate')+button('desk','Send to help desk','light')+'</div>':'')
 }
 function cover(k){
  const hidden=d.hide??=[];
  if(k.startsWith('mark')){const n=+k.slice(4);if(hidden.includes(n))hidden.splice(hidden.indexOf(n),1);else hidden.push(n);d.preview=false}
  if(k==='preview')d.preview=true;
  if(k==='edit')d.preview=false;
  if(k==='post'&&d.preview){
   const exposed=[5,6,1,4].find(n=>!hidden.includes(n)),lost=[0,2,3].find(n=>hidden.includes(n));
   if(check(hidden.slice(),exposed===undefined&&lost===undefined,exposed===5?'The stripes are a barcode. Someone could scan them from the photo.':exposed===6?'The ticket number still works even if you cover the stripes.':exposed===1?'Isla’s full name is still visible.':exposed===4?'A stranger could email Isla. Cover her email address.':'You covered part of the event details. Keep the festival, day and stage visible.')){
    finish();return ''
   }
   d.preview=false;note='Post stopped. '+note
  }
  return '<div class="fgline"><b>'+(d.preview?'Public preview':'Photo editor')+'</b><span>'+(d.preview?'Everyone could see this':'Tap again to uncover')+'</span></div><div class="fgphoto"><div class="fgcard">'+fields.map((v,n)=>{
   const label=hidden.includes(n)?'Covered':n===5?'<i class="stripes"></i>':v;
   return d.preview?'<div class="'+(hidden.includes(n)?'ink':'')+'">'+label+'</div>':button('mark'+n,label,hidden.includes(n)?'ink':'','aria-label="'+(hidden.includes(n)?'Uncover ':'Cover ')+v+'" aria-pressed="'+hidden.includes(n)+'"')
  }).join('')+'</div></div><div class="fgactions">'+(d.preview?button('edit','Edit photo','light')+button('post','Post to story'):button('preview','Preview my post'))+'</div>'
 }
 function passes(k){
  const assigned=d.worn??=[[],[3],[]];
  if(k.startsWith('pick'))selected=+k.slice(4);
  if(k.startsWith('give')){
   if(selected===null)note='Pick a pass from the rack first.';
   else{assigned.forEach(a=>{if(a.includes(selected))a.splice(a.indexOf(selected),1)});assigned[+k.slice(4)].push(selected);selected=null}
  }
  if(k.startsWith('off')){const n=+k.slice(3);assigned.forEach(a=>{if(a.includes(n))a.splice(a.indexOf(n),1)});selected=null}
  if(k==='test'){
   const wrong=assigned.findIndex((a,j)=>d.shift&&j===2?a.length!==0:a.length!==1||a[0]!==j);
   const who=crew[wrong]?.[0],w=assigned[wrong];
   if(check(assigned.map(a=>a.slice()),wrong<0,d.shift&&wrong===2?'Skye has finished. Take her pass back so nobody else can use it.':w?.some(n=>n!==wrong)?who+' can '+passNames[w.find(n=>n!==wrong)].toLowerCase()+'. That is outside their job. Take that pass back.':who+' cannot do their job yet. Check the rack.')){
    if(d.shift){finish();return ''}
    d.shift=true;note='All three tools work. Skye has finished her shift. Collect her pass, then check again.'
   }
  }
  return '<b>'+(d.shift?'Shift change · Skye is going home':'Pass rack · check Ben’s old pass too')+'</b><div class="rack">'+passNames.map((v,n)=>assigned.some(a=>a.includes(n))?'':button('pick'+n,v,'plastic','draggable="true" data-carry="'+n+'" aria-pressed="'+(selected===n)+'"')).join('')+'</div>'+
   crew.map(([name,job],n)=>'<div class="worker" data-drop="give'+n+'">'+button('give'+n,'<b>'+name+'</b> · '+(d.shift&&n===2?'Off duty':job),'person')+assigned[n].map(v=>button('off'+v,passNames[v]+' ×','issued','aria-label="Remove '+passNames[v]+' from '+name+'"')).join('')+'</div>').join('')+
   '<div class="fgactions">'+button('test','Check crew passes')+'</div>'
 }
 function recover(k){
  if(k==='power')d.power=true;
  if(!d.power)return '<div class="reader"><b>Main gate offline · 10:14</b><p>Last visitor entered at 10:11. The main reader has lost its list.</p>'+button('power','Switch on spare reader','mint')+'</div>';
  if(k.startsWith('copy')){d.copy=+k.slice(4);d.test=false;note='Copy loaded. You can test it safely on the spare.'}
  if(k==='cable')d.cable=true;
  if(k==='try'){
   const reason=d.copy===undefined?'Load a copy of the ticket list first.':d.copy===1?'The reader cannot verify who sent this file. Use a copy checked by the crew.':d.copy===0?'The spare let K17 in again. The 10:00 list is missing Finn’s visit at 10:01. Find a newer checked copy.':!d.cable?'The gate cannot hear the spare. Connect the cable.':'';
   if(check(['trial',d.copy,!!d.cable],!reason,reason)){d.test=true;note='K17 refused. The spare remembered Finn. Test an unused ticket next.'}
  }
  if(k==='valid'&&d.test){d.test=2;note='New ticket accepted. Both tests passed.'}
  if(k==='live'){
   if(check(['live',d.copy,d.test],d.test===2,'The gate stays closed until you test both a used ticket and an unused one.'))finish()
  }
  return '<div class="fgline"><b>Spare reader · test mode</b><span>Fault at 10:14</span></div><p>Load a backup. That’s a spare copy of the list. Finn entered at 10:01 with K17.</p><div class="backups">'+copies.map(([t,label,count],n)=>button('copy'+n,'<b>'+t+'</b><br>'+label+'<br>'+count,'light','aria-pressed="'+(n===d.copy)+'"')).join('')+'</div>'+
  '<div class="reader"><div class="fgline"><b>'+(d.copy===undefined?'No list':copies[d.copy][0]+' loaded')+'</b><span>'+(d.cable?'Cable connected':'Cable unplugged')+'</span></div><p>'+(d.test===2?'✓ K17 blocked · ✓ V84 accepted':d.test?'✓ K17 blocked · V84 waiting':'Test K17. It must stay blocked.')+'</p><div class="fgactions">'+(d.cable?'':button('cable','Plug in gate cable','mint'))+(d.test===2?'':d.test?button('valid','Test unused V84','mint'):button('try','Test used K17','mint'))+'</div></div><div class="fgactions">'+button('live','Reopen gate')+'</div>'
 }
 function render(k=''){
  note='';bad=false;
  const work=r.passed?'':[scan,cover,passes,recover][i](k);
  if(k||r.passed)persist();
  const result=['Two fans got in. Three went to the help desk. A copied ticket can look just like the real one.','Isla shared the news. Nobody can copy her ticket or see her private details.','Ava and Ben can do their jobs. Skye’s pass is back on the rack. Nobody can issue refunds.','The queue is moving again. Your spare reader stops repeat tickets and lets new fans in.'][i];
  view.innerHTML='<div class="bay-head"><a href="#map">Route map</a><a href="#book">My clue book</a></div><section class="fg"><div class="fghead"><small>Festival gate · Step '+(i+1)+' of 4</small><h1>'+titles[i]+'</h1><div class="meter">'+titles.map((t,n)=>'<i class="'+(rs[n].passed?'done':n===i?'here':'')+'"></i>').join('')+'</div></div>'+
  (r.passed?'<section class="fgwin"><small>✓ Clue saved</small><h2>'+(i===3?'Gate guardian badge earned!':'Job done!')+'</h2><p>'+result+'</p><p><b>'+gateClues[i]+'</b></p>'+(i===3?'<a class="btn" href="#map">Next stop · Post office →</a>':button('forward','Next · '+titles[i+1]+' →'))+'</section>':
  '<div class="fgbody"><div class="coach"><b>Leila · Gate team</b><p>'+jobs[i]+'</p><details '+(expanded?'open':'')+'><summary>Show me how</summary><p>'+tips[i]+'</p></details></div><div class="workbench">'+work+'<div class="response '+(bad?'retry':'')+'" role="status" tabindex="-1">'+note+'</div></div></div>')+
  '</section><details class="extension"><summary>Extra challenge (optional)</summary><p>'+extras[i]+'</p><label for="extension-notes">Your ideas</label><textarea id="extension-notes" rows="3" maxlength="4000">'+escapeLearningText(r.extension||'')+'</textarea><p class="extension-save" role="status"></p></details><p id="sync" role="status"></p>';
  bindExtension(v=>{r.extension=v;persist()});status();
  const root=view.querySelector('.fg'),help=root.querySelector('details');
  if(help)help.ontoggle=()=>{expanded=help.open;if(help.open&&!d.help){d.help=true;persist()}};
  root.onclick=e=>{
   const b=e.target.closest('[data-job]');if(!b)return;
   if(b.dataset.job==='forward'){activeStep++;festivalGate(m);topOfLearningPage();return}
   render(b.dataset.job)
  };
  root.ondragstart=e=>{const b=e.target.closest('[data-carry]');if(b)e.dataTransfer.setData('text/plain',b.dataset.carry)};
  root.ondragover=e=>{if(e.target.closest('[data-drop]'))e.preventDefault()};
  root.ondrop=e=>{
   e.preventDefault();const target=e.target.closest('[data-drop]'),val=e.dataTransfer.getData('text/plain');if(!target)return;
   if(i===0&&val==='ticket')render('read');
   if(i===2&&/^[0-3]$/.test(val)&&!d.worn.flat().includes(+val)){selected=+val;render(target.dataset.drop)}
  };
  if(k){
   if(r.passed){topOfLearningPage();return}
   let focus=note?root.querySelector('.response'):Array.from(root.querySelectorAll('[data-job]')).find(b=>b.dataset.job===k)||root.querySelector('button');
   focus?.focus({preventScroll:true});focus?.scrollIntoView?.({block:'nearest'})
  }
 }
 render()
}
const gateClues=['A ticket that looks real may already have been used.','Cover the barcode and ticket number before sharing a photo.','Give people only the tools they need. Take access back when the job ends.','Use a checked backup and test it before reopening.'];

