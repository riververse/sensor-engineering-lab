/* 所有图均由当前读数驱动。变更预设只更新本实验，不重绘正文或移动滚动位置。 */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const {mod,circular,tracks,decode,pair}=window.EncoderModel;
const muted=matchMedia('(prefers-reduced-motion:reduce)');
const teal='#175e51',amber='#b75921';
const fixed=(v,d=2)=>Number(v.toFixed(d)).toString();
const degrees=(v,d=2)=>fixed(v,d)+'°';
const err=(a,b)=>circular((a-b)/360)*360;
const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const text=(x,y,t,color=teal)=>'<text x="'+x+'" y="'+y+'" font-size="18" fill="'+color+'">'+t+'</text>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const path=(points,c,width=2)=>'<path stroke="'+c+'" d="'+points+'" fill="none" stroke-width="'+width+'"/>';
const stroke=(x,y,x1,y1,c=teal,w=1.5)=>path('M'+x+' '+y+'L'+x1+' '+y1,c,w);
function metrics(id,rows){
  $(id).innerHTML=rows.map(([label,value])=>'<div>'+label+'<b>'+value+'</b></div>').join('');
}
function choice(attr,select,initial){
  const buttons=[...document.querySelectorAll('button[data-'+attr+']')];
  function change(i){
    buttons.forEach((b,index)=>b.setAttribute('aria-pressed',String(index===i)));
    select(buttons[i].dataset[attr]);
  }
  buttons.forEach((button,i)=>button.onclick=()=>change(i));
  change(initial);
}
// 剖面图的箭头只表示能量或信号传递方向，几何尺寸没有比例关系。
const diagrams={
  optical:[text(20,35,'发光器')+text(241,29,'移动光栅')+text(448,34,'接收阵列')+
    dot(49,94,20,amber)+loop(5,i=>stroke(69,94,234,49+i*22,amber,1.8))+
    loop(5,i=>'<rect x="232" y="'+(38+i*23)+'" width="16" height="13" fill="'+teal+'"/>')+
    loop(4,i=>stroke(248,55+i*23,464,55+i*23,amber,3))+
    loop(4,i=>'<rect x="466" y="'+(44+i*23)+'" width="30" height="19" fill="'+teal+'"/>')+
    path('M284 62V132m-9-10 9 10 9-10',teal),'透射式剖面示意。透过刻线的光落在固定阵列上。'],
  magnetic:[text(30,31,'径向充磁')+text(289,31,'磁场分量')+
    '<path d="M48 76a54 54 0 0 1 94 54Z" fill="'+amber+'"/><path d="M48 76a54 54 0 0 0 94 54Z" fill="'+teal+'"/>'+
    text(60,126,'S','#fff')+text(111,84,'N','#fff')+
    path('M188 61Q246 104 190 147m17-2-17 2 1-17',amber)+
    path('M283 143H495m-9-6 9 6-9 6M311 158V47m-6 9 6-9 6 9',teal)+
    path('M311 143L436 72M424 73L436 72L431 84',amber,3)+
    '<path d="M311 72H436V143" stroke="'+teal+'" fill="none" stroke-dasharray="4 4"/>'+text(498,150,'Bx')+text(267,58,'By'),
    '轴端磁铁俯视示意。橙色箭头是传感器平面上的磁场方向。'],
  inductive:[text(30,31,'交变激励')+text(224,31,'导电靶片')+text(409,31,'接收绕组')+
    '<rect x="176" y="47" width="173" height="21" rx="3" fill="#c88b55"/>'+
    loop(3,i=>path('M'+(169+i*6)+' 51q-56-14-82 37t63 60',teal,1.3))+
    loop(3,i=>path('M'+(357+i*5)+' 57q55-6 89 36t-77 55',teal,1.4))+
    loop(3,i=>'<ellipse cx="266" cy="123" rx="'+(172-i*13)+'" ry="'+(32-i*5)+'" fill="none" stroke="'+amber+'" stroke-width="2"/>')+
    path('M155 125q54-57 112 0t110 0M155 125q54 57 112 0t110 0',teal,3),
    '导电靶片与板上绕组的空间关系。靶片移动时，两组绕组的感应量改变。']
};
for(const f of document.querySelectorAll('[data-kind]')){
  const [drawing,caption]=diagrams[f.dataset.kind];
  f.innerHTML='<svg viewBox="0 0 550 174" aria-hidden="true">'+drawing+'</svg><figcaption>'+caption+'</figcaption>';
}
const phase=$('phase-control');
let gain,offset,probe;
// 切换误差条件才重建曲线。拖动时，左侧相图和右侧三个取样点共用同一次计算。
// 前一组曲线只作短暂的对照，不对读数插值，连续切换也只保留最近一次。
function pairAxes(){
  const graph=$('locus'),old=graph.querySelector('.pair-data');
  const draw=(fn,c)=>path(loop(121,i=>(i?'L':'M')+fixed(237+i*2.2)+' '+fixed(97-71*fn(i*Math.PI/60))),c,2.2);
  graph.innerHTML=path('M8 97H206M106 5V190M237 97H501','#a6b7ad')+
    '<circle cx="106" cy="97" r="76" stroke="'+teal+'" fill="none" stroke-width="2"/>'+
    draw(Math.cos,'#67778a')+draw(Math.sin,teal)+
    '<g class="pair-data"><ellipse cx="106" cy="'+(97-76*offset)+'" rx="76" ry="'+(76*gain)+'" stroke="'+amber+'" fill="none" stroke-dasharray="6 3" stroke-width="2"/>'+
    draw(t=>gain*Math.sin(t)+offset,amber)+'</g><g class="pair-probe"></g>'+
    text(58,209,'X / Y 相图')+text(244,209,'X 余弦','#67778a')+text(329,209,'Y 原始',amber)+text(418,209,'Y 修正');
  probe=graph.querySelector('.pair-probe');
  if(old&&old.animate&&!muted.matches){
    old.removeAttribute('class');
    graph.prepend(old);
    old.animate([{opacity:.36},{opacity:0}],{duration:315,fill:'forwards'}).onfinish=()=>old.remove();
  }
}
function drawPair(){
  const a=+phase.value,{x,y,raw,fixed:corrected}=pair(a,gain,offset),s=(y-offset)/gain;
  $('phase-value').textContent=degrees(a);
  const u=237+a/360*264;
  probe.innerHTML=
    stroke(106,97,106+76*x,97-76*y,amber)+dot(106+76*x,97-76*y,6,amber)+dot(106+76*x,97-76*s,4,teal)+
    stroke(u,14,u,180,teal)+dot(u,97-71*x,7,'#67778a')+dot(u,97-71*y,5.5,amber)+dot(u,97-71*s,3.5,teal);
  metrics('pair-values',[['原始相位',degrees(raw)],['校正相位',degrees(corrected)],['原始误差',degrees(err(raw,a))]]);
  $('pair-notes').textContent='此处 Y = '+gain+' × sin(相位) + '+offset+'。先减 '+offset+'，再除以 '+gain+'。演示已知增益和偏置，实机须先估计这两个参数。';
  // 保留足够的小数位，避免读者复制四舍五入后的数字时把极小负值误读为 360°。
  // 在角度四舍五入后再折回一圈，与页面的两位小数口径一致。
  $('pair-code').textContent=[
    'from math import atan2, degrees',
    'x, y = '+fixed(x,12)+', '+fixed(y,12),
    'y_fixed = (y - '+offset+') / '+gain,
    'for v in (y, y_fixed):',
    '    angle = degrees(atan2(v, x))',
    '    print(round(angle, 2) % 360)'
  ].join('\n');
  $('pair-output').textContent='按顺序输出　修正前 '+degrees(raw)+'　修正后 '+degrees(corrected);
  $('copy-pair').textContent='复制 Python 代码';
}
$('copy-pair').onclick=async()=>{
  // 复制期间即使改变参数，也不能把过期的代码标记为当前读数。
  const code=$('pair-code').textContent;
  try{
    await navigator.clipboard.writeText(code);
    if(code===$('pair-code').textContent)$('copy-pair').textContent='已复制';
  }catch{
    window.getSelection()?.selectAllChildren($('pair-code'));
    $('copy-pair').textContent='代码已选中，可手动复制';
  }
};
phase.oninput=drawPair;
choice('pair',v=>{gain=v==='ideal'?1:.72;offset=v==='offset'?.14:0;pairAxes();drawPair();},2);

