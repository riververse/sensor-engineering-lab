const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const gray=[0,2,3,1];
const period=4;
function stateAt(step){ return gray[((step%period)+period)%period]; }
function decode(states) {
 let count=0;
 for(let i=1;i<states.length;i++){
  const delta=(gray.indexOf(states[i])-gray.indexOf(states[i-1])+period)%period;
  if(delta===2)throw new Error('two-bit jump');
  count+=delta===1?1:delta===3?-1:0;
 }
 return count;
}
test('6.25 ms at 600 rpm and 1024 periods/rev gives exactly 256 ideal transitions',()=>{
 const numerator=600*1024*4*6250;
 const denominator=60*1_000_000;
 assert.equal(numerator,256*denominator);
});
test('all four start states and both directions hide whole cycles without illegal transitions',()=>{
 for(let start=0;start<4;start++)for(const dir of [-1,1]){
  const reference=Array.from({length:265},(_,i)=>stateAt(start+dir*i));
  const received=[reference[0],...reference.slice(256)];
  const standstillThenMotion=[stateAt(start),...Array.from({length:9},(_,i)=>stateAt(start+dir*i))];
  assert.deepEqual(received,standstillThenMotion);
  assert.equal(decode(received),dir*8);
  assert.equal(decode(reference)-decode(received),dir*256);
  assert.notEqual(stateAt(start+dir*255),stateAt(start));
 }
});
test('published case keeps both primary sources and explicit no-hardware boundary',()=>{
 const ctx={window:{}};
 vm.runInNewContext(readFileSync(join(__dirname,'engineering-cases.js'),'utf8'),ctx);
 const c=ctx.window.SensorCases.find(x=>x.id==='baumer-eb260f-iolink-count-continuity');
 assert.equal(c.reproduction,'未本站实物复现');
 assert.match(c.sources[0].url,/20250328_DS\.pdf#page=2$/);
 assert.match(c.sources[1].url,/V1\.1_SWH\.pdf#page=29$/);
 assert.match(c.blocks.find(x=>x.formula).formula,/64 × 4 = 256/);
 assert.equal(c.blocks.find(x=>x.bullets).bullets.length,4);
});
