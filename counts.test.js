const assert=require('node:assert/strict'), vm=require('node:vm');
const code=require('node:fs').readFileSync(__dirname+'/counts.js','utf8');
const storage=new Map(), sent=[];
function load(){
 const box={};
 const ctx=vm.createContext({document:{getElementById:()=>box},window:{addEventListener(){}},
 localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
 fetch:async(url,opt)=>{
  sent.push(JSON.parse(opt.body));return {ok:true};
 }});
 const count=vm.runInContext(code+'\nusage',ctx);
 return {box,count,set(value){box.checked=value;box.onchange()}};
}
(async()=>{
 const a=load();
 assert.equal(a.box.checked,false);
 a.count('analysis',false);
 assert.equal(sent.length,0);
 a.set(true);
 a.count('analysis',true);a.count('analysis',true);a.count('choice',true);
 await Promise.resolve();
 const b=load();
 b.count('choice',true);b.count('analysis',false);b.count('choice',false);
 b.count('secret message',false);
 assert.deepEqual(sent.map(x=>x.step),['first_analysis','sample_analysis','first_choice','sample_choice','chat_analysis','chat_choice']);
 assert(sent.every(x=>Object.keys(x).length===1));
 await Promise.resolve();
 storage.clear();a.set(false);b.count('analysis',true);
 assert.equal(sent.length,6);
 assert.equal(load().box.checked,false);
 console.log('Consent, payload, repeat and opt-out checks passed');
})();