const vernier=$('vernier-control');
function drawV(){
  const a=+vernier.value,{m,n}=tracks(a,16,4),x=84+452*a/360;
  $('v-angle').textContent=degrees(a);
  $('ruler').innerHTML=[16,15].map((count,i)=>{
    const y=28+i*59;
    return text(12,y+23,i?'N · 15':'M · 16')+loop(count,k=>'<rect x="'+(84+k*452/count)+'" y="'+y+'" width="'+(452/count-2)+'" height="33" fill="'+(i?'#a6c9b8':teal)+'"/>');
  }).join('')+stroke(x,12,x,131,amber,3)+dot(x,12,5,amber)+text(77,152,'0°')+text(486,152,'360°');
  metrics('vernier-values',[['M 相位',degrees(m*360)],['N 相位',degrees(n*360)],['差相还原',degrees(mod(m-n)*360)]]);
  $('vernier-math').textContent='格内角度相减，'+degrees(m*360)+' − '+degrees(n*360)+' = '+degrees((m-n)*360)+'。'+
    (m<n?'差值为负，加回 360° 得到 '+degrees(mod(m-n)*360)+'。':'这个差值正好是轴角。')+
    '主道每格都重复，只有两道相差整整一格时，差值才恰好转一圈。';
}
vernier.oninput=drawV;
$('next-period').onclick=()=>{vernier.value=mod(+vernier.value+22.5,360);drawV();};
$('v-reset').onclick=()=>{vernier.value=11.25;drawV();};drawV();

