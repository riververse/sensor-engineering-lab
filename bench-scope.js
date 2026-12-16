/* 首页负责案例导览。波形属于驱动与采样实验，保留原模型、暂停按钮和离屏监听。
   与 app.js 同步加载，后者每次渲染完页面后再绑定当前视图。 */
(() => {
'use strict';
const M=window.SensorModels;
const base={resistance:10,load:100,amplitude:0.1};
const f=(n,d)=>n.toFixed(d);
const linePath=(points,X,Y)=>points.map(([x,y],i)=>
  `${i?'L':'M'}${X(x).toFixed(2)},${Y(y).toFixed(2)}`).join('');

/* 试调仅保留在当前标签页内存中。读完案例返回专题时可以继续观察，
   无需重新找回原通道、参数和读数位置，也不将演示值写入课程。 */
const demoState={channel:'driver',driver:75,adc:1,probe:null};
function instrumentContents() {
  return `
    <div class="instrument-top">
      <div class="channels" role="group" aria-label="选择示波器实验">
        <button type="button" data-scope="driver" aria-pressed="true">运放驱动</button>
        <button type="button" data-scope="adc" aria-pressed="false">采样保持</button>
      </div>
      <button type="button" class="end-probe" hidden>退出读数</button>
    </div>
    <div class="scope">
      <div class="trace-key"><span id="signal-legend"></span><span id="reference-legend"></span></div>
      <div id="scope-view" tabindex="0" role="slider" aria-label="波形读数位置" aria-valuemin="0" aria-describedby="probe-tip"></div>
      <div class="scope-readout">
        <span id="probe-tip">在波形上轻点、横拖或用方向键对照读数</span>
        <div class="probe-values" hidden>
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
    <div class="deck">
      <div class="tuning">
        <label for="scope-control"><span id="tune-name"></span><output id="tune-value" for="scope-control"></output></label>
        <input type="range" id="scope-control">
      </div>
      <div class="measurement"><span id="measure-label"></span><output id="measure-value" for="scope-control"></output></div>
    </div>
  `;
}

/* 横轴按周期或微秒显示，纵轴范围与实验里的供电范围一致。
   运放曲线固定显示 3 周期，便于只比较振幅和相位；采样曲线
   在采样截止处增加采样点，平直段取模型给出的保持电压。 */
const Y = v=>183-165*v/3.3;
function scopeModel(channel, value) {
  const isDriver = channel==='driver';
  const a = isDriver
    ? M.driver({...base, frequency:value})
    : M.adc({...M.defaults.adc, acquisition:value});
  const xEnd = isDriver ? 3 : 6;
  const X = t=>42+468*t/xEnd;
  const actual = t=>isDriver
    ? 1.65+a.amp*Math.sin(2*Math.PI*t+a.phase)
    : (t<value?a.vin+(a.initial-a.vin)*Math.exp(-t/a.tauUS):a.voltage);
  const ideal = t=>isDriver
    ? 1.65+base.amplitude*10*Math.sin(2*Math.PI*t)
    : a.vin;
  const volts = isDriver ? 2*a.amp : a.voltage;
  const description = isDriver ? `频率 ${value} kHz，输出峰峰值 ${f(volts,3)} V` : `采样时间 ${value} µs，保持电压 ${f(volts,3)} V`;
  return {actual,ideal,volts,xEnd,X,description,isDriver};
}

// 只在切换实验时重建坐标和固定参考线。拖动参数只更新变化的曲线与读数，
// 避免扫描线跳回起点，触屏拖动时也始终保留同一个指针捕获目标。
function scopeFigure({isDriver,ideal,xEnd,X}) {
  const series=Array.from({length:301},(_,i)=>i*xEnd/300);
  return `<svg viewBox="-18 0 542 216" role="img">
    <defs>
      <pattern id="graticule" x="42" y="18" width="39" height="27.5" patternUnits="userSpaceOnUse">
        <path d="M0 27.5V0H39" fill="none" stroke="#c7d2d7" stroke-width="1.2"/>

      </pattern>
      <clipPath id="trace-mask"><rect x="42" y="18" width="468" height="165"/></clipPath>
    </defs>
    <rect x="42" y="18" width="468" height="165" fill="url(#graticule)" stroke="#b2c2c9"/>
    <path d="M42 100.5H510" stroke="#889ba3" stroke-dasharray="3 3"/>
    <g fill="#45555e" text-anchor="end">
      <text x="34" y="23">3.3</text><text x="34" y="105">1.65</text><text x="34" y="186">0</text>
      <text x="34" y="62">V</text>
      ${[0,1,2,3].map(i=>`<text x="${X(xEnd*i/3)}" y="207" text-anchor="middle">${xEnd*i/3}</text>`).join('')}
      <text x="276" y="207" text-anchor="middle">${isDriver?'周期':'µs'}</text>
    </g>
    <path class="monitor-reference" d="${linePath(series.map(t=>[t,ideal(t)]),X,Y)}" fill="none" stroke="#a55810" stroke-width="2" stroke-dasharray="6 5"/>
    <path class="monitor-trace" fill="none" stroke="#00685d" stroke-width="3"/>
    ${isDriver?'':'<g class="sample-mark"><path d="M0 18V183" stroke="#637b7b" stroke-dasharray="3 3"/><circle r="5" fill="#00685d"/></g>'}
    <g clip-path="url(#trace-mask)"><g class="scan-cursor">
      <path d="M42 18V183" stroke="#70838b" stroke-dasharray="3 4"/>
    </g></g>
    <g class="probe-mark">
      <path d="M0 18V183" stroke="#183b35" stroke-width="1.6"/>
      <circle class="target-v" r="7" fill="#fffef9" stroke="#a55810" stroke-width="2.5"/>
      <circle class="actual-v" r="5" fill="#00685d" stroke="#fffef9" stroke-width="1.5"/>
    </g>
  </svg>`;
}

/** 使用波形的物理横坐标，单位为周期或微秒，按 0.01 量化。
 * touch-action 允许纵向滚动。单指轻点在松手时读数，明确横向拖动才连续取点。
 * 采样时刻与理想曲线都从当前模型取得，调整滑杆后仍保持所选横坐标。 */
function bindProbe(instrument,plot,readModel) {
  const tip=instrument.querySelector('#probe-tip');
  const output=instrument.querySelector('.probe-values');
  const exit=instrument.querySelector('.end-probe');
  const motion=instrument.querySelector('#motion-toggle');
  function paint(t) {
    const {isDriver,xEnd,X,actual,ideal}=readModel();
    const active=t!==null;
    const x=active?Math.round(Math.min(xEnd,Math.max(0,t))*100)/100:0;
    demoState.probe=active?x:null;
    instrument.classList.toggle('probing',active);
    tip.hidden=motion.hidden=active;
    output.hidden=exit.hidden=!active;
    plot.setAttribute('aria-valuemax',xEnd);
    plot.setAttribute('aria-valuenow',x);
    if(!active){
      plot.setAttribute('aria-valuetext','未选取读数，左右方向键开始');
      return;
    }
    const mark=plot.querySelector('.probe-mark');
    mark.setAttribute('transform','translate('+X(x)+' 0)');
    const signal=actual(x),reference=ideal(x);
    mark.querySelector('.actual-v').setAttribute('cy',Y(signal));
    mark.querySelector('.target-v').setAttribute('cy',Y(reference));
    const at=f(x,2)+(isDriver?' 周期':' µs');
    const measured=f(signal,3)+' V',target=f(reference,3)+' V';
    const readings=[at,measured,target];
    readings.forEach((v,i)=>output.children[i].textContent=v);
    plot.setAttribute('aria-valuetext',at+'，'+(isDriver?'输出':'电容')+measured+'，'+(isDriver?'理想':'目标')+target);
  }
  function sample(event) {
    const matrix=plot.querySelector('svg').getScreenCTM();
    if(matrix?.a)paint(((event.clientX-matrix.e)/matrix.a-42)/468*readModel().xEnd);
  }
  let down;
  plot.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0)return;
    down={id:event.pointerId,x:event.clientX,y:event.clientY,drag:event.pointerType==='mouse'};
    plot.setPointerCapture(event.pointerId);
    if(down.drag)sample(event);
  });
  plot.addEventListener('pointermove',event=>{
    if(event.pointerId!==down?.id)return;
    if(!down.drag) {
      const dx=Math.abs(event.clientX-down.x),dy=Math.abs(event.clientY-down.y);
      if(Math.max(dx,dy)<7)return;
      if(dy>=dx){down=null;return;}
      down.drag=true;
    }
    sample(event);
  });
  // 只在已确认的单指横拖中阻止默认行为。避免部分手机在快速拖动结束后，
  // 把紧随其后的点击当成停止滚动的手势，纵向翻页与双指缩放仍由浏览器处理。
  plot.addEventListener('touchmove',event=>{
    if(down?.drag&&event.touches.length===1&&event.cancelable)event.preventDefault();
  },{passive:false});
  plot.addEventListener('pointerup',event=>{
    if(event.pointerId===down?.id){sample(event);down=null;}
  });
  plot.addEventListener('lostpointercapture',event=>{if(event.pointerId===down?.id)down=null;});
  plot.addEventListener('keydown',event=>{
    const end=readModel().xEnd, step=event.shiftKey ? 0.1 : 0.01;
    const x=demoState.probe??0;
    const key=event.key;
    if(['ArrowRight','ArrowUp'].includes(key))paint(x+step);
    else if(['ArrowLeft','ArrowDown'].includes(key))paint(x-step);
    else if(key==='Home')paint(0);
    else if(key==='End')paint(end);
    else if(key==='Escape')paint(null);
    else return;
    event.preventDefault();
  });
  exit.addEventListener('click',()=>{paint(null);plot.focus({preventScroll:true});});
  return ()=>paint(demoState.probe);
}

