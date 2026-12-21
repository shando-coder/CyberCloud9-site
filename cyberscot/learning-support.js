'use strict';
// Optional enrichment only: never contributes to completion, scores or certification.
const cyberExtensions={
 community:[
  ['Choose what matters most','The ticket website is offline, a volunteer list is public, and a ticket code has been posted. Rank the three problems for the crew. Explain who is affected, which you would report first and what could change your priority.','Compare your priorities with a partner. More than one order may be reasonable if you explain the consequences.'],
  ['Investigate the limits of a log','A booking log names a shared account but not its user. Suggest two extra records the supervisor could check. For each, explain what it might show and what it could not prove.','Do not accuse a person from one clue. Include a limitation for each source.'],
  ['Write a safe testing brief','The supervisor wants a check of a practice booking system. Draft a short permission brief: what can be tested, what must stay untouched, who authorises it and when testing must stop.','Use fictional practice data. Explain how permission for one task differs from access to every record.'],
  ['Design a private report','Write a two-sentence report about an open booking screen. Then design one change to the desk routine that would reduce the chance of it happening again. Explain a possible inconvenience.','Keep names and addresses out of the report. Balance privacy with helping the next visitor.']
 ],
 vault:[
  ['Map password reuse','Draw three fictional accounts that share a password. Explain how one exposed password could affect the others, then redesign the setup to limit the damage. Do not write any real passwords.','Explain why making a password longer does not fix reuse.'],
  ['Plan access for a shared desk','Design a sign-in and sign-out routine for three volunteers sharing one iPad. Include separate accounts, second checks and recovery. Explain how they could get help if a device is lost.','Consider both account protection and keeping the queue moving.'],
  ['Compare two notifications','Invent one expected sign-in notification and one unexpected request for a code. Explain how the account owner should respond to each and how they could verify the situation independently.','A notification is a clue; explain what it does and does not prove.'],
  ['Prepare a staff handover','Write a four-point account handover checklist for a new organiser. Explain how each check prevents either loss of access or access by someone who has left.','Cover ownership, recovery, permissions and existing signed-in sessions.']
 ],
 footprint:[
  ['Combine small clues','Invent a fictional post with two harmless-looking details that together reveal a location or routine. Explain the combined risk and rewrite it to keep the intended message.','Use invented details, not your own address, school or daily routine.'],
  ['Choose an audience','Write two versions of a festival update: one for close friends and one for the public. Explain what you changed, why, and how you would handle a friend who did not want their photo shared.','A smaller audience does not remove the possibility of screenshots.'],
  ['Plan a supportive response','Write a short response to a friend whose photo has been shared hurtfully. Explain how to seek help while respecting their wishes and avoiding further sharing.','Do not use a real incident. Explain when a trusted adult needs to be involved.'],
  ['Design a safer ticket offer','Draft a spare-ticket offer that shares enough information to arrange a transfer. Explain how you would verify the transfer service and what you would refuse to post.','Keep entry codes, addresses and other people’s photos out of the offer.']
 ],
 inbox:[
  ['Compare two prize messages','Write a fictional genuine prize notice and a suspicious one of similar length. Identify three differences that matter, then explain why spelling or a logo alone cannot settle whether to trust them.','Use invented .example addresses and never ask someone to try a real suspect link.'],
  ['Challenge an expected message','A collection message matches an order you placed. Explain what supports it, what still remains uncertain and how you could check it without replying to the sender.','Expected does not mean proved genuine. Distinguish evidence from certainty.'],
  ['Investigate a familiar account','Suggest two explanations for the unexpected band-vote message. State what extra information would support each and how to obtain it without using the QR code.','Consider both an honest unfamiliar request and someone else using the account.'],
  ['Plan for conflicting travel updates','The travel desk and a forwarded message name different stops. Plan how you would resolve the conflict, help a friend and avoid spreading an unconfirmed change.','Explain which source you would contact and what you would ask.'],
  ['Design a transfer-check guide','Create a short guide for a younger pupil who wants to transfer a ticket. Explain how to find the genuine service, keep the entry code private and get help if it has already been shared.','Include a reason for each step. This is an optional guide, not another assessed task.']
 ]
};
function escapeLearningText(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

 // Replayable enrichment, deliberately separate from assessed choices and completion.
 function extensionPanel(mission,step,value=''){
 const [,task,review]=cyberExtensions[mission][step];
 const level=step===4?4:['community','inbox','vault','footprint'].indexOf(mission);
 return '<details class="extension" data-bonus-mission="'+mission+'" data-bonus-step="'+step+'"><summary>★ Play · '+blockNames[level]+'</summary><p>Play for fun or skip this game.</p>'+blockPanel(level,step)+'<details><summary>Extra detective notebook (optional)</summary><p>'+escapeLearningText(task)+'</p><label for="extension-notes">Your ideas (optional)</label><textarea id="extension-notes" rows="5" maxlength="4000">'+escapeLearningText(value)+'</textarea><p>'+escapeLearningText(review)+'</p><p class="extension-save" role="status"></p></details></details>';
}
function bindExtension(save){bindBlocks();const input=document.getElementById('extension-notes');if(input)input.oninput=()=>{save(input.value);document.querySelector('.extension-save').textContent='Notes kept with your practice on this browser.';};}
function topOfLearningPage(){
 const heading=document.querySelector('#view h1, #view h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
 window.scrollTo({top:0,left:0,behavior:'instant'});
}