const angle=$('angle-control');
// 专题图和解算器表示同一根轴。使用首页传进来的机械角，不能将它直接当作单个电周期相位。
// 读头图与滑杆两边都可输入，由发起端负责通知；接收端只重绘，不再转发，避免递归。
if(window.encoderDisc)angle.value=window.encoderDisc.get();
// 将机械角带进读头微调台。图中明暗表示两组接收器，数值条显示去直流后的有符号基波。
const detectors=document.querySelectorAll('.optical-channels>div');
const rays=document.querySelectorAll('[data-kind="optical"] svg path[stroke-width="3"]');
const cells=document.querySelectorAll('[data-kind="optical"] svg rect[x="466"]');
function sampleOptical(a,m){
  $('local-angle').textContent=degrees(a);
  [Math.cos(m*Math.PI*2),Math.sin(m*Math.PI*2)].forEach((v,i)=>{
    const row=detectors[i];
    const fill=row.querySelector('span');
    fill.style.transform='scaleX('+v+')';
    row.querySelector('output').textContent=(v<-.00001?'−':'+')+Math.abs(v).toFixed(2);
    for(let j=i;j<rays.length;j+=2){
      const level=.15+.85*(1+v)/2;
      rays[j].style.opacity=level;
      cells[j].style.opacity=level;
    }
  });
}
$('to-phase').addEventListener('click',event=>{
  if(event.button||event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)return;
  phase.value=mod(Math.round(36000*tracks(+angle.value).m),36000)/100;
  drawPair();
});
function microStep(direction){
  angle.value=mod(Math.round(+angle.value*100)+direction*9,36000)/100;
  angle.oninput();
}
$('reverse-opt').onclick=()=>microStep(-1);
$('advance-opt').onclick=()=>microStep(1);
let nError,sError;
function drawDecode(){
  const a=+angle.value,r=tracks(a,1024,32,nError,sError);
  sampleOptical(a,r.m);
  const {q,z,k,i,angle:t,directAngle,intermediate:u}=decode(r);
  $('angle-value').textContent=degrees(a);
  $('decode-map').innerHTML=['m','n','s'].map((id,index)=>{
    const y=18+index*35,c=[teal,amber,'#516991'][index],length=r[id]*372;
    return text(16,y+6,id.toUpperCase(),c)+stroke(51,y,423,y,'#d9e0d6',9)+stroke(51,y,51+length,y,c,9)+
      dot(51+length,y,6,c)+text(440,y+6,degrees(r[id]*360),c);
  }).join('')+stroke(51,125,423,125,'#97aaa0')+loop(33,i=>stroke(51+372*i/32,121,51+372*i/32,131))+
  dot(51+372*a/360,115,5,teal)+dot(51+372*t/360,137,5,amber)+text(18,159,'整圈')+text(206,159,'● 真实位置')+text(341,159,'● 三码道输出',amber);
  const d=err(t,a),dd=err(directAngle,a);
  metrics('decoded',[['双道输出',degrees(directAngle,5)],['三码道输出',degrees(t,5)],['三码道误差',degrees(d,6)]]);
  $('diagnosis').dataset.error=String(Math.abs(d)>1e-6);
  $('diagnosis').textContent=nError===1?'双道已错 '+Math.round(Math.abs(dd)*1024/360)+' 个主道周期，分段道仍能把候选角锁回正确位置。':
    nError?'粗位置跨过半段边界，错了一段，也就是 32 个主道周期。':
    sError?'段内位置偏移导致选错一个主道周期。放大看读数，整圈图上的两点几乎对齐。':'无注入误差，两种解算都选对了主道周期。';
  const link=$('diagnosis-next');
  link.textContent=nError===1?'验证分段纠错 ↓':nError?'验证 11.25° 的错段 ↓':sError?'排查 0.35° 的台阶 ↓':'对照台架验证 ↓';
  $('calculation').innerHTML='<p>① 把图中 M、N、S 的格内角度各除以 360°，得到 '+fixed(r.m,7)+'、'+fixed(r.n,7)+'、'+fixed(r.s,7)+' 格。主道减去 N 道，负数加 1，粗估已经转了 '+fixed(q,8)+' 圈。主道减去 S 道，同样处理，得到段内进度 '+fixed(z,8)+' 段。</p>'+
    '<p>② 一圈有 32 段。将粗估值乘 32 得到 '+fixed(32*q,6)+' 段，再扣去刚才的段内进度，剩 '+fixed(32*q-z,6)+'。选最近的整数，绕满一圈从零算起，段号是 '+k+'。</p>'+
    '<p>③ 把第 '+k+' 号段和段内进度合在一起，除以 32 得到 '+fixed(u,9)+' 圈。再乘 1024 并扣除格内进度，得到 '+fixed(1024*u-r.m,6)+'。同样取最近的整数并绕回一圈内，格号是 '+i+'。</p>'+
    '<p>④ 每格占 360° ÷ 1024。算上未满一格的零头，('+i+' + '+fixed(r.m,7)+') × 360° ÷ 1024 ≈ <b>'+degrees(t,7)+'</b>。段号和格号都从 0 开始。</p>';
}
angle.oninput=()=>{window.encoderDisc?.set(+angle.value);drawDecode()};
document.querySelector('[data-disc]').addEventListener('encoder-angle',event=>{
  angle.value=event.detail;
  drawDecode();
});
choice('errors',str=>{[nError,sError]=str.split(',').map(Number);drawDecode();},0);
$('mns-preset').onclick=()=>{
  angle.value=73.8;
  window.encoderDisc?.set(73.8);
  document.querySelector('[data-errors="0,0"]').click();
};
// 历史恢复时重新采用浏览器保存的机械角，校准当前解算器和剖视图。
window.addEventListener('pageshow',()=>{
  if(window.encoderDisc){
    angle.value=window.encoderDisc.get();
    drawDecode();
  }
});
$('save-trace').onclick=()=>{
  const rows=['机械角度,N附加电角度,S附加电角度,M周期相位,N周期相位,S周期相位,段号,主道序号,双道机械角,三码道机械角,三码道圆周误差'];
  for(const a of [0,.02,11.25,+angle.value,180,359.98])for(const [n,s] of [[0,0],[1,0],[6.5,0],[0,6.5]]){
    const r=tracks(a,1024,32,n,s),d=decode(r);
    rows.push([a,n,s,r.m,r.n,r.s,d.k,d.i,d.directAngle,d.angle,err(d.angle,a)].map(v=>fixed(v,10)).join(','));
  }
  const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='编码器教学样本.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
};

