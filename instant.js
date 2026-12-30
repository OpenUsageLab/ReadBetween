// Local retrieval and composition. No model fetch, prompts, or network calls.
function instantChat(list,i,intent=''){
 const clean=s=>s.replace(/^(?:them|me|they|you):\s*/i,'').trim();
 const context=list.slice(0,i).join(' '),line=clean(list[i]);
 const match=typeof module!=='undefined'?require('./replies').suggest:suggest;
 const [tag,hint,replies,pair]=match(line,context);
 const prior=list.slice(0,i).filter(s=>/^them:/i.test(s)).map(clean);
 const them=[...prior,line];
 const unsure=them.filter(s=>/\b(maybe|not sure|might|let you know|depends)\b/i.test(s));
 const when=list.slice(0,i+1).filter(s=>!/^them:/i.test(s)).join(' ').match(/\bby (?:noon|midnight|\d{1,2}(?::\d\d)?(?: ?[ap]m)?)(?: tomorrow)?\b/ig)?.at(-1);
 const plan=(context+' '+line).match(/\b(?:breakfast|dinner|lunch|coffee|the movie|the concert|the train)\b/ig)?.at(-1);
 const day=(context+' '+line).match(/\b(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b/ig)?.at(-1);
 const plans=tag==='Mixed signals'&&(plan||day||when);
 if(plans){
   const event=[plan,day].filter(Boolean).join(' on ')||'our plans';
   replies[1]='Can you confirm '+event+' '+(when||'when you know')+'?';
   replies[2]=when?'If I don’t hear back '+when+', I’ll make other plans.':'I’ll leave '+event+' open for now, but I can’t hold the time.';
   replies[3]='I’d love to make '+event+' work. What’s still up in the air?';
   replies[4]='I need to know '+(when||'soon')+' so I can plan around '+event+'.';
 }
 const cautious=['A clear no','Space requested','Possible pressure'].includes(tag);
 const rank=cautious?2:({'Get clarity':1,'Make concrete plans':1,'Keep it flirty':0,'Set a firm boundary':2,'Repair a misunderstanding':3,'Slow things down':2,'End the conversation respectfully':5})[intent]??0;
 const order=[rank,...[0,1,2,3,4,5].filter(k=>k!==rank)];
 const insights=[
  tag+' · “'+line.slice(0,120)+(line.length>120?'…':'')+'”',
  !prior.length?'Only one incoming line is identified. Label earlier messages “Them:” to compare turns.':
  unsure.length>1?'They used tentative wording in '+unsure.length+' of '+them.length+' incoming messages.':
  'Earlier they wrote “'+prior.at(-1).slice(0,85)+'”. Compare that with their latest wording before deciding.',
  plans?'They may need flexibility before agreeing to a time.':hint,
  plans?'They may simply be checking their schedule. A tentative answer alone doesn’t tell you how interested they are.':'Context and timing can change how this reads. One message can’t establish intent.',
  cautious?'Respect your own limits and theirs.':them.some(s=>/thank|appreciate|sorry/i.test(s))?'They used appreciative or apologetic language. Look for follow-through.':'Look for a clear response and respect for your time.',
  cautious?hint:when?'Your stated deadline is '+when+'. Check whether they can meet it.':'Check whether their actions match their words.',
  cautious?'You can leave this unanswered.':replies[1]
 ];
 return {tag,hint,replies,pair,order,insights,plans,when};
}
function instantPaths(info,k){
 const firm=k===2||k===5;
 const [yes,maybe]=info.pair;
 return [
 [firm?'Okay, I understand.':info.plans?'I can let you know '+(info.when||'soon')+'.':yes,'Acknowledging your request could reflect a desire to cooperate.','They might simply find the request practical.','Check whether the next step is clear. A promise to confirm is still tentative.',0],
 [firm?'Can I have a little time?':maybe,'Hesitation could mean they feel pressure to decide too soon.','They may be waiting for information.','You can give them time without giving up your own plans.',1],
 ['I’d rather not get into it right now.','A pause might help them feel less exposed.','They might lack privacy right now.','Give them space. There’s no need to press for an explanation.',2],
 [info.plans?'I can’t make it this time.':'No, that doesn’t work for me.','A direct refusal can be a way of protecting a limit.','A simple scheduling conflict could also explain a refusal.','Accept the answer without trying to change it.',3]
 ];
}
if(typeof module!=='undefined')module.exports={instantChat,instantPaths};
