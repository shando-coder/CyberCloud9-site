'use strict';
window.pupilEntry = function(code='DEMO-001') {
  const online=/^CS-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/.test(code);
  return '<section class="pupil-entry" aria-labelledby="pupil-entry-title"><div><span class="kicker">YOUR CYBER READY PROGRESS</span><h2 id="pupil-entry-title">'+(online?'Continue your learning':'Enter your pupil code')+'</h2><p>'+(online?'Your pupil code is <strong>'+code+'</strong>. Wait for <strong>Saved online</strong> before moving to another device.':'Your teacher will give you a code. Enter it here to start or pick up where you left off, on any device.')+'</p></div><form id="join"><label for="code">Pupil code</label><div class="pupil-entry-controls"><input id="code" type="text" maxlength="17" spellcheck="false" autocapitalize="characters" autocomplete="off" placeholder="CS-XXXX-XXXX-XXXX" aria-describedby="pupil-code-help" required><button type="submit">Start or continue learning</button></div><p id="code-msg" role="status"></p></form><p id="pupil-code-help" class="nav-help">Keep your code private. If you do not have one, ask your teacher.</p><div class="pupil-entry-controls"><button type="button" class="subtle" id="try-demo">'+(online?'Switch to demo practice':'Try the demo')+'</button><span>Demo practice saves on this device only.</span></div></section>';
};
const entryHost=document.getElementById('pupil-entry-host');
if(entryHost){
  entryHost.innerHTML=pupilEntry();
  document.getElementById('join').onsubmit=e=>{
    e.preventDefault();const code=document.getElementById('code').value.trim().toUpperCase();
    if(!/^CS-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/.test(code)){document.getElementById('code-msg').textContent='Check the code from your teacher. It looks like CS-1234-ABCD-5678.';return;}
    try{localStorage.setItem('cyberscot-active-code',code);location.href='./ready/';}catch{document.getElementById('code-msg').textContent='Open Cyber Ready below and enter your code there.';}
  };
  document.getElementById('try-demo').onclick=()=>{try{localStorage.setItem('cyberscot-active-code','DEMO-001');localStorage.removeItem('cyberscot-inbox-v02:active');}catch{}location.href='./ready/';};
}