/* 每次切换通道都重新设定滑杆的量纲和范围，再刷新全部图例和读数。
   页面不可见、滚出视口或系统开启减弱动画时，停止扫描而保留静态波形。 */
function bindScope(instrument,initialChannel) {
  const toggle = instrument.querySelector('#motion-toggle');
  instrument.setAttribute('role','region');
  instrument.setAttribute('aria-label','交互示波器，教学模拟');
  instrument.innerHTML=instrumentContents();
  instrument.querySelector('.instrument-top').append(toggle);
  const control = document.querySelector('#scope-control');

  const plot=instrument.querySelector('#scope-view');
  let model;
  const syncProbe=bindProbe(instrument,plot,()=>model);
  function refresh(newAxes=false) {
    const channel=demoState.channel,value=demoState[channel];
    model=scopeModel(channel,value);
    const {isDriver,volts,actual,xEnd,X,description}=model;
    const text=isDriver?`${value} kHz`:`${f(value,1)} µs`;
    if(newAxes)plot.innerHTML=scopeFigure(model);
    const series=Array.from({length:301},(_,i)=>i*xEnd/300);
    plot.querySelector('svg').setAttribute('aria-label',description);
    plot.querySelector('.monitor-trace').setAttribute('d',linePath(series.map(t=>[t,actual(t)]),X,Y));
    if(!isDriver) {
      const mark=plot.querySelector('.sample-mark');
      mark.setAttribute('transform','translate('+X(value)+' 0)');
      mark.querySelector('circle').setAttribute('cy',Y(volts));
    }
    syncProbe();
    document.querySelector('#measure-value').textContent=`${f(volts,3)} V`;
    document.querySelector('#tune-value').textContent=text;
    control.setAttribute('aria-valuetext',text);
  }
  function select(channel) {
    if(channel!==demoState.channel)demoState.probe=null;
    demoState.channel=channel;
    const isDriver=channel==='driver';
    document.querySelectorAll('[data-scope]').forEach(el=>el.setAttribute('aria-pressed', String(el.dataset.scope===channel)));
    document.querySelector('#tune-name').textContent=isDriver?'信号频率':'采样时间';
    document.querySelector('#measure-label').textContent=isDriver?'输出峰峰值':'保持电压';
    document.querySelector('#signal-legend').textContent=isDriver?'运放输出':'电容电压';
    document.querySelector('#reference-legend').textContent=isDriver?'理想放大 ×10':'目标 2.800 V';
    const cover=instrument.parentElement.querySelector('.cover-copy');
    cover.querySelector('h1').textContent=isDriver?'运放的频率响应':'ADC 采样与保持';
    document.title=cover.querySelector('h1').textContent+' · 传感器工程实验室';
    cover.querySelector('.intro').textContent=isDriver
      ?'低频时放大正常，频率升高后为什么变小了？拖动信号频率，比较输出波形和理想波形的高度与峰值位置。'
      :'换通道时，电容还记着上一次的电压。把采样时间从 0.1 微秒逐渐加长，看保持电压怎样接近目标值。';
    cover.querySelector('.example-spec').textContent=isDriver
      ?'教学模型 · 闭环带宽 100 kHz，理想增益 10 倍'
      :'教学模型 · 源阻抗 47 kΩ，采样电容 10 pF';
    const lesson=document.querySelector('#scope-link');
    lesson.href='#lesson/'+channel;
    lesson.textContent=isDriver?'进入运放驱动实验 →':'进入采样与建立实验 →';
    const example=document.querySelector('#scope-example');
    example.href=isDriver?'#case/adi-cn0359':'#case/adi-mux-order-memory';
    example.textContent=isDriver?'看电导率测量中的前端问题 →':'看换通道后的读数偏差 →';
    Object.assign(control,isDriver?{min:1,max:300,step:1}:{min:0.1,max:5,step:0.1});
    control.value=demoState[channel];
    refresh(true);
  }
  select(initialChannel);
  instrument.querySelectorAll('[data-scope]').forEach(el=>el.addEventListener('click',()=>{
    if(el.dataset.scope===demoState.channel)return;
    select(el.dataset.scope);
    // 切换量纲时保留视口和焦点，复制当前地址也能直接打开相应的波形。
    history.replaceState(history.state,'','#scope/'+demoState.channel);
  }));
  control.addEventListener('input',()=>{demoState[demoState.channel]=Number(control.value);refresh();});
}

