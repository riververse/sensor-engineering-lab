/* Original synthetic event fixture. No SDK execution and no hardware timing assertions. */
'use strict';
const assert=require('node:assert/strict');
const rate=48_000_000,cycles=96,dt=cycles/rate*1e6;
assert.equal(dt,2);
assert.equal(dt*3,6);
assert.equal(dt*2,4);
function channelAfter(ch,mask) {
 if (!mask) return ch;
 for(let step=1;step<=5;step++){
  const candidate=(ch+step)%5;
  if (mask&(1<<candidate)) return candidate;
 }
 throw new Error('invalid mask');
}
function simulate({depth,losses,initial=0,mask=7,conversions=24}) {
 let ch=initial, over=false;
 const fifo=[],dma=[],lost=[];
 for(let n=0;n<conversions;n++){
  const sample={ch,n,end:(n+1)*dt};
  ch=channelAfter(ch,mask);
  if(fifo.length===depth) {over=true;lost.push(sample);}
  else fifo.push(sample);
  if(n>=depth+losses-1)dma.push(...fifo.splice(0));
 }
 return {dma,lost,over};
}
function lanes(samples, group) {
 return samples.slice(group*3,group*3+3).map(x=>x.ch);
}
assert.deepEqual(simulate({depth:8,losses:0,mask:6,conversions:9}).dma.map(x=>x.ch),[0,1,2,1,2,1,2,1,2]);
for(const depth of [4,8]){
 const baseline=simulate({depth,losses:0});
 assert.equal(baseline.over,false);
 assert.deepEqual(baseline.lost,[]);
 assert.deepEqual(lanes(baseline.dma,7),[0,1,2]);
 const dropped=simulate({depth,losses:1});
 assert.equal(dropped.over,true);
 assert.deepEqual(dropped.lost.map(x=>x.n),[depth]);
 assert.equal(dropped.dma.length,23);
 assert.deepEqual(dropped.dma.slice(0,depth+2).map(x=>x.n),Array.from({length:depth+3},(_,n)=>n).filter(n=>n!==depth));
 assert.deepEqual(lanes(dropped.dma,Math.floor(depth/3)),depth===8?[0,1,0]:[0,2,0]);
 assert.deepEqual(lanes(dropped.dma,4),[1,2,0]);
 assert.deepEqual(lanes(dropped.dma,5),[1,2,0]);
 const oneRound=simulate({depth,losses:3});
 assert.equal(oneRound.over,true);
 assert.deepEqual(lanes(oneRound.dma,4),[0,1,2]);
 assert.equal(oneRound.dma[depth].end-oneRound.dma[depth-1].end,8);
 for(const n of [0,1,2,3,4,5,6]){
  const trace=simulate({depth,losses:n});
  assert.deepEqual(lanes(trace.dma,4),[0,1,2].map(ch=>(ch+n)%3));
 }
 // Separate clean acquisition starts with explicit AINSEL=0 and empty FIFO.
 const restarted=simulate({depth,losses:0,initial:0});
 assert.equal(restarted.over,false);
 assert.deepEqual(lanes(restarted.dma,0),[0,1,2]);
}
console.log('RP2040 synthetic FIFO: depths 4 and 8; first lane, modulo phase, sticky overflow, temporal hole, clean acquisition boundary.');