// 阅读进度按章节和章内比例保存。大跨度切换直接对齐新标题，短距离用浏览器滚动。
// 原生前进/后退保留滚动位置，不把读者滚过的每一节都塞进浏览历史。
const nav=document.querySelector('.encoder-nav'),select=nav.querySelector('select');
const sections=[...document.querySelectorAll('article>section')];
const links=sections.map(s=>nav.querySelector('[href="#'+s.id+'"]'));
const key='river.sensor.reading.v1';
sections.forEach((s,i)=>{
  const name=links[i].textContent;
  select.add(new Option(String(i+1).padStart(2,'0')+'　'+name,s.id));
});
function inset(){return nav.querySelector('label').offsetHeight?nav.offsetHeight+14:24;}
// 浏览器打开 #mns 等片段时会叠加根元素的滚动留白与章节的外边距。
// 让两者之和与目录点击时的停靠位置一致，避免转场结束后读数再次上下跳动。
function alignFragmentInset(){
  const margin=parseFloat(getComputedStyle(sections[0]).scrollMarginTop)||0;
  document.documentElement.style.scrollPaddingTop=Math.max(0,inset()-margin)+'px';
}
alignFragmentInset();
let current=-1,pending=0,timer;
function store(){
  const s=sections[current];
  if(!s||scrollY<60)return;
  const offset=Math.max(0,Math.min(1,(inset()-s.getBoundingClientRect().top)/s.offsetHeight));
  // 以段落作锚点，展开公式区、窄屏重排或字号变化时，按整章比例会偏离数屏。
  const block=Math.max(0,[...s.children].findLastIndex(el=>el.getBoundingClientRect().top<=inset()+2));
  const el=s.children[block];
  const fraction=Math.max(0,Math.min(1,(inset()-el.getBoundingClientRect().top)/Math.max(1,el.offsetHeight)));
  const expanded=[...document.querySelectorAll('article details')].map(d=>d.open);
  try{localStorage.setItem(key,JSON.stringify({route:'encoder',chapter:s.id,title:'编码器 · '+links[current].textContent,offset,block,fraction,expanded}));}catch{}
}
function paint(){
  pending=0;
  const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  // 地址栏切换片段时浏览器叠加 scroll-padding 和 scroll-margin，留白比目录点击更大。
  // 两种入口都以相同章节高亮，避免标题已就位但目录指向上一节。
  const point=Math.max(96,inset()+5);
  const i=bottom?sections.length-1:Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<=point));
  if(current!==i){
    current=i;
    links.forEach((link,k)=>k===i?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
    if(document.activeElement!==select)select.value=sections[i].id;
  }
  nav.style.setProperty('--read',Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
  clearTimeout(timer);timer=setTimeout(store,240);
}
function sync(){if(!pending)pending=requestAnimationFrame(paint);}
function jump(target,offset=0,initial=false){
  const top=target.id==='top'?0:target.getBoundingClientRect().top+scrollY-inset()+offset*target.offsetHeight;
  const short=Math.abs(top-scrollY)<innerHeight;
  const heading=target.querySelector('h2,h1');
  if(!initial){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  window.scrollTo({top,behavior:short&&!muted.matches&&!initial?'smooth':'instant'});
  if(!short&&!muted.matches&&!initial)heading.animate([{opacity:.6,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:235,easing:'ease-out'});
  sync();
}
function navigate(id){
  const target=$(id);
  if(!target)return;
  if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
  jump(target);
}
document.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="#"]');
  if(!a||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();navigate(a.hash.slice(1));
});
select.onchange=()=>navigate(select.value);
select.onblur=()=>{if(current>=0)select.value=sections[current].id;};
window.addEventListener('scroll',sync,{passive:true});
window.addEventListener('resize',()=>{alignFragmentInset();sync();});
window.addEventListener('pagehide',store);
window.addEventListener('pageshow',e=>{if(e.persisted)sync();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)store();});
const target=$(location.hash.slice(1));
if(target&&sections.includes(target)&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
  let offset=0,block,fraction;
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(location.search==='?resume'&&saved?.route==='encoder'&&saved.chapter===target.id){
      offset=Math.min(1,Math.max(0,+saved.offset||0));
      if(Number.isInteger(saved.block))block=target.children[saved.block];
      fraction=Math.min(1,Math.max(0,+saved.fraction||0));
      document.querySelectorAll('article details').forEach((d,i)=>{d.open=saved.expanded?.[i]===true;});
    }
  }catch{}
  // 在浏览器取得跨页快照前就让目标插图进入视口。加载完成后再校准一次，
  // 避免原生片段定位覆盖首帧位置。历史前进、后退仍由浏览器恢复原滚动位置。
  function alignChapter(){
    if(location.hash!=='#'+target.id)return;
    if(block)offset=(block.getBoundingClientRect().top-target.getBoundingClientRect().top+fraction*block.offsetHeight)/target.offsetHeight;
    jump(target,offset,true);
  }
  alignChapter();
  window.addEventListener('load',()=>requestAnimationFrame(alignChapter),{once:true});
}
sync();
})();
