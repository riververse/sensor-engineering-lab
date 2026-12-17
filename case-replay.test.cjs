// 教学分镜必须与现有导读逐项对应。这里只验证静态数据与纸面推算，不代表板上测试。
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const window={};
for(const name of ['first-read.js','case-frames.js']){
  vm.runInNewContext(fs.readFileSync(require.resolve('./'+name),'utf8'),{window});
}
const scenes=window.SensorCaseFrames;

test('每篇案例均可逐步推演，读数与焦点完整',()=>{
  assert.deepEqual(Object.keys(scenes).sort(),Object.keys(window.SensorFirstRead.cases).sort());
  for(const [id,scene] of Object.entries(scenes)){
    assert.ok(scene.title,id);
    assert.equal(scene.frames.length,3,id);
    assert.equal(new Set(scene.frames.map(f=>f[0])).size,3,id);
    for(const [name,labels,active,text] of scene.frames){
      assert.ok(name.length>0 && name.length<=5,id);
      assert.equal(labels.length,3,id);
      assert.ok(labels.every(x=>x.split('\n').length===2 && x.split('\n').every(v=>v.trim())),id);
      assert.ok([0,1,2].includes(active),id);
      assert.ok(text.length>=25,id);
    }
  }
});

test('两路信号的先后顺序、读者看到的结果和图上刻度一致',()=>{
  const {frames}=scenes['stm32f103-quadrature-filter-order'];
  for(const [i,arrival] of [0,3,1].entries()){
    const fields=frames[i][1];
    assert.equal(fields[0].split('\n')[1],arrival+' µs');
    assert.equal(fields[2].split('\n')[1],arrival<2?'A':'B');
  }
});
