// Original isolated event model, not vendor code or hardware validation.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};const ok=(v)=>{assert.ok(v);checks++;};
const M=2**32,B=65536,wrap=x=>(x%M+M)%M;
class Q{
 constructor(p){this.p=wrap(p);this.h=0}
 step(d){this.p=wrap(this.p+d)}
 lo(){this.h=Math.floor(this.p/B);return this.p%B}
 hi(){return Math.floor(this.p/B)}
 held(){return this.h}
 writeHold(v){this.h=v}
 writeLow(v){this.p=this.h*B+v}
}
const stitch=(h,l)=>h*B+l;
for(const h of [0,1,2,0x7fff,0x8000,0xfffe,0xffff]){
 for(const l of [0,1,2,0x7fff,0xfffd,0xfffe,0xffff]){
  for(const d of [-3,-2,-1,0,1,2,3]){
   const p=h*B+l,q=new Q(p),lo=q.lo();q.step(d);
   eq(stitch(q.held(),lo),p);
   eq(stitch(q.hi(),lo)===p,Math.floor(wrap(p+d)/B)===h);
  }
 }
}
let q=new Q(0xffff),lo=q.lo();q.step(1);eq(q.p,0x10000);eq(stitch(q.hi(),lo),0x1ffff);eq(stitch(q.held(),lo),0xffff);
q=new Q(0x10000);lo=q.lo();q.step(-1);eq(stitch(q.hi(),lo),0);eq(stitch(q.held(),lo),0x10000);
q=new Q(0x1ffff);lo=q.lo();q.step(1);eq(q.lo(),0);eq(stitch(q.held(),lo),0x2ffff);
q=new Q(0xffffffff);lo=q.lo();q.step(1);eq(q.p,0);eq(stitch(q.held(),lo),0xffffffff);
q=new Q(0);lo=q.lo();q.step(-1);eq(q.p,0xffffffff);eq(stitch(q.held(),lo),0);
q=new Q(0);q.writeHold(0x1234);eq(q.p,0);q.writeLow(0xabcd);eq(q.p,0x1234abcd);
for(let phase=0;phase<2500;phase++){const cnt=Math.floor((phase+5000)/2500)-Math.floor(phase/2500);eq(cnt,2)}
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const src=read('engineering-cases.js'),id='microchip-dspic33ep-qei-coherent-read',marker='\nwindow.SensorCases.push({\n  "id": "'+id+'"';
ok(src.includes(marker));eq(sha(src.split(marker)[0]),'b95d2db3cff888ffa64c85f00074d2dad635f2f9bfe14f8c1fd9548d49f7e16b');
const w={};for(const f of ['engineering-cases.js','case-fieldguide.js','first-read.js','case-frames.js'])vm.runInNewContext(read(f),{window:w});
const c=w.SensorCases.find(x=>x.id===id);eq(w.SensorCases.length,57);eq(c.blocks.length,6);eq(c.sources.length,4);eq(c.status,'待学习');eq(c.reproduction,'未本站实物复现');eq(w.SensorCaseFrames[id].frames.length,3);ok(w.SensorFirstRead.cases[id]);ok(w.SensorGuide.cards.get(id).tags.includes('position'));ok(w.SensorGuide.cards.get(id).keywords.includes('POS1HLD'));
for(const term of ['0x0001FFFF','0x0002FFFF','POS1HLD','65536','ISR','400,000','DS80000533T','尚未执行'])ok(JSON.stringify(c).includes(term));
for(const b of c.blocks)for(const s of b.sourceIds)ok(c.sources.some(x=>x.id===s));ok(read('index.html').includes('20270101.1'));ok(read('README.md').includes('#case/'+id));
console.log(checks+' original event and content preservation checks; no board or vendor code executed.');
