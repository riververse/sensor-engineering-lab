const {test}=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const box={window:{}};for(const f of ['engineering-cases.js','case-frames.js','first-read.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),box);
const id='stm32g431-dual-adc-overlap',c=box.window.SensorCases.find(x=>x.id===id);
test('complete ADC windows include acquisition and SAR, including cycle boundary',()=>{
 const slot=(65+125)*5,overlap=(a,b)=>Math.max(0,Math.min(a+slot,b+slot)-Math.max(a,b));
 a.equal(slot,950);
 a.deepEqual([overlap(0,100),overlap(0,950),overlap(0,1000),overlap(1200,1000)],[850,0,0,750]);
 a.match(c.blocks[1].formula,/950.*850 ns/);a.match(c.blocks[4].paragraphs[1],/750 ns/);
});
test('scope, division and evidence boundaries survive publication',()=>{
 a.match(c.blocks[0].paragraphs[0],/Z、Y、X/);a.match(c.blocks[2].paragraphs[1],/非交替触发.*不分频.*整数倍/);
 a.deepEqual([2,4,6,8].map(n=>n%4===0),[false,true,false,true]);
 a.equal(c.reproduction,'未本站实物复现');a.equal(c.status,'待学习');a.equal(c.sources.length,3);
 a.equal(box.window.SensorCaseFrames[id].frames.length,3);
});
