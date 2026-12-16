/* 验证新增索引与原文的一一对应和证据分类，不执行任何硬件操作。 */
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const ctx={window:{}};
for(const file of ['engineering-cases.js','case-fieldguide.js','first-read.js']){
  vm.runInNewContext(fs.readFileSync(__dirname+'/'+file,'utf8'),ctx);
}
const {SensorGuide:{cards,topics},SensorCases}=ctx.window;
const {lessons,cases}=ctx.window.SensorFirstRead;
for(const id of ['driver','adc','reference','error','calibration','debug']){
  const example=lessons[id];
  assert.ok(example.start&&example.question&&example.code.includes('print(')&&example.result&&example.reason,id);
}
assert.equal(new Set(Object.values(cases)).size,SensorCases.length,'每篇都应有自己的教学例子');
assert.equal(cards.size,SensorCases.length);
const seen=new Set(),bench=[];
for(const item of SensorCases){
  assert.ok(cases[item.id],item.id+' 缺少入门举例');
  const {tags,scene,source,kind,overview}=cards.get(item.id);
  assert.ok(overview&&tags.length&&source.length>15&&scene.includes(' · '),item.id);
  assert.notEqual(kind,'资料核对',item.id+' 缺少场景与证据分类');
  for(const key of tags){
    assert.ok(topics[key],item.id+' 未定义的现象 '+key);
    seen.add(key);
  }
  if(kind==='厂商台架')bench.push(item.id);
}
assert.deepEqual(seen,new Set(Object.keys(topics)));
// 数量随原始资料增长。新案例必须能找到同类工况，且合成反例不能算作厂商台架。
for(const row of cards.values()){
  assert.ok(Array.from(cards.values()).some(other=>other!==row&&other.tags.includes(row.tags[0])),row.item.id+' 缺少同类对照');
}
const baumer=cards.get('baumer-eb260f-iolink-count-continuity');
assert.equal(baumer.kind,'手册推演');
assert.ok(baumer.tags.includes('position')&&baumer.keywords.includes('编码器'));
assert.ok(require('node:fs').readFileSync(__dirname+'/index.html','utf8').includes('href="../signal-learning-lab/start/"'));
assert.deepEqual(bench.sort(),[
  'adi-ad7960-mux-quiet-window','adi-cn0359','adi-mux-order-memory','adi-sar-reference-burst',
  'st-an4073','ti-ads131m04-time-identity','ti-tipd120'
]);
console.log('PASS 现场现象索引及厂商台架标识',cards.size,'篇',seen.size,'类');
