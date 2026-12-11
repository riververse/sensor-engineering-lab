/* Standalone teaching fixtures. Does not emulate timing, the EtherCAT stack, or a physical terminal. */
'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const B=Buffer.from;
test('published bit widths give distinct little-endian offsets',()=>{
 const rxWidths=[1,1,1,1,3,1,1,1,1,1,1,3];
 const txWidths=[...Array(14).fill(1),2,...Array(5).fill(1),11];
 const bits=x=>x.reduce((i,b)=>i+b,0);
 a.equal(bits(rxWidths),16);
 a.equal(bits(txWidths),32);
 const rx=B([4,0,0x78,0x56,0x34,0x12]);
 const tx=Buffer.alloc(16);tx[0]=4;tx.writeUInt32LE(0x12345678,4);
 a.equal(rx.length,(bits(rxWidths)+32)/8);
 a.equal(tx.length,(bits(txWidths)+3*32)/8);
 a.equal(rx[0]&4,4);a.equal(tx[0]&4,4);
 a.equal(rx.readUInt32LE(2),0x12345678);
 a.equal(tx.readUInt32LE(4),0x12345678);
 a.equal(tx.readUInt32LE(2),0x56780000);
});
function model(){
 let state='clear',command=false,request=null,seq=-1;
 const confirms=[];
 return {confirms,state:()=>state,command:()=>command,
  begin(value){
   if(state!=='idle')return false;
   state='ack';request=value;command=true;return true;
  },
  input(cycle,valid,done){
   if(!valid||cycle<=seq)return;
   seq=cycle;
   if(state==='clear'&&!done){state='idle';return;}
   if(state==='ack'&&done){confirms.push(request);state='clear';command=false;}
  }};
}
test('held or repeated old done cannot finish a second preset',()=>{
 const m=model();
 a.equal(m.begin(1000),false);
 m.input(0,true,false);a.equal(m.begin(1000),true);a.equal(m.command(),true);
 m.input(1,true,true);a.equal(m.command(),false);
 m.input(2,true,true);a.equal(m.begin(2000),false);
 m.input(3,false,false);a.equal(m.begin(2000),false);
 m.input(4,true,false);a.equal(m.begin(2000),true);
 m.input(2,true,true);a.deepEqual(m.confirms,[1000]);
 m.input(5,true,true);a.deepEqual(m.confirms,[1000,2000]);a.equal(m.state(),'clear');
});
test('with no visible low acknowledgement the abstract master never rearms',()=>{
 const m=model();
 m.input(0,true,false);a.equal(m.begin(1000),true);m.input(1,true,true);
 for(let i=2;i<12;i++){m.input(i,true,true);a.equal(m.begin(2000),false);}
 a.deepEqual(m.confirms,[1000]);
});
test('new publication preserves evidence boundary and route id',()=>{
 const box={window:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/engineering-cases.js','utf8'),box);
 const id='beckhoff-el5131-pdo-counter-preset',c=box.window.SensorCases.find(x=>x.id===id);
 a.equal(box.window.SensorCases.length,47);a.ok(box.window.SensorCaseOverviews[id]);
 a.equal(c.status,'待学习');a.equal(c.reproduction,'未本站实物复现');a.equal(c.verified,'2026-12-10');
 a.equal(c.sources.length,4);a.ok(c.sources.every(s=>new URL(s.url).hostname.endsWith('.beckhoff.com')));
});
