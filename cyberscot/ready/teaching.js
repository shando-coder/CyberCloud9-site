const teaching = {
  "community": [
    [
      "What needs to stay safe?",
      "An asset is something valuable. It could be a ticket, a phone number or a website people need.",
      "A library needs its scanner to lend books. It also needs to keep readers’ addresses private."
    ],
    [
      "What could go wrong?",
      "A threat can cause harm. A weakness makes harm easier. We call a weakness a vulnerability.",
      "Anyone can open a shared file. That is a weakness. A stranger could copy it. That is a threat."
    ],
    [
      "Who said yes?",
      "Permission means the person in charge said you can do this exact job. Being able to open something does not give you permission.",
      "A coach asks you to check your own score. That does not mean you can edit the team list."
    ],
    [
      "Keep it private",
      "If someone leaves a screen open, stop. Tell the person in charge where it is. Leave private details out.",
      "A school computer shows a pupil’s home address. Tell the teacher which computer it is."
    ]
  ],
  "vault": [
    [
      "One account, one password",
      "Use a long, different password for each account. A password manager is an app that can make and remember them. Ask your teacher which app to use.",
      "If a game password leaks, someone could try it on your email too. Different passwords stop that trick."
    ],
    [
      "Add a second lock",
      "A passphrase is a password made of words. A second sign-in check asks you to prove it is you again. Recovery details help you get back in.",
      "A music app asks for a password and then a tap on your phone. A stranger with just the password cannot get in."
    ],
    [
      "Keep your code secret",
      "A sign-in code is a key that works for a short time. Only use it when you start signing in yourself.",
      "A friend asks you to send a code that just came to your phone. Stop. Someone else may be using their chat."
    ],
    [
      "Who can get back in?",
      "A recovery email can let someone reset a password. Check who can open that email account. An alert tells you about a change.",
      "A club has a new coach. The club checks that only the current coach can reset the team password."
    ]
  ],
  "footprint": [
    [
      "What can others see?",
      "Your digital footprint is the trail you leave online. A photo can give clues about where you are. Someone else can save it.",
      "A photo of your dog also shows your front door and street name. Crop the photo before sharing."
    ],
    [
      "Who will see the post?",
      "The caption is what you write. An attachment is a file or picture. The audience is who can see it. Check all three.",
      "You want friends to hear about a show. A poster tells them about it without showing your ticket."
    ],
    [
      "It’s OK to say no",
      "If someone pushes you to share something, stop replying. Use the report button and ask an adult you trust for help.",
      "A player wants a photo of your friend. You can leave the chat and tell a teacher."
    ],
    [
      "Can someone copy it?",
      "A private group limits who can see a post at first. People in the group can still take a picture of it.",
      "A friend wants to sell a bike. A photo of the bike is enough. The address can stay private."
    ]
  ]
};
function teachingPanel(missionId, stepIndex) {
  const [title, explanation, example] = teaching[missionId][stepIndex];
  return '<section class="learn-panel"><h3>'+title+'</h3><p>'+explanation+'</p><details class="guide"><summary>See an example</summary><p>'+example+'</p></details></section>';
}
const activityInstructions = {
  "community": [
    [
      "Read Isla’s question. Scan both practice tickets using the two buttons. Read what the test shows. This is a worked example before the four questions below.",
      "Open each of the three crew notes below the scanner. Match each note to the question with the same name.",
      "Choose one answer for each of the four questions."
    ],
    [
      "Read each of the three crew notes. Answer the question below each note, then the fourth question about improving the setup.",
      "In the contact-list card, select “Open link as a visitor”. Change the setting to “Named crew members only”, then open the link again.",
      "Choose one answer for each of the four questions."
    ],
    [
      "Read Euan’s chat message below.",
      "Open “Your decision card” to remind yourself of Stop, Check, Choose, Tell.",
      "Choose one answer for each of the four questions."
    ],
    [
      "Read the booking shown on the iPad and Euan’s request.",
      "Look for the private information on the booking.",
      "Choose one answer for each of the four questions."
    ]
  ],
  "vault": [
    [
      "Read the message about Adam’s games account.",
      "Open “Compare Adam’s two accounts” and check how his passwords are connected.",
      "Choose one answer for each of the four questions."
    ],
    [
      "Read Katie’s account settings below.",
      "Choose one option from each of the three menus. Watch the settings preview change.",
      "Check the three settings, then answer the fourth question about signing out."
    ],
    [
      "Read the message asking Adam for a code.",
      "Open “Read the sign-in notification” and read what Adam says underneath.",
      "Answer four questions about the code request: how to respond, what to do if it was shared, how to check the sender and what the notification proves."
    ],
    [
      "Read the account settings below.",
      "Open “Inspect recovery email” to see who receives emails for getting back into the account.",
      "Choose one answer for each of the four questions."
    ]
  ],
  "footprint": [
    [
      "Read Rowan’s draft and look at her photo.",
      "Open “Look closer at the phone” to see the details on its screen.",
      "Choose one answer for each of the four questions. For the first question, choose the single answer that names both details."
    ],
    [
      "Read what Rowan wants to share and who she wants to see it.",
      "Choose one caption, one attachment and one audience from the three menus. Watch your draft preview change.",
      "Check the preview and answer the fourth question about photo permission before submitting. This is a practice draft. Your choices do not publish a real post."
    ],
    [
      "Open each of the three messages on Rowan’s phone.",
      "Match the game message to the first question, the group chat to the second, and the prize form to the third.",
      "Choose one answer for each of the four questions."
    ],
    [
      "Read Isla’s draft and her friend’s message.",
      "Open “Inspect the attached photo” and check what it shows.",
      "Choose one answer for each of the four questions."
    ]
  ]
};
function taskPanel(missionId, stepIndex) {
  return '<section class="task-start"><h3>Now try it</h3><ol>'+
    activityInstructions[missionId][stepIndex].map(instruction=>'<li>'+instruction+'</li>').join('')+
    '</ol><p>Choose four answers. Select <strong>Check my answers</strong> to get help or earn a clue.</p></section>';
}
const lessonTakeaway = {
  vault: [
    'A fresh, long password stops this particular exposed password from opening Adam’s ticket account. Keeping it unique is what breaks the link between the two services.',
    'The password protects the first check, the owner’s second check adds another barrier, and the private email gives the right person a way back in.',
    'Keeping the code private protects the sign-in. The published help desk can check what happened and help secure the account if the code was shared.',
    'Updating the recovery address gives the current team control. Alerts help people notice activity and the extra sign-in check helps keep other people out.'
  ],
  footprint: [
    'Rowan stops before tapping Share and keeps the post in her drafts. Her new address, mobile number and ticket code are still private. Now help her edit the draft.',
    'Rowan can share her excitement with a festival poster. Her ticket and contact details stay private, and Euan gets a say in whether his photo is shared. The preview is still a draft.',
    'Each response limits the spread of private information and gets help from someone who can act. Checking the prize first avoids sharing details with an organiser you have not checked.',
    'A text-only offer gives the group what it needs. Using the official transfer keeps the entry code out of posts and screenshots.'
  ]
};
