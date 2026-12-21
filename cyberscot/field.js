'use strict';
const fieldJobs={
 inbox:[
 ['Catch the ticket trick','Hamza','Open the new email. Tap the TWO lines that try to rush you or steal a secret. Send those lines to the safety team.','A time limit makes you rush. A ticket seller never needs your email password. Tap a line again to remove it.','A free gift can hide a request for a password.','Write a warning for a friend without sharing the fake link.'],
 ['Check the caller','Hamza','Someone says the collection point has moved. Check with the real crew, then update the noticeboard.','A number in a message can take you back to the same person. Find the crew in your saved contacts.','Check a surprise message using a contact you already trust.','Where else could you find the real crew number?'],
 ['Inspect the poster','Hamza','Scan both posters. Compare each web address with the one on your staff pass. Take down the copycat.','Read every letter. A dash in the middle can mean a different website. Leave the matching poster up.','Scan to preview an address. Check it before opening it.','What could happen if someone stuck a new code over a real one?'],
 ['Pack the reply','Hamza','The real desk needs a booking number and collection day. Pack only those details into a private reply.','A booking number helps the desk find the order. The entry code opens the gate. Never send the entry code.','Share only what the right person needs.','How could you help a friend who posted their code to a group?'],
 ['Stop the ticket swap','Hamza','A sticker covers the ticket swap sign. Find out what it asks for, warn the crew and put up a safe sign.','Lift the sticker. Send a private report to the crew. Take the sticker off before testing the real sign.','A copied entry code could let someone else in.','What could the crew check before opening the gates?']
 ],
 vault:[
 ['Break the password link','Adam','Try the leaked game password. Then build a different password for each account using three word tiles. These are pretend passwords.','Tap three different words and save each set. Use a fresh set for the second account. Tap a word again to put it back.','Use a different password for each account.','Why would a stolen game password put your email at risk?'],
 ['Pair the phone','Adam','Set up a second sign-in check. Pair Adam’s phone, read the number on the laptop and enter it on the phone.','You started this sign-in. Match the laptop number on the paired phone. Nobody else should get that number.','A second check can stop someone who has your password.','Why would a second check help if a password leaked?'],
 ['Work the alerts','Adam','Check the sign-in requests against Adam’s own activity. Let him in and stop anyone else.','Approve only if Adam started the sign-in AND the device and number match. Never send a code in chat.','Never share a sign-in code or approve a request you did not start.','How could a friend check a request that looks like it came from you?'],
 ['Sign out the intruder','Adam','Only Adam’s phone and school laptop belong here. End any other sessions and check who can reset his password.','A session keeps a device signed in. Remove strange devices and the old helper’s number. Keep Adam’s own phone for recovery.','Check signed-in devices and who can reset the account.','Who could you ask for help if you were locked out?']
 ],
 footprint:[
 ['Find the hidden details','Rowan','Zoom in on my ticket photo. Cover the square code and my mobile number. Crop the window out last.','Look at the phone screen. Tap both private areas. The window gives away where I live. Use the crop tool to keep just my face.','A photo can give away private details and your location.','What might a school badge or street sign give away?'],
 ['Build a safer story','Rowan','Ask my friends before posting. Keep only people who agree, switch off live location and share with friends only.','Ask both friends. Tap a name to take them out or put them back. Check the view a stranger would see.','Ask first. A friend can say no to being in a post.','What should you do if a friend changes their mind?'],
 ['Help in the group chat','Rowan','Someone shared an embarrassing photo of me. Keep a private record of the message, report it and get help.','Save the message details without copying the photo. Report it before you block the sender. Tell a trusted adult privately.','Get help without passing on a hurtful picture.','What could you say privately to support Rowan?'],
 ['Test a screenshot','Isla','I have a spare ticket. Try copying my draft as a friend. Fix anything private and offer it through the festival app.','Friends can still take screenshots. Remove the ticket photo and live meeting spot. Keep the offer and use the official transfer tool.','Even a friends-only post can be copied.','What can still happen after you delete a post?']
 ]};
