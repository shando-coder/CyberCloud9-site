// Mission 1 uses the same stored decisions as the original help-desk activities.
const harbourStops=['Help desk','Crew checks','Crew chat','Ticket collection'];
const shiftNotes=[
  'Isla can take her ticket photo down and ask the box office about replacing the exposed code. Maya was right to check first. She keeps her password private because the sender could use it to open her tickets. The organiser needs Rory’s number to change his shift. Visitors just need the gate time. While the website is down, people cannot buy tickets or check stage times and may lose confidence in Clydebeat.',
  'Leila shares your findings with the organiser. Together, they can give volunteers their own sign-ins, restrict the contact sheet and arrange the iPad update. Each action addresses a different weakness.',
  'Mairi’s booking stays as she left it. The supervising adult can secure the session without anyone making a test change. A friend’s suggestion cannot give you permission to use someone else’s account.',
  'The ticket desk supervisor closes the open session before the next visitor uses the desk. You helped the visitor without taking a photo of their private details.'
];
function volunteerContactList(){
  return `<section class="volunteer-rota" aria-label="Clydebeat volunteer contact list">
    <div class="rota-heading"><strong>Clydebeat crew</strong><small>Opening day · Shift contacts</small></div>
    <ul>
      <li><span class="rota-initials" aria-hidden="true">RK</span><div><strong>Rory Kerr</strong><small>Harbour Gate</small><span>07700 900126</span></div></li>
      <li><span class="rota-initials" aria-hidden="true">LG</span><div><strong>Leila Grant</strong><small>Ticket scanner team</small><span>07700 900182</span></div></li>
    </ul>
  </section>`;
}
function shiftEvidence(index){
  if(index===0)return '<clydebeat-gate></clydebeat-gate><aside class="desk-evidence"><h3>Morning crew notes</h3><p>The crew also needs help with an unexpected password request, a volunteer list and the booking website. Open each note, then make your recommendations below.</p><div class="handover-grid">'+
    `<details class="handover"><summary>Password request<small>Box office · Email shown by Maya</small></summary>
      <article aria-label="Email received by Maya" style="margin:.75rem;padding:1rem;background:#fff;color:#28203e;border:1px solid #cbc7d7;border-radius:.6rem;overflow-wrap:anywhere">
        <div style="color:#57456e;font-weight:bold">✉ &nbsp; Maya’s inbox</div>
        <h4 style="margin:.75rem 0">Please confirm your festival booking</h4>
        <div><strong>From</strong> &nbsp; Clydebeat Box Office<br><small>bookings@ticket-check.example</small></div>
        <div style="padding-bottom:.65rem;border-bottom:1px solid #d8d4df"><strong>To</strong> &nbsp; Maya</div>
        <p>Hi Maya,</p><p>We’re checking tickets before the festival opens. Please reply with your Clydebeat account password so we can keep your booking active.</p>
        <p>Thanks,<br>Clydebeat Box Office</p>
      </article>
      <p><strong>Help desk note</strong><br>Maya did the right thing by checking with us before replying. We didn’t send it. What is the sender trying to get, and what should Maya do?</p>
    </details>`+
    '<details class="handover"><summary>Volunteer contact list<small>Festival organiser · Opening day</small></summary>'+volunteerContactList()+'<p><strong>Organiser’s note</strong><br>“If the Harbour Gate opens early, I need to ring Rory to change his shift. Who else needs to see his mobile number?”</p></details>'+
    `<details class="handover"><summary>Ticket booking site<small>Box office · Visitor’s screen</small></summary>
      <section class="booking-outage" aria-label="Preview of the Clydebeat website during the outage">
        <div class="outage-address"><span aria-hidden="true">● ● ●</span> clydebeat.example/tickets</div>
        <div class="outage-brand">Clydebeat <small>Port Clyde Music Festival</small></div>
        <div class="outage-message"><small>Error 503 · Service unavailable</small>
          <h4>Our website is down</h4>
          <p>Ticket sales and festival information are currently unavailable. Please try again later.</p>
        </div>
      </section>
      <p><strong>Box office note</strong><br>“One visitor wanted to buy a ticket. Another wanted to check the stage times. Both saw this page. If it stays like this, how might they feel about coming to Clydebeat?”</p>
    </details></div></aside>`;
  if(index===1)return '<aside class="desk-evidence"><h3>Three jobs at Clydebeat</h3><p>Leila has received three separate notes from the festival crew. Each describes a different problem. Read each note, then answer the question directly underneath it. For the contact list, try the sharing controls before choosing your answer.</p></aside>';
  if(index===2)return '<aside class="desk-evidence"><h3>Crew chat</h3><div class="chat-bubble"><b>Euan · to you</b><p>Mairi used the festival’s ticket collection iPad and walked away without signing out. Can you try changing her booking to see if the account is safe? We can change it back.</p></div><details class="mini-demo"><summary>Open your decision card</summary><dl class="decision-card"><dt>Stop</dt><dd>Leave the booking untouched while you decide.</dd><dt>Check</dt><dd>Who owns the account? Who has given permission?</dd><dt>Choose</dt><dd>Choose an action you are allowed to take.</dd><dt>Tell</dt><dd>Who can secure the account without sharing the details?</dd></dl></details></aside>';
  return '<aside class="desk-evidence"><h3>At festival ticket collection</h3><p>Later, a different visitor collects their tickets and walks away. Their festival booking is still open on the shared iPad.</p><div class="booking-slip"><b>Clydebeat ticket booking</b><dl><dt>Visitor</dt><dd>Callum Reid</dd><dt>Home address</dt><dd>8 Harbour Lane, Port Clyde</dd><dt>Session</dt><dd>Signed in · Booking can be changed</dd></dl><small>Fictional booking</small></div><div class="chat-bubble"><b>Euan · beside you</b><p>Can you send me a picture of that?</p></div></aside>';
}

