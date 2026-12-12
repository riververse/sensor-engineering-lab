const { test } = require('node:test');
const a = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
function replay(values, osrAt) {
  const fifo = [], out = [];
  for (let k = 1; k <= values.length; k++) {
    const n = osrAt(k);
    if (![1,2,4,8].includes(n)) throw new RangeError('unsupported averaging');
    const window = fifo.slice(-n);
    out.push(window.length === n ? { ids:window.map(x=>x.id), sum:window.reduce((s,x)=>s+x.value,0) } : null);
    fifo.push({id:k,value:values[k-1]});
    if (fifo.length > 8) fifo.shift();
  }
  return out;
}
test('figure 36: switching averaging does not reset history',()=>{
  const out = replay(Array.from({length:12},(_,i)=>i<5?0:4),k=>k<6?1:4);
  a.deepEqual(out[5].ids,[2,3,4,5]);
  a.deepEqual(out.slice(5,10).map(x=>x.sum/4),[0,1,2,3,4]);
  a.deepEqual(out[9].ids,[6,7,8,9]);
  a.equal(2*6-out[5].ids[0]-out[5].ids.at(-1),5); // twice the center age in periods
});
test('independent overlap oracle for n=2/4/8 and delayed input',()=>{
  for (const n of [2,4,8]) for (let step=10;step<=25;step++) for(const amp of [2,4,8,16,24]){
    const out=replay(Array.from({length:40},(_,i)=>i+1>=step?amp:0),k=>k<n+1?1:n);
    for(let k=n+1;k<=40;k++){
      const expected=Math.max(0,Math.min(n,k-step))*amp;
      a.equal(out[k-1].sum,expected);
      a.equal(out[k-1].ids[0]>=step,k>=step+n);
    }
  }
  a.throws(()=>replay([0],()=>3),RangeError);
});
test('new case is pending study and gives primary source anchors',()=>{
  const box={window:{}};
  vm.runInNewContext(fs.readFileSync(__dirname+'/engineering-cases.js','utf8'),box);
  const c=box.window.SensorCases.find(x=>x.id==='adi-ad4682-rolling-average-transition');
  a.equal(box.window.SensorCases.length,48);
  a.equal(c.id,'adi-ad4682-rolling-average-transition');
  a.equal(c.status,'待学习');
  a.equal(c.reproduction,'未本站实物复现');
  a.equal(c.sources.length,4);
  c.sources.forEach(s=>a.equal(new URL(s.url).hostname,'www.analog.com'));
  a.ok(box.window.SensorCaseOverviews[c.id]);
});