function playField(id){
 const inbox=id==='inbox',jobs=fieldJobs[id],i=inbox?(finalOpen?4:current):activeStep;
 const step=inbox?(i===4?(state.wrap??={}):(state.answers['P'+(i+1)]??={})):state[id][i];
 const d=step.field??={log:[],tries:0},[title,who,job,tip,clue,extra]=jobs[i],last=i===jobs.length-1;
 const saveNow=inbox?save:persist,base=inbox?'../ready/':'',home=base+'#map';
 let note='',wrong=false,expanded=false;
 const b=(key,label,on=false)=>'<button type="button" class="'+(on?'chosen':'')+'" data-act="'+key+'">'+label+'</button>';
 const row=(...items)=>'<div class="tools">'+items.join('')+'</div>';
 const box=(label,text)=>'<div class="device"><small>'+label+'</small><div>'+text+'</div></div>';
 function toggle(key,n){const a=d[key]??=[];if(a.includes(n))a.splice(a.indexOf(n),1);else a.push(n)}
 function assess(ok,why,value,done=true){
  d.tries++;d.log.push([value,!!ok]);if(d.log.length>24)d.log.shift();
  if(!ok){wrong=true;note=why;d.errors=(d.errors||0)+1;return false}
  if(done){step.passed=true;d.firstTime=!d.errors;if(inbox&&i===4)state.completed=true}
  return true
 }
 function mail(k){
  if(i===0){
   if(k==='open')d.open=true;
   if(!d.open)return box('Inbox · 1 unread',b('open','Ticket team · Your FREE weekend pass'));
   const lines=['Hi Hamza,','Your free pass is waiting.','You have 60 seconds left!','Send your email password to claim it.','See you at the show!'];
   if(k.startsWith('line'))toggle('flags',+k.slice(4));
   const a=d.flags||[];
   if(k==='report')assess(a.length===2&&a.includes(2)&&a.includes(3),'Look for the countdown and the secret. A friendly greeting or free offer alone does not prove it is fake.',a.slice());
   return box('From · prizes@fastpass.example',lines.map((v,n)=>b('line'+n,(a.includes(n)?'⚑ ':'')+v,a.includes(n))).join(''))+row(b('report','Report marked lines ('+a.length+')'))
  }
  if(i===1){
   if(k==='ring')assess(false,'The caller agrees with their own message. This still tells us nothing. Try a number Hamza saved earlier.',k);
   if(k==='contacts')d.contacts=true;
   if(k==='call'&&d.contacts)d.called=true;
   if(k==='move')assess(false,'The notice would send fans to the wrong place. Check the saved crew contact.',k);
   if(k==='pin')assess(d.called,'Before you publish, check where the real crew want fans to go.',k);
   return box('Text · unknown number','“Collection moved to Pier 6. Tell everyone! Call this number if unsure.”'+row(b('ring','Call sender'),b('contacts','Saved contacts')))+
   (d.contacts?box('Contacts saved last week',b('call','Call festival desk')+(d.called?'<p>“We’re still at the post office. Please remind fans.”</p>':'')):'')+box('Noticeboard · awaiting update',row(b('move','Post Pier 6'),b('pin','Confirm post office')))
  }
  if(i===2){
   d.seen??=[];d.down??=[];
   if(k.startsWith('scan')&&!d.seen.includes(+k.slice(4)))d.seen.push(+k.slice(4));
   if(k.startsWith('take'))toggle('down',+k.slice(4));
   if(k==='finish')assess(d.seen.length===2&&d.down.length===1&&d.down[0]===0,d.seen.length<2?'Preview both destinations first.':'Compare the dash. Keep the exact match. Take down only the other poster.',d.down.slice());
   return '<b>Staff pass · amplifylive.example</b><div class="twins">'+['amplify-live.example','amplifylive.example'].map((url,n)=>box('Poster '+(n+1),d.seen.includes(n)?'<strong>'+url+'</strong>'+row(b('take'+n,d.down.includes(n)?'Removed · undo':'Take down',d.down.includes(n))):b('scan'+n,'<span class="posterpattern" aria-hidden="true"></span>Preview code'))).join('')+'</div>'+row(b('finish','Check the wall'))
  }
  if(i===3){
   const parts=['Entry code · B42','Booking · Q27','Home address','Sunday collection','Password'];
   if(k.startsWith('add'))toggle('pack',+k.slice(3));
   const a=d.pack||[];
   if(k==='send')assess(a.includes(1)&&a.includes(3)&&a.length===2,a.some(n=>![1,3].includes(n))?'Reply stopped. You packed something the desk does not need. Tap it again to remove it.':'The desk needs the booking number and day to find the right order.',a.slice());
   return box('Hamza’s wallet',row(...parts.map((v,n)=>b('add'+n,v,a.includes(n)))))+box('Private reply · festival desk',a.map(n=>parts[n]).join(' / ')||'Tap a detail to pack it.')+row(b('send','Send private reply'))
  }
  if(k==='lift')d.lift=true;
  if(k==='share')assess(false,'Sharing the sticker would spread the trick. Report it privately.',k);
  if(k==='alert'&&d.lift)d.alert=true;
  if(k==='peel'&&d.alert)d.peel=true;
  if(k==='check')assess(d.peel,'The sticker still asks for a ticket photo. Send a report to the crew before removing it.',k);
  return box('Ticket swap sign',d.peel?'Open the official app and use Transfer.':d.lift?'Sticker · “Upload your ticket code to swap.”':b('lift','Lift corner of sticker'))+
  row(d.lift&&!d.alert?b('alert','Report to crew'):'' ,d.alert&&!d.peel?b('peel','Remove sticker'):'' ,!d.peel?b('share','Forward sticker'):'',b('check','Test sign'))
 }
 function school(k){
  if(i===0){
   const words=['Mango','Orbit','River','Torch','Panda','Castle','Drum','Willow'];
   if(k==='try')d.leak=true;
   if(!d.leak)return box('Two accounts · same password','The game password leaked. See what happens to Adam’s email.'+row(b('try','Try leaked password on email')));
   if(k.startsWith('word'))toggle('words',+k.slice(4));
   const a=d.words||[];
   if(k==='lock'&&assess(a.length===3&&!a.some(n=>d.game?.includes(n)),a.length!==3?'Use exactly three different tiles.':'Those tiles were used for the game. Start fresh for email.',a.slice(),!!d.game)&&!d.game){d.game=a.slice();d.words=[];note='Game secured. Now give the email its own fresh set.'}
   return box(d.game?'Email · build a new password':'The same password opened both accounts!','Practice only. Never use these examples for a real account.'+row(...words.map((v,n)=>b('word'+n,v,d.words?.includes(n)))))+
   box(d.game?'Email':'Game',d.words?.map(n=>words[n]).join(' + ')||'Tap three words')+row(b('lock','Save password'))
  }
  if(i===1){
   if(k==='pair'){d.paired=true;d.pin??=String(100+Math.floor(Math.random()*900))}
   if(!d.paired)return box('Adam’s laptop','Second sign-in check · off'+row(b('pair','Pair Adam’s phone')));
   d.enter??='';
   if(k.startsWith('num')&&d.enter.length<3)d.enter+=k.slice(3);
   if(k==='clear')d.enter='';
   if(k==='match'&&!assess(d.enter===d.pin,'That does not match. Read the three digits on Adam’s laptop and try again.',d.enter))d.enter='';
   return '<div class="twins">'+box('Laptop · you started this','Match this number on the phone.<div class="digits">'+d.pin+'</div>')+box('Adam’s phone','<div class="digits">'+d.enter.padEnd(3,'–')+'</div><div class="pad">'+[1,2,3,4,5,6,7,8,9,0].map(v=>b('num'+v,v)).join('')+'</div>'+row(b('clear','Clear'),b('match','Pair')) )+'</div>'
  }
  if(i===2){
   const requests=[['I’m on the bus. I haven’t signed in.','School laptop · 21',false],['I started a login on my school laptop. It shows 48.','School laptop · 48',true],['I’m on the library iPad. It shows 71.','Library iPad · 17',false]];
   if(k==='send')assess(false,'Nobody needs the code in a message. Keep it on Adam’s device.',k);
   if(['allow','deny'].includes(k)){
    const j=d.n||0;
    if(assess((k==='allow')===requests[j][2],['Adam never started that request. Block it.','Adam started this one. The device and number both match.','71 and 17 are different. Do not approve it.'][j],[j,k],false)){d.n=j+1;note=j===1?'Adam is signed in.':'Unexpected request stopped.'}
   }
   if(d.n===3){
    if(k==='block')assess(true,'',k);
    return box('Chat · “Support”','“Send me the code so I can fix this.”'+row(b('send','Send code'),b('block','Block and report')))
   }
   const [story,request]=requests[d.n||0];
   return box('Adam · request '+((d.n||0)+1)+' of 3',story)+box('Sign-in request',request+row(b('deny','Block'),b('allow','Approve')))
  }
  const devices=['Adam’s phone','Unknown tablet','School laptop','Internet café PC','Adam’s phone for recovery','Old helper’s number'];
  if(k.startsWith('end'))toggle('out',+k.slice(3));
  if(k==='recovery')d.settings=true;
  const a=d.out||[];
  if(k==='audit')assess(d.settings&&[1,3,5].every(n=>a.includes(n))&&a.length===3,a.some(n=>[0,2,4].includes(n))?'You removed Adam’s own access. Restore his devices and recovery phone.':!a.includes(1)||!a.includes(3)?'Another device is still signed in. Check all four.':'The old helper could reset the password. Open recovery settings.',a.slice());
  const listing=(start,end)=>devices.slice(start,end).map((v,j)=>b('end'+(start+j),v+' · '+(a.includes(start+j)?'Undo':start?'Remove':'Sign out'),a.includes(start+j))).join('');
  return box('Signed-in devices',listing(0,4))+(d.settings?box('Password recovery',listing(4,6)):b('recovery','Open recovery settings'))+row(b('audit','Test account access'))
 }
 function beach(k){
  if(i===0){
   if(k==='zoom'){d.zoom=!d.zoom;if(d.zoom&&d.crop){d.crop=false;note='Full photo restored for editing. Crop again when you finish.'}}
   if(k==='crop'){d.crop=!d.crop;d.zoom=false}
   if(k==='qr'||k==='number')d[k]=!d[k];
   if(k==='publish')assess(d.crop&&d.qr&&d.number,!d.qr?'Someone can still copy the square ticket code.':!d.number?'The phone number is still readable.':'A neighbour might recognise that window. Crop the background too.',[!!d.crop,!!d.qr,!!d.number]);
   return '<div class="camera '+(d.crop?'crop ':'')+(d.zoom?'zoom':'')+'"><div class="portrait"><img src="rowan-at-home.webp" alt="Rowan beside a window holding a phone with a festival code and mobile number."><div class="handset"><b>AMPLIFY LIVE</b>'+b('qr',d.qr?'Hidden':'<span class="fakecode" aria-label="Cover QR code"></span>',d.qr)+b('number',d.number?'Hidden':'07700 900164',d.number)+'</div></div></div>'+
   row(b('zoom',d.zoom?'Zoom out':'Zoom in'),b('crop',d.crop?'Undo crop':'Crop window',d.crop),b('publish','Check photo'))+
   '<p>Tap the code and number on the phone. You can also use these tools.</p>'+row(b('qr',d.qr?'Uncover code':'Cover code'),b('number',d.number?'Uncover number':'Cover number'))
  }
  if(i===1){
   if(k.startsWith('ask'))d[k]=true;
   if(k.startsWith('face')){toggle('removed',+k.slice(4));d.look=false}
   if(['loc','friends'].includes(k)){d[k]=!d[k];d.look=false}
   if(k==='look')d.look=true;
   const a=d.removed||[];
   if(k==='post')assess(d.ask0&&d.ask1&&a.includes(1)&&d.loc&&d.friends&&d.look,!d.ask0||!d.ask1?'Ask both friends before sharing.':!a.includes(1)?'Euan said no. Tap his name to leave him out.':!d.loc?'Live location tells people exactly where you are.':!d.friends?'Anyone can still see this. Change the audience.':'Check the stranger’s view again.',[a.slice(),!!d.loc,!!d.friends]);
   return box('Group chat',row(b('ask0',d.ask0?'Mia · Yes, friends only':'Ask Mia'),b('ask1',d.ask1?'Euan · Leave me out':'Ask Euan')))+
   box('Beach story · tap to edit',row(...['Mia','Euan'].map((name,n)=>b('face'+n,name+(a.includes(n)?' · out':' · in'),!a.includes(n))),b('loc',d.loc?'Location off':'Live location on',d.loc),b('friends',d.friends?'Friends only':'Public',d.friends)))+
   row(b('look','View as stranger'),b('post','Share story'))+(d.look?box('Stranger sees',d.friends?'No posts':('Rowan '+['Mia','Euan'].filter((v,n)=>!a.includes(n)).join(' ')+(d.loc?'':' · North beach right now'))):'')
  }
  if(i===2){
   if(k==='forwardPhoto')assess(false,'Stopped. Sending the photo to more people could hurt Rowan again.',k);
   if(k==='log')d.logMsg=true;
   if(k==='report'&&assess(d.logMsg,'Record the sender and time privately first. No need to copy the photo.',k,false))d.report=true;
   if(k==='block'&&assess(d.report,'Report this message while you can still see it.',k,false))d.block=true;
   if(k==='tell')d.tell=true;
   if(d.block&&d.tell&&!step.passed)assess(true,'','reported, blocked, told adult');
   return box('Beach chat · 14:10',d.block?'Sender blocked':'Wave23 · “Look at Rowan! Pass this on!”<p>Photo hidden</p>'+row(b('log','Save sender and time'),b('forwardPhoto','Forward photo'),b('report','Report message'),b('block','Block sender')))+
   box('Private notes',(d.logMsg?'Wave23 · 14:10 · photo not copied':'No details saved')+(d.report?'<p>✓ Report sent</p>':'')+(d.tell?'<p>✓ Teacher notified privately</p>':row(b('tell','Tell a teacher privately'))))
  }
  if(['photo','spot','offer'].includes(k)){d[k]=!d[k];d.screen=false}
  if(!d.tried&&k!=='snap')return box('Isla · friends only','One spare ticket · Entry code F82 · Meet under the pier now'+row(b('snap','Take a screenshot')));if(k==='snap'){d.screen=true;d.tried=true}
  if(k==='app'){d.app=true;note='Official transfer open. Check the latest screenshot before sending.'}
  if(k==='transfer')assess(d.photo&&d.spot&&!d.offer&&d.screen&&d.app,!d.screen?'Take a fresh screenshot to check the edited post.':!d.photo?'The picture still shows the entry code. Remove the ticket photo.':!d.spot?'Anyone with a copy can see where Isla will be. Remove the meeting spot.':d.offer?'Keep the offer so friends know there is a spare ticket.':'Open the festival app to transfer the ticket.',[!!d.photo,!!d.spot,!!d.app]);
  return box('Isla · friends only',row(...[['offer','One spare ticket'],['photo','Ticket photo · code F82'],['spot','Meet under the pier now']].map(([key,label])=>b(key,(d[key]?'Restore · ':'Remove · ')+label,d[key]))))+
  row(b('snap','Take a screenshot'))+(d.screen?box('A friend could send this anywhere',[!d.offer?'One spare ticket':'',!d.photo?'Entry code F82':'',!d.spot?'Under the pier now':''].filter(Boolean).join(' / ')||'Empty post'):'')+
  row(d.app?b('transfer','Transfer in app to Mia'):b('app','Open festival app'))
 }
 function draw(k=''){
  note='';wrong=false;
  const workspace=step.passed?'':({inbox:mail,vault:school,footprint:beach})[id](k);
  if(k){
   step.attempts=d.tries;
   if(inbox&&step.passed){
    state.attempts.push({task:i===4?'close':'P'+(i+1),interactive:true,checks:d.tries,passed:true});
    if(i===4)state.completed=true
   }
   saveNow()
  }
  const name={inbox:'Post office',vault:'High school',footprint:'The beach'}[id];
  const badge={inbox:'Inbox analyst',vault:'Account keeper',footprint:'Privacy planner'}[id];
  const next={inbox:'High school',vault:'The beach',footprint:'Final case'}[id];
  const achievements={inbox:['Report received. Hamza kept his password.','Fans are heading to the post office.','The fake poster is down.','The desk found Hamza’s order.','The real sign is back up.'],vault:['The accounts now have different passwords.','The phone is paired.','Adam got in. The stranger didn’t.','Only Adam has access now.'],footprint:['The private details are gone.','The story respects your friends’ wishes.','Rowan has help. The photo went no further.','Mia got the ticket through the app.']}[id];
  const notes=inbox?state.extensions?.[i]:step.extension;
  view.innerHTML=(inbox?'':'<div class="bay-head"><a href="#map">Route map</a><a href="#book">My clue book</a></div>')+
   '<section class="fg field"><div class="fghead"><small>'+name+' · '+(i===4?'Final check':'Step '+(i+1)+' of 4')+'</small><h1>'+title+'</h1><div class="meter">'+jobs.map((v,n)=>'<i class="'+(n<i||n===i&&step.passed?'done':n===i?'here':'')+'"></i>').join('')+'</div></div>'+
   (step.passed?'<div class="fgwin"><small>✓ '+(last?badge+' badge earned':'Clue saved')+'</small><h2>'+achievements[i]+'</h2><p>'+clue+'</p>'+(last?'<a class="btn" href="'+home+'">Back to map · '+next+' →</a>':b('forward','Next · '+jobs[i+1][0]+' →'))+'</div>':
    '<div class="fgbody"><div class="coach"><b>'+who+'</b><p>'+job+'</p><details '+(expanded?'open':'')+'><summary>Show me how</summary><p>'+tip+'</p></details></div><div class="workbench">'+workspace+'<div class="response '+(wrong?'retry':'')+'" tabindex="-1" role="status">'+note+'</div></div></div>')+
   '</section><details class="extension"><summary>Extra challenge (optional)</summary><p>'+extra+'</p><label for="extension-notes">Your ideas</label><textarea id="extension-notes" rows="3" maxlength="4000">'+escapeLearningText(notes||'')+'</textarea><p class="extension-save" role="status"></p></details>'+(inbox?'':'<p id="sync" role="status"></p>');
  bindExtension(v=>{if(inbox){state.extensions??={};state.extensions[i]=v}else step.extension=v;saveNow()});
  if(!inbox)status();
  const root=view.querySelector('.field'),help=root.querySelector('details');
  if(help)help.ontoggle=()=>{if(!help.isConnected)return;expanded=help.open;if(expanded&&!d.help){d.help=true;saveNow()}};
  root.onclick=e=>{
   const el=e.target.closest('[data-act]');if(!el)return;
   if(step.passed&&el.dataset.act==='forward'){
    if(inbox){if(i===3)finalOpen=true;else current++}else activeStep++;
    playField(id);topOfLearningPage();return
   }
   draw(el.dataset.act)
  };
  if(k){
   if(step.passed){topOfLearningPage();return}
   const f=note?root.querySelector('.response'):Array.from(root.querySelectorAll('button')).find(v=>v.dataset.act===k)||root.querySelector('button');
   f?.focus({preventScroll:true});f?.scrollIntoView?.({block:'nearest'})
  }
 }
 draw()
}
