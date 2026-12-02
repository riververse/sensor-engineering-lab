'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
// Original nominal event abstraction: no vendor code, clocks, or electrical behavior.
function replay(jqm,writes,triggers=[10,30,50]){
 const events=[...writes.map(([at,ctx])=>({at,ctx})),...triggers.map(at=>({at,trigger:true}))].sort((x,y)=>x.at-y.at);
 const queue=[], captured=[], rejected=[], ignored=[];
 let busyUntil=-Infinity,completed=false,jqovf=false,retained=false;
 for(const e of events){
  if(completed&&busyUntil<=e.at){
   if(queue.length>1||jqm===1){queue.shift();retained=false;}
   else retained=true;
   completed=false;
  }
  if(e.trigger){
   if(completed||!queue.length){ignored.push(e.at);continue;}
   busyUntil=e.at+4;completed=true;captured.push([e.at,queue[0]]);
  }else if(queue.length===2){
   rejected.push([e.at,e.ctx]);jqovf=true;
  }else if(retained){
   throw new Error('Writes after retention are outside the nominal exercise');
  }else queue.push(e.ctx);
 }
 return {captured,rejected,ignored,jqovf};
}
const base=[[0,'A'],[1,'B']];
test('queue full rejects the third configuration during A; empty consumed queue misses the third window',()=>{
 a.deepEqual(replay(1,[...base,[12,'C']]),{captured:[[10,'A'],[30,'B']],rejected:[[12,'C']],ignored:[50],jqovf:true});
});
test('same timer events with retention reuse B but do not sample C',()=>{
 a.deepEqual(replay(0,[...base,[12,'C']]),{captured:[[10,'A'],[30,'B'],[50,'B']],rejected:[[12,'C']],ignored:[],jqovf:true});
});
test('refill after completion retains order; late refill does not retroactively trigger',()=>{
 a.deepEqual(replay(1,[...base,[16,'C']]),{captured:[[10,'A'],[30,'B'],[50,'C']],rejected:[],ignored:[],jqovf:false});
 a.deepEqual(replay(1,[...base,[52,'C']],[10,30,50,70]),{captured:[[10,'A'],[30,'B'],[70,'C']],rejected:[],ignored:[50],jqovf:false});
});
