/* 两点同向测量教学模型。外部干扰拆成两点平均值 C 和差 D，
 * T 表示 A 点的目标分量。B 点的目标分量特意取反，便于核对半差。 */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const bench = document.querySelector('.bench');
  const angle = el('angle'), common = el('common'), uneven = el('uneven');
  const presets = Array.from(document.querySelectorAll('[data-fields]'));
  const controls = [angle, common, uneven];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');

  /** 界面与导出共用计算。theta 用角度，磁场均用 mT，最后显示时才舍入。 */
  function sample(theta, c, d) {
    const target = 4 * Math.sin(theta * Math.PI / 180);
    const a = target + c + d / 2, b = -target + c - d / 2;
    const half = (a - b) / 2;
    return {target, a, b, half, error:half - target};
  }
  const x = degree => 36 + 404 * degree / 360;
  const y = mt => 64 - mt * 10;
  const signed = (n, places = 2) => Math.abs(n) < 0.5 * 10 ** -places
    ? (0).toFixed(places) : (n > 0 ? '+' : '−') + Math.abs(n).toFixed(places);
  const curve = Array.from({length:181}, (_,i) => {
    const deg = i*2;
    return (i ? 'L' : 'M') + x(deg).toFixed(2) + ' ' + y(sample(deg,0,0).target).toFixed(2);
  }).join(' ');
  el('target').setAttribute('d',curve);
  el('actual').setAttribute('d',curve);

  /** 拖动时曲线和读数一起更新。恒定的 D 只平移半差曲线，共同干扰 C 不改变它。 */
  function render() {
    const theta = angle.valueAsNumber, c = common.valueAsNumber, d = uneven.valueAsNumber;
    const {target,a,b,half,error} = sample(theta,c,d);
    for (const input of controls) {
      const v = input === angle ? theta + '°' : signed(input.valueAsNumber,1) + ' mT';
      input.setAttribute('aria-valuetext',v);
      el(input.id+'-val').textContent = v;
    }
    presets.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.fields === c+','+d)));
    bench.toggleAttribute('data-bias', d !== 0);
    el('point-a').textContent = signed(a);
    el('point-b').textContent = signed(b);
    el('difference').textContent = signed(half);
    el('error').textContent = signed(error);
    el('actual').setAttribute('transform','translate(0 '+(-d*5)+')');
    el('cursor').setAttribute('transform','translate('+x(theta)+' 0)');
    for (const [id,n] of [['goal',target],['value',half]]) {
      el(id).setAttribute('cx',x(theta));
      el(id).setAttribute('cy',y(n));
    }
    const result = '目标 '+signed(target)+'\u00a0mT，半差 '+signed(half)+'\u00a0mT。';
    const reason = d === 0
      ? (c === 0 ? '当前没有外部干扰，两条曲线重合。' : '两点受到相同干扰，做差后两条曲线重合。')
      : '干扰差为 '+signed(d,1)+'\u00a0mT，结果留下 '+signed(error)+'\u00a0mT 误差。';
    bench.querySelector('.result').textContent = result+reason;
  }
  let pulse;
  function setFields(c,d) {
    common.value=c;
    uneven.value=d;
    render();
    if (!reduced.matches && el('error').animate) {
      pulse?.cancel();
      pulse=el('error').animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],
        {duration:270,easing:'ease-out'});
    }
  }
  controls.forEach(input=>input.addEventListener('input',render));
  for(const button of presets)button.addEventListener('click',()=>setFields(...button.dataset.fields.split(',')));
  el('restart').addEventListener('click',()=>{angle.value=30;setFields(3,0)});

  // 导出的逗号分隔表采用带 BOM 的 UTF-8，浮点数保留六位。剔除 360°，避免重复起点。
  el('download').addEventListener('click',()=>{
    const c = common.valueAsNumber, d = uneven.valueAsNumber;
    const lines = ['轴角_deg,共同干扰_mT,干扰差_mT,目标_mT,A点_mT,B点_mT,半差_mT,误差_mT'];
    for(let theta=0;theta<360;theta++){
      const {target,a,b,half,error}=sample(theta,c,d);
      const values=[c,d,target,a,b,half,error].map(n=> (Math.abs(n)<.0000005 ? 0 : n).toFixed(6));
      lines.push([theta,...values].join(','));
    }
    const csv=new Blob(['\uFEFF',lines.join('\r\n'),'\r\n'],{type:'text/csv;charset=utf-8'});
    const link=document.createElement('a');
    link.href=URL.createObjectURL(csv);
    link.download='磁场差分模拟_C'+c+'_D'+d+'.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  });
  render();
  bench.hidden=false;
  window.addEventListener('pageshow',render);

  // 当前段落只改变目录标记，不更改网址、焦点或页面滚动位置。
  const chapters = [...document.querySelectorAll('.chapters a')];
  const sections = chapters.map(link=>el(link.hash.slice(1)));
  let scheduled=false;
  function mark() {
    scheduled=false;
    const atEnd = innerHeight+scrollY >= document.documentElement.scrollHeight-2;
    let current=0;
    sections.forEach((section,i)=>{if(atEnd || section.getBoundingClientRect().top<innerHeight*.26)current=i});
    chapters.forEach((link,i)=>i===current?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
  }
  function schedule() {
    if(!scheduled){scheduled=true;requestAnimationFrame(mark)}
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  mark();
})();
