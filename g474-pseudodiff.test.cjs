'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),vm=require('node:vm');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/engineering-cases.js','utf8'),ctx);
const [arLow,arHigh]=[0,3300], cmCenter=(arLow+arHigh)/2, cmTolerance=180;
const mV=(code)=>(2*code/4096-1)*arHigh;
const result=(p,n)=>{
 const d=p-n,c=(p+n)/2,pins=[p,n].every(x=>x>=arLow&&x<=arHigh),cm=Math.abs(c-cmCenter)<=cmTolerance;
 return {d,c,pins,cm,code:pins&&cm?Math.min(4095,Math.max(0,Math.round(2048*(1+d/arHigh)))):null};
};
test('equal difference not equal validity: common-mode and each-pin tests independent',()=>{
 assert.deepEqual(result(1680,1620),{d:60,c:1650,pins:true,cm:true,code:2085});
 assert.deepEqual(result(2680,2620),{d:60,c:2650,pins:true,cm:false,code:null});
 assert.deepEqual(result(3310,-10),{d:3320,c:1650,pins:false,cm:true,code:null});
 assert.equal(result(1470,1470).code,2048);assert.equal(result(1830,1830).code,2048);
 assert.equal(result(1469,1469).code,null);assert.equal(result(1831,1831).code,null);
});
test('reverse polarity and offset binary, rather than 12-bit two’s complement',()=>{
 assert.equal(result(1620,1680).code,2011);assert.equal(result(1650,1650).code,2048);
 assert.equal(mV(2048),0);assert(Math.abs(mV(2011)+59.619140625)<1e-8);
});
test('pseudo-differential case and corrected queue retain evidence boundaries',()=>{
 const cases=ctx.window.SensorCases,loop=cases.find(c=>c.id==='st-g474-injected-context-queue'),current=cases.find(c=>c.id==='st-g474-pseudodiff-common-mode');
 assert.equal(cases.length,46);assert.equal(current.published,'2026-11-03');assert.equal(current.reproduction,'未本站实物复现');
 assert(current.sources.some(s=>s.id==='an'&&s.date.startsWith('2026-10')));
 assert(current.sources.some(s=>s.id==='ds'&&s.url.endsWith('stm32g474re.pdf#page=138')));
 assert(loop.sources.some(s=>s.id==='es'&&s.label.includes('Rev 10')&&s.url.includes('www.st.com.cn')));
 for(const x of ['§§2.7.1–2.7.2','JQDIS=0、JQM=0','更长','REV_ID','§2.7.11','JDR1','没有覆盖'])assert(JSON.stringify(loop).includes(x),x);
});
