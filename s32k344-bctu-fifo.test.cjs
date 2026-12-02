'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const trigger=[0,100,200];
const tagged=trigger.flatMap((time,group)=>[0,1].map(channel=>({time,group,channel,adc:0,triggerSource:'one eMIOS source'})));
const preserve=(mask)=>tagged.filter((_,i)=>(mask & (1<<i))===0);
const alternating=(buf)=>buf.every((word,i)=>word.channel===(i&1));
test('whole list drop and cross-list drop evade origin-tag order checks',()=>{
  assert(alternating(tagged));
  assert(alternating(preserve(0b001100)));
  assert(alternating(preserve(0b000110)));
  assert(!alternating(preserve(0b001000)));
  assert.equal(tagged.length-preserve(0b001100).length,2);
  const twoDrop=Array.from({length:64},(_,mask)=>mask).filter(mask=>preserve(mask).length===4);
  assert.equal(twoDrop.length,15);
  assert.equal(twoDrop.filter(mask=>alternating(preserve(mask))).length,5);
  assert.equal(twoDrop.filter(mask=>alternating(preserve(mask))&&new Set(tagged.filter((_,i)=>mask & (1<<i)).map(x=>x.group)).size===2).length,2);
  // The model has ground-truth group and time; exported FIFO tags omit them.
  const observable=buf=>buf.map(({adc,channel,triggerSource})=>({adc,channel,triggerSource}));
  assert.deepEqual(observable(preserve(0b001100)),observable(preserve(0b000110)));
});
test('case distinguishes original IRQ route, model and missing evidence',()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(__dirname+'/engineering-cases.js','utf8'),{window});
  const id='nxp-s32k344-bctu-fifo-identity', c=window.SensorCases.find(x=>x.id===id);
  assert.equal(c.status,'待学习'); assert.equal(c.reproduction,'未本站实物复现');
  const t=JSON.stringify(c);
  for (const phrase of ['BCTU_EMIOS_0_3','FIFO1','RTD 3.0.0','100 µs','缺口 = 2 条','停止新触发','跨组','忙时行为'])
    assert(t.includes(phrase),phrase);
  assert(window.SensorCaseOverviews[id].takeaway.includes('窗口对账'));
  assert(c.sources.some(x=>x.url.endsWith('#page=24')));
  assert(c.sources.some(x=>x.url.endsWith('#page=30')));
});
