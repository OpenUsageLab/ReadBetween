const assert=require('node:assert/strict');
const {suggest,scenarios}=require('./replies');
for(const [,tag,,answers,examples] of scenarios){
 assert.equal(new Set(answers).size,6,tag);
 assert.equal(examples.length,2);
}
for(const [text,tag] of [
 ['Maybe. I’ll let you know.','Mixed signals'],['How about coffee?','Making plans'],
 ['I need some space','Space requested'],['sorry I vanished','An apology or a gap'],
 ['Send nudes or else','Possible pressure'],['No','A clear no'],['you up?','Late check-in'],
 ['I miss you','Affection'],['just friends','Different expectations'],['Hey','Conversation opener']
])assert.equal(suggest(text)[0],tag);
assert.match(suggest('Maybe','Still on for Friday?')[2][0],/Friday/);
assert.doesNotMatch(suggest('Maybe')[2][1],/noon/);
console.log('Reply checks passed');

const ai=require('./ai.js');
const full=['Them: Book the train to Leeds','Me: Last train is at six','Them: Fine','Me: Can we go earlier?','Them: Maybe.','Me: I will check'];
const request=ai.request(full,4,'Make a plan');
const input=request.messages.at(-1).content;
assert.ok(input.includes(full.join('\n')));
assert.ok(input.includes('They just sent me this: Maybe.'));
assert.ok(input.includes('My goal: Make a plan'));
assert.equal(JSON.parse(request.response_format.schema).required.length,8);
const opt=reply=>({reply,benefit:'May clarify timing',risk:'May sound abrupt'});
const obj={analysis:'Timing matters',sender:{tone:'Maybe',pattern:'Unclear',possibleMeaning:'Busy',alternative:'Undecided',positive:'Unclear',concern:'No plan',clarify:'Which train?'},warm:opt('Could we take the 5pm train?'),direct:opt('Is 5pm okay?'),boundary:opt('I cannot travel after six.'),playful:opt('Train buddies?'),curious:opt('Which station?'),stepBack:opt('Let’s wait.')};
assert.equal(ai.parse(JSON.stringify(obj)).sender.length,7);
assert.equal(ai.parse(JSON.stringify(obj)).choices.length,6);
assert.equal(ai.parse(JSON.stringify(obj)).choices[2].reply,obj.boundary.reply);
assert.equal(ai.parse(JSON.stringify({...obj,direct:obj.warm})).choices.length,5);
assert.throws(()=>ai.parse('incomplete'));
assert.throws(()=>ai.parse('{}'));
console.log('Full-context and AI response checks passed');
const sim=ai.simulate(full,4,'clarity','Is 5pm okay?');
assert.ok(sim.messages.at(-1).content.includes('Me: Is 5pm okay?'));
const cases=Object.fromEntries(['receptive','uncertain','guarded','declines'].map(message=>[message,{message,feeling:'Maybe',alternative:'Something else',followUp:'Okay'}]));
assert.equal(ai.parsePaths(JSON.stringify(cases)).length,4);
cases.guarded.message="I don't think so.";
cases.declines.message='I don’t think so!';
assert.equal(ai.parsePaths(JSON.stringify(cases)).length,3);
assert.throws(()=>ai.parsePaths('{}'));
console.log('Four-path checks passed');

const {instantChat,instantPaths}=require('./instant');
const sample=['Them: Dinner on Friday?', 'Me: I need to book by noon tomorrow.', 'Me: Are we still on?', 'Them: Maybe.'];
const q=instantChat(sample,3,'Make concrete plans');
assert.equal(q.order[0],1);
assert.equal(q.replies[1],'Can you confirm Dinner on Friday by noon tomorrow?');
assert.equal(new Set(q.order).size,6);
assert.equal(instantPaths(q,1).length,4);
assert.equal(instantChat(['Them: Please stop texting'],0,'Keep it flirty').order[0],2);
const start=performance.now();
for(let n=0;n<1000;n++) instantChat(sample,3);
console.log('1000 instant analyses in ms',performance.now()-start);
const studio=require('./studio');
assert.equal(studio.mask('Me: @tester a@example.org +1 (202) 555-0100 https://example.org'), 'Me: [handle] [email] [number] [link]');
assert.equal(studio.rewrite('Can you confirm tonight?', 'soften'),'Could you please confirm tonight?');
assert.equal(studio.rewrite('Can you just confirm?','shorten'),'Can you confirm?');
assert.equal(studio.rewrite('Friday? 😉','emoji'),'Friday?');
assert.match(studio.review('You always do this!!'),/generalizing/);
console.log('Draft and contact filters passed');
