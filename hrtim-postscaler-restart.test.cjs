/* Original discrete phase model: not STM32 peripheral emulation. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=x=>fs.readFileSync(path.join(__dirname,x),'utf8');
function simulate(N,oldPhase,eligible){
 let phase=oldPhase,idx=0,emitted=[];
 for(const active of eligible){if(!active)continue;idx++;if(++phase===N){emitted.push(idx);phase=0;}}
 return emitted;
}
for(const N of [1,2,12,32]){
 for(let r=0;r<N;r++){
  const paired=Array.from({length:4*N},()=>[false,true]).flat();
  const expected=Array.from({length:4},(_,i)=>N-r+i*N);
  assert.deepEqual(simulate(N,r,paired),expected);
  assert.deepEqual(simulate(N,0,paired),[N,2*N,3*N,4*N]);
 }
}
const chosen=Array(36).fill(true);
assert.deepEqual(simulate(12,5,chosen),[7,19,31]);
assert.deepEqual(simulate(12,0,chosen),[12,24,36]);
assert.deepEqual(simulate(12,11,chosen),[1,13,25]);
assert.equal((5*1e6/96000).toFixed(2),'52.08');
const ctx={window:{}};vm.runInNewContext(read('engineering-cases.js'),ctx);
const id='st-g474-hrtim-postscaler-restart', all=ctx.window.SensorCases,c=all[34];
assert.equal(all.length,46);assert.equal(c.id,id);assert.equal(c.blocks.length,7);
assert.equal(c.verified,'2026-11-24');assert.equal(c.published,'2023-05-23');
assert.equal(c.reproduction,'未本站实物复现');
assert.equal(Object.keys(ctx.window.SensorCaseOverviews).length,46);
assert.deepEqual(Array.from(c.sources,s=>new URL(s.url).hostname),['www.st.com','community.st.com','www.st.com']);
const description=JSON.stringify(c);
for(const needle of ['ADC1TAPER','0b10101','JEXTSEL','trigger 5','ADROM=10','RCC_APB2RSTR.HRTIM1RST','ES0430 Rev 10','ADC 转换完成','模拟采样孔径','第 7、19、31','第 12、24、36','未本站实物复现'])assert(description.includes(needle),needle);
assert(read('index.html').includes('engineering-cases.js?v=20261210.1'));
assert(read('README.md').includes('#case/'+id));
