'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function phaseGrid(count,first,step,delta,period){
 if(![count,first,step,delta,period].every(Number.isSafeInteger)||count<1||first<0||step<1||delta<0||period<1||first+(count-1)*step+delta>=period)throw new RangeError('model requires two wholly contained bursts');
 const times=Array.from({length:count},(_,n)=>first+n*step);
 const folded=Array.from(new Set([...times,...times.map(t=>t+delta)])).sort((a,b)=>a-b);
 return {folded,overlap:2*count-folded.length,gaps:folded.slice(1).map((t,i)=>t-folded[i])};
}
test('PWM-relative phase offsets are not single-cycle sampling rates',()=>{
 const full=phaseGrid(25,5000,1000,1000,50000);
 a.equal(full.overlap,24);a.equal(full.folded.length,26);a.deepEqual([...new Set(full.gaps)],[1000]);a.equal(full.folded.at(-1),30000);
 const realizable=phaseGrid(25,5000,1000,62*8,50000);
 a.equal(realizable.overlap,0);a.equal(realizable.folded.length,50);a.deepEqual(realizable.gaps,Array.from({length:49},(_,i)=>i%2?504:496));
 const half=phaseGrid(25,5000,1000,500,50000);
 a.equal(half.folded.length,50);a.deepEqual([...new Set(half.gaps)],[500]);
 for(let n=1;n<=48;n++){
   for(let k=0;k<=n;k++)a.equal(phaseGrid(n,5000,1000,1000*k,105000).overlap,n-k);
   a.equal(phaseGrid(n,5000,1000,496,105000).overlap,0);
 }
 for(const args of [[0,5000,1000,500,50000],[25,5000,1000,-1,50000],[25,5000,1.5,500,50000],[25,49000,1000,500,50000]])a.throws(()=>phaseGrid(...args),RangeError);
});
test('published-style case keeps software, trigger and aperture evidence separate',()=>{
 const ctx={window:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/engineering-cases.js','utf8'),ctx);
 const cases=ctx.window.SensorCases,c=cases.find(x=>x.id==='dspic33ak-ptg-phase-burst');
 a.equal(cases.length,42);a.equal(c.id,'dspic33ak-ptg-phase-burst');a.equal(c.reproduction,'未本站实物复现');a.equal(c.status,'待学习');
 const s=JSON.stringify(c);for(const t of ['TRGSRC 30','25 个请求','24 个交点','26 个相位','496/504 ns','模拟采样孔径','尚未执行','未运行固件'])a(s.includes(t),t);
 a(ctx.window.SensorCaseOverviews[c.id]);a(fs.readFileSync(__dirname+'/index.html','utf8').includes('engineering-cases.js?v=20261202.1'));
});
