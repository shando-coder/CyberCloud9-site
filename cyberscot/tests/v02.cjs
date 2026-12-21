const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs'),assert=require('assert')
const load=require('./load-page.cjs'),wait=()=>new Promise(r=>setTimeout(r,25))
let w,err=[],store={},el=q=>w.document.querySelector(q)
async function boot(h){
if(w){store={...w.localStorage};w.close()}
const vc=new VirtualConsole();vc.on("jsdomError",e=>{err.push(e.message.slice(0,180))})
w=new JSDOM(load(h==='#inbox'?'inbox':'ready'),{virtualConsole:vc,url:'https://local.test/cyberscot/'+(h==='#inbox'?'demo/':'ready/'+h),runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};Object.entries(store).forEach(([k,v])=>w.localStorage.setItem(k,v))}}).window;await wait()}
function click(q){const b=el(q);if(!b)throw Error(q+' '+el('h1')?.textContent+' '+el('.response')?.textContent+' '+err);b.click()}
function jobs(a,attr='act'){a.split(' ').forEach(x=>click('[data-'+attr+'="'+x+'"]'))}
async function run(){
await boot('#home');click('.btn');await wait();click('[data-risk]');click('#decision button:last-child');click('.btn');await wait();click('.island a');await wait()
assert(el('#extension-notes')); assert(!el('a[href="#harbour"]'));jobs('read desk','job');assert(el('.retry'));
jobs('read open read desk read desk read open read desk forward mark1 mark4 mark5 mark6 preview post forward pick0 give0 pick1 give1 pick2 give2 test off3 test off2 test forward power copy2 cable try valid live','job')
click('.fgwin a');await wait();assert(el('.island a').pathname==='/cyberscot/demo/');await boot('#inbox');
jobs('open line2 report line3 report forward ring contacts call pin forward scan0 take0 scan1 finish forward add1 add2 send add2 add3 send forward lift alert peel check')
assert(el('.fgwin'));console.log('inbox passed');await boot('#map');assert.equal(el('.island a').hash,'#vault');click('.island a');await wait()
jobs('try word0 word1 word2 lock word0 word3 word4 lock word0 word5 lock forward pair');await boot('#vault')
let code=el('.digits').textContent;jobs(code.split('').map(v=>'num'+v).join(' ')+' match forward allow deny allow deny block forward end1 end3 audit recovery end5 audit');assert(el('.fgwin'));console.log('vault passed')
click('.fgwin a');await wait();assert.equal(el('.island a').hash,'#footprint');click('.island a');await wait()
jobs('zoom qr number publish crop publish forward ask0 ask1 face1 loc friends look post forward');jobs('forwardPhoto log report block tell forward snap photo spot app transfer snap transfer')
assert(el('.fgwin'));console.log('beach passed');click('.fgwin a');await wait();assert.equal(el('.itinerary a').hash,'#final');click('.itinerary a');await wait()
for(let j=0;j<4;j++){let before=el('h1');for(let n=0;n<3&&before===el('h1');n++)w.document.querySelectorAll('.phone button')[n].click()}
assert(el('a[href="#harbour"]'));console.log('rescue unlocked',err);assert(!err.length);w.close()}
run().catch(e=>{console.error(e,err);process.exit(1)})
