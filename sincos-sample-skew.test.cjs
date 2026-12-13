'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const R=Math.PI/180, initial=.7*R, delay=8e-6, N=16384;
const freq=[-800,-400,0,400,800],expected=[-1.604,-.452,.7,1.852,3.004];
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
function collect(f,offset=0,skew=delay) {
  return Array.from({length:N},(_,n)=>{
    const q=2*Math.PI*(n+.5)/N+offset;
    return {q,x:Math.cos(q),y:Math.sin(q+initial+2*Math.PI*f*skew)};
  });
}
function measure(rows){
  let a=0,b=0;
  for(const {q,x,y} of rows){a+=y*Math.sin(q);b+=y*x;}
  return Math.atan2(b,a);
}
function peak(rows,phase){
  let e=0;
  for(const {q,x,y} of rows)e=Math.max(e,Math.abs(wrap(Math.atan2((y-x*Math.sin(phase))/Math.cos(phase),x)-q)));
  return e/R;
}
test('recover static intercept and signed delay; when apertures are simultaneous the slope vanishes',()=>{
  const angles=freq.map(f=>measure(collect(f)));
  angles.forEach((a,n)=>assert.ok(Math.abs(a/R-expected[n])<1e-10));
  const slope=freq.reduce((a,f,n)=>a+f*angles[n],0)/freq.reduce((a,f)=>a+f*f,0);
  const intercept=angles.reduce((a,b)=>a+b,0)/angles.length;
  assert.ok(Math.abs(slope/(2*Math.PI)-delay)<1e-18);
  assert.ok(Math.abs(intercept-initial)<1e-12);
  assert.ok(Math.abs(measure(collect(-800,0,0))-measure(collect(800,0,0)))<1e-12);
  assert.ok(peak(collect(550,.127),intercept+550*slope)<1e-10);
  assert.ok(peak(collect(-550,.241),intercept-550*slope)<1e-10);
});
test('fixed one-way correction fails on held-out reverse (same absolute speed)',()=>{
  const correction=measure(collect(800));
  assert.ok(peak(collect(800,.123),correction)<1e-10);
  const reverse=collect(-800,.41);
  assert.ok(Math.abs(peak(reverse,0)-1.604)<.001);
  assert.ok(Math.abs(peak(reverse,correction)-4.608)<.001);
});
test('public route, active search tags, no claim of hardware measurement',()=>{
  const ctx={window:{}};
  for(const name of ['engineering-cases.js','case-fieldguide.js'])vm.runInNewContext(fs.readFileSync(__dirname+'/'+name,'utf8'),ctx);
  const id='ti-sincos-sample-skew-bidirectional',row=ctx.window.SensorGuide.cards.get(id);
  assert.ok(row.tags.includes('sync')&&row.keywords.includes('采样时差'));
  assert.equal(row.kind,'手册推演');
  assert.equal(row.item.reproduction,'未本站实物复现');
});
