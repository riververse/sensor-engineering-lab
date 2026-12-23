/* Offline event model only; no vendor code or physical peripheral access. */
'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const id='stm32f103-regular-trigger-mux-phase';
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
const ctx={window:{}};for(const n of ['engineering-cases.js','case-fieldguide.js','first-read.js','case-frames.js'])vm.runInNewContext(read(n),ctx);
const c=ctx.window.SensorCases.find(x=>x.id===id);
const mux=new Map([[3,'TIM2_CC2'],[4,'TIM3_TRGO'],[5,'TIM4_CC4']]);
const select=(events,n)=>events.filter(x=>x[1]===mux.get(n));
const raw=[[10,'TIM2_CC2'],[30,'TIM3_TRGO'],[50,'TIM4_CC4']];
function grid(frames,per=60,sub=20,cmp=10){
 const events=[];
 for(let f=0;f<frames;f++)for(let t=cmp;t<per;t+=sub)events.push(f*per+t);
 return events;
}
function rank(events,drop=[]){let k=0;return events.filter(t=>!drop.includes(t)).map(t=>[t,'ABC'[k++%3],Math.floor(t/60)]);}
test('ADC1 EXTSEL is a select code, not OR mask',()=>{
 a.deepEqual(select(raw,3),[raw[0]]);a.deepEqual(select(raw,4),[raw[1]]);a.deepEqual(select(raw,5),[raw[2]]);
 a.deepEqual(select(raw,3|4|5),[]);
});
test('stable grid and ideal conversion budget',()=>{
 a.deepEqual(grid(2),[10,30,50,70,90,110]);
 a.deepEqual(grid(2,60,20,5),[5,25,45,65,85,105]);
 a.equal(72/(71+1),1); a.equal(72/6,12);
 a.equal((26/12).toFixed(4),'2.1667');a.equal((20-26/12).toFixed(4),'17.8333');
 a.deepEqual(rank(grid(2)),[[10,'A',0],[30,'B',0],[50,'C',0],[70,'A',1],[90,'B',1],[110,'C',1]]);
});
test('loss before ADC changes rank/frame relation, not just buffer count',()=>{
 const bad=rank(grid(2),[30]);
 a.deepEqual(bad,[[10,'A',0],[50,'B',0],[70,'C',1],[90,'A',1],[110,'B',1]]);
 a.deepEqual(bad.slice(0,3).map(r=>r[2]),[0,0,1]);
 for(let missing of grid(3)){
  const good=rank(grid(3));const lost=rank(grid(3),[missing]);a.equal(lost.length,good.length-1);
  for(const e of lost.filter(x=>x[0]<missing))a.deepEqual(e,good.find(y=>y[0]===e[0]));
 }
});
test('sources, identity, and scope retained in rendering data',()=>{
 a.equal(c.verified,'2026-12-23');a.equal(c.published,'2021-02');a.equal(c.reproduction,'未本站实物复现');
 for(const s of c.sources)a.equal(new URL(s.url).hostname,'www.st.com');
 a.equal(c.sources.find(x=>x.id==='adc').url,'https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=225');
 a.equal(c.sources.find(x=>x.id==='itr').url,'https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=409');
 a.equal(c.sources.find(x=>x.id==='err').url,'https://www.st.com/resource/en/errata_sheet/CD00190234-.pdf#page=14');
 a.ok(c.blocks[3].paragraphs[0].includes('在到达 ADC 之前'));
 a.ok(c.blocks[4].paragraphs[0].includes('尚未执行'));
 a.ok(ctx.window.SensorGuide.cards.get(id).keywords.includes('EXTSEL'));
 a.equal(ctx.window.SensorCaseFrames[id].frames.length,3);a.ok(ctx.window.SensorFirstRead.cases[id]);
 a.ok(read('index.html').includes('first-read.js?v=20261223.1'));a.ok(read('README.md').includes('#case/'+id));
});