// 本页的三个测点直接取自 sampling-plate.svg 的图号引线端点。
// 保留读者上次选中的位置，浏览器返回时不重新播放开场，也不改变课程进度。
const checks=[
  {x:186,y:240,id:'ti-tipd120',problem:'同一支探头，换条引线就不准了？',hint:'对调激励电流，分清引线和电路的影响。'},
  {x:420.65,y:126.63,id:'adi-mux-order-memory',problem:'单路很稳，换通道后读数却偏了？',hint:'比较固定和轮询采样，找出上一路的影响。'},
  {x:556.82,y:173.18,id:'st-an4073',problem:'输入电压没变，转换结果还在抖？',hint:'比较不同配置，看看读数分散了多少。'}
];
let inspected=1, firstPlate=true;

/**
 * 让图版、案例入口和原理实验共享一个测点。只改变镜片里原插图的取景位置，
 * 底图与引线始终不动。重新选择时从当前镜片的中心、倍率继续，旧帧不再写入。
 * 每个位置是不同的工程案例，连线仅表示在板上移动视线，不模拟实际电流。
 */
function inspectBoard(plate,entries){
  const lens=plate.querySelector('.inspection-lens');
  const detail=lens.querySelector('image');
  const ring=lens.querySelector('.lens-rim');
  const question=plate.querySelector('.inspection-question');
  const hint=plate.querySelector('.inspection-hint');
  const launch=plate.querySelector('.start-case');
  const lesson=plate.querySelector('.inspection-lesson');
  const controls=[...plate.querySelectorAll('[data-measure]')];
  const buttons=controls.filter(b=>b.closest('figcaption'));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  let pose={...checks[inspected],zoom:1,radius:0};
  function draw(state){
    pose=state;
    const {x,y,zoom,radius}=state;
    lens.setAttribute('transform','translate('+x+' '+y+') scale('+radius+')');
    // 反向补偿镜片半径，避免边框伸缩时把器件中心拉离测点。
    detail.setAttribute('transform','scale('+zoom/Math.max(radius,.02)+') translate('+(-x)+' '+(-y)+')');
  }
  function choose(i,initial=false){
    const item=checks[i],row=window.SensorGuide?.cards.get(item.id);
    const before=inspected;
    inspected=i;
    question.textContent=item.problem;
    hint.textContent=item.hint;
    launch.href='#case/'+item.id;
    launch.firstChild.nodeValue='看 '+(row?.item.maker==='STMicroelectronics'?'ST':row?.item.maker||'厂商')+' 的排查过程 ';
    lesson.href='#lesson/'+entries[i][2];
    lesson.textContent=entries[i][1]+'实验 ↗';
    controls.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.measure===i)));
    const stop={x:item.x,y:item.y,zoom:1.82,radius:1};
    cancelAnimationFrame(frame);
    if(reduce.matches||(initial&&!firstPlate)){draw(stop);return}
    // 视线先移动，镜片途中略收小，抵达前才让放大倍率重新升高。
    const start=performance.now(),from=pose,ms=initial?780:565;
    function tick(now){
      if(!plate.isConnected||document.hidden||reduce.matches){draw(stop);return}
      const t=Math.min(1,Math.max(0,(now-start)/ms)),k=t*t*(3-2*t),bend=Math.sin(k*Math.PI);
      draw({
        x:from.x+(stop.x-from.x)*k,
        y:from.y+(stop.y-from.y)*k-22*bend,
        radius:initial?1-(1-t)**3:from.radius+(1-from.radius)*k-.22*bend,
        zoom:from.zoom+(stop.zoom-from.zoom)*k-(initial?0:.48*bend)
      });
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    if(!initial&&question.animate){
      [question,hint].forEach((el,n)=>{
        el.getAnimations().forEach(a=>a.cancel());
        el.animate([{opacity:.2,transform:'translateX('+(i>before?16:-16)+'px)'},{opacity:1,transform:'none'}],
          {duration:355,delay:65+n*68,easing:'cubic-bezier(.2,.73,.22,1)',fill:'backwards'});
      });
    }
    if(ring.animate){
      ring.getAnimations().forEach(a=>a.cancel());
      ring.animate([{opacity:0,transform:'scale(.86)'},{opacity:.85,transform:'scale(1)'},{opacity:0,transform:'scale(1.25)'}],
        {duration:430,delay:ms*.58,easing:'ease-out'});
    }
  }
  controls.forEach(b=>{
    b.onclick=()=>{
      if(b.classList.contains('plate-point')&&+b.dataset.measure===inspected){
        plate.querySelector('.plate-enlarge').click();
      }else choose(+b.dataset.measure);
    };
    b.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const n=(+b.dataset.measure+(e.key==='ArrowLeft'?2:1))%3;
      buttons[n].focus({preventScroll:true});choose(n);
    };
  });
  choose(inspected,true);firstPlate=false;
}