class ClydebeatGate extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<section class="desk-evidence" aria-label="Gate scanner activity">
      <h3>I posted my ticket. What now?</h3>
      <p>Isla tells the box office, “I was so excited I got a Clydebeat ticket that I posted it on Instagram. My friend just pointed out you can see the QR code. Could someone else get in with it?”</p><p>Leila looks after the ticket scanners. She says, “Each ticket code works once. Let’s test what happens if someone copies it.” She gives you a practice ticket and a screenshot with the same code. Try both, then help Isla decide what to do.</p>
      <p><strong>Before you scan:</strong> If the screenshot is scanned first, what do you think Isla will see when she scans her ticket? Make your prediction, then try it.</p>
      <div class="gate-phone" data-state="ready">
        <div class="gate-sensor" aria-hidden="true"></div>
        <div class="gate-top"><b>Clydebeat</b><span>Harbour Gate</span></div>
        <div class="gate-lens" aria-hidden="true">
          <div class="gate-frame"><img width="116" height="116" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHQAAAB0AQAAAAB84SuKAAAAt0lEQVR4nOWUuw3DQAxDH4P01AbefyxvoJuAKZwin8ZWmbARBOiB0gE8hVetG+/6g15SLZWkGvFOoNvJwP8OyOCjTO8pXZv/7E3N+TRtSM/4JVFHGb1fgFXOdH+xREBD3kVvUK66zpPQBjrupAe8nbYT4+v8DdhVNLX3yfkP/yShcWew/x0Etr1Q5vnTyjbJzzN/+wb7Sb8v/tDa6DHvRnT1iA+lEGrgryDwogFf//+f+Ts9/2v9AxlZToEMLsOqAAAAAElFTkSuQmCC" alt=""><i></i></div>
        </div>
        <div class="gate-result" aria-hidden="true"></div>
        <div class="gate-display"><strong data-head>Ready to scan</strong>
          <span>Festival day pass · CB-204</span></div>
        <div class="gate-home" aria-hidden="true"></div>
      </div>
      <p role="status" aria-live="polite" data-screen>Choose which ticket arrives first.</p>
      <div class="bar">
        <button type="button" data-ticket="original">Scan Isla’s ticket</button>
        <button type="button" data-ticket="copy">Scan the screenshot</button>
        <button type="button" class="subtle" data-replay hidden>Try the other order</button>
      </div>
      <fieldset data-advice hidden><legend>What should the box office tell Isla?</legend><button type="button" data-choice="group">Take the post down and assume the ticket is safe</button> <button type="button" data-choice="text">Take the post down and contact the official box office about the exposed code</button><p role="status" data-reply></p></fieldset>
    </section>`;
    const screen = this.querySelector('[data-screen]');
    const tickets = Array.from(this.querySelectorAll('[data-ticket]'));
    const replay = this.querySelector('[data-replay]');
    const phone = this.querySelector('.gate-phone');
    const heading = phone.querySelector('[data-head]');
    function showState(state, title) {
      phone.dataset.state = state;
      heading.textContent = title;
    }
    const advice = this.querySelector('[data-advice]');
    const reply = advice.querySelector('[data-reply]');
    for (const choice of advice.querySelectorAll('button')) {
      choice.onclick = () => {
        reply.textContent = choice.dataset.choice === 'text'
          ? 'Correct. Isla removes the post. The box office can check her booking and help her replace the exposed code if needed. Next time she can share her excitement without showing her ticket.'
          : 'Not quite — try again. Taking the post down stops more people seeing it there. Someone may already have saved a screenshot. Who can help Isla with the exposed code? Try again.';
      };
    }
    let scans = 0;
    for (const button of tickets) {
      button.onclick = () => {
        const isla = button.dataset.ticket === 'original';
        button.disabled = true;
        scans += 1;
        if (scans === 1) {
          showState('accepted', 'Welcome!');
          screen.textContent = isla
            ? 'Entry allowed. Isla gets in. The scanner marks CB-204 as used. Now scan the screenshot.'
            : 'Entry allowed. The visitor with the screenshot gets in. The scanner marks CB-204 as used. Now scan Isla’s ticket.';
          tickets.find(ticket => !ticket.disabled).focus();
        } else {
          showState('used', 'Already used');
          screen.textContent = isla
            ? 'Already used. Isla has the original ticket, but the screenshot was scanned first. The gate volunteer refers Isla to the box office.'
            : 'Already used. Isla got in first, so the visitor with the screenshot is turned away. Both versions carry the same code.';
          replay.hidden = false;
          advice.hidden = false;
          advice.querySelector('button').focus();
        }
      };
    }
    replay.onclick = () => {
      advice.hidden = true;
      reply.textContent = '';
      scans = 0;
      showState('ready', 'Ready to scan');
      for (const button of tickets) button.disabled = false;
      replay.hidden = true;
      screen.textContent = 'Scanner reset. Try sending the other ticket through first.';
      tickets[0].focus();
    };
  }
}
customElements.define('clydebeat-gate', ClydebeatGate);

class ClydebeatContactSheet extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<section aria-label="Volunteer contact list activity">
      <h3>Who can open the crew list?</h3>
      <p>A link to the volunteer contact list has landed in a festival visitors’ chat. Open it as a visitor and see what you can find out.</p>
      <div class="booking-slip">
        <strong>Visitor’s phone · Festival chat</strong>
        <p>Forwarded link: Clydebeat volunteer contacts</p>
        <button type="button" data-open>Open link as a visitor</button>
        <div role="status" aria-live="polite" aria-atomic="true" data-result></div>
      </div>
      <label>Try the organiser’s sharing setting
        <select data-access disabled>
          <option value="any">Anyone with the link</option>
          <option value="crew">Named crew members only</option>
        </select>
      </label>
      <p data-prompt>Open the link once to unlock the sharing setting.</p>
    </section>`;
    const access = this.querySelector('[data-access]');
    const result = this.querySelector('[data-result]');
    const prompt = this.querySelector('[data-prompt]');
    this.querySelector('[data-open]').onclick = () => {
      access.disabled = false;
      if (access.value === 'any') {
        result.innerHTML = '<p><strong>List opened.</strong> The visitor can see who is on shift and how to contact them.</p>' + volunteerContactList();
        prompt.textContent = 'Choose “Named crew members only”, then open the same link again.';
      } else {
        result.innerHTML = '<p><strong>Access denied.</strong> This visitor is outside the crew. The link still works for named crew members.</p>';
        prompt.textContent = 'What would you tell the organiser? Changing the setting stops visitors opening the list again. Anyone who already saw it could have saved a copy.';
      }
    };
    access.onchange = () => {
      result.textContent = 'Sharing setting changed. Open the forwarded link again to see the visitor’s view.';
      prompt.textContent = 'The visitor still has the same link.';
    };
  }
}
customElements.define('clydebeat-contact-sheet', ClydebeatContactSheet);

function crewJob(index) {
  const notes = [
    ['Booking desk', 'Three volunteers use the same account to manage tickets. The activity log is a list of actions taken on that account. It shows “crew” beside a changed booking. The organiser wants to know who made the change.'],
    ['Contact list', 'The crew list contains volunteers’ names and mobile numbers. Someone has forwarded its link to a visitors’ chat. The organiser wants to stop visitors opening the list. Try opening it, change the sharing setting, then open the same link again.'],
    ['Gate iPad', 'The iPad used to scan tickets needs a software update. This update repairs a fault that could let someone get into the iPad. Its screen says “Update pending”, which means the update is still waiting to be installed. The gate supervisor asks whether the fault has been fixed yet.']
  ];
  const [title, note] = notes[index];
  return '<section class="crew-job"><h3>'+title+'</h3><p>'+note+'</p>'+
    (index===1?'<clydebeat-contact-sheet></clydebeat-contact-sheet>':'')+'</section>';
}
