const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const w={window:{}};
for(const file of ['engineering-cases.js','case-frames.js']) vm.runInNewContext(fs.readFileSync(file,'utf8'),w);
const id='stm32g431-adc-keep-first-or-second',c=w.window.SensorCases.find(x=>x.id===id);
const [scope,change,idle,budget]=c.blocks;
test('型号修订和两条独立规避条件不混用',()=>{
  assert.match(scope.paragraphs[0],/Z.*0x2001.*部分规避.*Z、Y 和 X/);
  assert.match(change.paragraphs[0],/A、A、B、B、C、C.*留前舍后/);
  assert.match(idle.paragraphs[0],/超过 1 ms.*留后舍前/);
  assert.match(idle.paragraphs[1],/没给出两条叠加的保证/);
});
test('每笔实际转换都会占用时间，包括舍弃的笔',()=>{
  const slotNs=(65+125)*5, frame3=3*slotNs,frame6=6*slotNs;
  assert.deepEqual([slotNs,frame3,frame6,frame6-5000],[950,2850,5700,700]);
  assert.match(budget.formula,/0\.95 µs.*2\.85 µs.*5\.70 µs > 5\.00 µs/);
  assert.deepEqual(Array.from(w.window.SensorCaseFrames[id].frames[2][1]),['单笔转换\n0.95 µs','六笔下限\n5.70 µs','帧预算\n5.00 µs']);
});
test('引用和示例边界保持准确',()=>{
  assert.equal(c.sources.length,4);
  assert.equal(c.published,'2026-11');
  assert.equal(c.reproduction,'未本站实物复现');
  assert.equal(c.status,'待学习');
});
