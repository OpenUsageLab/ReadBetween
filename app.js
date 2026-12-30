const $=id=>document.getElementById(id);
let run=0,worker,round,selected,offset=0,origin,reader;
let aiWorker,aiResult,quick,adding=false;
let unmasked=null,historyTurns=[];
function clearMask(){
 unmasked=null;$('undoMask').disabled=true;$('maskStatus').textContent='';
}
$('mask').onclick=()=>{
 const text=$('chat').value,filtered=Studio.mask(text),i=$('target').selectedIndex;
 if(text===filtered){$('maskStatus').textContent='No common contact details detected. Check names and other private details yourself.';return}
 unmasked=text;$('chat').value=filtered;options();$('target').selectedIndex=i;
 $('undoMask').disabled=false;$('maskStatus').textContent='Common emails, links, handles and long numbers hidden in the text. Check names manually. Undo is available until you edit or continue.';
};
$('undoMask').onclick=()=>{
 if(unmasked===null)return;
 const i=$('target').selectedIndex;$('chat').value=unmasked;options();$('target').selectedIndex=i;clearMask();
};
function screen(id){
 if(id!=='edit')clearMask();
 for(const el of document.querySelectorAll('section'))el.hidden=el.id!==id;
 const step=id==='choices'?2:id==='result'?3:1;
 $('steps').setAttribute('aria-label','Step '+step+' of 3');
 [...$('steps').children].forEach((b,i)=>b.classList.toggle('on',i<step));
 $('clear').hidden=!['choices','result'].includes(id);
 window.scrollTo(0,0);
 const h=$(id).querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
}
function reset(){
 historyTurns=[];$('practice').hidden=true;$('compareList').replaceChildren();$('review').textContent='';
 quick=null;$('advanced').open=false;
 aiWorker?.terminate();aiWorker=null;aiResult=null;adding=false;selected=-1;
 $('goal').value='';$('intent').selectedIndex=0;$('aiStatus').textContent='';$('hint').textContent='';$('observations').replaceChildren();
 run++;worker?.terminate();worker=null;round=null;
 for(const id of ['chat','file','draft'])$(id).value='';
 for(const id of ['message','cards','target','branches','feedback','notice','paths'])$(id).replaceChildren();
 screen('home');
}
document.querySelectorAll('.reset').forEach(el=>el.onclick=reset);
function lines(){
 return $('chat').value.split(/\n/).map(l=>l.trim()).filter(Boolean);
}
function options(){
 const list=lines();
 $('target').replaceChildren(...list.map((s,i)=>new Option(s,i)));
 $('target').selectedIndex=list.length-1;
 $('analyze').disabled=$('go').disabled=!list.length;
}
$('chat').oninput=()=>{clearMask();options()};
function edit(text,msg){
 $('chat').value=text;$('notice').textContent=msg;options();screen('edit');
}
$('paste').onclick=()=>{origin='Pasted chat';edit('','Paste one message per line. Put their latest message last.');$('chat').focus()};
$('demo').onclick=()=>{origin='Sample chat';edit('Them: Let’s get dinner on Friday.\nMe: I need to book by noon tomorrow.\nMe: Still on for Friday?\nThem: Maybe. I’ll let you know.','Try this example or replace it with your own conversation.')};
$('analyze').onclick=()=>analyze([]);
function analyze(previous,follow=false){
 const list=lines(),i=$('target').selectedIndex;
 if(!list[i])return;
 const error=reason=>{
   aiWorker?.terminate();aiWorker=null;
   $('aiStatus').textContent=({
     gpu:'WebGPU isn’t available here. Try a hardware-accelerated browser on a compatible device or use instant replies.',
     context:'This chat exceeds the model’s context. Shorten it and try again. No messages were silently omitted.',
     format:'The model didn’t finish six distinct replies. Try again or simplify your goal.',
     cancel:'Stopped. Your conversation is still here.',
     load:'The model couldn’t load or run. Check your connection, graphics support and free memory, then retry.'
   })[reason]||'Couldn’t start AI. Try another browser.';
   if(follow){
     $('feedback').textContent=reason==='format'?'The model didn’t complete four different scenarios. Try again.':reason==='cancel'?'Stopped. Your draft is still here.':$('aiStatus').textContent;
     $('aiStatus').textContent='';screen('result');
   }else screen('edit');
 };
 $('aiStatus').textContent='';$('loading').textContent='Starting private AI on this device…';screen('thinking');
 try{
  aiWorker??=new Worker('./ai.js?v=5');
  const job=aiWorker;
  job.onerror=()=>{if(job===aiWorker)error('load')};
  job.onmessage=({data})=>{
   if(job!==aiWorker)return;
   if(data.error)return error(data.error);
   if(data.progress!==undefined){$('loading').textContent=data.progress;return}
   if(follow){showPaths(data.result);return}
   quick=null;aiResult=data.result;
   insights(aiResult.sender);
   round=['AI perspective · '+aiResult.choices.length+' distinct replies',aiResult.analysis,aiResult.choices.map(x=>x.reply)];
   $('source').textContent='On-device AI · '+list.length+' lines · replying to';
   $('message').textContent=list[i];$('tag').textContent=round[0];$('hint').textContent=round[1];
   offset=0;renderChoices();
   countStep('analysis');
  };
  const goal=[$('intent').value,$('goal').value.trim()].filter(Boolean).join('. ');
  job.postMessage(follow?ReplyAI.simulate(list,i,goal,$('draft').value):ReplyAI.request(list,i,goal,previous));
  $('stop').onclick=()=>error('cancel');
 }catch{error('load')}
}
$('back').onclick=()=>{if(historyTurns.length)restoreTurn(0);screen('edit')};
$('go').onclick=choose;
function insights(values){
 $('observations').replaceChildren();$('sender').open=false;
 const labels=['Tone and wording','Consistency across messages','One possible reading','Another explanation','Positive signs','What to watch for','What to ask'];
 values.forEach((v,k)=>{
  const heading=document.createElement('strong'),p=document.createElement('p');
  heading.textContent=labels[k];heading.style.color='#97ffdc';p.textContent=v;p.style.marginBottom='14px';
  $('observations').append(heading,p);
 });
}
function choose(){
 aiResult=null;
 const list=lines(),i=$('target').selectedIndex;
 if(!list[i])return;
 quick=instantChat(list,i,$('intent').value);
 round=[quick.tag,quick.hint,quick.replies,quick.pair];
 insights(quick.insights);
 $('source').textContent=origin+' · instant mode';
 $('message').textContent=list[i];$('tag').textContent=round[0];$('hint').textContent=round[1];
 offset=0;renderChoices();
 countStep('analysis');
}
function countStep(action){
 if(!historyTurns.length && typeof usage==='function') usage(action,origin==='Sample chat');
}
const tones=['✦  Playful','◎  Direct','♡  Set a boundary','✧  Gentle','◇  Honest','☾  Step back'];
function labelFor(k){
 return aiResult?['✦ Warm','◎ Direct','♡ Set a boundary','✧ Playful','◇ Curious','☾ Step back'][aiResult.choices[k].index]:k===0&&!/😉|😊|👀|☔/.test(round[2][k])?'✦  Acknowledge':tones[k];
}
function renderChoices(){
 $('practice').hidden=!historyTurns.length;$('counter').textContent=historyTurns.length;
 $('compare').open=false;$('compareList').replaceChildren();
 for(const k of quick?.order||round[2].keys()){
   const el=document.createElement('article'),title=document.createElement('strong'),quote=document.createElement('div'),button=document.createElement('button');
   title.textContent=labelFor(k);quote.textContent=round[2][k];el.append(title,quote);
   const [plus,minus]=Studio.comparison(round[0],k,aiResult?.choices[k]);
   for(const line of ['Strength · '+plus,'Trade-off · '+minus]){
     const p=document.createElement('p');p.textContent=line;el.append(p);
   }
   button.textContent='Try this draft →';
   button.onclick=()=>{
    offset=(quick?quick.order.indexOf(k):k)>=3?3:0;cards();
    $('cards').children[(quick?quick.order.indexOf(k):k)-offset].click();
    $('compare').open=false;$('preview').click();
   };
   el.append(button);$('compareList').append(el);
 }
 cards();screen('choices');
}
function practiceTurn(message){
 const draft=$('draft').value.trim();
 if(!draft)return;
 historyTurns.push({quick,round,aiResult,offset,source:$('source').textContent,message:$('message').textContent,draft});
 const context=lines().slice(0,$('target').selectedIndex+1);
 historyTurns.forEach((turn,i)=>{
   context.push('Me: '+turn.draft,'Them: '+(historyTurns[i+1]?.message||message));
 });
 aiResult=null;quick=instantChat(context,context.length-1,$('intent').value);
 round=[quick.tag,quick.hint,quick.replies,quick.pair];offset=0;
 $('source').textContent='Fictional continuation · instant mode';$('message').textContent=message;
 $('tag').textContent=round[0];$('hint').textContent=round[1];insights(quick.insights);renderChoices();
}
function restoreTurn(n){
 if(!historyTurns[n])return;
 const turn=historyTurns[n];historyTurns.length=n;
 ({quick,round,aiResult,offset}=turn);
 $('source').textContent=turn.source;$('message').textContent=turn.message;
 $('tag').textContent=round[0];$('hint').textContent=round[1];
 insights(aiResult?.sender||quick.insights);renderChoices();
}
$('rewind').onclick=()=>restoreTurn(historyTurns.length-1);
$('exitPractice').onclick=()=>restoreTurn(0);
function cards(){
 $('cards').replaceChildren();selected=-1;$('preview').disabled=true;
 $('sender').hidden=false;$('fresh').hidden=!aiResult;
 $('more').hidden=round[2].length<=3;
 $('more').textContent=offset?'Original replies ↺':'More replies ↻';
 for(let j=offset;j<Math.min(offset+3,round[2].length);j++){
 const k=quick?quick.order[j]:j;
 const b=document.createElement('button'),tone=document.createElement('small');
 b.className='card';b.setAttribute('aria-pressed','false');
 tone.textContent=labelFor(k);
 b.append(tone,round[2][k]);$('cards').append(b);
 b.onclick=()=>{
 selected=k;
 countStep('choice');
 for(const other of $('cards').children)other.setAttribute('aria-pressed',String(other===b));
 $('preview').disabled=false;
 };
 }
}
$('more').onclick=()=>{offset=3-offset;cards()};
$('fresh').onclick=()=>analyze(round[2]);
$('retry').onclick=()=>screen('choices');
function showDraft(visible){
 $('workshop').hidden=!visible;
 $('simulate').hidden=!visible||!!(quick&&['A clear no','Space requested','Possible pressure'].includes(quick.tag));$('simulate').disabled=false;
 $('paths').replaceChildren();$('simulate').textContent='How might they reply? · 4 paths';
 for(const el of [$('draft'),$('copy'),document.querySelector('label[for=draft]')])el.hidden=!visible;
 $('feedback').textContent='';
}
$('simulate').onclick=()=>quick?showPaths(instantPaths(quick,selected)):analyze([],true);
function showPaths(results){
 const panel=$('paths');panel.replaceChildren();
 const intro=document.createElement('p');
 intro.textContent=quick?'These are practice examples for the original reply. Only the other person knows how they feel.':'These imagined reactions are possibilities. Only the other person knows how they feel.';
 panel.append(intro);
 results.forEach(([message,feeling,alternative,followUp,i])=>{
  const card=document.createElement('details'),title=document.createElement('summary');
  card.className='panel';card.open=i===0;
  title.style.cssText='cursor:pointer;font-weight:800;color:#ffe389;overflow-wrap:anywhere';
  title.textContent=['Receptive','Unsure','Guarded','Declines'][i]+' · “'+message+'”';card.append(title);
  for(const [label,text] of [['Possible feeling or need',feeling],['Another explanation',alternative],['Your next move',followUp]]){
    const p=document.createElement('p'),strong=document.createElement('strong');
    strong.style.color='#91ffd9';strong.textContent=label;p.append(strong,document.createElement('br'),text);card.append(p);
  }
  const next=document.createElement('button');next.textContent='Practice this turn →';
  next.onclick=()=>practiceTurn(message);card.append(next);panel.append(card);
 });
 $('simulate').textContent='Try more possibilities';$('simulate').hidden=!!quick;
 $('feedback').textContent='';screen('result');
}
$('pause').onclick=()=>{
 showDraft(false);$('branches').replaceChildren();
 article('One possibility','The conversation pauses.','You have time to decide if you want to respond at all.');
 article('Another possibility','They follow up.','You can still choose whether to engage. Respect any request for no contact.');
 $('note').textContent='No message was sent.';screen('result');
};
function article(title,quote,advice){
 const a=document.createElement('article'),s=document.createElement('strong'),d=document.createElement('div'),p=document.createElement('p');
 s.textContent=title;d.textContent=quote;p.textContent=advice;a.append(s,d,p);$('branches').append(a);
}
$('preview').onclick=()=>{
 if(selected<0)return;
 showDraft(true);
 const [tag,,answers,pair]=round;
 $('draft').value=answers[selected];$('copy').disabled=false;$('feedback').textContent='';$('branches').replaceChildren();
 $('review').textContent=Studio.review($('draft').value);
 if(aiResult){
  const {benefit,risk}=aiResult.choices[selected];
  article('What this could achieve',benefit,'');
  article('What to watch for',risk,'');
  $('note').textContent='AI suggestions for the original wording. Reactions can vary. Nothing is sent.';
  screen('result');return;
 }
 const boundary=selected===2||selected===5;
 if(quick.plans&&selected===1){
  article('What this could achieve','You ask for a clear answer'+(quick.when?' '+quick.when:'')+'.','');
  article('What to watch for','A promise to get back to you is still tentative.','');
  $('note').textContent='Practice examples use the original draft. Nothing is sent.';screen('result');return;
 }
 const cautious=['Possible pressure','Space requested','A clear no'].includes(tag);
 let [a,b]=pair,benefit='You have a starting point for a clearer conversation.',risk='You may still need to decide how long to wait.';
 if(tag==='Mixed signals'&&selected===1&&answers[1].includes('noon')){
 benefit='You have a deadline for an answer. The plan is still tentative.';risk='If noon passes without an answer, you can make other plans.';
 }else if(boundary&&!cautious){
 a='Okay, I understand.';b='Can we talk about it a bit more?';
 benefit='You’ve made your limit clear.';risk='You can repeat your limit without explaining it again.';
 }else if(selected===0&&!cautious){
 a='I’m glad you replied.';b='What do you mean?';benefit='This keeps the conversation open.';risk='Tone can be hard to read over text. You may need to clarify.';
 }else if(selected===4&&!cautious){
 a='Thanks for being direct.';b='I need a minute to think.';benefit='You’ve made room for an honest answer.';risk='They may need time before they can respond.';
 }else if(cautious){benefit='There’s no need to keep the conversation going.';risk=round[1]}
 article('Possible reply A','“'+a+'”',benefit);article('Possible reply B','“'+b+'”',risk);
 $('note').textContent='Examples for the original wording. Nothing is sent.';screen('result');
};
$('draft').oninput=()=>{
 $('copy').disabled=$('simulate').disabled=!$('draft').value.trim();$('feedback').textContent='';
 $('review').textContent=Studio.review($('draft').value);
 $('paths').replaceChildren();$('simulate').textContent='How might they reply? · 4 paths';
 $('simulate').hidden=!!(quick&&['A clear no','Space requested','Possible pressure'].includes(quick.tag));
};
for(const action of ['shorten','soften','restore','emoji']){
 $(action).onclick=()=>{
   const old=$('draft').value,next=action==='restore'?round[2][selected]:Studio.rewrite(old,action);
   if(!next||next===old){$('review').textContent=Studio.review(old)+' · No change needed.';return}
   $('draft').value=next;$('draft').oninput();
 };
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('draft').value);$('feedback').textContent='Copied! Paste it when you’re ready.'}
 catch{$('draft').select();$('feedback').textContent='Use Copy on the selected text.'}
};
$('pick').onclick=$('drop').onclick=()=>{adding=false;$('file').click()};
$('append').onclick=()=>{adding=true;$('file').click()};
$('file').onchange=()=>scan($('file').files[0]);
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over')};
$('drop').ondragleave=()=>$('drop').classList.remove('over');
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('over');scan(e.dataTransfer.files[0])};
document.addEventListener('paste',e=>{if(!$('home').hidden&&e.clipboardData.files.length){e.preventDefault();scan(e.clipboardData.files[0])}});
function library(){
 if(window.Tesseract)return Promise.resolve();
 return reader??=new Promise((resolve,reject)=>{
 const script=document.createElement('script');script.src='tesseract.min.js';script.onload=resolve;
 script.onerror=()=>{reader=null;reject(Error('reader'))};document.head.append(script);
 });
}
async function scan(file){
 if(!file||($('home').hidden&&!adding))return;
 const prior=adding?$('chat').value.trim():'';
 adding=false;
 const token=++run;
 origin='From your screenshot';
 $('file').value='';
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12*1024*1024){
 origin='Typed chat';edit(prior,'Choose a PNG, JPG or WebP under 12 MB, or paste the conversation here.');return;
 }
 screen('scan');$('progress').removeAttribute('value');$('status').textContent='Loading the on-device reader…';
 const fail=()=>{if(token!==run)return;run++;worker?.terminate();worker=null;origin='Typed chat';edit(prior,'Couldn’t read this image. Paste the text below or start over with a closer crop.')};
 const timer=setTimeout(fail,60000);
 let w;
 try{
 const img=new Image(),url=URL.createObjectURL(file);
 try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
 if(token!==run)return;
 const scale=Math.min(2,1250/img.width,2800/img.height);
 const canvas=document.createElement('canvas');canvas.width=img.width*scale;canvas.height=img.height*scale;
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.filter='grayscale(100%) contrast(135%)';ctx.drawImage(img,0,0,canvas.width,canvas.height);
 const px=ctx.getImageData(0,0,canvas.width,canvas.height).data;
 let light=0;for(let i=0;i<px.length;i+=100)light+=px[i];
 if(light<px.length*1.15){ctx.filter='none';ctx.globalCompositeOperation='difference';ctx.fillRect(0,0,canvas.width,canvas.height)}
 await library();if(token!==run)return;
 w=await Tesseract.createWorker('eng',1,{workerPath:'./worker.min.js',corePath:'./tesseract-core-lstm.wasm.js',langPath:new URL('./',location.href).href.replace(/\/$/,''),workerBlobURL:false,errorHandler:fail,logger:m=>{
 if(token===run&&m.status==='recognizing text'){$('status').textContent='Reading messages…';$('progress').value=m.progress*100}
 }});
 if(token!==run)return;worker=w;
 await w.setParameters({tessedit_pageseg_mode:'11'});
 const {data}=await w.recognize(canvas);
 if(token!==run)return;
 const text=data.text.replace(/\b\d{1,2}:\d\d(?:\s?[AP]M)?\b/gi,'').split('\n').map(l=>l.trim()).filter(l=>/[a-z]{2}/i.test(l)&&! /^(delivered|read|seen|message|online|today|yesterday|type a message)$/i.test(l)).join('\n');
 edit([prior,text].filter(Boolean).join('\n'),text?'Check the wording and join wrapped lines. Add screenshots in order, then select the message to answer.':'No clear English text found. Paste the conversation or try a closer crop.');
 }catch{fail()}finally{clearTimeout(timer);if(w&&worker===w)worker=null;w?.terminate()}
}


