// Rebuild the author previews after changing pupil templates. Uses dummy progress only.
const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const scenes=[],fields=[],ids=new Map(),roots={};
const pause=()=>new Promise(r=>setTimeout(r,15));
async function open(page,scope){
 const dir=path.dirname(page);
 let html=read(page).replace(/<script[^>]*src="[^"]*words.js[^"]*"[^>]*><\/script>/g,'').replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g,(_,src)=>'<script>'+read(path.join(dir,src))+'</script>');
 const {window:w}=new JSDOM(html,{url:'https://example.test/cyberscot/'+page,runScripts:'dangerously',beforeParse(w){w.scrollTo=()=>{};w.localStorage.setItem('cyberscot-ready-v02/DEMO-001',JSON.stringify({bayIntro:true,community:Array(4).fill({passed:true})}))}});
 await pause();
 const s=w.document.createElement('script');s.dataset.catalog='yes';s.textContent=read('words.js');w.document.body.append(s);
 roots[scope]=[...w.document.querySelectorAll('link[rel=stylesheet]')].map(x=>path.join(dir,x.getAttribute('href')));
 return w
}
const roles={'H1':'Heading','H2':'Heading','A':'Link label','BUTTON':'Button','BLOCKQUOTE':'Katie’s message','LI':'Clue','B':'Label','SMALL':'Label'};
function take(w,scope,title,group){
 const main=w.document.querySelector('main').cloneNode(true),keys=[];
 main.querySelectorAll('script,style,.access,#sync,#notice,.inbox-tools,footer,.extension-save,textarea,.extension label').forEach(x=>x.remove());
 main.querySelectorAll('details').forEach(el=>el.open=true);
 main.querySelectorAll('img').forEach(el=>el.setAttribute('src',new URL(el.src).pathname.split('/cyberscot/')[1]));
 main.querySelectorAll('a,form,button,input').forEach(el=>{el.removeAttribute('href');el.removeAttribute('action');el.setAttribute('tabindex','-1')});
 w.collectWording(main,(t,el,value)=>{
  const k=scope+'|'+value;let id=ids.get(k);
  if(id==null){id=fields.length;ids.set(k,id);
   let role=el.closest('.coach details')?'Hint':el.closest('.coach')?'Instructions':el.closest('.extension')?'Extra challenge':el.closest('.fgwin')?'Success feedback':roles[el.tagName]||'Text';
   fields.push({scope,value,role})}
  const mark=w.document.createElement('span');mark.dataset.word=id;mark.textContent=value;
  t.replaceWith(t.data.match(/^\s*/)[0],mark,t.data.match(/\s*$/)[0]);if(!keys.includes(id))keys.push(id)
 });
 if(!keys.length)throw Error(title);
 scenes.push({title,group,scope,keys,html:main.outerHTML})
}
(async()=>{
 for(const [file,name,scope] of [['index','Welcome','landing'],['pupils','Pupil courses','pupils'],['teachers','Teacher resources','teachers']]){
  const w=await open(file+'.html',scope);take(w,scope,name,'Website');w.close()
 }
 const w=await open('ready/index.html','ready'),v=await open('demo/index.html','inbox');
 const shot=(name,g='Getting started')=>take(w,'ready',name,g);
 w.eval('welcome()');shot('Meet Katie');w.eval('katie()');shot('The ticket offer');
 w.document.querySelector('[data-risk]').click();w.document.querySelector('#decision button:last-child').click();shot('Katie’s result');
 w.eval('state={bayIntro:true};bayMap()');shot('Bracken Bay map');
 for(const [id,group] of [['community','Festival gate'],['inbox','Post office'],['vault','High school'],['footprint','The beach']]){
  for(let i=0;i<(id==='inbox'?5:4);i++){
   const b=id==='inbox',win=b?v:w;
   if(b)v.eval('current='+Math.min(i,3)+';finalOpen='+(i===4)+';render()');
   else w.eval('activeStep='+i+';activity(missions.find(m=>m.id==="'+id+'"))');
   const name=(i+1)+'. '+win.document.querySelector('.fghead h1').textContent;
   take(win,b?'inbox':'ready',name,group);
   if(b)v.eval((i===4?'state.wrap':'state.answers.P'+(i+1))+'.passed=true;render()');
   else w.eval('state.'+id+'['+i+'].passed=true;activity(missions.find(m=>m.id==="'+id+'"))');
   take(win,b?'inbox':'ready',name+' · result',group);
  }
 }
 for(let i=1;i<=3;i++){
  w.eval("state.vault.forEach(x=>x.passed="+(i>2)+");state.footprint.forEach(x=>x.passed=false);localStorage.setItem('cyberscot-inbox-v02:DEMO-001',JSON.stringify({completed:"+(i>1)+",answers:"+(i>1?"{P1:{passed:true},P2:{passed:true},P3:{passed:true},P4:{passed:true}}":"{}")+"}));bayMap()");
  shot('Map · '+['','Post office','High school','The beach'][i])
 }
 w.eval("state.footprint.forEach(x=>x.passed=true);localStorage.setItem('cyberscot-inbox-v02:DEMO-001',JSON.stringify({completed:true,answers:{P1:{passed:true},P2:{passed:true},P3:{passed:true},P4:{passed:true}}}));book()");
 shot('Clue book','Getting started');
 for(let i=0;i<4;i++){w.eval('state.bayRound='+i+';finale()');shot('Part '+(i+1),'Final case')}
 for(const btn of w.document.querySelectorAll('.phone button')){btn.click();if(!btn.isConnected)break}
 shot('Game unlock','Final case');
 w.close();v.close();
 fs.writeFileSync(path.join(__dirname,'..','wording-scenes.json'),JSON.stringify({roots,scenes,fields}));
 console.log(scenes.length,fields.length)
})().catch(e=>{console.error(e);process.exitCode=1})
