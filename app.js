const $=id=>document.getElementById(id);
let run=0,worker,round,selected,offset=0,origin,reader;
function screen(id){
 for(const el of document.querySelectorAll('section'))el.hidden=el.id!==id;
 const step=id==='choices'?2:id==='result'?3:1;
 $('steps').setAttribute('aria-label','Step '+step+' of 3');
 [...$('steps').children].forEach((b,i)=>b.classList.toggle('on',i<step));
 $('clear').hidden=!['choices','result'].includes(id);
 window.scrollTo(0,0);
 const h=$(id).querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
}
function reset(){
 run++;worker?.terminate();worker=null;round=null;
 for(const id of ['chat','file','draft'])$(id).value='';
 for(const id of ['message','cards','target','branches','feedback','notice'])$(id).replaceChildren();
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
 $('go').disabled=!list.length;
}
$('chat').oninput=options;
function edit(text,msg){
 $('chat').value=text.slice(0,8000);$('notice').textContent=msg;options();screen('edit');
}
$('paste').onclick=()=>{origin='Pasted chat';edit('','Paste one message per line. Put their latest message last.');$('chat').focus()};
$('demo').onclick=()=>{origin='Sample chat';edit('Still on for Friday?\nMaybe. I’ll let you know.','Here’s an example. Change any line to try a different conversation.');choose()};
$('back').onclick=()=>screen('edit');
$('go').onclick=choose;
function choose(){
 const list=lines(),i=$('target').selectedIndex;
 if(!list[i])return;
 round=suggest(list[i],list.slice(Math.max(0,i-3),i).join(' '));
 $('source').textContent=origin+' · replying to';
 $('message').textContent=list[i];$('tag').textContent=round[0];$('hint').textContent=round[1];
 offset=0;cards();screen('choices');
}
const tones=['✦  Playful','◎  Direct','♡  Set a boundary','✧  Gentle','◇  Honest','☾  Step back'];
function cards(){
 $('cards').replaceChildren();selected=-1;$('preview').disabled=true;
 $('more').textContent=offset?'Original replies ↺':'More replies ↻';
 for(let k=offset;k<offset+3;k++){
 const b=document.createElement('button'),tone=document.createElement('small');
 b.className='card';b.setAttribute('aria-pressed','false');
 tone.textContent=k===0&&!/😉|😊|👀|☔/.test(round[2][k])?'✦  Acknowledge':tones[k];
 b.append(tone,round[2][k]);$('cards').append(b);
 b.onclick=()=>{
 selected=k;
 for(const other of $('cards').children)other.setAttribute('aria-pressed',String(other===b));
 $('preview').disabled=false;
 };
 }
}
$('more').onclick=()=>{offset=3-offset;cards()};
$('retry').onclick=()=>screen('choices');
function showDraft(visible){
 for(const el of [$('draft'),$('copy'),document.querySelector('label[for=draft]')])el.hidden=!visible;
 $('feedback').textContent='';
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
 const boundary=selected===2||selected===5;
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
$('draft').oninput=()=>{$('copy').disabled=!$('draft').value.trim();$('feedback').textContent=''};
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('draft').value);$('feedback').textContent='Copied! Paste it when you’re ready.'}
 catch{$('draft').select();$('feedback').textContent='Use Copy on the selected text.'}
};
$('pick').onclick=$('drop').onclick=()=>$('file').click();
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
 if(!file||$('home').hidden)return;
 const token=++run;
 origin='From your screenshot';
 $('file').value='';
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12*1024*1024){
 origin='Typed chat';edit('','Choose a PNG, JPG or WebP under 12 MB, or paste the conversation here.');return;
 }
 screen('scan');$('progress').removeAttribute('value');$('status').textContent='Loading the on-device reader…';
 const fail=()=>{if(token!==run)return;run++;worker?.terminate();worker=null;origin='Typed chat';edit('','Couldn’t read this image. Paste the text below or start over with a closer crop.')};
 const timer=setTimeout(fail,60000);
 let w;
 try{
 const img=new Image(),url=URL.createObjectURL(file);
 try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
 if(token!==run)return;
 const scale=Math.min(2,1500/img.width,3200/img.height);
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
 edit(text,text?'Correct any mistakes and join wrapped lines. Pick the message you want to answer.':'No clear English text found. Paste the conversation or try a closer crop.');
 }catch{fail()}finally{clearTimeout(timer);if(w&&worker===w)worker=null;w?.terminate()}
}
