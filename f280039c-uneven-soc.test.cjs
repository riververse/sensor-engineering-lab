/* Original bounded two-pulse event model. Not a cycle-accurate silicon simulation. */
'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const id='ti-f280039c-uneven-soc-sync', read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
const ctx={window:{}};for(const n of ['engineering-cases.js','case-fieldguide.js','first-read.js','case-frames.js'])vm.runInNewContext(read(n),ctx);
const c=ctx.window.SensorCases.find(x=>x.id===id);
const acquisition=[20,31,31], EOC=31,LAT=34, freq=120;
function batch(request,length,available=0) {
  let cursor=Math.max(request,available);
  const windows=[];
  for(let n=0;n<length;n++){
    const start=cursor,end=start+acquisition[n];
    windows.push({n,start,end,next:start+acquisition[n]+EOC,latch:end+LAT});
    cursor=end+EOC;
  }
  return {windows,available:cursor};
}
function second(trigger){
  // Model only two pulses, with the previous frame's last SOC already in service
  // (ADCA SOC2 starts at 113); no claim about pending/overwrite at shorter intervals.
  if(trigger<=113)throw new RangeError('first-frame collision outside model scope');
  return [3,2,2].map(length=>{
    const first=batch(0,length);return batch(trigger,length,first.available);
  });
}
test('ADC clock / integer division and independent S/H, available, latch times',()=>{
 a.equal(120/3,40);
 a.deepEqual(batch(0,3).windows,[{n:0,start:0,end:20,next:51,latch:54},{n:1,start:51,end:82,next:113,latch:116},{n:2,start:113,end:144,next:175,latch:178}]);
 a.deepEqual(batch(0,2).windows,batch(0,3).windows.slice(0,2));
 a.equal(batch(0,2).available,113);a.equal(batch(0,3).available,175);
 a.equal(LAT-EOC,3);a.equal((20/freq*1000).toFixed(1),'166.7');a.equal((31/freq*1000).toFixed(1),'258.3');
});
test('one extra SOC: two-pulse counterexample and nominal period candidate',()=>{
 a.deepEqual(second(150).map(x=>x.windows[0].start),[175,150,150]);
 a.deepEqual(second(150).map(x=>x.windows[0].end),[195,170,170]);
 a.equal((25/freq*1000).toFixed(1),'208.3');
 a.deepEqual(second(240).map(x=>x.windows[0].start),[240,240,240]);
 a.equal(((240-178)/freq).toFixed(3),'0.517');
 for(let t=114;t<=260;t++){
   const s=second(t).map(x=>x.windows[0].start);
   a.deepEqual(s,[Math.max(175,t),t,t],String(t));a.equal(s[0]-s[1],Math.max(0,175-t),String(t));
   a.equal(s.every(v=>v===t),t>=175,String(t));
 }
 a.throws(()=>second(113),RangeError);
});
test('synchronized sample does not prove fresh late-interrupt DMA',()=>{
 // Erratum's five conditions (Rev 0); specify risk, not an always-stale prediction.
 const risk=({late,delta,fromInt,firstRead,idle,rev})=>rev===0&&late&&delta>=3&&fromInt&&firstRead&&idle;
 const q={late:true,delta:3,fromInt:true,firstRead:true,idle:true,rev:0};
 a.equal(risk(q),true);
 for(const k of ['late','fromInt','firstRead','idle'])a.equal(risk({...q,[k]:false}),false,k);
 a.equal(risk({...q,delta:2}),false);a.equal(risk({...q,rev:1}),false);
});
test('source version and three replay frames, not board-tested',()=>{
 a.equal(c.status,'待学习');a.equal(c.reproduction,'未本站实物复现');a.equal(c.verified,'2026-12-26');a.equal(c.published,'2024-03');
 a.equal(c.publicationLabel,'所读手册修订');a.ok(c.conditions.includes('PRESCALE=4'));
 a.equal(c.sources.length,6);for(const s of c.sources)a.equal(new URL(s.url).hostname,'www.ti.com');
 a.ok(c.sources.find(s=>s.id==='uneven').url.endsWith('GUID-E1A79572-3B00-4DD2-931D-FC0EF797A332'));
 a.ok(c.blocks[0].paragraphs.join('').includes('TRIGSEL=10'));a.ok(c.blocks[3].paragraphs.join('').includes('PRESCALE>2'));
 a.ok(c.blocks[4].paragraphs[0].includes('尚未执行'));a.ok(ctx.window.SensorGuide.cards.get(id).keywords.includes('RRPOINTER'));
 a.equal(ctx.window.SensorCaseFrames[id].frames.length,3);a.ok(ctx.window.SensorFirstRead.cases[id]);a.ok(read('README.md').includes('#case/'+id));a.ok(read('index.html').includes('20261226.1'));
});
