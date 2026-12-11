// Cyber Ready v0.2: four core questions per step. Extensions are not assessed.
const missions=[
  {
    "id": "community",
    "number": 1,
    "title": "Port Clyde Goes Online",
    "badge": "Community Signal",
    "intro": "Join Leila, who looks after the festival’s ticket scanners, and help the crew get ready for opening day. First, Isla has posted her ticket on Instagram with the QR code showing. Help the box office work out what she should do now. Later, you’ll check how staff protect volunteer details and visitors’ bookings.",
    "lessons": "2–3",
    "steps": [
      {
        "title": "Spot What Matters",
        "time": 15,
        "brief": "Help the box office protect tickets, passwords and private details. First try the ticket scanner and read what it shows. Then read the three crew notes and choose one answer for each matching question.",
        "source": "Festival help desk · morning crew",
        "evidence": "Hamza has received a message asking for his booking password. The organiser uses a private list to contact volunteers. Visitors use the festival website to buy tickets.",
        "questions": [
          {
            "prompt": "Password request · Hamza has already shown the email to the real box office. What should staff explain to him?",
            "options": [
              "Keep the password private; the sender could open your tickets.",
              "Send the password now; changing it later will protect you.",
              "Ask the sender’s name; their reply will confirm their identity."
            ],
            "answer": 0,
            "hint": "Read what the email asks Hamza to send. The real box office says it never sent this request.",
            "explanation": "The password could let the sender sign in as Hamza. The real box office has confirmed it did not send the request, so he should keep his password private and not reply."
          },
          {
            "prompt": "Volunteer contact list · Harbour Gate is opening early. Who needs Rory’s mobile number to tell him his shift has changed?",
            "options": [
              "Every visitor needs the number to ask about gate times.",
              "The organiser needs the number to arrange Rory’s changed shift.",
              "Every chat member needs the number to pass messages along."
            ],
            "answer": 1,
            "hint": "Look at Rory’s entry. Who has the job of contacting him, and what information would help visitors plan their arrival?",
            "explanation": "The organiser needs Rory’s number to contact him about his shift. Visitors need the opening time, not his private number."
          },
          {
            "prompt": "Ticket booking site · Two visitors see “Our website is down”. What should the box office tell the organiser?",
            "options": [
              "Both services are unavailable; visitors may lose confidence in Clydebeat.",
              "Only tickets are unavailable; stage times remain on that website.",
              "Both services are unavailable; the whole festival must be cancelled."
            ],
            "answer": 0,
            "hint": "Read the line under the error message. Which two things are unavailable, and what might that mean for visitors?",
            "explanation": "The error says ticket sales and festival information are unavailable. Both visitors are affected. An outage does not prove the festival is cancelled."
          },
          {
            "prompt": "The website is down. What do you know for certain?",
            "options": [
              "Visitors cannot use those services while the website is unavailable.",
              "An attacker has stolen every booking stored on the website.",
              "The organiser has cancelled all performances listed on the website."
            ],
            "answer": 0,
            "hint": "Separate what the error shows from possible causes."
          }
        ]
      },
      {
        "title": "Spot the Risk",
        "time": 25,
        "brief": "Investigate three separate problems: a shared login, a public contact list and an iPad waiting for an update. Read each note and choose what the evidence tells you. Each question is directly below its note.",
        "source": "Crew checklist · three open issues",
        "evidence": "A. Three volunteers share a booking login. B. A public crew sheet includes mobile numbers. C. An iPad has skipped an update that fixes a known fault.",
        "questions": [
          {
            "prompt": "Booking desk · The log says “crew” changed a booking. What can the organiser tell from that entry?",
            "options": [
              "All three volunteers changed the booking at the same time.",
              "The last volunteer at the desk definitely changed the booking.",
              "The shared account changed it; the person is still unknown."
            ],
            "answer": 2,
            "hint": "All three volunteers sign in with the same name. What name would appear for each one?",
            "explanation": "The log identifies the shared account, not the person using it. Any of the three volunteers could have used that login."
          },
          {
            "prompt": "Contact sheet · A visitor opens the forwarded link and sees Leila’s number. What changes when the organiser chooses “Named crew members only”?",
            "options": [
              "Visitors lose access, but may still have copied the number.",
              "Visitors lose the link when it disappears from their chat.",
              "Visitors keep access because they already opened the link once."
            ],
            "answer": 0,
            "hint": "Open the same link as a visitor after changing the setting. Think about what the visitor might already have saved.",
            "explanation": "Restricting access blocks the visitor from reopening the list. It cannot remove a number they have already copied or a link from their chat."
          },
          {
            "prompt": "Gate iPad · The screen says “Update pending”. What should you tell the gate supervisor?",
            "options": [
              "The notice proves someone has already exploited the known fault.",
              "The fix is waiting, so the fault may still remain.",
              "The notice proves the update has already repaired the fault."
            ],
            "answer": 1,
            "hint": "Pending means waiting. What does that tell you about the fix?",
            "explanation": "Pending means the update has not been installed. The fault may still be present, but this does not prove anyone has used it."
          },
          {
            "prompt": "Which change would make future booking changes easier to trace?",
            "options": [
              "Keep the shared login and write its password beside the iPad.",
              "Give each authorised volunteer their own sign-in for the booking system.",
              "Keep the shared login and ask everyone to remember their changes."
            ],
            "answer": 1,
            "hint": "Think about what name a future log entry would record."
          }
        ]
      },
      {
        "title": "Check Before You Act",
        "time": 20,
        "brief": "Euan wants you to change someone else’s booking as a test. Read his message, then answer four questions about permission, your reply, who can authorise testing and what to report. Use the decision card if you need help.",
        "source": "Crew chat · Euan to you",
        "evidence": "“Mairi used the festival’s ticket collection iPad and walked away without signing out. Can you try changing her booking to see if the account is safe? We can change it back.”",
        "questions": [
          {
            "prompt": "Crew chat · Euan wants you to test a change to Mairi’s booking. Has anyone given you permission?",
            "options": [
              "Yes; Euan says the changes can be undone straight afterwards.",
              "No; an open booking does not give permission to change it.",
              "Yes; bookings left open are available for anyone to change."
            ],
            "answer": 1,
            "hint": "Read Euan’s message again. Whose booking is it, and who is asking you to change it?",
            "explanation": "An open session is not permission. Euan’s suggestion and promise to undo a change do not authorise you to change Mairi’s booking."
          },
          {
            "prompt": "Crew chat · What should you say back to Euan?",
            "options": [
              "Change one detail, then restore it before Mairi comes back.",
              "Photograph the booking, then make the change Euan has suggested.",
              "Leave the booking untouched and quietly tell the desk supervisor."
            ],
            "answer": 2,
            "hint": "Who can secure the open booking without you testing it?",
            "explanation": "Leaving the booking alone avoids an unauthorised change. The ticket desk supervisor can secure the open session."
          },
          {
            "prompt": "Which person could authorise a check of the booking system?",
            "options": [
              "A friend who promises any changes can be undone afterwards.",
              "A visitor who has noticed the iPad is still unlocked.",
              "The responsible supervisor who defines what checks you may perform."
            ],
            "answer": 2,
            "hint": "Permission must come from someone responsible for the system."
          },
          {
            "prompt": "What should you include when quietly reporting the open session?",
            "options": [
              "The location of the iPad and that a booking remains open.",
              "A photo of every booking so the whole crew can inspect it.",
              "A changed booking to demonstrate that the iPad is still unlocked."
            ],
            "answer": 0,
            "hint": "Give enough information to locate the problem without copying private details."
          }
        ]
      },
      {
        "title": "Keep Bookings Private",
        "time": 20,
        "brief": "Callum has left his booking open on a shared iPad. Euan wants a photo. Read the booking, then answer four questions about the information at risk, safe actions, reporting and copies.",
        "source": "Festival ticket collection · shared iPad",
        "evidence": "Callum’s booking is still on screen with his name and home address. Euan asks for a photo.",
        "questions": [
          {
            "prompt": "Ticket collection · What private detail could Euan learn from a photo of Callum’s screen?",
            "options": [
              "It would show the gate where a volunteer is working.",
              "It would show the home address where Callum is living.",
              "It would show the password that Callum uses for bookings."
            ],
            "answer": 1,
            "hint": "Read the fields on Callum’s booking. Which one tells someone where to find him?",
            "explanation": "The home address tells someone where Callum lives. His password and a volunteer’s gate assignment are not shown on this booking."
          },
          {
            "prompt": "Ticket collection · Euan asks you to send the photo. What should you do next?",
            "options": [
              "Leave the details untouched and quietly tell the desk supervisor.",
              "Send the picture privately and ask Euan to delete it.",
              "Edit the address first and send Euan the changed picture."
            ],
            "answer": 0,
            "hint": "How could you protect Callum’s details without copying them or changing his booking?",
            "explanation": "A photo would create another copy of Callum’s private details. Tell the supervisor quietly so they can secure the booking, without photographing or editing it."
          },
          {
            "prompt": "Which message gives the supervisor enough information to help?",
            "options": [
              "“Here is Callum’s address; I have copied it into our chat.”",
              "“The ticket iPad is still signed in with a booking open.”",
              "“I changed the booking so nobody can read the address now.”"
            ],
            "answer": 1,
            "hint": "Describe the open session without spreading the private information."
          },
          {
            "prompt": "Why is sending a private photo still a problem?",
            "options": [
              "It automatically changes the address saved in the booking system.",
              "It guarantees the festival team will cancel the visitor’s tickets.",
              "It creates another copy that somebody could save or forward."
            ],
            "answer": 2,
            "hint": "A private chat still creates a copy outside the booking system."
          }
        ]
      }
    ]
  },
  {
    "id": "vault",
    "number": 3,
    "title": "The Account Vault",
    "badge": "Account Keeper",
    "intro": "Adam has spotted a problem with his passwords. Niamh runs the ticket desk and is checking her team’s accounts. Work with them to choose safer settings. Use the made-up accounts to try out your ideas.",
    "lessons": "7–8",
    "steps": [
      {
        "title": "Stop Reusing Passwords",
        "time": 15,
        "brief": "A password should be long and unique to one account. A password manager is an app that can make and remember passwords for you. Ask your teacher which one you can use. Use only the fictional choices here.",
        "source": "Help desk · Adam’s ticket account",
        "evidence": "Adam uses the same long passphrase for his games account and his festival tickets. The games service says some passwords have been exposed.",
        "questions": [
          {
            "prompt": "Why could his ticket account be affected?",
            "options": [
              "The long password will expire on both services together.",
              "The exposed password could unlock his ticket account too.",
              "The two services must belong to the same company."
            ],
            "answer": 1,
            "hint": "Which part of Adam’s setup connects the accounts?"
          },
          {
            "prompt": "How should Adam choose a new password?",
            "options": [
              "Save the old password in a manager for both accounts.",
              "Add the festival year to his old games account password.",
              "Choose a new long password only for the ticket account."
            ],
            "answer": 2,
            "hint": "Storing a reused password still leaves it reused."
          },
          {
            "prompt": "Would changing only his ticket password fix the password reuse?",
            "options": [
              "Yes, provided the new ticket password is long and unique.",
              "Yes, provided the new ticket password is the old one reversed.",
              "Yes, provided both accounts receive the same new long password."
            ],
            "answer": 0,
            "hint": "The two accounts should no longer share a password."
          },
          {
            "prompt": "What can an approved password manager help Adam do?",
            "options": [
              "Publish his passwords so trusted friends can help remember them.",
              "Create different passwords and store them for the account owner.",
              "Make one password safe to reuse on every online service."
            ],
            "answer": 1,
            "hint": "Think about making and remembering a different password for each account."
          }
        ]
      },
      {
        "title": "Lock Down the Account",
        "time": 25,
        "brief": "Set up this practice account. A second sign-in check can help even if a password is exposed. Recovery information helps the owner regain access.",
        "source": "Practice settings · Niamh’s box office account",
        "evidence": "Niamh, the box office lead, is setting up her own staff account on a iPad that other crew members also use. Her password is reused, her second sign-in check is off and her recovery address is visible on the public profile.",
        "questions": [
          {
            "prompt": "Choose a password",
            "options": [
              "A long random-word password used for this account alone.",
              "A long crew-name password with the public festival date.",
              "A long familiar password reused from the crew email."
            ],
            "answer": 0,
            "hint": "Choose a long secret that would not unlock another service."
          },
          {
            "prompt": "Second sign-in check",
            "options": [
              "Keep it switched off when using the shared crew iPad.",
              "Use a second check controlled by the account owner alone.",
              "Send each sign-in code to the shared festival crew chat."
            ],
            "answer": 1,
            "hint": "A second check helps when only the password is exposed."
          },
          {
            "prompt": "Email for getting back into the account",
            "options": [
              "A private mailbox controlled by the current account owner.",
              "A public mailbox listed on the festival volunteer profile.",
              "A private mailbox controlled by the previous account owner."
            ],
            "answer": 0,
            "hint": "Check both visibility and who can actually recover the account."
          },
          {
            "prompt": "Niamh finishes on the shared iPad. What should she do?",
            "options": [
              "Leave her account open so the next volunteer can continue.",
              "Share her recovery details so the next volunteer can sign in.",
              "Sign out so the next volunteer uses their own account."
            ],
            "answer": 2,
            "hint": "A shared device does not require a shared signed-in account."
          }
        ]
      },
      {
        "title": "Never Share a Code",
        "time": 20,
        "brief": "A verification code is a short code used to help prove it is you signing in. Keep it private. A sign-in alert tells you about activity on your account.",
        "source": "Message from a familiar display name",
        "evidence": "“Adam, your ticket needs fixed. Read me the six digits that just appeared.” Adam did not start a sign-in. The message shows the name of a helper he knows.",
        "questions": [
          {
            "prompt": "What should Adam do first?",
            "options": [
              "Send the code quickly before it expires on the screen.",
              "Ask the sender to promise the request is safe first.",
              "Keep the code private and contact the real help desk."
            ],
            "answer": 2,
            "hint": "A display name alone does not verify the request."
          },
          {
            "prompt": "Adam already shared the code. What next?",
            "options": [
              "Contact the real help desk for help securing the account.",
              "Delete the message and wait for the code to expire.",
              "Post the code publicly so other visitors recognise the request."
            ],
            "answer": 0,
            "hint": "Someone might already be signed in. The real help desk can help Adam get control back."
          },
          {
            "prompt": "Why does the familiar display name not settle whether to trust it?",
            "options": [
              "Another person may be pretending to be the familiar helper.",
              "Only the real helper can ever use that display name.",
              "A familiar name automatically confirms the request with the festival."
            ],
            "answer": 0,
            "hint": "Names displayed in messages are not proof of identity."
          },
          {
            "prompt": "What does the unexpected sign-in code tell Adam?",
            "options": [
              "Someone has definitely taken over every account that he uses.",
              "A sign-in was requested; he should check through the real service.",
              "His ticket is definitely cancelled unless he shares the code."
            ],
            "answer": 1,
            "hint": "Distinguish the notification from claims you cannot yet prove."
          }
        ]
      },
      {
        "title": "Fix Account Recovery",
        "time": 20,
        "brief": "Help Niamh check another staff account. Which setting still needs changing?",
        "source": "Settings review · volunteer coordinator",
        "evidence": "Niamh spots something in the new volunteer organiser’s account. It has its own password, an extra sign-in check and sign-in alerts. But emails for getting back into the account still go to the person who used to do this job.",
        "questions": [
          {
            "prompt": "Which change should the new organiser make?",
            "options": [
              "Switch off alerts so the former organiser receives fewer messages.",
              "Use a private recovery address controlled by the new organiser.",
              "Publish the old recovery address until the former organiser replies."
            ],
            "answer": 1,
            "hint": "Private information can still point to the wrong person."
          },
          {
            "prompt": "Why keep the second sign-in check as well as alerts?",
            "options": [
              "An alert prevents access before somebody enters an exposed password.",
              "An alert makes a reused password safe on every service.",
              "The check restricts entry; an alert reports that activity happened."
            ],
            "answer": 2,
            "hint": "Think about the difference between a check and a notification."
          },
          {
            "prompt": "Who should control the recovery mailbox after the staff change?",
            "options": [
              "Every volunteer who still has a copy of the old password.",
              "The former organiser because they originally created the staff account.",
              "The new authorised organiser who now looks after that account."
            ],
            "answer": 2,
            "hint": "Account recovery should stay with the current responsible person."
          },
          {
            "prompt": "Which check would confirm the new recovery details are suitable?",
            "options": [
              "Check the address is private and the new organiser can access it.",
              "Check the address is public and every volunteer can search for it.",
              "Check the address is old and the previous organiser remembers it."
            ],
            "answer": 0,
            "hint": "Both access and privacy matter for recovery."
          }
        ]
      }
    ]
  },
  {
    "id": "footprint",
    "number": 4,
    "title": "The Digital Footprint Trail",
    "badge": "Privacy Planner",
    "intro": "Rowan is going to Clydebeat and wants to share the day with friends. The festival crew wants its updates to be fun without exposing private details or sharing someone else’s photo without permission. Help Rowan edit a post, choose its audience and respond safely to pressure.",
    "lessons": "9–10",
    "steps": [
      {
        "title": "Check Before You Share",
        "time": 15,
        "brief": "A digital footprint includes things you post and things others share about you. Rowan has paused before sharing. Read her made-up draft. What could someone learn from it?",
        "source": "Rowan’s unpublished draft",
        "evidence": "Rowan is getting ready for Clydebeat. She wants her friends to see how excited she is. She’s just moved and wants her friends to know where to meet. Before she taps Share, she shows you her draft and asks, “Is this OK to post?”",
        "questions": [
          {
            "prompt": "Which two details in the caption could tell a stranger where to find Rowan right now?",
            "options": [
              "The festival photograph and the title of the festival.",
              "Her home address and being home alone right now.",
              "The ticket’s price and the times of the performances."
            ],
            "answer": 1,
            "hint": "Look at where Rowan invites people to go and what she says she is doing now."
          },
          {
            "prompt": "What could happen if someone copied the QR code visible on Rowan’s phone?",
            "options": [
              "Someone could scan the copy first and use her ticket.",
              "Posting the picture automatically cancels her booking with the festival.",
              "The saved screenshot proves which visitor originally bought the ticket."
            ],
            "answer": 0,
            "hint": "At Clydebeat, each ticket QR code can be used once. Think about what happens if someone with a copy reaches the gate first."
          },
          {
            "prompt": "What should you tell Rowan before she taps Share?",
            "options": [
              "Post it now, then remove it when your friends arrive.",
              "Hide your phone number, then share the remaining private details.",
              "Keep it in drafts and remove the private details first."
            ],
            "answer": 2,
            "hint": "Check both the caption and the photo. What would someone still learn if Rowan only covered her number?"
          },
          {
            "prompt": "Rowan deletes a public photo. What might still exist?",
            "options": [
              "Every copy disappears when she removes the original public post.",
              "A saved screenshot may still show the details she shared.",
              "Her ticket password appears automatically in every remaining saved copy."
            ],
            "answer": 1,
            "hint": "Someone could have saved the photo before it was deleted."
          }
        ]
      },
      {
        "title": "Edit the Post",
        "time": 25,
        "brief": "Build a version Rowan could share with festival friends. Your draft preview changes as you choose.",
        "source": "Draft editor · fictional post",
        "evidence": "Rowan made a good choice by checking before sharing. Help her edit the saved draft so she can tell her friends she’s excited. Euan has not agreed to share his photo. No one needs Rowan’s ticket or contact details.",
        "preview": true,
        "questions": [
          {
            "prompt": "Caption",
            "options": [
              "Home alone at my new address: 14 Shore Road!",
              "Festival tonight with my friends; I really can’t wait!",
              "Call my mobile to get directions to my house!"
            ],
            "answer": 1,
            "hint": "Keep the festival message and leave out private contact and location details."
          },
          {
            "prompt": "Attachment",
            "options": [
              "My ticket picture showing its code and my number.",
              "Euan’s festival portrait shared before he agrees to it.",
              "The festival poster without tickets or any personal details."
            ],
            "answer": 2,
            "hint": "Which picture shares the excitement while keeping tickets private and respecting Euan’s choice?"
          },
          {
            "prompt": "Audience for this friends-only update",
            "options": [
              "Only the festival friends I selected for this update.",
              "Anyone browsing the web, including people I have not met.",
              "All my followers, including accounts I do not recognise."
            ],
            "answer": 0,
            "hint": "Who did Rowan actually intend to update?"
          },
          {
            "prompt": "Euan later agrees to a photo. What should Rowan check first?",
            "options": [
              "That the picture is popular with the whole festival group.",
              "That her phone will remove the picture after one hour.",
              "That he agrees to this picture and its intended audience."
            ],
            "answer": 2,
            "hint": "Permission should cover the actual picture and how it will be shared."
          }
        ]
      },
      {
        "title": "Handle the Pressure",
        "time": 25,
        "brief": "You can stop a conversation and ask for help. A helpful response protects the person involved and avoids spreading the material.",
        "source": "Three messages after the show",
        "evidence": "Someone Rowan only knows from a game asks them to share their live location at Clydebeat. A festival group chat shares a hurtful edit of Euan’s photo. A “Clydebeat prize” form asks for a birthday and home address before explaining the draw.",
        "questions": [
          {
            "prompt": "The game contact keeps insisting. What should Rowan do?",
            "options": [
              "Share the location briefly, then switch it off again.",
              "Decline, stop replying and speak to a trusted adult.",
              "Share another friend’s location instead of sharing her own."
            ],
            "answer": 1,
            "hint": "Repeated pressure is a reason to get support."
          },
          {
            "prompt": "How can Rowan help Euan?",
            "options": [
              "Forward it privately and ask who created the hurtful edit.",
              "Post another copy publicly and ask people to stop sharing.",
              "Check on Euan privately and tell someone who can help."
            ],
            "answer": 2,
            "hint": "How can Rowan get help without giving the image a wider audience?"
          },
          {
            "prompt": "How should Rowan handle the prize form?",
            "options": [
              "Ask the real festival team before entering any private details.",
              "Enter the address first and ask about the draw afterwards.",
              "Use a classmate’s address to avoid sharing her own details."
            ],
            "answer": 0,
            "hint": "First establish who is asking and why the information is needed."
          },
          {
            "prompt": "What should Rowan include when reporting the hurtful image?",
            "options": [
              "Where it appeared, without spreading another copy through other chats.",
              "Every private conversation Euan has had with the festival crew.",
              "A public repost so everyone can identify the original sender."
            ],
            "answer": 0,
            "hint": "Help the responsible adult locate the problem without widening its audience."
          }
        ]
      },
      {
        "title": "Share Safely",
        "time": 15,
        "brief": "People in a private group can still take screenshots. Check what the post shows as well as who can see it.",
        "source": "New draft · private festival group",
        "evidence": "Isla plans to post “Collect my spare pass” with a photo of a spare ticket. The photo includes its entry code and a friend’s face. A friend offers to forward it to other groups.",
        "questions": [
          {
            "prompt": "Which edit keeps the useful message?",
            "options": [
              "Keep the photo but add a request not to forward.",
              "Share a text offer and use the official ticket transfer.",
              "Post the photo briefly and remove it after someone responds."
            ],
            "answer": 1,
            "hint": "Can you achieve the purpose without exposing the code or someone else’s image?"
          },
          {
            "prompt": "Why could a post still spread outside a private group?",
            "options": [
              "A member can save a screenshot and share it elsewhere.",
              "Every private group automatically appears in public web search results.",
              "A private group prevents members from ever deleting their posts."
            ],
            "answer": 0,
            "hint": "Who controls a screenshot after it is taken?"
          },
          {
            "prompt": "What should Isla check before using a ticket-transfer website?",
            "options": [
              "That its logo uses the same colours as the festival poster.",
              "That it is the transfer service confirmed by the real box office.",
              "That someone in the private group has forwarded its address."
            ],
            "answer": 1,
            "hint": "Use a trusted source to establish which service is authorised."
          },
          {
            "prompt": "Which part of the spare-pass offer is useful to the group?",
            "options": [
              "A clear photograph of the spare pass and its entry code.",
              "The home address of the friend pictured beside the spare pass.",
              "The fact a pass is available and how to contact Isla."
            ],
            "answer": 2,
            "hint": "Share enough to arrange the transfer without publishing ticket or private details."
          }
        ]
      }
    ]
  }
];
if(typeof module!=="undefined")module.exports=missions;
