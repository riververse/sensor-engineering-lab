/* 匀速轴测速诊断。误差模型与界面共用一份计算，避免图形、读数和导出分别取近似值。
   归一化后仍保留偏心，不能用设定的真实角替换校正读数。 */
(() => {
  'use strict';
  const TAU = 2 * Math.PI, count = 720, radiusUm = 10000;

  /** 构造一圈采样。e 为偏心微米数，gain 为 Y 增益偏高的百分数，periods 是每圈
      电周期数，rpm 为每分钟转数。每帧以区间起点标记，最后一帧与下一圈的首帧作差。 */
  function simulate(e, gain, periods, rpm) {
    const scale = 1 + gain / 100;
    const dt = 60 / (rpm * count);
    const frames = Array.from({length:count}, (_,i) => {
      const angle = TAU * i / count;
      const phase = periods * (angle + e / radiusUm * Math.sin(angle));
      const x = Math.cos(phase), y = scale * Math.sin(phase);
      return {t:i*dt, degree:i*360/count, x, y, raw:Math.atan2(y,x), fixed:Math.atan2(y/scale,x)};
    });
    // 范围限定为每圈 1 至 8 个电周期，最大增益偏差 5%，最大偏心比 1%。
    // 端点差始终小于半个电周期，因此这里取有向短弧不会丢失整周。
    function speed(diff) {
      return Math.atan2(Math.sin(diff), Math.cos(diff)) * 60 / (TAU * periods * dt);
    }
    frames.forEach((f,i) => {
      const next = frames[(i+1) % count];
      f.read = speed(next.raw - f.raw);
      f.corrected = speed(next.fixed - f.fixed);
    });
    function span(key) {
      const values = frames.map(f => f[key]);
      return Math.max(...values) - Math.min(...values);
    }
    const peak = Math.max(...frames.map(f => Math.max(Math.abs(f.read-rpm),Math.abs(f.corrected-rpm))));
    return {frames, rpm, dt, peak, before:span('read'), after:span('corrected')};
  }

  /** 保留设置和参考值，让导出的表格可以离线复算首尾帧折返、按转角叠加和频谱。 */
  function csv(data, settings) {
    const [e,g,p] = settings;
    const lines = ['模拟时间_s,机械角_deg,X,Y,原始测速_rpm,增益校正后_rpm,实际转速_rpm,偏心_um,Y增益偏高_pct,每圈电周期数'];
    for(const f of data.frames){
      lines.push([f.t.toFixed(12), f.degree, f.x.toFixed(10), f.y.toFixed(10),
        f.read.toFixed(6), f.corrected.toFixed(6), data.rpm, e,g,p].join(','));
    }
    return lines.join('\r\n');
  }
  if(typeof module !== 'undefined' && module.exports) {
    module.exports = {simulate,csv};
    return;
  }

  const byId = id => document.getElementById('rp-' + id);
  const graph = byId('plot');
  const controls = ['e','g','p','n'].map(byId);
  const units = [' μm','%',' 个',' 转/分'];
  const presets = {offset:[50,0], gain:[0,1], both:[50,1]};
  const buttons = [...document.querySelectorAll('#ripple [data-ripple]')];
  const values = () => controls.map(c=>Number(c.value));
  const amber = '#ae4c19', teal = '#0b675a';
  const number = value => Number(value.toFixed(2));
  let data, index = 0, width, left, right, y;

  /** 横轴为固定一圈，纵轴始终以真实转速为零，两路共享量程。
      只在模型或画布宽度变化后重绘整图，拖曳游标时只改三处位置。 */
  function plot() {
    width = Math.max(220, Math.round(graph.getBoundingClientRect().width));
    left = 42; right = width - 15;
    const step = data.peak < 1 ? .1 : data.peak < 10 ? 1 : 5;
    const range = Math.max(step, Math.ceil(data.peak / step) * step);
    const x = i => left + (right-left)*i/count;
    y = v => 84 - 65 * (v - data.rpm) / range;
    let content = '';
    for (const d of [range,0,-range]) {
      const h = y(data.rpm+d);
      content += '<path d="M'+left+' '+h+'H'+right+'" stroke="'+(d?'#dae1d9':'#8ca69c')+'"/>'+
        '<text x="'+(left-7)+'" y="'+(h+4)+'" text-anchor="end">'+(d>0?'+':'')+number(d)+'</text>';
    }
    for (const angle of [0,90,180,270,360]) {
      const px=x(angle*2);
      content += '<path d="M'+px+' 19V149" stroke="#d5deda" stroke-dasharray="2 4"/>'+
        '<text x="'+px+'" y="169" text-anchor="middle">'+angle+'°</text>';
    }
    for(const key of ['read','corrected']) {
      const line = data.frames.map((f,i)=>x(i).toFixed(2)+','+y(f[key]).toFixed(2));
      line.push(right+','+y(data.frames[0][key]).toFixed(2));
      content += '<polyline points="'+line.join(' ')+'" fill="none" stroke-width="2.3" '+
        (key==='read'?'stroke="'+amber+'"':'stroke="'+teal+'" stroke-dasharray="6 4"')+'/>';
    }
    graph.setAttribute('viewBox','0 0 '+width+' 181');
    graph.innerHTML = content + '<g id="rp-marker"><path d="M0 8V154" stroke="#516a64"/>'+
      '<circle r="5" fill="'+amber+'" stroke="white"/><circle r="3.6" fill="'+teal+'" stroke="white"/></g>';
    inspect(index);
  }

  function inspect(i) {
    index = Math.max(0,Math.min(count-1,Math.round(i)));
    const f = data.frames[index], mark = byId('marker');
    mark.setAttribute('transform','translate('+(left+(right-left)*index/count)+' 0)');
    mark.children[1].setAttribute('cy',y(f.read));
    mark.children[2].setAttribute('cy',y(f.corrected));
    const label = f.degree+'°　原始 '+f.read.toFixed(2)+'，校正后 '+f.corrected.toFixed(2)+' 转/分';
    byId('cursor').textContent = label;
    graph.setAttribute('aria-valuenow',f.degree);
    graph.setAttribute('aria-valuetext',label);
  }
  function update() {
    const params = values(), [e,g,p,n] = params;
    data=simulate(...params);
    controls.forEach((c,i)=>{
      c.labels[0].querySelector('span').textContent=params[i]+units[i];
      c.setAttribute('aria-valuetext',params[i]+units[i]);
    });
    for (const b of buttons) {
      const [ce,cg]=presets[b.dataset.ripple];
      b.setAttribute('aria-pressed',ce===e && cg===g);
    }
    const orders = [];
    if(e) orders.push('偏心每圈 1 次（'+n/60+' Hz）');
    if(g) orders.push('幅差主分量每圈 '+2*p+' 次（'+n/60*2*p+' Hz）');
    byId('report').textContent = (orders.join('，') || '没有注入误差，两路读数重合')+
      '。整圈最高与最低转速相差 '+data.before.toFixed(2)+' 转/分，校正后相差 '+data.after.toFixed(2)+' 转/分。';
    plot();
  }
  buttons.forEach(b=>b.onclick=()=>{
    // 只切换故障项。保留读者已设的转速、周期数和游标位置，方便控制变量。
    [controls[0].value,controls[1].value]=presets[b.dataset.ripple];
    update();
  });
  controls.forEach(c=>c.oninput=update);
  graph.onkeydown=event=>{
    const keys={ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index+1,ArrowDown:index-1,
      Home:0,End:count-1,PageUp:index+30,PageDown:index-30};
    if(!Object.hasOwn(keys,event.key))return;
    event.preventDefault();
    inspect(keys[event.key]);
  };
  function follow(event){
    const rect = graph.getBoundingClientRect();
    inspect(((event.clientX-rect.left)*width/rect.width-left)*count/(right-left));
  }
  graph.onpointerdown=event=>{
    if(!event.isPrimary || event.button!==0)return;
    graph.setPointerCapture(event.pointerId);
    follow(event);
  };
  graph.onpointermove=event=>{
    if(graph.hasPointerCapture(event.pointerId))follow(event);
  };
  byId('export').onclick=()=>{
    const link=document.createElement('a');
    const url=URL.createObjectURL(new Blob(['\uFEFF',csv(data,values())],{type:'text/csv;charset=utf-8'}));
    link.href=url;link.download='编码器匀速波动-教学模拟.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  update();
  if(window.ResizeObserver)new ResizeObserver(()=>{
    if(Math.round(graph.getBoundingClientRect().width)!==width)plot();
  }).observe(graph);
  else window.addEventListener('resize',plot);
})();
