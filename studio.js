const Studio=(()=>{
 function mask(text){
   return text.replace(/https?:\/\/[^\s]+|www\.[^\s]+/gi,'[link]')
    .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[email]')
    .replace(/(^|\s)@[\w.]+/g,'$1[handle]')
    .replace(/(?:\+?\d[\d ().-]{5,}\d)/g,s=>s.replace(/\D/g,'').length>=7?'[number]':s);
 }
 function rewrite(text,action){
   let s=text.trim();
   if(!s)return '';
   if(action==='emoji')return s.replace(/(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|\p{Emoji_Modifier}|\u200d|\ufe0f)/gu,'').replace(/ +([,.!?])/g,'$1').replace(/ +/g,' ').trim();
   if(action==='shorten')return s.replace(/^(?:hey[,! ]+|i just wanted to (?:ask|say) (?:if )?|to be honest,? +|thanks for letting me know[.!] +)/i,'').replace(/\b(?:really|basically|actually|literally|just) +/gi,'').replace(/would you be able to/i,'could you').replace(/let me know (?:whether|if)/i,'confirm if').replace(/in order to/gi,'to').replace(/^./u,x=>x.toUpperCase()).trim();
   if(action==='soften'){
    if(/^(thanks|thank you|i hear you|could you please|i appreciate)/i.test(s))return s;
    if(/^can you /i.test(s))return s.replace(/^can you (please )?/i,'Could you please ');
    if(/^what happened\??$/i.test(s))return 'Would you be comfortable telling me what happened?';
    return 'I hear you. '+s;
   }
   return s;
 }
 function review(s){
   const notes=[];
   if(/\byou (?:always|never)\b/i.test(s))notes.push('Try naming one event instead of generalizing.');
   if((s.match(/\?/g)||[]).length>1)notes.push('Consider asking one question at a time.');
   if(/\b[A-Z]{4,}\b|!{2,}/.test(s))notes.push('Emphasis may sound intense.');
   if(s.length>200)notes.push('Lead with your main point.');
   return [Array.from(s).length+' characters',...notes].join(' · ');
 }
 function comparison(tag,k,ai){
   if(ai)return [ai.benefit,ai.risk];
   if(['Space requested','A clear no'].includes(tag))return ['Acknowledges their decision.','If they asked for no contact, leave it unanswered.'];
   if(tag==='Possible pressure')return ['Communicates a limit.','You can skip replying if contact feels unsafe.'];
   return [
    ['Keeps the conversation open.','Your goal may stay unclear.'],
    ['Asks for a specific answer.','They may need more time.'],
    ['Makes your limits visible.','They may take it as a pause.'],
    ['Signals that you are listening.','You may still need a direct question.'],
    ['Shares your perspective.','They may want to discuss it further.'],
    ['Gives you room to step back.','The conversation may end.']
   ][k];
 }
 return {mask,rewrite,review,comparison};
})();
if(typeof module!=='undefined')module.exports=Studio;
