const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const tick=1024, electricalPeriods=2048, clock=72e6;
const period=rpm=>Math.round(clock*tick*60/(rpm*electricalPeriods));
const weak=[1,2], mid=[16,8], strong=[32,8];
const mod=(i,n)=>((i%n)+n)%n;
const read=(t,p,q)=>+(mod(t-q,p)<p/2);
function filtered(p,epoch,channel,[div,need]){
  const offset=epoch+(channel ? p/4:0),step=tick*div,start=epoch+64*tick;
  let t=Math.floor((epoch-3*p)/step)*step,out=0,run=0,list=[];
  for(t+=step;t<start+8*p;t+=step){
    const next=read(t,p,offset);
    run=next===out ? 0:run+1;
    if(run===need){out=next;run=0;if(t>=start)list.push([t,channel,out]);}
  }
  return list;
}
function run(rpm,f1,f2,phase){
  const p=period(rpm),epoch=phase*16, aa=filtered(p,epoch,0,f1), bb=filtered(p,epoch,1,f2);
  const events=[...aa,...bb].sort((x,y)=>x[0]-y[0]);
  let pos=0, old=0;
  // Choose a steady-state cut after prior falling edges, before current rising edges.
  const order=[0,2,3,1];
  for(let i=0;i<events.length;i++){
    const [t,k,level]=events[i],shift=1-k; if(i)a.notEqual(t,events[i-1][0]);
    const next=(old&~(1<<shift))|(level<<shift);
    const hop=mod(order.indexOf(next)-order.indexOf(old),4);
    a.ok(hop===1||hop===3);
    pos+=hop===1?1:-1;old=next;
  }
  a.equal(old,0);
  return [aa.length,bb.length,pos];
}
test('exact integer-grid model across 1024 starting phases',()=>{
  a.equal(period(6000),360000);a.equal(period(3000),720000);
  for(let phase=0;phase<1024;phase++){
    a.deepEqual(run(3000,mid,weak,phase),[16,16,32]);
    a.deepEqual(run(6000,mid,weak,phase),[16,16,-32]);
    a.deepEqual(run(6000,mid,mid,phase),[16,16,32]);
    a.deepEqual(run(6000,strong,strong,phase),[0,0,0]);
  }
});
test('separate conservative phase-order and pulse-width conditions',()=>{
  const q=1/(2048*6000/60)/4*1e6,skew=[(112-2)/72,(128-1)/72];
  a.ok(q<skew[0] && skew[1]<3*q && skew[1]<2*q);
  a.ok(2*q>8*16/72 && 2*q<7*32/72);
  a.equal(q.toFixed(3),'1.221');
});
test('case preserves provenance and distinct acceptance criteria',()=>{
  const ctx={window:{}};vm.runInNewContext(fs.readFileSync('engineering-cases.js','utf8'),ctx);
  const id='stm32f103-quadrature-filter-order', c=ctx.window.SensorCases.find(x=>x.id===id);
  a.equal(ctx.window.SensorCases.length,48);a.equal(c.status,'待学习');a.equal(c.reproduction,'未本站实物复现');
  a.equal(c.sources.length,3);a.match(c.blocks[2].paragraphs[1],/16\+16.*\+32.*16\+16.*−32/);
  a.match(ctx.window.SensorCaseOverviews[id].takeaway,/分别验收/);
});
