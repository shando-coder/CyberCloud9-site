'use strict';
const stops=[
 ['community','Festival gate','Help Leila protect the tickets.','Gate guardian'],
 ['inbox','Post office','Help Hamza spot fake messages.','Inbox analyst'],
 ['vault','High school','Help Adam secure his account.','Account keeper'],
 ['footprint','The beach','Help Rowan share a photo safely.','Privacy planner']
];
const discoveries=[
 ['A ticket code can let someone else in.','A shared login hides who made a change.','Ask the person in charge before you try a change.','A screenshot can spread private details.'],
 ['A free pass can be a trick.','Check messages with a contact you already know.','A QR code can take you to a fake page.','Only share what the right person needs.'],
 ['Give each account its own password.','A second check can stop someone signing in.','Keep sign-in codes to yourself.','Check who can get back into the account.'],
 ['A photo can give away your location.','Ask before you post a photo of a friend.','Get help without sharing a hurtful picture.','Someone can copy a private post.']
];
const tasks=[
 ['Try both tickets. Open the three notes. Then answer four questions.','Check the booking, the list and the iPad. What could go wrong?','Read Euan’s chat. Can you change a booking that belongs to someone else?','Look at the iPad. What would a photo give away?'],
 [],
 ['Adam used one password twice. Help him fix it.','Choose the settings for a made-up account. See what changes.','Someone wants Adam’s sign-in code. Read the chat and help him.','A staff member has left. Check who can get back into the account.'],
 ['Look at Rowan’s photo and words. What could a stranger find out?','Make a safer post. Check how it looks before you finish.','Read the messages. How can Rowan get help?','Isla has a spare ticket. Help her offer it without giving away the code.']
];
function trail(){
 let inbox=cloud.document?.cyberscotV02?.inbox;
 if(code==='DEMO-001')inbox=null;
 if(code==='DEMO-001'||!cloud.ready)try{inbox=JSON.parse(localStorage.getItem('cyberscot-inbox-v02:'+code))||inbox}catch{}
 return stops.map(([id,title,goal,badge],n)=>{
  const ticks=id==='inbox'?[1,2,3,4].map(i=>!!inbox?.answers?.['P'+i]?.passed):records(missions.find(m=>m.id===id)).map(r=>r.passed);
  const score=ticks.filter(Boolean).length;
  return {title,goal,badge,ticks,score,done:score===4&&(n!==1||inbox?.completed===true),url:n===1?'../demo/':'#'+id};
 });
}
function paint(markup){
 view.innerHTML=markup;
 topOfLearningPage();
}
function welcome(){
 paint(`<section class="opening"><section class="bill"><div><div class="waypoint">Start here</div><h1>Meet Katie</h1>
<p>Katie wants to go to Amplify Live, a music festival in Bracken Bay.</p>
<blockquote>“Someone’s offered me a free ticket. Is it a trick?”</blockquote>
<p>Read the message. Tap the line that asks for a secret, then choose what Katie should do.</p>
<a class="btn go" href="#katie">Read Katie’s message</a></div><div class="showpass" aria-hidden="true"><span>BRACKEN BAY</span><strong>Amplify Live</strong><span>WEEKEND PASS</span><i></i></div></section>
<p class="safe">This is a game. Never enter a real password or bank details.</p>
<h2>How to play</h2><ol class="steps">
<li><b>Follow the map</b>Help Katie, then go to the yellow marker.</li>
<li><b>Collect clues</b>Each step adds a tip to your clue book. You can always try again.</li>
<li><b>Unlock the game</b>Earn four badges and solve the final case to play Amplify Live Rescue.</li></ol></section>
<details class="access"><summary>Enter or change pupil code</summary>${pupilEntry(code)}</details><p id="sync" role="status"></p>`);bindEntry();
}
function katie(){
 paint(`<a href="#intro">← Back</a><section class="activity"><small>Katie’s message</small><h1>Which line looks risky?</h1><p>Tap the line that asks for something Katie must keep secret.</p><div class="phone"><b>offers@free-ticket.example</b>
 <button>Hi Katie!</button><button>Get a free Amplify Live weekend ticket.</button><button data-risk>Send your full name, home address, email address and password.</button><button>Only ten minutes left!</button>
 <button class="claim">Claim your free ticket →</button></div><p role="status" id="reply"></p><div id="decision"></div></section>`);
 const say=t=>document.querySelector('#reply').textContent=t;
 view.querySelectorAll('.phone button').forEach((b,i)=>b.onclick=()=>{
 if(i===4){const popup=document.createElement('dialog');popup.className='ticket-preview';popup.innerHTML='<h2>Claim your free ticket</h2><p>This page wants Katie’s full name, address, email and password.</p><p>Would you share all that for a ticket?</p><button>Back to the message</button>';view.append(popup);popup.querySelector('button').onclick=()=>popup.close();popup.onclose=()=>popup.remove();popup.showModal();return}
 if(i!==2){say(['A name can fool us. Find what the sender wants Katie to send.','Free gifts can be bait. Which line asks for private details?','','Yes, they want her to rush. Can you also spot what they want her to send?','The next page asks for a password. Go back to the message. Which line asks for that?'][i]);return}
 say('You found it! Never send a password in a message. What should Katie do?');
 document.querySelector('#decision').innerHTML='<button>Reply to the sender</button> <button>Ask the festival team using a number she already knows</button>';
 const choices=view.querySelectorAll('#decision button');
 choices[0].onclick=()=>say('The same person could lie again. How could Katie reach the real team?');
 choices[1].onclick=()=>{state.bayIntro=true;persist();paint('<section class="activity"><h1>Katie kept her password safe!</h1><p>A stranger could use her password to sign in as her. Katie checked with the real team instead. We saved this practice tip in your <b>clue book</b>.</p><p>Open the map. Your next task is <b>'+ (trail().find(m=>!m.done)?.title||'the final case') +'</b>.</p><a class="btn" href="#map">Open the map</a></section>')};
 });
}
function book(){
 paint(`<a href="#map">Route map</a><h1>My clue book</h1><p>Each step you finish adds a tip here.</p>${state.bayIntro?'<p>★ Katie • Check a surprise offer somewhere else. Keep your password secret.</p>':'<a href="#katie">Find Katie’s clue</a>'}<div class="cards">${trail().map((m,i)=>`<article class="card"><h2>${m.title}</h2><b>${m.done?'★ '+m.badge:m.score+' of 4 clues'}</b><ol>${m.ticks.map((t,j)=>'<li>'+(t?discoveries[i][j]:'Clue still hidden')+'</li>').join('')}</ol></article>`).join('')}</div>`);
}
function bayMap(){
 const places=trail(),next=places.find(m=>!m.done),score=places.reduce((s,m)=>s+m.score,0);
 paint(`<div class="bay-head"><span>Meet Katie complete</span><a href="#book">My clue book · ${score}/16 clues</a></div>
 <h1>Bracken Bay</h1>
 <section class="journey"><div class="streetmap" role="group" aria-label="Bracken Bay route map"><svg viewBox="0 0 500 360" preserveAspectRatio="none" aria-hidden="true" class="streets">
<rect width="500" height="360" fill="#e4eddb"/>
<path fill="#badab8" d="M0 0H235L175 55L0 98ZM270 0H500V67L410 25L323 42ZM0 298L54 330L100 360H0Z"/>
<path fill="#f8e5ae" d="M500 84Q408 143 443 198Q483 255 320 272Q210 287 234 360H500Z"/>
<path fill="#9ed5e3" d="M500 106Q430 149 463 196Q499 269 326 290Q240 302 256 360H500Z"/>
<g fill="none" stroke="#fff" stroke-width="10"><path d="M-10 190L255 124L334 -5M-10 118L302 48L420 144L200 238L130 365M40 -5L98 175L207 252L369 260M165 -10L241 144L334 274M-10 270L441 93"/></g>
<path fill="none" stroke="#a1caa4" stroke-width="28" d="M0 34L90 8M16 333L82 354"/>
<g stroke="#fff" stroke-width="3" fill="none"><path d="M408 306q10 9 20 0t20 0M353 335q10 9 20 0t20 0M471 142q10 9 20 0"/></g>
<path d="M115 68L234 43L354 108L257 167L123 218L212 273L339 295" stroke="#214765" stroke-width="4" stroke-linecap="round" stroke-dasharray="7 9" fill="none"/>
</svg>
 ${places.map((m,i)=>`<div class="stop s${i} ${m===next?'now':m.done?'past':''}"><span>${m.done?'✓':i+1}</span>${m===next?'<a href="'+m.url+'" aria-current="step">'+m.title+'</a>':m.title}</div>`).join('')}</div>
 <div class="destination"><div class="waypoint">${next?'Next stop · '+(places.indexOf(next)+1)+' of 4':state.baySolved?'Bonus game':'Final case'}</div>
 <h2>${next?.title||(state.baySolved?'Amplify Live Rescue':'Save opening night')}</h2>
 <p>${next?(next.score===4?'Check one last message to earn your badge.':next.goal):state.baySolved?'Help the crew get the show back on air.':'Use the clues you collected to help the festival crew.'}</p>
 <a class="go btn" href="${next?.url||(state.baySolved?'#harbour':'#final')}">${next?(next.score===4?'Open final check':next.score?'Continue to step '+(next.ticks.indexOf(false)+1):'Start '+next.title):state.baySolved?'Play the game':'Open final case'}</a>
 <p class="badgecount">${places.filter(m=>m.done).length} of 4 badges earned</p>
 <progress aria-label="Badges earned" max="4" value="${places.filter(m=>m.done).length}"></progress>
 </div></section>
 <details class="access"><summary>Change pupil code or try the demo</summary>${pupilEntry(code)}</details><p id="sync" role="status"></p>`);
 bindEntry();
}
function finale(){
 if(!trail().every(m=>m.done))return bayMap();
 const rounds=[
 ['A new account called “Amplify Live Help” says, “Your ticket is broken. Send a photo of the code now!”','What will you do?',['Send the picture','Open the festival app yourself','Ask the sender if they are real'],1,'Someone can use a copy of your ticket. Find a way to check without the sender.'],
 ['The real team confirms it’s a trick. Jamie sent a sign-in code and sees a new login.','How can Jamie stop them?',['Use the real app to sign out other devices, change the password and get help','Delete the chat and wait','Send one more code'],0,'Deleting a chat leaves the other person signed in.'],
 ['Jamie wants to warn the class. His screenshot shows his address and ticket.','What can he share?',['The whole screenshot','The ticket with his name covered','A warning in his own words with no private details'],2,'Think about what someone could copy.'],
 ['The crew want to know what happened.','How will you tell them?',['Post the chat in public','Report the account privately through the real app','Forward the link to friends'],1,'Get the report to the people who can help without spreading the link.']
 ];
 function stage(i){
 if(i===rounds.length){state.bayRound=0;state.baySolved=true;persist();paint('<section class="activity"><small>★ BRACKEN BAY • CASE SOLVED</small><h1>Case solved!</h1><p>Jamie has his account back. The crew have warned the crowd without sharing his details.</p><h2>★ You unlocked Amplify Live Rescue</h2><p>The stage screens are dark. Can you get the show back online? This extra game is just for fun.</p><p><a class="btn" href="#harbour">Play Amplify Live Rescue</a></p><a href="#book">See my badges</a> <a href="#map">Back to town</a></section>');return}
 const [story,q,options,key,hint]=rounds[i];
 paint(`<a href="#map">← Map</a><section class="activity"><small>OPENING NIGHT • ${i+1} / 4</small><h1>${q}</h1><p>${story}</p><div class="phone">${options.map(o=>'<button>'+o+'</button>').join('')}</div><p role="status"></p><a href="#book">Read my clues</a></section>`);
 view.querySelectorAll('.phone button').forEach((b,j)=>b.onclick=()=>{if(j===key){state.bayRound=i+1;persist();stage(i+1);}else view.querySelector('[role=status]').textContent=hint});
 }stage([1,2,3].includes(state.bayRound)?state.bayRound:0);
}

let closeHarbour;
function arcade(){
 if(!state.baySolved||!trail().every(m=>m.done)){location.replace('#map');return}
 paint('<div id="harbour-slot"></div>');
 closeHarbour=runHarbour(document.getElementById('harbour-slot'),()=>{location.hash='map'});
}
