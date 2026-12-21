const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),wait=()=>new Promise(r=>setTimeout(r,50));
(async()=>{
 let copied,storage={},w;
 async function open(){
 const dom=new JSDOM(read('wording.html').replace('<script src="wording-editor.js?v=1"></script>',''),{runScripts:'dangerously',url:'https://example.test/cyberscot/wording.html'});
 w=dom.window;Object.assign(w.localStorage,storage);
 w.fetch=async name=>({ok:true,json:async()=>JSON.parse(read(name))});
 w.navigator.clipboard={writeText:async v=>{copied=JSON.parse(v)}};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.eval(read('wording-editor.js'));await wait()
 }
 await open();
 const $=id=>w.document.getElementById(id);
 assert.equal($('scene').selectedOptions[0].textContent,'Meet Katie');
 $('search').value='Scan the queue';$('search').dispatchEvent(new w.Event('input'));$('results').querySelector('button').click();
 const value='Tickets, please! <b>Gate</b> & $&';
 $('draft').value=value;$('draft').dispatchEvent(new w.Event('input'));
 assert(!$('review').disabled);storage={...w.localStorage};w.close();await open();
 $('review').click();assert($('diff').textContent.includes(value));$('copy').click();await wait();
 assert.equal(copied.pages.ready['Scan the queue'],value);
 $('search').value='Scan the queue';$('search').dispatchEvent(new w.Event('input'));$('results').querySelector('button').click();
 $('undo').click();assert($('review').disabled);w.close();
 for(const offline of [false,true]){
 const page=new JSDOM('<main></main>',{url:'https://example.test/cyberscot/ready/',runScripts:'dangerously'});
 const win=page.window,d=win.document;
 win.fetch=async()=>{if(offline)throw Error();return{ok:true,json:async()=>copied}};
 const s=d.createElement('script');s.dataset.page='ready';s.textContent=read('words.js').replace("new URL('wording.json',script.src)","new URL('wording.json',location.href)");d.body.append(s);await wait();
 d.querySelector('main').innerHTML='<section class="fghead"><h1>Scan the queue</h1></section><button>Scan the queue</button>';await wait();
 assert.equal(d.querySelector('h1').textContent,offline?'Scan the queue':value);
 assert(!d.querySelector('b'));assert.equal(d.querySelector('button').textContent,'Scan the queue');win.close()
 }
 console.log('Editor, draft restore, review, undo, publishing format, dynamic copy, plain text and offline fallback passed')
})().catch(e=>{console.error(e);process.exitCode=1})
