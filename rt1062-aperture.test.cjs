/* Independent synthetic schedule and frame-identity checks; not silicon or DMA simulation. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), crypto = require('node:crypto');
let checks = 0;
const eq = (actual, expected) => {assert.deepEqual(actual,expected);checks++;};
function budget(chains, {quietEnd=13, commonDelay=0, delivery=4}={}) {
  const starts = Object.fromEntries(chains.flatMap(chain => chain.map((ch, i) => [ch, 9+commonDelay+3*i])));
  const ends = Object.values(starts).map(t=>t+1);
  const last = Math.max(...ends);
  const delivered = last + 2 + delivery;
  return {starts, skewAB: Math.abs(starts.A-starts.B), acquisitionMargin: quietEnd-last, delivered, deliveryMargin:20-delivered};
}
function complete(frame, cycle) {
  return frame.length === 3 && new Set(frame.map(r=>r.channel)).size === 3
    && frame.every(r=>['A','B','C'].includes(r.channel) && r.cycle===cycle);
}
eq(budget([['A','B','C']]),{starts:{A:9,B:12,C:15},skewAB:3,acquisitionMargin:-3,delivered:22,deliveryMargin:-2});
eq(budget([['A','C'],['B']]),{starts:{A:9,C:12,B:9},skewAB:0,acquisitionMargin:0,delivered:19,deliveryMargin:1});
eq(budget([['A','C'],['B']],{quietEnd:14,commonDelay:.5}),{starts:{A:9.5,C:12.5,B:9.5},skewAB:0,acquisitionMargin:.5,delivered:19.5,deliveryMargin:.5});
eq(budget([['A','C'],['B']],{delivery:6}).deliveryMargin,-1);
const good=['A','B','C'].map(channel=>({channel,cycle:7}));
eq(complete(good,7),true);
eq(complete([good[0],good[1],{channel:'C',cycle:6}],7),false);
eq(complete([good[0],good[1],good[1]],7),false);
eq(complete(good.slice(1),7),false);
const read = f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const data=read('engineering-cases.js'), p=data.split('\n// Original mixed-aperture budgeting case; all thirty-one prior cases retained unchanged.\n');
eq(p.length,2);
eq(crypto.createHash('sha256').update(p[0]).digest('hex'),'f796dd22596abfacd0ca5aec36a3f4f0654e58dbd120fb7b5d44e46717d7a0cf');
const ctx={window:{}};vm.runInNewContext(data,ctx);
const c=ctx.window.SensorCases[31];
eq(ctx.window.SensorCases.length,45);
eq(Object.keys(ctx.window.SensorCaseOverviews).length,45);
eq(c.id,'nxp-rt1062-adc-etc-aperture-budget');
for(const phrase of ['没有将其描述为三路 DMA 同时采样','本次未取得正文','裕量 0 µs','尚未执行','不能代替模拟证据','相对偏差']) eq(JSON.stringify(c).includes(phrase),true);
const oldRoute=c.sources.find(s=>s.id==='route2022');
eq(oldRoute.url,'https://www.nxp.com/docs/en/user-guide/PMSMRT1060.pdf');
eq(oldRoute.date.includes('2022-07（原文仅标月份）'),true);
eq(c.blocks.find(b=>b.label==='02 / PWM PHASE').sourceIds.includes('route2022'),true);
for(const phrase of ['各有一条两槽转换链（2+2）','两 ADC 的 2+1 教学安排不是 NXP 示例','FLEXPWM1_PWM1_OUT_TRIG0_1 经 XBARA1 接到 ADC_ETC_XBAR0_TRIG0','不代表已核实 2024 年 EVKB 示例','不证明两条链的请求可以合并']) eq(JSON.stringify(c).includes(phrase),true);
eq(read('index.html').includes('engineering-cases.js?v=20261209.1'),true);
eq(read('README.md').includes('#case/'+c.id),true);
console.log(checks+' original aperture, delivery, frame-identity and preservation checks passed.');
