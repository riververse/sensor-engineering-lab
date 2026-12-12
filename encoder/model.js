/* 角度单位只在接口处转换。内部用一圈为 1 的相位，负数和跨零点都用正模处理。
   本模型仅说明理想正余弦、整数选周和单项误差传播，不是任何厂商固件。 */
(function(root){
  'use strict';
  const mod=(value,period=1)=>((value%period)+period)%period;
  const circular=value=>mod(value+0.5)-0.5;
  /** 构造教学读数。angle 为机械度，nError、sError 为各通道加性的电角度。 */
  function tracks(angle,M=1024,B=32,nError=0,sError=0){
    const t=mod(angle/360);
    return {m:mod(t*M),n:mod(t*(M-1)+nError/360),s:mod(t*(M-B)+sError/360)};
  }
  /** 仅使用测得的三相位，禁止用真实机械角参与选周。B 为 M 与 S 的周期数差。
      首级将 z 的 B 个候选对准 q，次级将主道相位对准首级输出，进位在圆周上自然发生。 */
  function decode({m,n,s},M=1024,B=32){
    const q=mod(m-n),z=mod(m-s);
    const k=mod(Math.round(B*q-z),B);
    const intermediate=(k+z)/B;
    const i=mod(Math.round(M*intermediate-m),M);
    const angle=mod((i+m)/M)*360;
    const direct=mod(Math.round(M*q-m),M);
    return {q,z,k,intermediate,i,angle,direct,
      directAngle:mod((direct+m)/M)*360,
      margin1:0.5-Math.abs(circular(B*q-z)),
      margin2:0.5-Math.abs(circular(M*intermediate-m))};
  }
  /** 合成一对不等幅且带直流偏置的正余弦，返回原始相位和已知参数归一化后的相位。 */
  function pair(phase,gain=1,offset=0){
    const r=phase*Math.PI/180;
    const x=Math.cos(r),y=gain*Math.sin(r)+offset;
    const read=b=>mod(Math.atan2(b,x)/(2*Math.PI))*360;
    return {x,y,raw:read(y),fixed:read((y-offset)/gain)};
  }
  const api={mod,circular,tracks,decode,pair};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.EncoderModel=api;
})(globalThis);
