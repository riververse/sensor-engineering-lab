const {mod,circular,tracks,decode,pair}=require('./encoder/model.js');
const assert=require('node:assert/strict');
function near(a,b){assert.ok(Math.abs(circular((a-b)/360))<1e-9,[a,b].join(' ≠ '));}
for(const [M,B] of [[16,4],[1024,32]]){
  function run(a,n=0,s=0){return decode(tracks(a,M,B,n,s),M,B);}
  // 每个主码周期都测两侧、中心及圆周首尾，切换时不能凭上一帧猜选周。
  for(let i=-2;i<=M+2;i++)for(const p of [0,1e-5,0.1,0.5,0.99999]){
    const a=(i+p)*360/M;
    near(run(a).angle,a);near(run(a).directAngle,a);
    near(run(a,0.96*180/B).angle,a);
    near(run(a,0,0.96*180*B/M).angle,a);
    near(run(a,1.04*180/B).angle,a-360/B);
    near(run(a,0,1.04*180*B/M).angle,a-360/M);
  }
}
for(let i=-360;i<720;i+=0.5)near(pair(i,0.72,0.14).fixed,i);
assert.equal(mod(-0.25),0.75);
console.log('PASS 编码器双级选周、跨零、错段、错周、增益偏置归一化');

// 测速误差用线性差值验算，不能复用上面的圆周误差函数，否则整圈跳变会被抵消。
const {simulate,csv}=require('./encoder/ripple.js');
const close=(value,expected,tolerance=1e-7)=>assert.ok(Math.abs(value-expected)<tolerance,[value,expected]);
// 在 720 个等角样本上直接投影，独立检查主要谱线出现的阶数，避免只验证界面文字。
function amplitude(frames,harmonic,field){
  let x=0,y=0;
  for(const f of frames){
    const angle=f.degree*Math.PI/180*harmonic;
    x+=f[field]*Math.cos(angle); y+=f[field]*Math.sin(angle);
  }
  return 2*Math.hypot(x,y)/frames.length;
}
for(const rpm of [60,600,1800])for(const p of [1,2,4,8]){
  const ideal=simulate(0,0,p,rpm);
  close(ideal.before,0);close(ideal.after,0);
  const ecc=simulate(50,0,p,rpm);
  close(ecc.before,rpm*.01,.001);
  close(amplitude(ecc.frames,1,'read'),rpm*.005,.001);
  const gain=simulate(0,1,p,rpm);
  assert.ok(amplitude(gain.frames,2*p,'read')>.009*rpm);
  close(amplitude(gain.frames,1,'read'),0);
  close(gain.after,0);
  const mix=simulate(50,1,p,rpm);
  close(ecc.before,mix.after);
  const extreme=simulate(100,5,p,rpm);
  for(const {frames} of [ideal,ecc,gain,mix,extreme]){
    for(const key of ['read','corrected']){
      assert.ok(frames.every(f=>f[key]>0));
      close(frames.reduce((sum,f)=>sum+f[key],0)/frames.length,rpm);
    }
  }
}
const settings=[50,1,4,600];
const lines=csv(simulate(...settings),settings).split('\r\n');
assert.equal(lines.length,721);
assert.equal(lines.at(-1).split(',')[1],'359.5');
assert.ok(lines.every(line=>line.split(',').length===10));
console.log('PASS 匀速诊断 · 跨零、一倍转频、二倍电频、归一化、平均转速与模拟 CSV');
