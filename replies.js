// Each row contains a cue, interpretation, six replies, and example reactions.
const scenarios = [
[/\b(?:or else|i.?ll hurt|i will hurt|blackmail|password|send nudes|prove you love|if you loved me|share your location|you owe me)\b/i,
'Possible pressure','You can stop here. If replying feels unsafe, skip it and reach out to someone you trust.',
['I’m not comfortable with that.','No. Please stop asking.','I’m ending this conversation.','I need space.','I’m keeping that private.','Please don’t contact me again.'],
['Okay, I’ll stop.','Why won’t you?']],
[/\b(?:leave me alone|stop texting|don.t contact me|need (?:some )?space|don.t message|not interested|no more messages)\b/i,
'Space requested','Respect their request. If they asked for no contact, leave it unanswered.',
['I hear you.','I’ll give you space.','I won’t contact you again.','Understood.','Thanks for being clear.','I’ll step back.'],
['Thanks for understanding.','I still need space.']],
[/\b(?:not ready|nothing serious|no commitment|just friends|keep it casual|not looking|something casual)\b/i,
'Different expectations','Take their stated limits seriously. Consider what you want before agreeing.',
['Thanks for being honest with me.','What would that look like for us?','I’m looking for a commitment, so I’ll step back.','I need a little time to think.','I’m open to friendship if we both want that.','I don’t think we want the same thing.'],
['I can tell you what I’m comfortable with.','I don’t see that changing.']],
[/\b(?:you up|u up|wyd|come over|still awake|awake\?)\b/i,
'Late check-in','A short message leaves the reason open. You choose when to talk.',
['Depends… what’s the occasion? 👀','What did you have in mind?','Let’s talk tomorrow.','Hey, how was your evening?','I have a few minutes to chat.','I’m signing off for the night.'],
['Just wanted to hear your voice.','I was hoping to see you now.']],
[/\b(?:can.?t make|cannot make|cancel|reschedule|rain check|something came up|won.t make it)\b/i,
'Plans changed','You can be understanding and still ask for a new time.',
['Rain check accepted ☔','When would you like to reschedule?','I’ll leave the next plan to you.','Thanks for the heads-up. Hope all is okay.','I was looking forward to it. Can we pick another day?','I’ll make other plans this time.'],
['How about next weekend?','I don’t know my schedule yet.']],
[/\b(?:maybe|let you know|not sure|we.?ll see|depends|might|possibly|dunno|idk|we will see|i don.t know)\b/i,
'Mixed signals','There’s no firm answer yet. Ask for clarity before counting on a plan.',
['Should I pencil you in? 😉','Can you confirm by noon?','I’ll make other plans for now.','I’d still like to see you. When will you know?','I need a yes or no before I plan around this.','Let’s leave it for another day.'],
['Yes, I’ll know by then.','I’m still not sure.']],
[/\b(?:sorry|apologize|apologise|my fault|my bad|disappeared|vanished|ghosted)\b/i,
'An apology or a gap','An explanation can help. You can also ask what will change.',
['Thanks for coming back to this.','Can you help me understand what happened?','I need time before we talk again.','I appreciate the apology.','It hurt. Can we talk about how to avoid this next time?','I’m not ready to move past this.'],
['I want to make it right.','Can’t we just forget it?']],
[/\b(?:miss you|miss u|love you|love u|like you|thinking (?:of|about) you|beautiful|gorgeous|cute|crush on you)\b/i,
'Affection','A warm message can mean different things. Only return feelings you share.',
['Now you’ve got me smiling 😊','What made you think of me today?','I’d like to take this slowly.','That’s really sweet of you to say.','I’ve been thinking about you too.','I don’t feel the same way, but I appreciate your honesty.'],
['I’d like to see you again.','I just wanted you to know.']],
[/\b(?:free|dinner|coffee|friday|saturday|sunday|monday|tuesday|wednesday|thursday|tonight|tomorrow|meet|go out|hang out|date|plans|lunch|weekend)\b/i,
'Making plans','Check the time and place before committing.',
['Sounds fun. What’s the dress code? 😉','What time and where?','I can’t commit yet. I’ll get back to you.','I’d love to. Let’s pick a time.','Could we do a different day?','Thanks for asking, but I’ll pass.'],
['How about 6 at the café?','I’ll have to check.']],
[/\b(?:upset|mad at|angry|you never|you always|your fault|overreacting|too sensitive|fight|argue|hurt me)\b/i,
'Tension','Focus on one concrete event. You can pause if the conversation gets heated.',
['I’d like to understand what went wrong.','Which part bothered you most?','I’ll talk when we can both be respectful.','I care about getting this right.','Can we talk about one thing at a time?','I’m taking a break from this conversation.'],
['Can I explain my side?','I’m still upset.']],
[/\b(?:busy|tired|exhausted|hard day|stressed|rough day|overwhelmed|bad day|sad)\b/i,
'Low energy','Check whether they want company, help or some space.',
['That sounds like a lot. Sending a hug.','Do you want to vent or talk through it?','I can listen for a few minutes now.','I’m here if you want to talk.','Would a call help?','Let’s catch up when we both have energy.'],
['I could use a chat.','I’d rather rest right now.']],
[/^(?:hey+|hi+|hello|good morning|how are you|what.s up|sup|how.s your day)\b/i,
'Conversation opener','A small question can make it easier to start talking.',
['Hey stranger 😊 What’s new?','Hey! How’s your day going?','Hey, I can’t chat right now.','Good to hear from you!','What’s been the highlight of your day?','I’ll catch up with you later.'],
['I’ve got a story for you.','Just checking in.']],
[/.*/,'Open to interpretation','This line has no clear cue. Choose how much you want to explore.',
['You’ve got my attention. Tell me more?','What do you mean by that?','Let me think before I answer.','I’m listening. What’s on your mind?','What would you like to happen next?','I’d rather leave it here for now.'],
['Let me explain.','I’m not sure how to put it.']]
];
function suggest(line,context=''){
 const clean=line.replace(/[’‘]/g,"'").replace(/^(?:them|alex|they|you|me):\s*/i,'').trim();
 let row=scenarios.find(r=>r[0].test(clean));
 const last=scenarios.at(-1);
 if(row===last && /^(ok(ay)?|sure|yes|yeah|fine|nope|no)[.! ]*$/i.test(clean)){
   const negative=/^(no|nope)/i.test(clean);
   return negative?['A clear no','Respect their answer. No follow-up is needed.',['Got it.','Thanks for letting me know.','I’ll leave it there.','I understand.','Thanks for being direct.','I won’t ask again.'],['Thanks.','I’d like some space.']]:
   ['Short answer','A brief response gives little detail about their mood.',['Short and sweet 😊','Are we on the same page?','I’ll leave it there for now.','Great, thanks!','Anything else you wanted to add?','Let’s pick this up later.'],['Yes, we’re good.','Actually, one more thing.']];
 }
 const [,tag,hint,base,examples]=row, replies=base.slice();
 const day=(context+' '+line).match(/\b(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b/ig)?.at(-1);
 if(day && tag==='Mixed signals')replies[0]='Should I pencil you in for '+day+'? 😉';
 if(day && tag==='Making plans')replies[1]='What time on '+day+' works for you?';
 if(tag==='Mixed signals'&&!day&&!/plan|when|meet|tonight|tomorrow|weekend|free|on for|dinner|lunch|coffee|confirm|later|time/i.test(context+' '+line)){
   return [tag,'They sound uncertain. Ask what is still undecided.', ['Is that a hopeful maybe? 😊','What are you unsure about?','I’ll give you time to think.','Thanks for being honest.','What would help you decide?','I’d rather wait for a clear answer.'],['Let me think about it.','I still don’t know.']];
 }
 if(row===last && clean.length>3 && clean.length<55) replies[1]='When you say “'+clean.replace(/[.!?]+$/,'')+'”, what do you mean?';
 return [tag,hint,replies,examples];
}
if(typeof module!=='undefined')module.exports={suggest,scenarios};
