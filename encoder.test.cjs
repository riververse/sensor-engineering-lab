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
