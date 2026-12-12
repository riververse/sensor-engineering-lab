const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
function reconstruct(next, period, count){
 if([next,period,count].some(x=>typeof x!=='bigint')||period<=0n||count<=0n||count>20n||next<period||period%count!==0n)
  throw new RangeError('integral timing fixture required');
 const start=next-period, interval=period/count;
 return Array.from({length:Number(count)},(_,i)=>start+BigInt(i)*interval);
}
const next=503330625067077000n, period=1000000n, samples=reconstruct(next,period,20n);
test('vendor worked example reconstructed using integer nanoseconds',()=>{
 assert.equal(samples.length,20);
 assert.equal(samples[0],503330625066077000n);
 assert.equal(samples[4],503330625066277000n);
 assert.equal(samples[19],503330625067027000n);
 assert.equal(samples[19]+50000n,next);
 assert(samples.slice(1).every((t,i)=>t-samples[i]===50000n));
});
test('printed fifth point lies outside the current sample *block*',()=>{
 const published=503330625066027000n;
 assert.equal(samples[4]-published,250000n);
 assert.equal(published,samples[0]-50000n);
 assert.equal(next+4n*50000n-samples[4],period);
});
test('absolute integer precision and small teaching example',()=>{
 assert.equal(BigInt(Number(samples[4]))-samples[4],-8n);
 assert.equal(reconstruct(12000n,800n,4n)[2],11600n);
 assert.equal(reconstruct(next+period,period,20n)[0],next);
 assert.equal(reconstruct(next+2n*period,period,20n)[0]-samples.at(-1),period+50000n);
 for(const args of [[next,999999n,20n],[next,1n,0n],[0n,period,20n],[Number(next),period,20n]])assert.throws(()=>reconstruct(...args),RangeError);
});
test('case and primary documents renderable by existing catalog',()=>{
 const box={window:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/engineering-cases.js','utf8'),box);
 const id='beckhoff-el5031-oversampling-next-latch',list=box.window.SensorCases,c=list.find(x=>x.id===id);
 assert.equal(list.length,48);assert.equal(c.id,id);assert.equal(c.published,'2025-07-01');assert.equal(c.verified,'2026-12-08');
 assert.equal(c.reproduction,'未本站实物复现');assert.equal(c.status,'待学习');assert(box.window.SensorCaseOverviews[id]);
 assert.equal(c.sources.length,4);
 for(const s of c.sources)assert(/^(download|infosys)\.beckhoff\.com$/.test(new URL(s.url).hostname));
});
