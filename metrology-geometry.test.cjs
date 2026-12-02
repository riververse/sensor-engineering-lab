'use strict';
const assert=require('node:assert/strict');
const near=(a,b,tol=0.0006)=>assert(Math.abs(a-b)<=tol,`${a} versus ${b}`);
const exp=17e-6*10, q=1+exp;
const err=(xMM)=>xMM*(1/q-1)*1000;
near(1e6*exp,170);near(err(1000),-169.971);near(err(1000)-err(100),-152.974);
near(err(-500),-err(500));near(err(-500),84.986);
function synth(angle,b,ap,am,bp=0,bm=0){
 const p=b+ap*1000*Math.sin(angle)+bp,n=b+am*1000*Math.sin(angle)+bm;
 return [p,n,(p+n)/2,(ap*n-am*p)/(ap-am),(p-n)/(1000*(ap-am))];
}
for(const [angle,a,b,m] of [[.0004,22,-2,10],[-.0004,-6,18,6]]){
 const [p,n,avg,out,angleEstimate]=synth(angle,8,35,-25);
 near(p,a);near(n,b);near(avg,m);near(out,8);near(angleEstimate,Math.sin(angle),1e-12);
 near(synth(angle,8,25,-25)[2],8);
 near(synth(angle,8,35,-25,2,2)[3],10);
 assert(Math.abs(synth(angle,8,35,-25,2,0)[4]-Math.sin(angle))>1e-5);
}
console.log('PASS thermal datum, scale-only residual, dual-line signed fit, channel bias and common offset');