/* 题头是一张原创采集板图版，图号对应探头、前端和转换三个阅读入口。
   放大时沿用原始 SVG；关闭原生对话框后焦点回到触发按钮。 */
function createPlate(root) {
  const plate=document.createElement('section');
  plate.className='atlas-plate';
  const entries=[
    ['01','测量探头','debug','探头和接地方式也会改变观测结果。先检查测量方法，再分析故障。'],
    ['02','运放驱动','driver','信号源、输入负载和运放带宽共同决定送到采样端的波形。'],
    ['03','模数转换','adc','采样电容需要充电时间。采样过早，保持的电压就可能偏离输入。']
  ];
  const figure='<img src="sampling-plate.svg" width="780" height="356" alt="测量探头与采集板的等轴测插画，依次标注探头、运放和模数转换器">';
  plate.innerHTML=`
    <div class="plate-copy">
      <h2>在采集板上找测点</h2>
      <p aria-live="polite" aria-atomic="true"><strong class="inspection-question"></strong><span class="inspection-hint"></span></p>
      <div class="inspection-actions">
        <a class="start-case" href="#case/adi-mux-order-memory">看排查过程 <span aria-hidden="true">→</span></a>
        <a class="inspection-lesson" href="#lesson/driver">运放驱动实验 ↗</a>
      </div>
    </div>
    <figure>
      <div class="plate-view">
      <button class="plate-enlarge" aria-label="放大查看采集板示意图" aria-haspopup="dialog" type="button">${figure}
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6 10h8M10 6v8"/></svg>
      </button>
      <svg class="inspection" aria-hidden="true" viewBox="0 0 780 356">
        <defs><clipPath id="inspection-circle"><circle r="74"/></clipPath></defs>
        <g class="inspection-lens" transform="scale(0)">
          <circle r="77" fill="var(--bg)" stroke="#183b35" stroke-width="2"/>
          <g clip-path="url(#inspection-circle)"><image href="sampling-plate.svg" width="780" height="356"/></g>
          <circle r="72" fill="none" stroke="#a25114" stroke-width="1.6"/>
          <circle class="lens-rim" r="80" fill="none" stroke="#a25114" opacity="0" stroke-width="2"/>
        </g>
      </svg>
      ${checks.map(({x,y},i)=>`<button type="button" class="plate-point" data-measure="${i}" style="left:${100*x/780}%;top:${100*y/356}%" aria-label="查看${entries[i][1]}案例"></button>`).join('')}
      </div>
      <figcaption role="group" aria-label="按测点切换工程案例">${entries.map(([number,name],i)=>`<button type="button" data-measure="${i}"><i>${number}</i>${name}</button>`).join('')}</figcaption>
    </figure>
    <dialog aria-labelledby="plate-title">
      <div class="plate-heading"><h2 id="plate-title">测量探头与采集板</h2><button type="button" aria-label="关闭示意图">关闭 ×</button></div>
      <div class="plate-scroll" tabindex="0" aria-label="放大图，可左右滑动或使用方向键查看">${figure}</div>
      <div class="pan-hint">左右滑动查看图中细节</div>
      <div class="plate-guide">${entries.map(([number,name,id,description])=>`<div><a href="#lesson/${id}"><i>${number}</i>${name} →</a><p>${description}</p></div>`).join('')}</div>
      <p class="plate-note">教学示意图，仅说明测量链的组成。元件位置与印制线条不代表实际电路。</p>
    </dialog>`;
  const dialog=plate.querySelector('dialog');
  const thumb=plate.querySelector('.plate-enlarge img');
  const zoom=dialog.querySelector('.plate-scroll');
  const image=zoom.querySelector('img');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let motion,closing=false;
  /**
   * 放大和回位都以同一测点为锚。先设置横向取景和对话框真实尺寸，再反推起始位置。
   * 手动平移后关闭会重新测量，途中按 Esc 则从当前比例倒放，避免闪回大图。
   */
  function transition(opening){
    if(!opening&&closing)return;
    closing=!opening;
    const finish=()=>{
      motion=null;
      if(closing){dialog.close();closing=false;}
    };
    if(reduce.matches||!dialog.animate||document.hidden){motion?.cancel();finish();return;}
    if(!opening&&motion?.playState==='running'){motion.reverse();return;}
    const small=thumb.getBoundingClientRect(),large=image.getBoundingClientRect();
    if(!small.width||!large.width||small.bottom<=0||small.top>=innerHeight){finish();return;}
    const frame=dialog.getBoundingClientRect(),scale=small.width/large.width;
    const dx=small.left-frame.left-(large.left-frame.left)*scale;
    const dy=small.top-frame.top-(large.top-frame.top)*scale;
    const start={transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:.25};
    const end={transform:'none',opacity:1};
    motion=dialog.animate(opening?[start,end]:[end,start],{
      duration:opening?285:205,easing:opening?'cubic-bezier(.2,.74,.24,1)':'ease-in'
    });
    motion.onfinish=finish;
  }
  plate.querySelector('.plate-enlarge').addEventListener('click',()=>{
    if(dialog.open)return;
    dialog.showModal();
    dialog.scrollTop=0;
    const selected=checks[inspected];
    zoom.scrollLeft=image.offsetWidth*selected.x/780-zoom.clientWidth/2;
    dialog.querySelectorAll('.plate-guide a').forEach((link,i)=>{
      if(i===inspected)link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    transition(true);
  });
  dialog.querySelector('button').addEventListener('click',()=>transition(false));
  dialog.addEventListener('cancel',event=>{event.preventDefault();transition(false);});
  // 只在按下和松开都落在遮罩时关闭，避免拖动图片越界误关。
  function outside(event) {
    const bounds=dialog.getBoundingClientRect();
    return event.clientX<bounds.left||event.clientX>bounds.right||
      event.clientY<bounds.top||event.clientY>bounds.bottom;
  }
  let onBackdrop=false;
  dialog.addEventListener('pointerdown',event=>{onBackdrop=outside(event);});
  dialog.addEventListener('click',event=>{
    if(event.target.closest('a')){motion?.cancel();motion=null;closing=false;dialog.close();}
    else if(onBackdrop&&outside(event))transition(false);
    onBackdrop=false;
  });
  root.querySelector('.page-head').after(plate);
  inspectBoard(plate,entries);
}

/* 主程序负责计算、课程与记录。这里将预先生成的示波器单独挂在两个原理专题，
   不在首页保留隐藏实验或额外入口。只替换题头和内容，暂停、离屏监听不变。 */
function render(event){
  const root=document.querySelector('#main');
  const route=location.hash.slice(1);
  if(route==='path'){createPlate(root);return;}
  const instrument=root.querySelector('#hero-instrument');
  if(!instrument)return;
  const channel=route.match(/^scope\/(driver|adc)$/)?.[1];
  if(channel) {
    const demo=document.createElement('section');
    demo.className='scope-topic';
    demo.innerHTML=`
      <div class="cover-copy">
        <div class="breadcrumb"><a href="#path">← 原理实验</a><span>/</span><span>波形演示</span></div>
        <h1 tabindex="-1"></h1>
        <p class="intro"></p>
        <p class="example-spec"></p>
        <div class="continuation"><a class="text-link" id="scope-link"></a><a id="scope-example"></a></div>
      </div>`;
    demo.append(instrument);
    root.replaceChildren(demo);
    bindScope(instrument,channel);
  }else{
    const preview=root.querySelector('.case-preview');
    root.replaceChildren(preview);
    const intro=document.createElement('section');
    intro.className='engine-cover';
    intro.innerHTML=`
      <div class="intro-copy">
        <span class="eyeline">位置测量　 /　 光学读头</span>
        <h1 tabindex="-1">编码器工程</h1>
        <p>电机断电后被拧了四分之一圈，重新开机，怎样知道轴停在哪儿？编码器用随轴转动的刻度盘和固定的读头测角度。试试下方的 0° 和 90°，两路读数竟然一样。</p>
        <div class="intro-actions"><button type="button" class="primary">拆解码盘 <span aria-hidden="true">↗</span></button><a class="text-link" href="encoder/#mns">三码道解算 ↗</a><a class="text-link" href="encoder/#ripple">匀速波动 ↗</a></div>
      </div>
      <figure data-disc></figure>`;
    root.prepend(intro);
    window.EncoderPlate(intro.querySelector('figure'));
  }
  if(event&&document.activeElement===document.body)root.querySelector('h1').focus({preventScroll:true});
}
window.addEventListener('hashchange',render);
render();
})();
