'use strict';
// Amplify Live Rescue • Bracken Bay. All geometry and shading are generated locally.
function runHarbour(host,leave){
 host.innerHTML=`<section class="harbour3" tabindex="0" aria-label="Amplify Live Rescue game">
 <canvas aria-label="First-person view of Bracken Bay"></canvas>
 <div class="bh-top"><div><small>AMPLIFY LIVE RESCUE</small><strong class="bh-task"></strong></div><button class="bh-pause">Ⅱ <span>Pause</span></button></div>
 <div class="bh-compass"></div><div class="bh-target">+</div>
 <div class="bh-info" role="status"></div>
 <div class="bh-bag"></div>
 <div class="bh-touch"><div class="bh-pad"><button data-k="w" aria-label="Forward">▲</button><button data-k="a" aria-label="Left">◀</button><button data-k="s" aria-label="Back">▼</button><button data-k="d" aria-label="Right">▶</button></div><button class="bh-jump">Jump</button></div>
 <button class="bh-use"></button><div class="bh-modal"></div></section>`;
 const root=host.firstElementChild,$=s=>root.querySelector('.bh-'+s),canvas=root.querySelector('canvas');
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
 const ctl=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{signal:ctl.signal});
 let winTime=0,frame,ac,dead=false,paused=true,won=false,keys={},drag=null;
 function stop(){
  if(dead)return;dead=true;cancelAnimationFrame(frame);ctl.abort();ac?.close();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  if(gl){gl.getExtension('WEBGL_lose_context')?.loseContext()}
  root.remove();
 }
 function exit(){stop();leave()}
 function dialog(title,body,buttons){
  paused=true;keys={};drag=null;
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  const pane=$('modal');pane.classList.remove('compare','editing');pane.hidden=false;
  pane.innerHTML='<article><small>BRACKEN BAY &nbsp; / &nbsp; AMPLIFY LIVE</small><h1>'+title+'</h1>'+body+'<div></div></article>';
  for(const [name,action] of buttons){const b=document.createElement('button');b.textContent=name;b.onclick=action;pane.querySelector('div').append(b)}
  pane.querySelector('button').focus({preventScroll:true});
 }
 if(!gl){dialog('3D graphics are off','<p>Open this game in Edge or Chrome with hardware acceleration on.</p>',[['Leave game',exit]]);return stop}
 let retryStop;
 function graphicsError(error){
  cancelAnimationFrame(frame);
  console.error('Amplify Live Rescue graphics',error);
  dialog('The harbour could not load','<p>Try starting the game again. Your course progress is safe.</p>',[['Try again',()=>{stop();retryStop=runHarbour(host,leave)}],['Leave game',exit]]);
 }
 on(canvas,'webglcontextlost',e=>{e.preventDefault();graphicsError('Graphics context lost')});
 try {
 const prog=gl.createProgram();
 function shader(kind,src){
  const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog,s);gl.deleteShader(s);
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 position,colour;attribute vec2 uv;attribute float material;
 uniform vec3 eye;uniform vec4 angle;uniform float aspect;uniform mediump float clock;
 varying mediump vec3 tint,world;varying mediump vec2 tex;varying mediump float depth,kind;
 void main(){
  vec3 p=position;
  if(material==2.)p.y+=sin(p.x*.8+clock*1.5+p.z*.4)*.06;
  if(material==3.)p.y+=sin(clock*3.+p.x*.1)*.15;
  if(material==4.)p.x+=sin(clock*.075)*5.;
  vec3 v=p-eye;
  float side=v.x*angle.y+v.z*angle.x;
  float f=v.x*angle.x-v.z*angle.y;
  float up=v.y*angle.w-f*angle.z;
  float z=v.y*angle.z+f*angle.w;
  gl_Position=vec4(side*1.32/aspect,up*1.32,z*1.0016-.141,z);
  world=p;tex=uv;depth=z;tint=colour;kind=material;
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying mediump vec3 tint,world;varying mediump vec2 tex;varying mediump float depth,kind;
 uniform mediump float clock;uniform float show;
 float noise(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
 void main(){
  vec3 c=tint;
  if(kind<.5){
   c*=.975+.045*noise(floor(tex*16.));
  }else if(abs(kind-2.)<.2){
   float a=noise(floor(tex*vec2(2.,6.)+vec2(clock*.65,0.)));
   c+=vec3(.23,.19,.14)*step(.94,a)+.055*a;
  }else if(abs(kind-5.)<.2){c*=.3+show*(.8+.32*sin(clock*6.+world.x*2.));}
  else if(abs(kind-6.)<.2){c=mix(vec3(.92,.93,.81),vec3(.16,.58,.93),smoothstep(-1.,36.,world.y));}
  float fog=smoothstep(29.,74.,depth);
  if(kind<5.5)c=mix(c,vec3(.78,.895,.95),fog*.86);
  gl_FragColor=vec4(c,1.);
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
 const loc=n=>gl.getUniformLocation(prog,n),eye=loc('eye'),angle=loc('angle'),clock=loc('clock'),aspect=loc('aspect'),show=loc('show');
 const attrs=['position','colour','uv','material'].map(k=>gl.getAttribLocation(prog,k));
 let verts=[],walls=[],seed=9237;
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const palette=(hex,shade)=>[hex>>16,(hex>>8)&255,hex&255].map(n=>n*shade/255);
 function face(a,b,c,d,color,light,u,v,m){
  const rgb=palette(color,light);
  for(const [p,x,y] of [[a,0,0],[b,u,0],[c,u,v],[a,0,0],[c,u,v],[d,0,v]])verts.push(...p,...rgb,x,y,m);
 }
 // x and z are centres. y is the bottom of each cuboid.
 function box(x,y,z,w,h,l,col,m=0,solid=false){
  const a=x-w/2,b=x+w/2,c=z-l/2,d=z+l/2,t=y+h;
  face([a,t,c],[b,t,c],[b,t,d],[a,t,d],col,1,w,l,m);
  if(h>0){
   face([a,y,d],[b,y,d],[b,t,d],[a,t,d],col,.91,w,h,m);
   face([a,y,c],[b,y,c],[b,t,c],[a,t,c],col,.71,w,h,m);
   face([a,y,c],[a,y,d],[a,t,d],[a,t,c],col,.82,l,h,m);
   face([b,y,c],[b,y,d],[b,t,d],[b,t,c],col,.64,l,h,m);
   if(y>0)face([a,y,c],[b,y,c],[b,y,d],[a,y,d],col,.52,w,l,m);
  }
  if(solid)walls.push([a,b,c,d,t]);
 }
 function upload(buf){
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
  const n=verts.length/9;verts=[];return n;
 }
 function draw(buf,n){
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,[3,3,2,1][i],gl.FLOAT,false,36,[0,12,24,32][i])});
  gl.drawArrays(gl.TRIANGLES,0,n);
 }
 function taper(x,y,z,r,t,h,col,sides=10,m=1){
  const pt=(i,rad,dy)=>[x+Math.cos(i*2*Math.PI/sides)*rad,y+dy,z+Math.sin(i*2*Math.PI/sides)*rad];
  for(let i=0;i<sides;i++){
   const a=pt(i,r,0),b=pt(i+1,r,0),c=pt(i+1,t,h),d=pt(i,t,h);
   face(a,b,c,d,col,.81+.16*Math.sin((i+.5)*6.283/sides-1),1,1,m);
   if(t)face(c,d,[x,y+h,z],[x,y+h,z],col,1,1,1,m);
  }
 }
 const stone=0x647281,wood=0xa15b34,cream=0xffe8ba,ink=0x202c45,gold=0xffc747,mint=0x57ffd1,red=0xff504b,sea=0x208eb5;
 box(0,-10,0,108,67,108,0x79caff,6);
 box(0,-.58,0,103,0,103,sea,2);
 for(let j=0;j<36;j++){
  const a=j*.175,r=36+rand()*12,x=Math.cos(a)*r,z=Math.sin(a)*r,h=4+rand()*10;
  taper(x,-1,z,10,1.1,h,0x47768a,7);
  if(h>10)taper(x,h-3,z,2.55,1.08,2.07,0xd2ece9,7);
 }
 for(let j=0;j<27;j++){
  const x=rand()*80-40,z=rand()*80-40,y=14+rand()*12;
  box(x,y,z,8,1,4,0xffffff,4);box(x+1,y+1,z,4,1,3,0xffffff,4);
 }
 box(12,14,-49,6,6,.4,0xffedac,1);
 box(0,-2,0,45,1.65,49,0xb4875b);box(0,-.35,0,45,.32,49,0xf0d394);
 box(0,-.03,0,41,.03,45,0x69b599);
 for(let j=0;j<510;j++)box(Math.floor(rand()*40)-19,.004,Math.floor(rand()*44)-21,1,0,1,rand()>.52?0x6ab89a:0x73bca1);
 for(const [x,z,w,l] of [[0,0,5,43],[0,8,31,4],[0,-6,34,4],[-12,1,4,17],[12,1,4,17],[0,-13,19,7]]){
  box(x,.01,z,w,0,l,0xd9ae71);
 }
 for(let j=0;j<100;j++)box((rand()-.5)*4,.016,rand()*39-19,.5,0,.5,0xe9c58c);
 function pine(x,z,h){
  box(x,.021,z,3.5,0,3,0x518d7c);
  box(x,0,z,.76,h,.76,wood,0,true);
  for(let k=0;k<3;k++)taper(x,h*.47+k*1.04,z,1.94-.41*k,0,2.55,[0x196056,0x237964,0x399477][k],8);
 }
 function house(x,z,roof){
  box(x,0,z,5,3.6,5,cream,0,true);
  for(const s of [-1,1]){
   const a=[x+3*s,3.5,z-3],b=[x+3*s,3.5,z+3];
   face(a,b,[x,5.7,z+3],[x,5.7,z-3],roof,s<0?1:.76,4,6,1);
   const peak=[x,5.7,z+s*2.5];
   face([x-2.6,3.5,z+s*2.5],[x+2.6,3.5,z+s*2.5],peak,peak,cream,.9,1,1,1);
  }
  box(x+1.5,4,z,1,2,1,stone);
  for(const side of [-1,1]){
   box(x,0,z+side*2.54,1.12,2.3,.12,wood);
   for(const dx of [-1.6,1.6]){
    box(x+dx,1.25,z+side*2.55,1,1.25,.13,0x61c5ee,1);
    box(x+dx,1.82,z+side*2.64,1,.1,.1,cream);
    box(x+dx,1.25,z+side*2.64,.1,1.25,.1,cream);
    box(x+side*2.55,1.3,z+dx,.12,1.15,1,0x69bbd5,1);
   }
  }
 }
 for(const s of [-1,1]){
  house(s*7,1,s<0?0xdc594c:0x396da7);house(s*14,16,s<0?0x267779:0xae5156);
  for(const z of [-18,-11,-2,5,12,20])pine(s*18,z,3+rand()*2);
  for(const z of [-12,14,20])pine(s*6,z,3.3);
  for(const z of [-10,-2,5,12,19]){
   box(s*3.1,0,z,.22,3.2,.22,wood,0,true);box(s*3.1,3.2,z,.64,.69,.64,0xffdf81,1);box(s*3.1,3.9,z,.83,.18,.83,ink);
  }
 }
 for(let j=0;j<180;j++){
  let x=(rand()-.5)*39,z=(rand()-.5)*42;
  if(Math.abs(x)<4||Math.abs(z-8)<3||Math.abs(z+6)<3||Math.abs(Math.abs(x)-12)<2.5)continue;
  box(x,0,z,.08,.38,.08,0x528539);box(x,.36,z,.22,.2,.22,[0xf66c84,0xffdb41,0xffffff][j%3]);
 }
 // Lighthouse, festival stage, speakers, bunting and boats.
 for(let k=0;k<5;k++)taper(15,k*2.3,-17,2.55-k*.22,2.33-k*.22,2.3,k%2?0xe2483b:0xfff6df,16);
 walls.push([12.6,17.4,-19.4,-14.6,14]);
 taper(15,11.5,-17,2,2,.42,ink,16);taper(15,11.92,-17,1.2,1.2,1.65,gold,16);taper(15,13.57,-17,1.8,0,1.4,ink,16);
 box(0,0,-19,16,1,6,ink,0,true);box(0,1,-21,16,7,1,ink);
 for(let i=-6;i<=6;i++)box(i,1,-20.45,.79,2+rand()*4,.15,[0xff498e,0x4cfffb,0x985cff,gold][(i+6)%4],5);
 box(0,8,-19,17,.5,7,ink);
 for(const s of [-1,1]){
  box(s*7,1,-16.5,1.7,7,1.4,stone);
  for(let i=0;i<3;i++){box(s*5.5,1+i*1.6,-16.4,1.6,1.6,1,ink);box(s*5.5,1.3+i*1.6,-15.87,1,1,.1,0x536286)}
  box(s*27,-.5,3,3,1.25,7,red);box(s*27,.75,3,.2,6,.2,wood);
  for(let j=0;j<5;j++)box(s*27,1.6+j,3+(5-j)*.36,.12,1,(5-j)*.72,cream);
 }
 for(const z of [12,5,-2,-10])for(let i=-6;i<=6;i++){
  const x=i*.5,y=4.6+i*i*.018,p=[x,y-.64,z];
  face([x-.25,y,z],[x+.25,y,z],p,p,[gold,red,mint,0xc989ff][(i+6)%4],1,1,1,1);
 }
 const scenery=gl.createBuffer(),objects=gl.createBuffer(),nScene=upload(scenery);

 let x=0,z=19,y=0,vy=0,yaw=0,pitch=-.09,phase=0,stock=0,nObj=0,bob=0,notice='',until=0;
 const site=(x,z,name)=>({x,z,name});
 const groups=[
  [site(0,13,'Gate computer')],
  [site(-15,8,'Ticket desk'),site(-11,12,'Prize booth'),site(-8,7,'Bus stop')],
  [site(8,8,'Music store'),site(12,12,'Sound van'),site(16,7,'Crew tent')],
  [site(12,-3,'Katie’s phone'),site(16,-7,'Leila’s laptop'),site(8,-6,'Rory’s iPad')],
  [site(-15,-5,'Mixer'),site(-11,-3,'Guest phone'),site(-7,-7,'Light desk'),site(-12,-10,'Old tablet')],
  [site(-2,-11,'Photo booth')],
  [site(10,-12,'Radio desk')],
  [site(0,-14,'Stage computer')]
 ];
 const titles=['The blackout','Find the fake site','Recover the music','Protect the crew','Guard the network','Edit the poster','Check the caller','Bring back the show'];
 const hints=['Walk up to the gold marker. Press E or tap Read alert.','Inspect all three screens. Keep the real sites running.','Find three saved copies. Try them on the spare player.','Check each sign-in request to power a battery.','Check four devices. Only approved equipment can run the stage.','Help Katie share a safe message with the crowd.','A caller wants to change the show. Find the radio desk.','Use what you found to bring the stage online.'];
 const names=['Read alert','Inspect site','Try copy','Check sign-in','Check device','Edit poster','Answer radio','Start soundcheck'];
 const distance=o=>Math.hypot(x-o.x,z-o.z);
 const pending=()=>groups[phase].filter(o=>!o.used);
 const target=()=>nearest(pending());
 const nearest=list=>list.slice().sort((a,b)=>distance(a)-distance(b))[0];
 const usable=()=>nearest(pending().filter(o=>distance(o)<2.45));
 let retries=0,firstTry=0,doneCount=0;
 const shuffled=arr=>{const copy=arr.slice();for(let n=copy.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[copy[n],copy[j]]=[copy[j],copy[n]]}return copy};
 function setup(){
  for(const list of groups)for(const o of list){o.used=false;o.blocked=false;o.tried=false;o.draft=null;o.part=0;o.seen=false}
  retries=firstTry=doneCount=0;
  const links=shuffled(['amplifylive.example','amplifylive.example',Math.random()<.5?'amplify-live.example':'amplifylive-pass.example']);
  const copies=shuffled([{time:'09:20',safe:true},{time:'09:55',safe:false},{time:'10:12',safe:true}]);
  groups[1].forEach((o,i)=>o.address=links[i]);
  groups[2].forEach((o,i)=>Object.assign(o,copies[i]));
 }
 setup();
 function rebuild(){
  for(const [i,list] of groups.entries())for(const o of list){
   const a=o.x,b=o.z,active=phase===i&&!o.used&&!o.checked&&!won;
   if(i===3&&o.used)continue;
   box(a,.03,b,1.7,.19,1.7,active?gold:stone);
   if(i===3){
    taper(a,.22,b,.44,.44,1.12,0x08bce4,12);
    for(const dy of [.22,.55,.88,1.22])taper(a,dy,b,.47,.47,.09,ink,12);
    taper(a,1.34,b,.24,.24,.13,mint,12);
   }else if(i===4&&o.blocked){
    taper(a,.22,b,.82,.56,1.6,0x146785,8);
    for(const dy of [.54,1,1.46])taper(a,dy,b,.92-dy*.16,.92-dy*.16,.1,mint,8);
   }else{
    const light=o.used||o.checked?mint:active?gold:0x7f93ab;
    box(a,.22,b,1.19,1.17,1.19,ink);box(a,1.39,b,1.24,.22,1.24,light,1);
    for(let s of [-1,1]){
     box(a,.55,b+.61*s,.87,.57,.05,light,1);box(a+.61*s,.55,b,.05,.57,.87,light,1);
    }
    if(i===1||i===4)box(a,.03,b-1.65,.27,.055,2.2,o.blocked?stone:o.used?mint:red);
   }
   if(active&&!o.checked){
    taper(a,2.08,b,0,.5,.62,gold,6,3);taper(a,2.7,b,.5,0,.62,gold,6,3);
    box(a,2.68,b,.28,.54,.28,gold,3);
   }
  }
  if(won)for(let j=0;j<160;j++)box(rand()*19-9.5,rand()*9+2,rand()*5-17,.15,.23,.15,[red,mint,gold,0xf98bff][j%4],3);
  nObj=upload(objects);
 }
 function tone(freq,delay=0){
  if(!ac)return;
  const at=ac.currentTime+delay,s=ac.createOscillator(),v=ac.createGain();
  s.frequency.value=freq;s.type='triangle';v.gain.setValueAtTime(.14,at);v.gain.exponentialRampToValueAtTime(.001,at+.25);
  s.connect(v);v.connect(ac.destination);s.start(at);s.stop(at+.26);
 }
 function say(s){notice=s;until=performance.now()+3500}
 function aim(){const t=target();if(t){yaw=Math.atan2(t.x-x,z-t.z);pitch=-.08}}
 function card(title,body,buttons,note=''){
  dialog(title,body+(note?'<p class="reason" role="status">'+note+'</p>':''),[...buttons,['Back to the harbour',play]]);
  $('modal').classList.add('compare');
  $('modal').scrollTop=0;
 }
 const strip=(label,value)=>'<p class="ticket"><small>'+label+'</small><b>'+value+'</b></p>';
 function miss(o){retries++;o.tried=true;tone(155)}
 function point(o){if(!o.tried)firstTry++;doneCount++;o.tried=false}
 function complete(o){
  o.used=true;point(o);tone(615);tone(870,.1);
  if(phase===3)stock++;
  if(phase===4&&o.blocked)stock--;
  if(!pending().length){
   if(phase===groups.length-1){
    won=true;x=0;z=-9;y=0;yaw=0;pitch=.26;
    [392,494,587,784,988].forEach((n,j)=>tone(n,j*.14));
    $('task').textContent='Amplify Live is back online!';
    $('info').textContent='★ You saved the show!';
    $('use').hidden=true;$('compass').hidden=true;
   }else{phase++;say(hints[phase]);aim()}
  }else{aim();say(pending().length+' more to check. Follow the gold marker.')}
  rebuild();play();
 }
 function result(o,title,why,next=()=>complete(o)){
  dialog(title,'<p>'+why+'</p>',[['Continue',next]]);
 }
 function choose(o,title,body,choices,success,note=''){
  const options=shuffled(choices);
  function showChoices(msg){
   card(title,body,options.map(([label,reason,correct])=>[label,()=>{
    if(correct){success(reason);return}
    miss(o);showChoices(reason)
   }]),msg);
  }
  showChoices(note);
 }
 function gate(o){
  if(!o.part){
   dialog('Katie needs you','<p>“At <b>10:00</b> the music stopped. Now a fake ticket page is asking fans for passwords!”</p>'+strip('Printed on Katie’s staff pass','amplifylive.example')+'<p>That is the real website address. Other sites can copy its logo.</p>',[['Show me the trick',()=>{o.part=1;gate(o)}]]);
   return;
  }
  choose(o,'Spot the extra word',strip('Real address','club.example')+strip('Message from “Club”','club-prize.example')+'<p>Can you trust this link just because it says Club?</p>',[
   ['Yes, the name matches','Look after “club”. The sender added “-prize”. That takes you somewhere else.'],
   ['No, the address has changed','That is phishing. Someone copies a name to trick you into giving away a secret. Check the whole address.',true]
  ],why=>result(o,'You spotted the trick',why+' Now check three festival screens. One is fake.'));
 }
 function siteCheck(o){
  const fake=o.address!=='amplifylive.example';
  choose(o,o.name,strip('Katie’s staff pass','amplifylive.example')+strip('Address on this screen',o.address)+'<p>Keep the real site open. Disconnect a copycat.</p>',[
   ['Leave this screen online',fake?'Look carefully after “amplify”. The address must match every letter and dash.':'The whole address matches the staff pass. Fans can still use this screen.',!fake],
   ['Disconnect this screen',fake?'You stopped this screen sending fans to a different site.':'That would close a real ticket service. Compare the two addresses again.',fake]
  ],why=>{o.blocked=fake;result(o,fake?'Fake site disconnected':'Real site kept open',why)});
 }
 function backup(o){
  const list=groups[2];
  if(!o.seen){
   const info=o.time>'10:00'?'The player shows a blank track. This copy was made after the music stopped.':!o.safe?'The file is here but the crew never checked it. We cannot trust it yet.':'The spare player plays the song. The crew checked this copy before the fault.';
   card(o.name,'<p>A <b>backup</b> is a spare copy. Try this one away from the real stage so a broken file cannot stop the show again.</p>'+strip('Music stopped at 10:00','Copy made at '+o.time),[['Try on spare player',()=>{
    o.seen=true;
    if(o.safe&&o.time<'10:00'){tone(330);tone(494,.15);tone(659,.3)}else tone(130);
    result(o,'Player result',info,()=>{if(list.every(t=>t.seen))backup(o);else complete(o)});
   }]]);return;
  }
  choose(o,'Which copy goes live?','<p>Use a copy from <b>before 10:00</b> that the crew checked.</p>',list.map(t=>[t.name+' · '+t.time+' · '+(t.safe?'checked':'unchecked'),t.time>'10:00'?'That recording was made after the music stopped. It plays silence.':!t.safe?'This file is early enough, but the crew never checked it.':'You chose a checked copy with the music still on it. The stage player is ready.',t.safe&&t.time<'10:00']),why=>result(o,'Music recovered',why));
 }
 const signIns=[
  ['Katie is on the bus. Her phone asks her to approve a login at the ticket desk.','I haven’t tried to sign in today.',false,'Someone else may know Katie’s password. Stop the request and tell the crew.'],
  ['Leila just signed in on the sound van laptop. The laptop shows 52.','My phone shows “Sound van · 52”.',true,'Leila started the sign-in. The device and number both match.'],
  ['Rory is signing in on the iPad. The iPad shows 18.','My phone shows “iPad · 81”.',false,'81 is different from 18. The request could be for someone else.']
 ];
 function login(o,i){
  const [story,quote,allow,why]=signIns[i];
  choose(o,o.name,'<p>A second sign-in check is like a second key. Approving lets someone in.</p><p>'+story+'</p>'+strip('Crew message',quote),[
   ['Approve sign-in',allow?why:'Only approve a sign-in you started when the details match. Check the message again.',allow],
   ['Stop sign-in',allow?'Leila started this request. Compare the device and both numbers.':why,!allow]
  ],msg=>result(o,'Battery '+(stock+1)+' of 3 powered',msg+' Each battery can run one shield.'));
 }
 const rules=[
  ['Sound desk','Play music','Sound desk','Play music'],
  ['Visitor','Change lights','Visitor','Join guest Wi-Fi'],
  ['Lighting crew','Change lights','Lighting crew','Change lights'],
  ['Expired staff pass','Play music','Current staff only','Play music']
 ];
 function firewall(o,i){
  const [who,request,role,permission]=rules[i],allow=role===who&&request===permission;
  choose(o,o.name,'<p>A <b>firewall</b> is a gatekeeper for a network. It checks which connections are allowed.</p>'+strip('This device asks for',who+' → '+request)+strip('Festival rule',role+' → '+permission)+'<p>Check both the pass and the job.</p>',[
   ['Let it through',allow?'The pass and job match. The crew can use their equipment.':i===1?'Visitors can use guest Wi-Fi. That does not let them control the lights.':'This pass has expired. The old tablet no longer has permission.',allow],
   ['Block it',allow?'Blocking this would stop the crew doing their job. Both parts match the rule.':'The shield stopped a connection that had no permission. The crew can keep working.',!allow]
  ],why=>{o.blocked=!allow;result(o,allow?'Equipment connected':'Shield switched on',why)});
 }

 function poster(o,note=''){
  const fields=['Amplify Live restarts at 11:00','Main stage · enter at Gate 2','Katie’s personal mobile number','A photo of Katie’s ticket code','Help desk beside the stage'];
  const selected=o.draft??=[true,true,true,true,true];
  const choices=fields.map((label,j)=>[(selected[j]?'Showing · ':'Hidden · ')+label,()=>{selected[j]=!selected[j];poster(o)}]);
  choices.push(['Check my poster',()=>{
   let reason=selected[2]?'Anyone in the crowd could call Katie. How else can fans get help?':selected[3]?'Someone could copy the ticket code and enter before Katie.':!selected[0]?'Fans need to know when the music starts.':!selected[1]?'Fans need to know where to go.':!selected[4]?'Show fans where to get help without giving them a private number.':'';
   if(reason){miss(o);poster(o,reason);return}
   result(o,'Poster ready','<b>Amplify Live restarts at 11:00</b><br>Main stage · enter at Gate 2<br>Help desk beside the stage</p><p>You shared only what fans need. Even a deleted post can survive in a screenshot.');
  }]);
  card('Edit the big screen','<p>Everyone can see this poster. Tap a line to hide or show it. Keep the time, place and a safe way to get help.</p>',choices,note);
  $('modal').classList.add('editing');
 }
 function radio(o){
  if(!o.part){
   choose(o,'A call from “Leila”',strip('Incoming call','“Move everyone to Gate 5 now! Call me back on the number I just sent.”')+'<p>Anyone can pretend to be Leila. How will you check?</p>',[
    ['Ring the number in the message','The same person could answer and say it is true. Find a number they did not give you.'],
    ['Call Leila using the crew directory','The directory came from the crew before the call. You are checking a different way.',true],
    ['Tell the crowd to move first','That could send everyone to the wrong gate. Check before you share.']
   ],why=>{o.part=1;result(o,'You reached Leila',why,()=>radio(o))});return;
  }
  choose(o,'Warn the team',strip('Leila on the crew radio','“Gate 2 is open. I never called you.”')+'<p>What should you do next?</p>',[
   ['Post the caller’s number for fans to investigate','That could spread private details or start rumours. Tell someone who can act.'],
   ['Report the fake call privately and keep Gate 2 on screen','You stopped a false alarm without spreading the caller’s details.',true],
   ['Ignore the call and keep it secret','The caller might try other staff. Who can warn the crew?']
  ],why=>result(o,'Crowd safe',why));
 }
 const checks=[
  ['Find the real link','The printed pass says <b>stage.example</b>. Which address matches?',['stage-live.example','stage.example','stage.example.live'],1,'A word on either side changes the address.'],
  ['Restore the lights','The lights failed at <b>10:30</b>. Pick the newest checked copy from before the fault.',['10:15 · checked','10:25 · unchecked','10:35 · checked','09:40 · checked'],0,'Rule out anything too late or unchecked. Then compare the remaining times.'],
  ['Check the login','Katie started a login on the sound desk. It shows <b>46</b>. Which request can she approve?',['Sound desk · 64','Gate laptop · 46','Sound desk · 46'],2,'Both the device and number must match.'],
  ['Set the firewall','A photographer has a pass to upload photos only. Which connection can go through?',['Camera → upload photos','Camera → change music','Camera → download ticket list'],0,'A pass only covers the job it was given.'],
  ['Open the gates','Which update can go on the public screen?',['New time and a photo of a ticket','Gate 2 · 11:00 · Ask the help desk','Gate 2 and the organiser’s private number'],1,'Give the crowd what it needs without sharing a secret.']
 ];
 function soundcheck(o){
  if(o.part===checks.length){
   card('Ready for the crowd','<p>Sound, lights, sign-in, network and public screen are ready. Start the show!</p>',[['Switch on the stage',()=>complete(o)]]);return;
  }
  const [title,question,items,key,hint]=checks[o.part];
  choose(o,title,'<p class="levels">'+checks.map((_,i)=>i<o.part?'●':'○').join(' ')+' &nbsp; Soundcheck '+(o.part+1)+' of 5</p><p>'+question+'</p>',items.map((s,i)=>[s,hint,i===key]),()=>{
   tone(370+o.part*95);o.part++;soundcheck(o)
  });
 }
 const shown=new Set();
 const examples=[null,
 ['Look for a copycat','Imagine your club uses <b>club.example</b>. Someone sends you <b>club<b style="color:#ffb44f">s</b>.example</b>. One extra letter can take you to someone else’s site. Compare the whole address with Katie’s pass.'],
 ['Find a working copy','Imagine you delete a song at 9 o’clock. A spare copy saved at 8 might still have it. A copy made at 10 might be empty. Check all three copies on the spare player. Look for one the crew checked that still plays.'],
 ['Who is signing in?','You sign in on a laptop. It shows 42. Your phone asks if you just used that laptop and shows 42 too. That matches. If you didn’t start it, say no even if the number matches.'],
 ['Check the pass and the job','A photographer can take pictures. Their pass doesn’t let them open the ticket gate. Check who wants to connect AND what they want to do. Both must match the rule.'],
 ['What can everyone see?','Imagine this poster on the school gate. Everyone can read it or take a photo. Keep the details fans need. Tap each private detail to hide it, then check your poster.'],
 ['Check who called','A voice can sound just like your friend. If someone tells you to move a crowd, check first. Use a number you already trust. The caller could give you their own number.']];
 function act(){
  if(paused||won)return;
  const o=usable();
  if(!o){aim();say('Follow the gold marker. Walk around anything in the way.');return}
  const begin=()=>[gate,siteCheck,backup,login,firewall,poster,radio,soundcheck][phase](o,groups[phase].indexOf(o));
  if(examples[phase]&&!shown.has(phase)){shown.add(phase);const [title,tip]=examples[phase];dialog(title,"<p>"+tip+"</p>",[["Try it →",begin]]);return}begin();
 }
 function jump(){if(!paused&&y===0){vy=6.4;tone(265)}}
 function free(a,b){
  if(Math.abs(a)>21.8||Math.abs(b)>23.8)return false;
  if(walls.some(([l,r,n,s])=>a>l-.27&&a<r+.27&&b>n-.27&&b<s+.27))return false;
  return !groups.some((list,i)=>list.some(o=>!(i===3&&o.used)&&Math.abs(a-o.x)<.98&&Math.abs(b-o.z)<.98));
 }
 const controls='<p><b>Move</b> with W A S D or the arrows. Drag to look around or turn with Q and R. Press Space to jump. Press E near a marker to see what you can do.</p><p>On a touch screen, hold the arrows, swipe to look and tap the action button.</p>';
 function play(){
  if(!ac&&window.AudioContext)try{ac=new AudioContext()}catch{}
  ac?.resume().catch(()=>{});paused=false;$('modal').hidden=true;root.focus({preventScroll:true});
 }
 function restart(){shown.clear();
  setup();
  winTime=phase=stock=x=y=vy=yaw=until=0;pitch=-.09;z=19;won=false;
  $('use').hidden=false;$('compass').hidden=false;rebuild();play();
 }
 function pause(){
  if(won){finish();return}
  if(paused)return;
  dialog('Paused','<p>'+hints[phase]+'</p>'+controls,[['Keep playing',play],['Face the next marker',()=>{aim();play()}],['Leave game',exit]]);
 }
 function finish(){
  dialog('You saved Amplify Live!','<p>You saved the music, kept private details off the big screen and stopped a fake gate change.</p><p>★ '+doneCount+' stops complete · '+firstTry+' on your first try</p><p>'+(retries?'You used feedback to fix your choices.':'Every check passed first time!')+'</p>',[['Play again',restart],['Finish',exit]]);
 }
 $('pause').onclick=pause;$('use').onclick=act;$('jump').onclick=jump;
 on(window,'keydown',e=>{
  if(paused){if(e.key==='Escape'&&$('modal').classList.contains('compare'))play();return}
  const k=e.key.toLowerCase();
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','e','escape','q','r'].includes(k))e.preventDefault();
  keys[k]=true;if(e.repeat)return;
  if(k==='escape')pause();if(k===' ')jump();if(k==='e')act();
 });
 on(window,'keyup',e=>{keys[e.key.toLowerCase()]=false});
 on(window,'blur',()=>{if(!paused)pause()});
 for(const b of root.querySelectorAll('[data-k]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[b.dataset.k]=false;
 }
 canvas.onpointerdown=e=>{if(!paused){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId]}};
 canvas.onpointermove=e=>{
  if(!drag||drag[2]!==e.pointerId||paused)return;
  yaw+=(e.clientX-drag[0])*.006;pitch=Math.max(-1.1,Math.min(1.15,pitch-(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY,e.pointerId];
 };
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 let previous=0;
 function tick(t){
  if(dead)return;
  if(!root.isConnected){stop();return}
  frame=requestAnimationFrame(tick);
  const dt=Math.min(.05,(t-previous)/1000);previous=t;
  if(!paused&&!won){
   yaw+=((keys.r?1:0)-(keys.q?1:0))*dt*2.3;
   const f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)),s=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));
   const speed=dt*4.7/Math.max(1,Math.hypot(f,s)),dx=speed*(f*Math.sin(yaw)+s*Math.cos(yaw)),dz=speed*(s*Math.sin(yaw)-f*Math.cos(yaw));
   if(free(x+dx,z))x+=dx;if(free(x,z+dz))z+=dz;
   vy-=16*dt;y=Math.max(0,y+vy*dt);if(!y)vy=0;
   bob=(s||f)&&!y?Math.sin(t*.011)*.036:0;
   const goal=target(),current=usable(),diff=Math.atan2(goal.x-x,z-goal.z)-yaw,dir=Math.atan2(Math.sin(diff),Math.cos(diff));
   $('task').textContent=(phase+1)+' / '+groups.length+'   '+titles[phase];
   $('compass').textContent=current?current.name:(Math.abs(dir)<.35?'↑ Ahead':dir<0?'◀ Left':'Right ▶')+'  ·  '+Math.ceil(distance(goal))+' m';
   $('info').textContent=t<until?notice:hints[phase];
   $('bag').textContent=(groups[phase].length-pending().length)+' / '+groups[phase].length+' stops'+(phase===3||phase===4?' · ⚡ '+stock:'');
   $('use').textContent=current?names[phase]+' · E':'Face marker · E';
  }
  if(won&&!paused){winTime+=dt;if(winTime>2.8){winTime=0;finish()}}
  const scale=Math.min(1.5,window.devicePixelRatio||1,1600/Math.max(1,root.clientWidth));
  const w=Math.max(1,Math.floor(root.clientWidth*scale)),h=Math.max(1,Math.floor(root.clientHeight*scale));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  gl.clearColor(.52,.83,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3f(eye,x,y+1.7+bob,z);gl.uniform4f(angle,Math.sin(yaw),Math.cos(yaw),Math.sin(pitch),Math.cos(pitch));
  gl.uniform1f(aspect,w/h);gl.uniform1f(clock,(t/1000)%500);gl.uniform1f(show,won?1:phase===7?groups[7][0].part*.13:0);
  draw(scenery,nScene);draw(objects,nObj);
 }
 rebuild();frame=requestAnimationFrame(tick);
 dialog('Amplify Live Rescue','<p>The stage screens are dark. Visit 8 parts of the rescue. Follow the gold markers. Start with <b>Read alert</b> at the gate.</p>'+controls,[['Start rescue',play],['Leave game',exit]]);
 } catch(error){graphicsError(error)}
 return ()=>retryStop?retryStop():stop();
}
