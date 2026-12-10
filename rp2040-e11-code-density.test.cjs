/* Original synthetic calibration diagnostics; no vendor code or silicon model. */
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), crypto=require('node:crypto');
let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};
function histogram(widths,values) {
  const upper=[];let total=0;
  for(const w of widths){assert(w>=0);upper.push(total+=w);}
  const bins=widths.map(()=>0);
  for(const x of values){assert(x>=0&&x<total);bins[upper.findIndex(t=>t>x)]++;}
  return bins;
}
const repeat=(xs,n)=>Array.from({length:n},()=>xs).flat();
const ideal=[1,1,1,1];
const early=histogram(ideal,repeat([.5,2.5],8)), late=histogram(ideal,repeat([1.5,3.5],8));
eq(early,[8,0,8,0]);eq(late,[0,8,0,8]);
eq(early.map((c,i)=>c+late[i]),[8,8,8,8]);
eq(histogram(ideal,repeat([.5,2.5],80)),[80,0,80,0]);
const widths=[1,2,0,1], middle=Array.from({length:32},(_,i)=>(i+.5)/8), dense=histogram(widths,middle);
eq(histogram(ideal,middle),[8,8,8,8]);eq(dense,[8,16,0,8]);
eq(dense.map(c=>c/8-1),[0,1,-1,0]);
eq(widths.reduce((a,b)=>a+b),ideal.reduce((a,b)=>a+b));
eq(histogram(widths,[1.5,2.5]),[0,2,0,0]); // distinct inputs hit the same broad code
eq(histogram(widths,middle.toReversed()),dense); // histogram discards time/ordering
const src=fs.readFileSync(__dirname+'/engineering-cases.js','utf8');
const marker='\n// Original code-density diagnostics case; all thirty-two prior cases retained unchanged.\n';
const parts=src.split(marker);eq(parts.length,2);
eq(crypto.createHash('sha256').update(parts[0]).digest('hex'),'16b336718effd01fac4e2df2ec51538915a7ebf5c661baf324436eba8c405a61');
const ctx={window:{}};vm.runInNewContext(src,ctx);
const c=ctx.window.SensorCases[32];
eq(c.id,'rpi-rp2040-e11-code-density');eq(c.verified,'2026-11-21');eq(c.published,'2025-02-20');
eq(ctx.window.SensorCases.length,46);eq(Object.keys(ctx.window.SensorCaseOverviews).length,46);
eq(c.status,'待学习');eq(c.reproduction,'未本站实物复现');
for(const phrase of ['512、1536、2560、3584','不等于四个码都缺失','不能单凭直方图证明单调','不能从这个码恢复段内位置','该合成窗口不是 RP2040','尚未执行'])eq(JSON.stringify(c).includes(phrase),true);
console.log(checks+' synthetic histogram, chronology and corpus preservation checks passed.');
