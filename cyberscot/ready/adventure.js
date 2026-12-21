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
 paint(`<section class="bay-cover"><div><small>Start here</small><h1>Meet Katie</h1>
 <p>Katie wants to go to Amplify Live, a music festival in Bracken Bay. She’s just sent you a message.</p>
 <blockquote>“Someone’s offered me a free ticket. How do I know if it’s a trick?”</blockquote>
 <p>Help Katie spot the risky line in the offer. Then choose what she should do.</p>
 <a class="btn" href="#katie">Read the offer →</a>
 <p class="safe">This is a game. Never type a real password or bank details.</p></div><div class="coast" role="img" aria-label="The festival tent in Bracken Bay"></div></section>
 <section class="route-strip" aria-label="How to play"><p><b>Follow the map</b>Help Katie, then follow the gold marker to the festival gate.</p><p><b>Collect clues</b>Each step adds a tip to your clue book. Finish a stop to earn a badge.</p><p><b>Save the show</b>Earn four badges and solve the final case to unlock the 3D rescue game.</p></section>
 <details class="access"><summary>Enter or change pupil code</summary>${pupilEntry(code)}</details><p id="sync" role="status"></p>`);bindEntry();
}
function katie(){
 paint(`<a href="#intro">← Back</a><section class="activity"><small>Katie’s ticket offer</small><h1>Which line looks risky?</h1><p>Tap the line that asks for something Katie must keep secret.</p><div class="phone"><b>offers@free-ticket.example</b>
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
 choices[1].onclick=()=>{state.bayIntro=true;persist();paint('<section class="activity"><h1>Katie kept her password safe!</h1><p>A stranger could use her password to sign in as her. Katie checked with the real team instead. We saved this practice tip in your <b>clue book</b>.</p><p>Open the map. Your next task is <b>'+ (trail().find(m=>!m.done)?.title||'the final case') +'</b>.</p><a class="btn" href="#map">Open the map →</a></section>')};
 });
}
function book(){
 paint(`<a href="#map">← Town map</a><h1>My clue book</h1><p>Each step you finish adds a tip here.</p>${state.bayIntro?'<p>★ Katie • Check a surprise offer somewhere else. Keep your password secret.</p>':'<a href="#katie">Find Katie’s clue</a>'}<div class="cards">${trail().map((m,i)=>`<article class="card"><h2>${m.title}</h2><b>${m.done?'★ '+m.badge:m.score+' of 4 clues'}</b><ol>${m.ticks.map((t,j)=>'<li>'+(t?(i===0&&state.community?.[j]?.gate?gateClues[j]:i>0?fieldJobs[stops[i][0]][j][4]:discoveries[i][j]):'Clue still hidden')+'</li>').join('')}</ol></article>`).join('')}</div>`);
}
function bayMap(){
 const places=trail(),next=places.find(m=>!m.done),score=places.reduce((s,m)=>s+m.score,0);
 const title=next?.title||(state.baySolved?'Amplify Live Rescue':'Save opening night');
 paint(`<div class="bay-head"><strong>✓ Meet Katie</strong><a href="#book">My clue book · ${score}/16 clues</a></div>
 <h1>Bracken Bay</h1><p>${next?'Choose the gold marker to carry on.':'You earned all four badges!'}</p>
 <div class="atlas"><div class="island" role="group" aria-label="Town map">${places.map((m,i)=>m===next?`<a class="pin gold p${i}" href="${m.url}"><span>${i+1}</span>${m.title}</a>`:`<div class="pin closed p${i}"><span>${m.done?'✓':i+1}</span>${m.title}</div>`).join('')}</div>
 <section class="itinerary"><small>${next?'Stop '+(places.indexOf(next)+1)+' of 4':state.baySolved?'Bonus game':'Final case'}</small><h2>${title}</h2><p>${(next?.score===4?'Check one last message to earn your badge.':next?.goal)||(state.baySolved?'Get the festival back on air.':'Use your clues to help the crew.')}</p>
 <a class="btn" href="${next?.url||(state.baySolved?'#harbour':'#final')}">${next?(next.score===4?'Check the last message':next.score?'Continue to step '+(next.ticks.indexOf(false)+1):'Start '+title):state.baySolved?'Play the rescue':'Open final case'} →</a>
 <ol>${places.map(m=>`<li>${m.title} <b>${m.done?'✓ Done':m!==next?'Locked':m.score===4?'Final check':m.score+'/4'}</b></li>`).join('')}</ol>
 ${next?'<p>Collect four badges to open the final case.</p>':''}</section></div>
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
 if(i===rounds.length){state.bayRound=0;state.baySolved=true;persist();paint('<section class="activity"><small>★ BRACKEN BAY • CASE SOLVED</small><h1>Case solved!</h1><p>Jamie has his account back. The crew have warned the crowd without sharing his details.</p><h2>★ You unlocked Amplify Live Rescue</h2><p>The stage screens are dark. Can you get the show back online? This extra game is just for fun.</p><p><a class="btn" href="#harbour">Play Amplify Live Rescue →</a></p><a href="#book">See my badges</a> <a href="#map">Back to town</a></section>');return}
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
