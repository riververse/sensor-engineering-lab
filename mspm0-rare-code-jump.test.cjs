/* Original integer fault-injection / arithmetic only. No vendor firmware, silicon,
   hardware, network, probability inference, or real measurement. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const ok=v=>{assert.ok(v);checks++};
const mean=a=>a.reduce((a,b)=>a+b,0)/a.length;
const median3=a=>{assert.equal(a.length,3);return [...a].sort((x,y)=>x-y)[1]};
function memres(a,shift){
 if(!Array.isArray(a)||![2,4,8,16,32,64,128].includes(a.length)||!Number.isInteger(shift)||shift<0||shift>7||a.some(v=>!Number.isInteger(v)||v<0||v>4095))throw RangeError('model input');
 const out=Math.floor(a.reduce((x,y)=>x+y,0)/2**shift);
 if(out>65535)throw RangeError('unsafe 16-bit result, not modeled silicon truncation');
 return out;
}
for(const n of [2,4,8,16,32,64,128]){
 const shift=Math.log2(n);
 for(const noise of [-2,0,2])for(const sign of [-1,1])for(let i=0;i<n;i++){
  const a=Array(n).fill(2000+noise);a[i]+=sign*64;
  eq(mean(a),2000+noise+sign*64/n);
  // Exact when 64 is divisible by N. At 128 negative half-code is floored.
  eq(memres(a,shift),Math.floor(mean(a)));
  ok(Math.abs(mean(a)-2000)<=2+64/n);
 }
}
for(const [n,expect,budget] of [[4,16,18],[8,8,30],[16,4,54]]){
 const a=Array(n).fill(2000);a[0]+=64;
 eq(mean(a)-2000,expect);eq(3*n*(26+6)/32+6,budget);
}
eq(memres(Array(16).fill(2000),2),8000);
const a=Array(16).fill(2000);a[5]+=64;eq(memres(a,2),8016);eq(memres(a,2)/4,2004);eq(memres(a,4),2004);
a[0]+=64;eq(mean(a),2008);
const noiseA=a.map(v=>v+2);eq(mean(noiseA)-2000,10);
eq(2+64/8,10);eq(2+64/16,6);eq(2+128/16,10);
eq(3*3*(26+6)/32+6,15);
eq(50-(3*8+6),20);eq(50-(3*16+6),-4);
assert.throws(()=>memres(Array(32).fill(4095),0),RangeError);checks++;
assert.throws(()=>memres([0,4096],1),RangeError);checks++;
assert.throws(()=>memres([0,0,0],1),RangeError);checks++;
for(let i=0;i<3;i++)for(const sign of [-1,1])for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){
 const data=[2000+x,2000+y];data.splice(i,0,2000+sign*64);
 ok(Math.abs(median3(data)-2000)<=2);
}
eq(median3([1998,2064,2002]),2002);eq(mean([1998,2064,2002]),2021+1/3);
eq(median3([2000,2000,2064]),2000);eq(median3([2064,2064,2000]),2064);
eq(3*20000*60/12000000,0.3);eq(3*20000*8*60/12000000,2.4);
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const src=read('engineering-cases.js'),marker='\nwindow.SensorCases.push({\n  "id": "ti-mspm0-rare-code-jump-budget"';
ok(src.includes(marker));eq(crypto.createHash('sha256').update(src.slice(0,src.indexOf(marker))).digest('hex'),'5a836adaebc51ac1c0c146a88fd000767904d3e371d9bf9cde3abcad1e700095');
const w={};for(const f of ['engineering-cases.js','case-fieldguide.js','first-read.js','case-frames.js'])vm.runInNewContext(read(f),{window:w});
const c=w.SensorCases.find(x=>x.id==='ti-mspm0-rare-code-jump-budget'),id=c.id;eq(id,'ti-mspm0-rare-code-jump-budget');eq(w.SensorCases.length,57);eq(c.status,'待学习');eq(c.reproduction,'未本站实物复现');eq(c.verified,'2026-12-30');
eq(c.sources.length,6);eq(c.blocks.length,6);eq(w.SensorCaseFrames[id].frames.length,3);ok(w.SensorFirstRead.cases[id]);ok(w.SensorGuide.cards.get(id).tags.includes('jitter'));ok(w.SensorGuide.cards.get(id).keywords.includes('ADC_ERR_06'));
const body=JSON.stringify(c);
for(const s of ['ADC_ERR_06','1200 万','2400 万','6000 万','16 笔','AVGD=2','8016','50 µs','54 µs','2.4','尚未执行','不是硬件实测','单 ADC 顺序扫描'])ok(body.includes(s));
for(const b of c.blocks)for(const s of b.sourceIds)ok(c.sources.some(x=>x.id===s));
ok(read('index.html').includes('20270101.1'));ok(read('README.md').includes('#case/'+id));
console.log(checks+' original bounded fault, scale, exposure, deadline, and content-preservation checks passed. No board or vendor code was executed.');
