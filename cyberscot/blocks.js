'use strict';
const blockNames=['Protect the vault','Stop the fakes','Two locks','Private posts','Restore the town'];
const blocks=[
 ['Build a wall around the vault.','Pick up blue blocks. Fill the three gaps marked +. Leave the green gate open for staff.','The vault is safe. Staff can still use their gate.','+','▣','wall'],
 ['Stop the fake links.','Collect blue filters. Put them on red ! lanes. Keep the green mail lanes clear.','Fake links stopped. Real mail can get through.','!','✉','filter'],
 ['Lock three accounts.','Each lock needs a key and a phone check. Collect both, then stand on a lock and use them.','A password alone will no longer open these accounts.','▣','◆','lock'],
 ['Hide private details.','Pick up blue covers. Cover the address, ticket and phone marked ! before the photo goes up. Leave the music showing.','The crowd can see the gig. Private details are hidden.','!','♫','cover'],
 ['Bring the town back online.','Find three blue backup copies. Take one to each broken computer marked ×. Avoid red damaged copies.','The clean backups have restored all three computers.','×','▤','backup']
];
function blockPanel(i,variant=0){
 return '<section class="block-world" data-world="'+i+'" data-layout="'+variant+'"><small>BLOCK HARBOUR • OPTIONAL GAME</small><h3>'+blockNames[i]+'</h3><p>'+blocks[i][1]+'</p><button type="button" class="play">Play game</button></section>';
}
function bindBlocks(root=document){
 root.querySelectorAll('.block-world').forEach(box=>{
  const i=+box.dataset.world;
  let seed=+box.dataset.layout;
  box.querySelector('.play').onclick=()=>start();
  function start(){
   const [title,help,win,target,centre,item]=blocks[i];
   let x=3,y=6,stock=0,phones=0,done=0,moves=0,finished=false;
   const goals=[[3,2],[2,3],[4,3]],tiles=new Map(),key=(a,b)=>a+','+b;
   const put=(a,b,t)=>tiles.set(key(a,b),t);
   put(3,3,'core');
   for(const [a,b] of goals)put(a,b,'goal');
   for(const [a,b] of [[2,2],[4,2],[2,4],[4,4]])put(a,b,i===0?'wall':'tree');
   put(3,4,'gate');
   const edges=[[0,0],[3,0],[6,0],[6,3],[6,6],[1,6],[0,4],[0,2]];
   edges.forEach(([a,b],j)=>{let k=(j+seed)%8;put(a,b,k===0||k===3||k===6?'supply':i===2&&[1,4,7].includes(k)?'phone':i===1?'gate':i===4?'bad':'tree')});
   box.innerHTML=`<div class="game-title"><b>${title}</b><span class="points"></span></div><p>${help}</p><div class="play-space"><div class="terrain" tabindex="0" role="group" aria-label="Block island. Move with arrow keys and press space to act."></div><div class="console"><b class="bag"></b><p class="tell" role="status"></p><div class="pad"><button data-dir="0,-1" aria-label="Move up">↑</button><button data-dir="-1,0" aria-label="Move left">←</button><button data-dir="0,1" aria-label="Move down">↓</button><button data-dir="1,0" aria-label="Move right">→</button></div><button class="use">Use block</button><button class="again">Restart</button></div></div><small>Tap a square next to you or use the arrows. Walk onto a blue block to pick it up. Stand on a target and press Use block. Use arrows and space, or tap the controls.</small>`;
   const get=s=>box.querySelector(s),board=get('.terrain'),tell=s=>get('.tell').textContent=s;
   const labels=['Ticket code','Address','Phone number'];
   function cube(a,b,z,top,left,right,label=''){
    const X=250+(a-b)*34,Y=60+(a+b)*17-z;
    return `<g data-cell="${a},${b}" transform="translate(${X} ${Y})"><path fill="${left}" d="M-34 0L0 17V35L-34 18Z"/><path fill="${right}" d="M34 0L0 17V35L34 18Z"/><path fill="${top}" stroke="#173754" stroke-opacity=".18" d="M0 -17L34 0L0 17L-34 0Z"/><text text-anchor="middle" y="6" font-size="20" font-weight="900" fill="#122638">${label}</text></g>`;
   }
   function draw(){
    let art='';
    for(let b=0;b<7;b++)for(let a=0;a<7;a++){
     const t=tiles.get(key(a,b)),goal=t==='goal',mark=goal?target:t==='gate'?(i===3?'♫':'✓'):t==='bad'?'!':'';
     art+=cube(a,b,0,goal||t==='bad'?'#ff9c79':t==='gate'?'#4ce4a9':(a+b)%2?'#b2d993':'#c2e59c','#ad794f','#805439',mark);
     if(t==='supply'||t==='phone')art+=cube(a,b,18,t==='phone'?'#ffdf70':'#6be4ff','#1682aa','#105185',t==='phone'?'☎':i===2?'K':'◆');
     if(t==='tree')art+=cube(a,b,18,'#59bb81','#1a8065','#216351')+cube(a,b,36,'#80d496','#329460','#247950');
     if(t==='fixed'||t==='wall'||t==='core')art+=cube(a,b,18,'#dee7fc','#746da6','#464775')+cube(a,b,36,t==='fixed'?'#61efca':'#e3defe','#8981b7','#625890',t==='core'?centre:t==='fixed'?'✓':'');
     if(a===x&&b===y)art+=cube(a,b,18,'#ffd46a','#ee8237','#c7582f')+cube(a,b,36,'#fff5d8','#ffbd75','#cc804e','•‿•');
    }
    board.innerHTML='<svg viewBox="0 0 500 310" aria-hidden="true">'+art+'</svg>';
    get('.points').textContent=done+'/3 • '+moves+' moves';
    get('.bag').textContent=(i===2?'Keys · '+stock+'   Phones · '+phones:'Blocks · '+stock);
    get('.use').disabled=finished;
   }
   function move(dx,dy){
    if(finished)return;
    const a=x+dx,b=y+dy,t=tiles.get(key(a,b));
    if(a<0||b<0||a>6||b>6||['wall','tree','core','fixed'].includes(t)){tell('That way is blocked. Try another side.');return}
    x=a;y=b;moves++;
    let note='Find a blue block or head to a red target.';
    if(t==='supply'||t==='phone'){if(t==='supply')stock++;else phones++;tiles.delete(key(a,b));note=t==='phone'?'Phone collected.':i===2?'Key collected.':'Block collected.'}
    if(t==='goal'){
     const targetIndex=goals.findIndex(p=>p[0]===x&&p[1]===y);
     const clues=[['Gap beside the vault','Open side entrance','Broken fence'],['Fake prize link','Request for a password','Fake vote link'],['Ticket account','Email account','Game account'],labels,['Gate scanner','Ticket desk','Stage computer']];
     note=clues[i][targetIndex]+'. Press Use block.';
    }
    if(t==='gate')note=i===3?'The music is safe to share.':i===0?'Keep this gate open for staff.':'Keep this path open.';
    if(t==='bad')note='This copy is damaged. Look for blue copies.';
    tell(note);draw();
   }
   function use(){
    if(finished)return;
    const here=tiles.get(key(x,y));
    if(here==='gate'){tell(['Blocking this gate would lock staff out. Leave it clear.','This mail came from the real box office. Let it through.','Use a key and a phone at a lock.','You can share the music. Cover something private.','This computer works. Look for a broken one.'][i]);return}
    if(here!=='goal'){tell('Stand on a red target first.');return}
    if(!stock||i===2&&!phones){tell(i===2?'Collect a blue key and a yellow phone.':'Collect a blue block first.');return}
    stock--;if(i===2)phones--;put(x,y,'fixed');done++;finished=done===3;
    x=3;y=6;
    tell(finished?'★ '+win:'Done! Back at the dock. Find the next target.');
    if(finished)get('.again').textContent='Play another island';
    draw();
   }
   box.querySelectorAll('button').forEach(b=>b.type='button');
   box.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(...b.dataset.dir.split(',').map(Number)));
   board.onclick=e=>{
     const tile=e.target.closest('[data-cell]');if(!tile)return;
     const [a,b]=tile.dataset.cell.split(',').map(Number);
     if(a===x&&b===y)return use();
     if(Math.abs(a-x)+Math.abs(b-y)===1)move(a-x,b-y);
     else tell('Tap one of the four squares touching your square.');
   };
   get('.use').onclick=use;get('.again').onclick=()=>{if(finished)seed++;start()};
   box.onkeydown=e=>{const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(dir){e.preventDefault();move(...dir)}else if(e.key===' '&&e.target===board){e.preventDefault();use()}};
   tell('You are orange. Find a blue block on the edge.');draw();board.focus({preventScroll:true});
  }
 });
}