const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function capture(frames){
 const slots=Array(12).fill(null);let w=0,ht=false,tc=false;
 for(let i=1;i<=frames;i++)for(let rank=0;rank<3;rank++){
  slots[w]=i;
  if(++w===6)ht=true;
  if(w===12){tc=true;w=0;}
 }
 return {slots,regs:[12-w,ht,tc]};
}
a.deepEqual(capture(5),{slots:[5,5,5,2,2,2,3,3,3,4,4,4],regs:[9,true,true]});
a.deepEqual(capture(9),{slots:[9,9,9,6,6,6,7,7,7,8,8,8],regs:[9,true,true]});
for(let m=4;m<100;m++)a.deepEqual(capture(m).regs,capture(m+4).regs);
const edge=(f,r)=>(f-1)*100+r*5;
a.equal(edge(5,1)-edge(2,3),290);
a.equal(edge(5,1)-390,15);
const x={window:{}};for(const f of ['engineering-cases.js','case-fieldguide.js'])vm.runInNewContext(fs.readFileSync(__dirname+'/'+f,'utf8'),x);
const id='stm32f103-dma-wrap-history';
const article=x.window.SensorCases.find(c=>c.id===id);
a.equal(article.status,'待学习');a.equal(article.reproduction,'未本站实物复现');
a.equal(x.window.SensorGuide.cards.get(id).kind,'手册推演');
a.match(article.blocks[1].formula,/CNDTR = 12 − 3 = 9/);
console.log('STM32F103 DMA history, overwrite deadline, evidence and search pass.');
