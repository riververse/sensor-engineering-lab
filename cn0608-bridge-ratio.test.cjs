/* Original nominal bridge and first-order sensitivity exercises; no vendor code or board model. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
let count=0;
function eq(a,b){assert.deepEqual(a,b);count++;}
function near(a,b,tol=1e-9){assert.ok(Math.abs(a-b)<tol,[a,b,tol]);count++;}
function dc(source,rb,rlead,k,rswitch=0){
  assert(source>0&&rb>0&&rlead>=0&&rswitch>=0);
  const bridge=source*rb/(rb+rlead+rswitch),signal=k*bridge;
  return {bridge,signal,boardRatio:signal/source,bridgeRatio:signal/bridge};
}
const old=dc(5,350,7,.002),next=dc(5,350,14,.002),scaled=dc(4,350,7,.002),withSwitch=dc(5,350,7,.002,6);
near(old.bridge,4.901960784313725);near(old.signal*1000,9.80392156862745);near(old.boardRatio*1000,1.96078431372549);
near(100*(old.boardRatio/.002-1),-1.96078431372549);near(old.bridgeRatio,.002);
near(100*(next.boardRatio/old.boardRatio-1),-1.923076923076923);near(next.bridgeRatio,.002);
near(scaled.boardRatio,old.boardRatio);near(scaled.bridgeRatio,old.bridgeRatio);
assert(withSwitch.signal<old.signal);count++;
near(withSwitch.bridgeRatio,.002);
function wake(t,ts,tr,reference=5,minReference=0){
  const vf=reference*(-Math.expm1(-t/tr)),vs=reference*.002*(-Math.expm1(-t/ts));
  return vf>0&&vf>=minReference?vs/vf:null;
}
eq(wake(0,2,2),null);
eq(wake(.001,2,2,5,.5),null); // invented reference gate; matched tau alone does not guarantee valid range
near(wake(8,2,2),.002);near(wake(8,2,4)/.002,1.1353352832366127);
assert(wake(8,4,2)<.002);count++;
near(wake(80,2,4),.002);
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const src=read('engineering-cases.js');
const marker='\n// Original bridge reference-plane and settling case; all thirty-three prior cases retained unchanged.\n';
const parts=src.split(marker);
eq(parts.length,2);
eq(crypto.createHash('sha256').update(parts[0]).digest('hex'),'2a178f743cd3ddcc96ef8d9c2e64558d6a777626b4daaef26b65d9e1801a8145');
const ctx={window:{}};vm.runInNewContext(src,ctx);
eq(ctx.window.SensorCases.length,48);eq(Object.keys(ctx.window.SensorCaseOverviews).length,48);
const c=ctx.window.SensorCases[33];eq(c.id,'adi-cn0608-bridge-reference-plane');eq(c.published,'2026-09');eq(c.verified,'2026-11-22');eq(c.status,'待学习');eq(c.reproduction,'未本站实物复现');
eq(c.blocks.length,7);eq(c.sources.length,3);for(const s of c.sources)eq(new URL(s.url).host,'www.analog.com');
for(const phrase of ['不是稳压器的远端闭环反馈','1.9231%','13.53%','不提供丢样阈值','尚未执行','未运行厂商代码'])eq(JSON.stringify(c).includes(phrase),true);
eq(read('index.html').includes('engineering-cases.js?v=20261212.1'),true);eq(read('README.md').includes('#case/'+c.id),true);
console.log(count+' original bridge ratio, settling and corpus preservation checks passed.');
