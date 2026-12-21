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
  const pane=$('modal');pane.classList.remove('compare');pane.hidden=false;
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
 const site=(a,b,name,tag,ok=true)=>({x:a,z:b,name,tag,ok,used:false});
 const groups=[
 [site(0,13,'Gate computer','Read the alert')],
 [site(-15,8,'Cable A','amplifylive.example',false),site(-12,8,'Cable B','amplifylive-gift.example'),site(-9,8,'Cable C','amplifylive.example',false)],
 [site(9,8,'Copy A','10:15 • checked',false),site(12,8,'Copy B','09:45 • unchecked',false),site(15,8,'Copy C','09:30 • checked')],
 [site(12,-3,'Battery 1','Collect'),site(15,-6,'Battery 2','Collect'),site(9,-6,'Battery 3','Collect')],
 [site(-15,-6,'Public internet','No pass'),site(-12,-6,'Stage crew','Staff pass',false),site(-9,-6,'Unknown device','No pass'),site(-12,-9,'Fake ticket shop','No pass')],
 [site(0,-14,'Stage computer','Restore clean copy')]
 ];
 const titles=['Find the gate computer','Cut the fake link','Find the clean backup','Power the firewall','Build the firewall','Restart the stage'];
 const hints=['Follow the gold marker. Move close to the screen.','Walk up to any gold marker. Compare the three addresses.','Go to a gold marker. Compare the backup times and checks.','Collect the three blue batteries. Each one powers a shield.','Check all four passes. Let the crew in and block visitors without a pass.','Take your clean backup to the stage computer.'];
 const distance=o=>Math.hypot(x-o.x,z-o.z);
 const nearest=list=>list.slice().sort((a,b)=>distance(a)-distance(b))[0];
 const target=()=>nearest(groups[phase].filter(o=>!o.used&&!o.checked));
 const usable=()=>nearest(groups[phase].filter(o=>!o.used&&!o.checked&&distance(o)<2.65));
 function rebuild(){
  for(const [i,list] of groups.entries())for(const o of list){
   const a=o.x,b=o.z,active=phase===i&&!o.used&&!o.checked&&!won;
   if(i===3&&o.used)continue;
   box(a,.03,b,1.7,.19,1.7,active?gold:stone);
   if(i===3){
    taper(a,.22,b,.44,.44,1.12,0x08bce4,12);
    for(const dy of [.22,.55,.88,1.22])taper(a,dy,b,.47,.47,.09,ink,12);
    taper(a,1.34,b,.24,.24,.13,mint,12);
   }else if(i===4&&o.used){
    taper(a,.22,b,.82,.56,1.6,0x146785,8);
    for(const dy of [.54,1,1.46])taper(a,dy,b,.92-dy*.16,.92-dy*.16,.1,mint,8);
   }else{
    const light=o.used||o.checked?mint:active?gold:0x7f93ab;
    box(a,.22,b,1.19,1.17,1.19,ink);box(a,1.39,b,1.24,.22,1.24,light,1);
    for(let s of [-1,1]){
     box(a,.55,b+.61*s,.87,.57,.05,light,1);box(a+.61*s,.55,b,.05,.57,.87,light,1);
    }
    if(i===1||i===4)box(a,.03,b-1.65,.27,.055,2.2,o.used?stone:red);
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
 function act(){
  if(paused||won)return;
  const o=usable();
  if(!o){aim();say('Walk towards the gold marker.');return}
  if(phase===0){
   dialog('The stage is offline','<p>At <b>10:00</b> the screens went dark. A fake website has connected to the stage.</p><p>Katie checked the festival address. It is <b>amplifylive.example</b>.</p><p>Follow the gold markers. At any cable, choose <b>Compare cables</b>.</p>',[['Find the cables',()=>{play();applyChoice(o)}]]);
  }else if(phase===1||phase===2||phase===4)inspectLinks();
  else applyChoice(o);
 }
 function inspectLinks(feedback=''){
  const cable=phase===1,backup=phase===2;
  const title=cable?'Which cable should you cut?':backup?'Which copy can you trust?':'Who can connect?';
  const clue=cable?'The real address is <b>amplifylive.example</b>. Cut the cable whose address does not match exactly.':backup?'The screens went dark at <b>10:00</b>. Pick a copy made <b>before 10:00</b> that the crew <b>checked</b>.':'A firewall controls who can connect. Only let devices with a <b>staff pass</b> through.';
  const options=groups[phase].filter(t=>!t.used&&!t.checked);
  const current=usable()||options[0];
  const explain=feedback?'<p class="reason" role="status">'+feedback+'</p>':'';
  const choices=[];
  function decide(o,block){
   if(block!==o.ok){
    tone(165);
    const why=cable?o.name+' matches the real address. Look for the extra word.':backup?o.name+(o===groups[2][0]?' was made after the problem started. Check the time.':' was early enough, but nobody checked it. Look for both clues.'):o.ok?'This device has no staff pass. It should stay outside the network.':'The stage crew have a staff pass. They need to stay online.';
    inspectLinks(why);return;
   }
   const reason=cable?'Cable B goes to amplifylive-gift.example. The extra word “gift” makes it a different address.':backup?'Copy C was made at 09:30 and checked by the crew, before the fault. You have a safe copy to restore.':block?'You blocked a device with no staff pass. The crew can still run the show.':'The crew showed a staff pass. Keeping this link open lets them run the show.';
   dialog(cable?'Fake link cut':backup?'Backup found':block?'Link blocked':'Crew connected','<p>'+reason+'</p>',[['Continue',()=>{play();applyChoice(o)}]]);
  }
  if(cable||backup){
   for(const t of options)choices.push([(cable?'Cut ':'Take ')+t.name+'   ·   '+t.tag,()=>decide(t,true)]);
  }else choices.push(['Let it through',()=>decide(current,false)],['Block it',()=>decide(current,true)]);
  choices.push(['Back to the harbour',play]);
  dialog(title,'<p class="clue">'+clue+'</p>'+(phase===4?'<p class="ticket"><b>'+current.name+'</b> · '+current.tag+'</p>':'')+explain,choices);
  $('modal').classList.add('compare');
 }
 function applyChoice(o){
  if(phase===4&&!o.ok)o.checked=true;
  if(o.ok)o.used=true;
  tone(620);tone(910,.1);
  if(phase===3)stock++;
  if(phase===4&&o.ok)stock--;
  if(phase===5){
   won=true;rebuild();x=0;z=-9;y=0;yaw=0;pitch=.26;
   [392,494,587,784,988].forEach((n,j)=>tone(n,j*.14));
   $('task').textContent='Amplify Live is back online!';
   $('info').textContent='★ You saved the show!';
   $('use').hidden=true;$('compass').hidden=true;
   return;
  }
  if(groups[phase].every(t=>t.used||(phase===4?t.checked:!t.ok))){
   phase++;aim();
   say(['','Find a cable. Compare the addresses.','Find a backup station. Compare the copies.','Find three blue batteries.','Check each pass before you decide.','Firewall ready! Go to the stage.'][phase]);
  }else{say(phase===3?'Battery collected! Find another.':'Check the next pass.');aim()}
  rebuild();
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
 function restart(){
  for(const list of groups)for(const o of list)o.used=o.checked=false;
  winTime=phase=stock=x=y=vy=yaw=until=0;pitch=-.09;z=19;won=false;
  $('use').hidden=false;$('compass').hidden=false;rebuild();play();
 }
 function pause(){
  if(won){finish();return}
  if(paused)return;
  dialog('Paused','<p>'+hints[phase]+'</p>'+controls,[['Keep playing',play],['Face the next marker',()=>{aim();play()}],['Leave game',exit]]);
 }
 function finish(){
  dialog('You saved Amplify Live!','<p>You cut the fake link, chose a safe backup and blocked strangers while keeping the crew online.</p><p>★ Amplify Live hero</p>',[['Play again',restart],['Finish',exit]]);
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
 const names=['Read alert','Compare cables','Compare copies','Collect battery','Check pass','Restore show'];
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
   $('task').textContent=(phase+1)+' / 6   '+titles[phase];
   $('compass').textContent=current?phase===1?'Cable station':phase===2?'Backup station':current.name+'  •  '+current.tag:(Math.abs(dir)<.35?'↑ Ahead':dir<0?'◀ Left':'Right ▶')+'  ·  '+Math.ceil(distance(goal))+' m';
   $('info').textContent=t<until?notice:hints[phase];
   $('bag').textContent=(phase>=3?'✓ Backup   ':'')+'◆ '+stock+' shields';
   $('use').textContent=current?names[phase]+' · E':'Face marker · E';
  }
  if(won&&!paused){winTime+=dt;if(winTime>2.8){winTime=0;finish()}}
  const scale=Math.min(1.5,window.devicePixelRatio||1,1600/Math.max(1,root.clientWidth));
  const w=Math.max(1,Math.floor(root.clientWidth*scale)),h=Math.max(1,Math.floor(root.clientHeight*scale));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  gl.clearColor(.52,.83,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3f(eye,x,y+1.7+bob,z);gl.uniform4f(angle,Math.sin(yaw),Math.cos(yaw),Math.sin(pitch),Math.cos(pitch));
  gl.uniform1f(aspect,w/h);gl.uniform1f(clock,(t/1000)%500);gl.uniform1f(show,won?1:0);
  draw(scenery,nScene);draw(objects,nObj);
 }
 rebuild();frame=requestAnimationFrame(tick);
 dialog('Amplify Live Rescue','<p>The stage screens are dark. Walk towards the gold marker. Choose <b>Read alert</b> to hear from Katie.</p>'+controls,[['Start rescue',play],['Leave game',exit]]);
 } catch(error){graphicsError(error)}
 return ()=>retryStop?retryStop():stop();
}
