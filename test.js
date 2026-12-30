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
