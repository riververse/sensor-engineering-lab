/* Original integer/window model, not a silicon or driver simulation. */
'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const id='adi-ltc2500-32-read-defined-average',read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
const ctx={window:{}};for(const n of ['engineering-cases.js','case-fieldguide.js','first-read.js','case-frames.js'])vm.runInNewContext(read(n),ctx);
const c=ctx.window.SensorCases.find(x=>x.id===id);
function compute(samples){
 const n=samples.length;
 if(!n||n>16384)throw new RangeError('count invalid or saturated');
 const m=2**Math.ceil(Math.log2(n));
 const sum=samples.reduce((s,x)=>s+x,0);
 // ideal arithmetic, no output truncation or saturation modeled
 return {n,m,co:n-1,raw:sum/m,average:sum/n};
}
function group(start,next,signal){if(next<=start)throw new RangeError('read order');return Array.from({length:next-start},(_,i)=>signal(start+1+i))}
function bitWindows(pulses){
 let total=0,open=false,done=false;
 for(const n of pulses){
  if(n<0||!Number.isInteger(n))throw Error('bad pulse count');
  if(done&&n)throw Error('new read not modeled');
  if(n){open=true;total+=n;}
  if(open&&(n===0||n>=20)){open=false;done=true;}
 }
 return {total,done,complete:done&&total===32};
}
test('figure 45: three segments and idle terminate; missing middle segment invalid',()=>{
 a.deepEqual(bitWindows([12,12,8,0]),{total:32,done:true,complete:true});
 a.deepEqual(bitWindows([12,0]),{total:12,done:true,complete:false});
 a.deepEqual(bitWindows([12,12,8]),{total:32,done:false,complete:false});
 a.deepEqual(bitWindows([32]),{total:32,done:true,complete:true});
 a.throws(()=>bitWindows([12,0,8]),/new read/);
 a.deepEqual(group(1,5,i=>i),[2,3,4,5]);
 a.deepEqual(group(1,6,i=>i),[2,3,4,5,6]);
});
test('constant signed signal, read cadence changes normalization and CO',()=>{
 a.deepEqual(compute(group(1,5,()=>8000)),{n:4,m:4,co:3,raw:8000,average:8000});
 a.deepEqual(compute(group(1,6,()=>8000)),{n:5,m:8,co:4,raw:5000,average:8000});
 a.equal((5000-8000)/8000,-.375);
 for(const n of [1,2,3,4,5,7,8,9,16,17,31,32,33,64,8192,16384]){
  for(const code of [8000,-8000,0]){
   const v=compute(Array(n).fill(code));a.ok(v.m>=n&&v.m<2*n);a.equal(v.co,n-1);a.equal(v.raw===0?0:v.raw*v.m/v.n,code);
  }
 }
 a.equal(compute(Array(33).fill(64)).raw,33);
 a.throws(()=>compute(Array(16385).fill(1)),RangeError);
 a.throws(()=>compute([]),RangeError);
});
test('data vs appended words and quiet-window budget; no inferred physical result',()=>{
 a.equal(32+8+14,54);
 const budget=T=>T-.013-.660-.010;
 a.equal(budget(10).toFixed(3),'9.317');a.equal(budget(20).toFixed(3),'19.317');
 a.equal(32/5,6.4);a.equal(54/5,10.8);a.equal(12/5,2.4);
 a.ok(32/5<budget(10));a.ok(54/5>budget(10));a.ok(54/5<budget(20));
});
test('source and route metadata preserve paper-vs-hardware boundary',()=>{
 a.equal(c.status,'待学习');a.equal(c.reproduction,'未本站实物复现');a.equal(c.published,'2018-01');a.equal(c.verified,'2026-12-28');a.equal(c.publicationLabel,'所读手册修订');
 a.ok(c.conditions.includes('PRE=1、SDI=1'));a.equal(c.sources.length,6);
 for(const s of c.sources)a.equal(new URL(s.url).hostname,'www.analog.com');
 a.ok(c.blocks[2].formula.includes('-37.5%'));a.ok(c.blocks[3].paragraphs.join('').includes('54 位'));
 a.ok(c.blocks[4].paragraphs[0].includes('尚未执行'));a.equal(ctx.window.SensorCaseFrames[id].frames.length,3);a.ok(ctx.window.SensorFirstRead.cases[id]);a.ok(ctx.window.SensorGuide.cards.get(id).keywords.includes('CO'));
 a.ok(read('README.md').includes('#case/'+id));a.ok(read('index.html').includes('20270101.1'));
});
