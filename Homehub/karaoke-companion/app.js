"use strict";
const $=id=>document.getElementById(id), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const role=location.pathname==='/tv'?'tv':location.pathname==='/guest'?'guest':'host';
const tk='hh-karaoke-'+role;let token=sessionStorage.getItem(tk)||'',info={},state={},searchResults=[],toastTimer;
async function api(path,b){const res=await fetch(path,{method:b===undefined?'GET':'POST',headers:{'X-Party-Token':token,...(b===undefined?{}:{'Content-Type':'application/json'})},body:b===undefined?undefined:JSON.stringify(b),cache:'no-store'});const j=await res.json();if(!res.ok)throw Error(j.error||'Request failed');return j;}
function toast(t){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('on'),3500);}
const brand='<div class="brand"><div class="logo">♫</div><div><h1>HomeHub Karaoke</h1><small>Party controller</small></div></div>';
function login(){ $('app').innerHTML='<section class="panel login stack">'+brand+'<h2>'+(role==='host'?'Host sign in':'Join the party')+'</h2><p class="muted">'+(role==='host'?'Enter the host PIN shown on the karaoke NUC.':'Enter the guest code from the host or TV screen.')+'</p><form id="login" class="stack"><label>Party code<input id="code" type="password" inputmode="numeric" autocomplete="off" required></label><button class="primary">Continue</button><p id="login-error" class="error"></p></form></section>';
 $('login').onsubmit=async e=>{e.preventDefault();try{const r=await api('/api/login',{role,code:$('code').value});token=r.token;sessionStorage.setItem(tk,token);dashboard();await poll();await search();}catch(e){$('login-error').textContent=e.message;}};
}
function dashboard(){
 const host=role==='host';
 $('app').innerHTML='<header>'+brand+'<div class="row"><span class="badge" id="status">Connecting</span><button class="compact" id="signout">Sign out</button></div></header><div class="grid"><section><div class="panel stack"><div class="row between"><h2>Songbook</h2><small id="count"></small></div><label>Your name (or duet)<input id="singer" maxlength="60" placeholder="e.g. Iain & Janice"></label><label>Search by song or artist<input id="q" placeholder="Try Oasis or Dancing Queen" autocomplete="off"></label><div id="results" class="results" aria-live="polite"></div><small id="result-count"></small><div class="divider"></div><details><summary>Song not listed? Request a YouTube video</summary><form id="youtube" class="stack query"><a class="search-link" id="ytsearch" target="_blank" rel="noopener noreferrer">Search YouTube for karaoke ↗</a><label>Song title<input id="ytTitle" required maxlength="100"></label><label>Artist (optional)<input id="ytArtist" maxlength="100"></label><label>YouTube video URL<input id="ytUrl" type="url" required placeholder="https://www.youtube.com/watch?v=…"></label><button class="primary">Add YouTube request</button><small>Some videos cannot be played in an embedded player.</small></form></details></div>'+
 (host?'<div class="panel stack"><h2>Party settings</h2><div class="row between"><span>Break music</span><button id="music" class="compact">On</button></div><div class="row between"><label for="vol">Break music volume</label><input type="range" id="vol" min="0" max="100" value="30"></div><div class="row between"><label for="singvol">Karaoke volume</label><input type="range" id="singvol" min="0" max="100" value="100"></div><small id="breakinfo"></small><div class="divider"></div><h3>Guest access</h3><div id="guestinfo"></div><button id="copy" class="compact">Copy guest link</button><small>Guests can only browse and request songs; they cannot control playback.</small></div>':'')+'</section><section><div class="panel"><h2>Now singing</h2><div class="current" id="current"></div>'+(host?'<div class="actions" id="controls"></div><p class="error" id="tverror"></p>':'')+'</div><div class="panel"><div class="row between"><h2>Coming up</h2><small id="queuecount"></small></div><div id="queue"></div></div>'+(host?'<div class="panel"><div class="row between"><h2>Party history</h2><button class="compact danger" id="clear">Clear party</button></div><div id="history"></div></div>':'')+'</section></div><footer><small>HomeHub Karaoke '+esc(info.version||'')+' · Local network</small></footer>';
 $('singer').value=localStorage.getItem('hh-karaoke-singer')||'';
 $('singer').onchange=()=>localStorage.setItem('hh-karaoke-singer',$('singer').value);
 $('signout').onclick=()=>{token='';sessionStorage.removeItem(tk);location.reload();};
 let debounce;$('q').oninput=()=>{clearTimeout(debounce);debounce=setTimeout(search,180);setYTSearch();};
 $('youtube').onsubmit=async e=>{e.preventDefault();await request({source:'youtube',title:$('ytTitle').value,artist:$('ytArtist').value,track:$('ytUrl').value});};
 setYTSearch();
 if(host){$('music').onclick=()=>action({action:'music',enabled:!state.music});$('vol').onchange=()=>action({action:'volume',value:$('vol').value});$('singvol').onchange=()=>action({action:'singer_volume',value:$('singvol').value});$('clear').onclick=()=>{if(confirm('Clear all queued songs and the party history?'))action({action:'clear'});};$('copy').onclick=async()=>{const link=info.url+'/guest';try{if(navigator.clipboard)await navigator.clipboard.writeText(link);else throw Error();toast('Guest link copied');}catch{prompt('Copy this guest link',link);}};}
}
function setYTSearch(){const q=$('q').value.trim();$('ytsearch').href='https://www.youtube.com/results?search_query='+encodeURIComponent((q?q+' ':'')+'karaoke instrumental');if(!$('ytTitle').value)$('ytTitle').placeholder=q||'Song name';}
let seq=0;
async function search(){const n=++seq;try{const r=await api('/api/search?q='+encodeURIComponent($('q').value));if(n!==seq)return;searchResults=r.songs;$('results').innerHTML=r.songs.length?r.songs.map(s=>'<div class="song"><div class="grow"><strong>'+esc(s.title)+'</strong><small>'+esc(s.artist)+(s.code?' · '+esc(s.code):'')+'</small></div><button class="compact" data-track="'+s.id+'">Add</button></div>').join(''):'<p class="muted">No matches. Try another search or use YouTube.</p>';$('result-count').textContent=(r.total>100?'Showing first 100 of ': '')+r.total+' matches';$('results').querySelectorAll('button').forEach(b=>b.onclick=()=>request({source:'local',track:b.dataset.track}));}catch(e){toast(e.message);}}
async function request(b){if(!$('singer').value.trim()){toast('Enter the singer name first');$('singer').focus();return;}try{await api('/api/request',{...b,singer:$('singer').value});localStorage.setItem('hh-karaoke-singer',$('singer').value);toast('Added to the queue');await poll();}catch(e){toast(e.message);}}
async function action(b){try{await api('/api/action',b);await poll();}catch(e){toast(e.message);}}
let lastRender='';
async function poll(){if(!$('status'))return;try{const s=await api('/api/state');state=s;$('status').textContent=s.tv_online?s.tv_status:'TV offline';$('status').className='badge '+(s.tv_online?'good':'warn');$('count').textContent=s.count.toLocaleString()+' tracks';const hash=JSON.stringify([s.current,s.mode,s.queue,s.history,s.music,s.music_volume,s.singer_volume,s.tv_online,s.tv_status,s.tv_error,s.guest_code]);if(hash===lastRender)return;lastRender=hash;render(s);}catch(e){$('status').textContent='Connection lost';$('status').className='badge warn';if(e.message==='Sign in first.'){token='';sessionStorage.removeItem(tk);login();}}}
function render(s){
 const c=s.current,host=role==='host';
 $('current').innerHTML=c?'<span class="muted">'+esc(s.mode==='paused'?'PAUSED':c.source==='youtube'?'YOUTUBE':'KARAOKE')+'</span><div class="big">'+esc(c.title)+'</div><h3>'+esc(c.artist)+'</h3><p style="color:#85e0d4">'+esc(c.singer)+'</p>':'<span class="muted">BETWEEN SINGERS</span><div class="big">'+(s.queue.length?'Ready for '+esc(s.queue[0].singer):'Ready to sing')+'</div><small>'+(s.music&&s.break_count?'Break music enabled':'Add a song to get started')+'</small>';
 $('queuecount').textContent=s.queue.length+' waiting';$('queue').innerHTML=s.queue.length?s.queue.map((x,i)=>'<div class="queue-item"><span class="number">'+(i+1)+'</span><div class="grow"><strong>'+esc(x.title)+'</strong><small>'+esc(x.artist)+' · '+esc(x.singer)+(x.source==='youtube'?' · YouTube':'')+'</small></div>'+(host?'<div class="actions"><button class="compact" data-act="up" data-id="'+x.id+'" '+(!i?'disabled':'')+' aria-label="Move up">↑</button><button class="compact" data-act="down" data-id="'+x.id+'" '+(i===s.queue.length-1?'disabled':'')+' aria-label="Move down">↓</button><button class="compact danger" data-act="remove" data-id="'+x.id+'" aria-label="Remove request">×</button></div>':'')+'</div>').join(''):'<p class="muted query">No singers waiting.</p>';
 if(!host)return;
 $('queue').querySelectorAll('button').forEach(b=>b.onclick=()=>action({action:b.dataset.act,id:b.dataset.id}));
 const btn=(a,t,cls='',disabled=false)=>'<button class="'+cls+'" data-act="'+a+'" '+(disabled?'disabled':'')+'>'+t+'</button>';
 $('controls').innerHTML=c?btn(s.mode==='paused'?'resume':'pause',s.mode==='paused'?'Resume':'Pause','primary')+btn('restart','Restart')+btn('finish','Finish')+btn('skip','Skip','danger'):btn('start','Start next singer','primary',!s.queue.length||!s.tv_online||!['Ready','Playing break music','Waiting for singer'].includes(s.tv_status));
 $('controls').querySelectorAll('button').forEach(b=>b.onclick=()=>action({action:b.dataset.act}));$('tverror').textContent=s.tv_error||'';
 $('music').textContent=s.music?'On':'Off';if(document.activeElement!==$('vol'))$('vol').value=s.music_volume;if(document.activeElement!==$('singvol'))$('singvol').value=s.singer_volume;
 $('breakinfo').textContent=s.break_count?s.break_count+' local background tracks ready.': 'No background tracks configured. Add a music folder in setup.';
 $('guestinfo').innerHTML='<p class="join-code">'+esc(s.guest_code)+'</p><small>'+esc(info.url)+'/guest</small>';
 $('history').innerHTML=(s.history||[]).slice().reverse().map(x=>'<div class="song"><div class="grow"><strong>'+esc(x.title)+'</strong><small>'+esc(x.singer)+' · '+esc(x.outcome)+'</small></div><small>'+esc(x.at)+'</small></div>').join('')||'<p class="muted query">Nobody has sung yet.</p>';
}
async function begin(){
 try{info=await api('/api/info');}catch{}
 if(role==='tv'){startTV();return;}
 if(token){dashboard();await poll();if($('q'))await search();}else login();
 setInterval(poll,1000);
}
function startTV(){
 document.body.classList.add('tv');$('app').innerHTML='<div id="stage" class="waiting"><div id="wait"></div><canvas class="hidden" id="canvas"></canvas><div id="video" class="hidden"></div></div><div id="notice" class="hidden"></div><div id="overlay"><button id="full" class="compact">Full screen</button><button id="fix" class="compact hidden">Enable sound</button></div><div id="arm"><div class="panel stack"><h1>HomeHub Karaoke</h1><p>Ensure Windows audio is using the UX2, then enable the TV player. Keep these browser tabs open.</p><button class="primary" id="enable">Enable sound & start TV</button><small>Control singers from the HomeHub or guest phone.</small></div></div><audio id="songAudio" preload="auto"></audio><audio id="breakAudio" preload="auto"></audio>';
 const audio=$('songAudio'), bg=$('breakAudio');let armed=false,renderer=null,loaded='',active=null,revision=-1,lastMode='',newState={},breakIndex=0,yt=null,ytReady=null,playError='',loading=false,fadeTimer,processing=false,progressKey='';
 function warning(t){playError=t;$('notice').classList.toggle('hidden',!t);$('notice').textContent=t;$('fix').classList.toggle('hidden',!t||!armed);}
 function arm(){armed=true;warning('');$('arm').classList.add('hidden');sync(true).catch(e=>warning(e.message));}
 $('enable').onclick=arm;$('fix').onclick=()=>{warning('');loaded='';sync(true).catch(e=>warning(e.message));};$('full').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.();};
 function heartbeat(ended){return api('/api/tv',{status:!armed?'Enable sound on TV':playError?'Playback needs attention':active?'Karaoke '+(newState.mode==='paused'?'paused':'playing'):!bg.paused?'Playing break music':'Ready',error:playError,ended,revision});}
 function fade(target){
   clearInterval(fadeTimer);const begin=bg.volume,started=performance.now();
   return new Promise(resolve=>{fadeTimer=setInterval(()=>{const f=Math.min(1,(performance.now()-started)/450);bg.volume=begin+(target-begin)*f;if(f===1){clearInterval(fadeTimer);resolve();}},25);});
 }
 async function background(s){
   if(!s.music||!s.breaks?.length||!armed){if(!bg.paused){await fade(0);bg.pause();}return;}
   if(!bg.getAttribute('src')){bg.src='/media/break/'+s.breaks[breakIndex%s.breaks.length];bg.volume=0;}
   if(bg.paused){try{await bg.play();await fade(s.music_volume/100);}catch{warning('Click Enable sound to start the background music.');}}
   else if(Math.abs(bg.volume-s.music_volume/100)>.02)await fade(s.music_volume/100);
 }
 bg.onended=()=>{if(newState.breaks?.length){breakIndex++;bg.removeAttribute('src');if(!active)background(newState);}};
 function waitView(s){
   $('stage').classList.add('waiting');$('wait').classList.remove('hidden');$('canvas').classList.add('hidden');$('video').classList.add('hidden');
   const key=JSON.stringify([s.queue.slice(0,4),s.guest_code]);if(key===progressKey)return;progressKey=key;
   $('wait').innerHTML='<div class="brand"><div class="logo">♫</div><h1>HomeHub Karaoke</h1></div><div class="sub">'+(s.queue.length?'NEXT UP':'THE STAGE IS YOURS')+'</div><div class="now">'+(s.queue.length?esc(s.queue[0].singer):'Choose your song')+'</div>'+(s.queue.length?'<div class="next">'+esc(s.queue[0].title)+' · '+esc(s.queue[0].artist)+'</div>':'')+'<div class="sub">'+s.queue.slice(1,4).map(x=>esc(x.singer)+' — '+esc(x.title)).join('　·　')+'</div><div class="sub">Request a song at '+esc(info.url)+'/guest · Code '+esc(s.guest_code)+'</div>';
 }
 function stop(){audio.pause();audio.removeAttribute('src');audio.load();renderer=null;if(yt){try{yt.destroy();}catch{}yt=null;}$('video').innerHTML='';active=null;loaded='';}
 async function youtubeAPI(){if(window.YT?.Player)return;if(ytReady)return ytReady;ytReady=new Promise((resolve,reject)=>{window.onYouTubeIframeAPIReady=resolve;const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=()=>reject(Error('YouTube could not load. Check internet connection.'));document.head.append(script);setTimeout(()=>reject(Error('YouTube player timed out.')),15000);});try{await ytReady;}catch(e){ytReady=null;throw e;}}
 async function reportEnd(){if(!active)return;await heartbeat(active.id).catch(()=>{});}
 audio.onended=reportEnd;audio.onerror=()=>{if(active?.source==='local')warning('Could not play the local audio file. Ask host to skip or restart.');};
 function animate(){if(renderer&&active?.source==='local')renderer.render(audio.currentTime);requestAnimationFrame(animate);}requestAnimationFrame(animate);
 async function loadTrack(s){
   if(!bg.paused){await fade(0);bg.pause();}
   stop();active=s.current;revision=s.revision;loaded=active.id+':'+revision;loading=true;lastMode='';warning('');progressKey='';
   $('wait').classList.add('hidden');$('stage').classList.remove('waiting');
   if(active.source==='local'){
     $('canvas').classList.remove('hidden');$('video').classList.add('hidden');
     const r=await fetch('/media/cdg/'+active.track);if(!r.ok)throw Error('CDG lyrics file unavailable.');
     renderer=new CDG($('canvas'),await r.arrayBuffer());renderer.render(0);audio.src='/media/audio/'+active.track;audio.volume=s.singer_volume/100;
   }else{
     $('canvas').classList.add('hidden');$('video').classList.remove('hidden');$('video').innerHTML='<div id="ytframe"></div>';
     await youtubeAPI();await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('YouTube did not become ready.')),12000);yt=new YT.Player('ytframe',{videoId:active.track,playerVars:{autoplay:0,playsinline:1,origin:location.origin},events:{onReady:()=>{clearTimeout(timeout);resolve();},onError:()=>{clearTimeout(timeout);warning('YouTube video unavailable in embedded player. Ask host to choose another video or skip.');reject(Error(playError));},onStateChange:e=>{if(e.data===YT.PlayerState.ENDED)reportEnd();}}});});
   }
   loading=false;
 }
 async function sync(force=false){
   if(processing)return;processing=true;
   try{const s=await api('/api/state?tv=1');newState=s;if(!armed){waitView(s);await heartbeat();return;}
     if(!s.current){if(active){stop();warning('');}waitView(s);await background(s);}
     else{
       const key=s.current.id+':'+s.revision;
       if(key!==loaded||force&&playError){await loadTrack(s);}
       if(active?.source==='local'){audio.volume=s.singer_volume/100;if(s.mode==='paused')audio.pause();else if(lastMode!==s.mode||force){try{await audio.play();}catch{warning('Browser blocked audio. Click Enable sound to continue.');}}}
       else if(yt&&!loading){yt.setVolume(s.singer_volume);if(s.mode==='paused')yt.pauseVideo();else if(lastMode!==s.mode||force)yt.playVideo();}
       lastMode=s.mode;
     }
     await heartbeat();
   }catch(e){loading=false;warning(e.message);await heartbeat().catch(()=>{});}
   finally{processing=false;}
 }
 window.addEventListener('online',()=>sync(true));setInterval(sync,700);sync();
}
begin();
