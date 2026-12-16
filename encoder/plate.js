/* 可转动的编码器剖视图。整机刻纹只作示意，局部光栅和相位游标用的是同一组
   1024 / 1023 / 992 理想码道。拆解图的层间距离只为阅读，不表示真实码盘结构。 */
(()=>{
  'use strict';
  const {mod,tracks}=window.EncoderModel;
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const copper='#af5422',ink='#153f3a',blue='#426287',teal='#176c5b';
  const colors=[teal,copper,blue];
  const channels=['m','n','s'];
  const fmt=a=>Number(a.toFixed(2))+'°';
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const spare='sensor.disc';
  let current;

  // 内、外圈分别绘制，层间错位只作用于平移组，旋转角和几何投影不随视图而变。
  function band(index){
    const radius=[212,194,176][index],count=[160,159,155][index];
    return `<g class="band band-${index}">
      <g transform="scale(1 .528)">
        <circle r="${radius}" fill="none" stroke="#5a7163" stroke-width="18" transform="translate(0 3)"/>
        <circle r="${radius}" fill="none" stroke="#faf5df" stroke-width="18"/>
        <circle r="${radius}" fill="none" stroke="${colors[index]}" stroke-width="14" stroke-dasharray="${Math.PI*radius/count}" data-turn/>
        <circle r="${radius+9}" fill="none"/><circle r="${radius-9}" fill="none"/>
        <g data-turn><path d="M-5 -${radius+9}h10v18h-10Z" fill="#e06a22" stroke="#fff6d9"/></g>
      </g>
    </g>`;
  }
  function engraving(){
    return `<svg class="rotary-plate" role="img" aria-label="光学编码器示意。可横拖整幅图来转动码盘，点读头看放大光路。" viewBox="0 0 654 398">
      <defs>
        <linearGradient id="steel"><stop stop-color="#678d83"/><stop offset=".18" stop-color="#d3dccb"/><stop offset=".33" stop-color="#faf6e0"/><stop offset=".6" stop-color="#799487"/><stop offset=".86" stop-color="#a4b7a9"/><stop offset="1" stop-color="#31554d"/></linearGradient>
        <linearGradient id="face" x2=".6" y2="1"><stop stop-color="#f6f3df"/><stop offset=".52" stop-color="#d0dfd0"/><stop offset=".86" stop-color="#f9f7e6"/><stop offset="1" stop-color="#c5d5c5"/></linearGradient>
        <linearGradient id="bronze"><stop stop-color="#ac763a"/><stop offset=".28" stop-color="#ffdd9e"/><stop offset=".68" stop-color="#c89051"/><stop offset=".88" stop-color="#ffcf81"/><stop offset="1" stop-color="#855627"/></linearGradient>
        <radialGradient id="under"><stop stop-color="#163c33" stop-opacity=".22"/><stop offset=".76" stop-color="#334f40" stop-opacity=".1"/><stop offset="1" stop-color="#244838" stop-opacity="0"/></radialGradient>
        <pattern id="graph" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="#587266" stroke-width=".6" fill="none" opacity=".18"/><path d="M0 0v2M0 0h2" stroke="#73887a" opacity=".5"/></pattern>

        <radialGradient id="wash"><stop stop-color="#d3e0d5"/><stop offset="1" stop-color="#e4ecdb" stop-opacity="0"/></radialGradient>
        <radialGradient id="gleam"><stop stop-color="#ffef93"/><stop offset="1" stop-color="#ffca55" stop-opacity="0"/></radialGradient>
        <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#e8a347" stop-opacity=".72"/><stop offset="1" stop-color="#eac373" stop-opacity=".2"/></linearGradient>
        <clipPath id="band-window"><rect x="360" y="159" width="270" height="29"/></clipPath>
      </defs>
      <ellipse cx="320" cy="213" rx="330" ry="186" fill="url(#wash)"/>
      <rect x="4" width="646" y="392" fill="url(#graph)" opacity=".75"/>
      <path d="M4 32v-28h28M622 4h28v28M4 366v28h28M622 394h28v-28" fill="none" stroke="#59867a" opacity=".58"/>
      <g class="stack-guide" fill="none" stroke="#61897a" stroke-width="1.5" stroke-dasharray="6 6">
        <path d="M67 85V294M418 85V294M240 5V376"/>
      </g>
      <g transform="translate(310 217)" stroke="${ink}" stroke-width="1.5">
        <g class="plinth">
          <path fill="none" stroke-dasharray="6 6" stroke-opacity=".5" d="M-297 0H325M0-208V171"/>
          <ellipse cy="42" rx="289" ry="131" fill="url(#under)" stroke="none"/>
          <path d="M-231 0v15a231 122 0 0 0 462 0V0" fill="url(#steel)"/>
          <path d="M-231 8a231 122 0 0 0 462 0" fill="none" stroke-width=".85"/>
          <g transform="scale(1 .528)">
            <circle r="231" fill="url(#face)" stroke-width="2.5"/>
            <circle r="226" fill="none"/><circle r="222" fill="#faf8ee"/>
            <circle r="166" fill="url(#face)"/>
            <g id="turn-disc" data-turn>
              ${repeat(60,i=>'<path transform="rotate('+i*6+')" stroke-width="'+(i%5?1.3:3)+'" d="M0-166v'+(i%5?8:16)+'"/>')}
            ${repeat(6,i=>'<g transform="rotate('+i*60+')"><path fill="#6d897e" d="M-42-133Q0-149 42-133L22-98Q0-104-22-98Z"/><path fill="#bccec0" d="M-36-122Q0-135 36-122L22-98Q0-104-22-98Z"/><g transform="translate(62 -108)"><circle r="8" fill="url(#steel)"/><path d="M-4 1L4-1" stroke-width="3"/></g></g>')}
              <path d="M-8-166V-143L0-130L8-143V-166Z" fill="#bd5824" stroke="#ffedca" stroke-width="2"/>
            </g>
            <circle r="91" fill="url(#bronze)" stroke-width="3"/><circle r="85" fill="none"/>
          </g>
        </g>
        ${band(2)}${band(1)}${band(0)}
        <g class="spindle"><path d="M-77 0V-22a77 41 0 0 1 154 0V0a77 41 0 0 1-154 0Z" fill="url(#steel)"/>
        <path d="M-77-7a77 41 0 0 0 154 0" fill="none"/>
        <ellipse cy="-22" rx="77" ry="41" fill="url(#face)"/><ellipse cy="-22" rx="70" ry="37" fill="none"/>
        <path d="M-42-21V-99H42V-21a42 22 0 0 1-84 0" fill="url(#steel)"/>
        <ellipse cy="-99" rx="42" ry="22" fill="url(#face)"/>
        <ellipse cy="-99" rx="33" ry="17" fill="#34564f"/>
        <path d="M-29-92q29-15 58 0Q0-71-29-92" fill="#829b8b"/>
        <path d="M-42-38a42 22 0 0 0 84 0M-42-48a42 22 0 0 0 84 0" fill="none" stroke-width="1"/>
        </g>
        <g transform="translate(144 -69)">
          <g class="opt-head" data-open="light">
            <g class="rays">
              <path d="M-13-64L-29 17L27-9L11-66Z" fill="url(#beam)" stroke="none"/>
              <path d="M0-69V4M9-69L21-6M-9-69L-21 13" stroke="#c46c22" stroke-width="2" fill="none" stroke-dasharray="3 4"/>
              <ellipse class="focal" cy="2" rx="44" ry="17" transform="rotate(-27)" stroke="none" fill="url(#gleam)"/>
              <path d="M-22 13l44-22" stroke="#cf6323" stroke-width="3"/>
            </g>
            <path d="M-28-81l53-25v36l-53 25Z" fill="url(#bronze)"/>
          <path d="M-58-102l57 29 62-29v-12l-119 1Z" fill="#14433d"/>
          <path d="M-58-114l59 29 60-29-59-29Z" fill="#468474"/>
          ${repeat(6,i=>'<path stroke-width="3" stroke="#f7cd7d" d="M'+(-34+i*7)+' '+(-108+i*3.5)+'l21-10"/>')}
          <path fill="#112f2d" d="M-20-123l23 11 21-10-22-11Z"/>

          </g>
        </g>
      </g>
      <g class="prime-key" font-size="21" fill="${ink}" font-weight="600">
        <path fill="none" stroke="${ink}" stroke-width="1.3" d="M178 151L126 80H33M491 48L525 36H626M444 312L488 365H619"/>
        <text x="33" y="68" data-open="split">三条码道</text>
        <text x="526" y="28" data-open="light">读头</text>
        <text x="514" y="355">刻线缩绘</text>
        <circle cx="444" cy="312" r="4" fill="${copper}"/>
        <g data-open="light"><circle cx="454" cy="150" r="26" fill="none" stroke="#b56429" stroke-dasharray="3 6" stroke-width="2"/></g>
        ${[[178,151,'split'],[491,48,'light']].map(([x,y,m])=>`<g transform="translate(${x} ${y})" data-open="${m}">
          <circle r="18" stroke="#fffcf1" stroke-width="2" fill="${copper}"/><path stroke="white" fill="none" stroke-width="2.4" d="M-8 0H8M0 -8V8"/>
          <circle r="30" fill="transparent" class="extra-hit"/></g>`).join('')}
      </g>
      <g class="split-key">
        ${['主码道 M','游标道 N','分段道 S'].map((v,i)=>`<g transform="translate(492 ${73+71*i})" fill="${colors[i]}">
         <path stroke="currentColor" fill="none" d="M${-84-i*14} 10L-28 -10H-8"/>
         <circle cx="${-84-i*14}" cy="10" r="4"/>
         <text font-size="21" font-weight="600">${v}</text>
         <text class="band-phase" font-size="21" font-family="var(--mono)" y="25"></text></g>`).join('')}
        <text x="488" y="338" font-size="18" fill="${ink}">码道分层示意</text>
        <text x="488" y="365" font-size="18" fill="${ink}">实际位于同面</text>
      </g>
      ${lightPath()}
    </svg>`;
  }
  // 两个检测位置间隔四分之一栅距。光栅与光电曲线采用同一相位，
  // 光束强弱是理想基波示意，剖面不用于推算实际器件的衍射或光通量。
  function lightPath(){
    return `<g class="zoom-light">
      <path d="M251 199L357 159M258 213L357 188" stroke="${copper}" fill="none" stroke-width="1.4" stroke-dasharray="4 4"/>
      <circle cx="248" cy="209" r="16" fill="none" stroke="${copper}" stroke-width="2"/>
      <g fill="${ink}" font-size="21">
        <text x="37" y="38">光栅局部放大</text>
        <text x="399" y="45">发光器</text>
        <text x="392" y="345">接收阵列</text>
        <text x="158" y="375">横拖码盘，观察两路明暗变化</text>
      </g>
      <path stroke="${ink}" fill="none" d="M458 40l21 26M457 337l31 -47"/>
      <rect x="457" y="59" width="75" height="25" fill="${ink}" rx="3"/>
      <path d="M473 84H517A22 17 0 0 1 473 84" fill="url(#bronze)" stroke="${copper}"/>
      <path d="M474 93L394 159H592L515 93Z" fill="url(#beam)"/>
      <rect x="360" y="159" width="270" height="29" fill="#f6dfa2"/>
      <g clip-path="url(#band-window)">
        <g class="opt-slits">${repeat(6,i=>`<rect x="${343+80*i}" y="159" width="40" height="29" fill="${ink}"/>`)}</g>
      </g>
      <path d="M360 159H630M360 188H630" stroke="${ink}" fill="none"/>
      <rect x="420" y="271" width="155" height="23" fill="url(#steel)" stroke="${ink}"/>
      ${[483,503].map((x,i)=>`<g fill="${colors[i]}">
        <path class="opt-light" d="M${x-8} 188v66h16v-66Z" fill="#f4a327"/>
        <rect x="${x-8}" y="254" width="16" height="17"/>
        <text x="${x+(i?26:-39)}" y="252" font-weight="600" font-size="23">${i?'Y':'X'}</text>
      </g>`).join('')}
    </g>`;
  }
  function readouts(){
    const curves=[Math.cos,Math.sin].map((fn,i)=>{
      const shape=repeat(171,k=>(k?'L':'M')+(k*2)+' '+(29+21*-fn((k*2-68)*Math.PI/75)).toFixed(2));
      return `<g stroke="${colors[i]}" stroke-width="1.9" fill="none">
        <path d="${shape}"/><circle class="signal-point" r="4.6" fill="${colors[i]}" stroke="var(--bg)"/>
      </g>`;
    }).join('');
    return `<div class="signal-output">
      <div class="scope-label"><span>主刻度 · 两路读数</span><span>格内角度 <b class="electrical"></b></span></div>
      <div class="mini-plot">
        <svg aria-hidden="true" viewBox="0 0 340 58">
          <path d="M0 29H340M68 3V55M143 3V55M218 3V55" stroke="#c4cdbd" stroke-dasharray="3 4" fill="none"/>
          <line class="signal-probe" y1="0" y2="58" stroke="#193b34" stroke-dasharray="3 2"/>${curves}
        </svg>
        <div class="scope-legend"><span>X　<b></b></span><span>Y　<b></b></span></div>
      </div>
    </div>
    <div class="flatten-output">
      <div class="scope-label"><span>每条码道走到了格内哪里</span><span>每圈格数</span></div>
      ${channels.map((name,i)=>`<div class="phase-track" style="--phase-color:${colors[i]}">
        <b>${name.toUpperCase()}</b><span><i></i></span><em>${[1024,1023,992][i]}</em>
      </div>`).join('')}
    </div>`;
  }
  function controls(){
    return `<div class="instrument-controls">
       <div class="view-buttons" role="group" aria-label="码盘观察方式">
         <button data-mode="whole" type="button">整机</button>
         <button data-mode="light" type="button">放大读头</button>
         <button data-mode="split" type="button">分层码道</button>
         <i aria-hidden="true"></i>
       </div>
       <label class="rotate-control"><span>机械角</span><input type="range" min="0" max="359.99" step=".01" value="42" aria-label="转动示意码盘，机械角度"><output aria-live="off"></output></label>
       <button class="make-turn" type="button" aria-label="慢速转动码盘" aria-pressed="false"></button>
    </div>`;
  }
  function recall(){
    try{
      const val=sessionStorage.getItem(spare);
      if(val!==null&&Number.isFinite(+val)&&+val>=0&&+val<360)return +val;
    }catch{}
    return null;
  }
  /** 装配一个独立的码盘。首页切换路由时销毁旧监听，专题把机械角与解算器双向联动。
      每次调用只绑定自己这一张图，避免离屏组件继续驱动动画。 */
  function mount(box){
    if(!box)return;
    current?.destroy();
    const cover=box.closest('.engine-cover');
    const inArticle=document.body.classList.contains('encoder');
    const stored=recall();
    const title=cover.querySelector('.intro-copy'),primary=title.querySelector('.primary');
    const desc=title.querySelector('p'),original=desc.textContent;
    const detail=document.createElement('div');
    detail.className='disc-readout';
    detail.innerHTML=readouts();
    // 两个机械角使用同一个模型。选到同相位时，保留整圈位置和格内位置的对照。
    detail.insertAdjacentHTML('beforeend',`
      <div class="disc-compare">
        <div><button type="button" data-pose="0">起点 0°</button><button type="button" data-pose="90">转到 90°</button></div>
        <p class="disc-proof"></p>
      </div>`);
    cover.append(detail);
    box.innerHTML=engraving()+controls();
    const find=sel=>cover.querySelector(sel),all=sel=>[...cover.querySelectorAll(sel)];
    const slider=find('.rotate-control input'),out=find('.rotate-control output'),plate=find('.rotary-plate');
    const bands=all('[data-turn]'),phaseNumbers=all('.band-phase'),bars=all('.phase-track i');
    const probe=find('.signal-probe'),points=all('.signal-point'),voltages=all('.scope-legend b');
    const slit=find('.opt-slits'),lights=all('.opt-light'),flare=find('.focal'),phaseOut=find('.electrical');
    const toggles=all('.view-buttons button'),spin=find('.make-turn');
    const poses=all('[data-pose]'),proof=find('.disc-proof');
    const abort=new AbortController(),options={signal:abort.signal};
    const enter=!reduced.matches&&stored===null&&!inArticle;
    let mode='whole',copyIn,drag,raf=0,last=0,rotating=false,visible=false,elapsed=0,launch=enter;
    slider.value=stored??(inArticle?+document.getElementById('angle-control').value:42);
    // 用电相位驱动正余弦游标、光栅和放大后的两条光束。
    // 刻线圈数缩绘，数值直接由教学模型给出，不从 SVG 的像素倒推。
    function paint(){
      const angle=+slider.value,r=tracks(angle),t=r.m*2*Math.PI;
      for(const band of bands)band.setAttribute('transform','rotate('+angle+')');
      out.textContent=fmt(angle);
      slider.setAttribute('aria-valuetext',out.textContent);
      phaseOut.textContent=fmt(r.m*360);
      const pose=angle===0||angle===90;
      poses.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pose===angle)));
      const tip=mode==='split' ?
        (pose ? (angle===0?'三条码道都在格子起点。试着转到 90°。':'M 刚走完 256 格，N 走了 255.75 格。只看格内，M 在起点，N 在四分之三处，这样就能与 0° 区分。') :
          'M、N、S 是三圈不同疏密的刻纹。彩条只表示在当前这一格里走了多少，看右边的总格数就能理解为什么它们不同时归零。') :
        (pose ? (angle===0?'起点是 X = 1、Y = 0。现在转到 90°，猜猜它们会不会变。':'一圈有 1024 格，四分之一圈恰好走完 256 格。每格都从 X = 1、Y = 0 开始。点「分层码道」看第二圈刻纹怎样区分两个位置。') :
          '机械角看轴实际转了多少。读头每扫过一格，两路信号 X、Y 就重复一次，格内角度也从 0° 重新开始。');
      if(proof.textContent!==tip)proof.textContent=tip;
      channels.forEach((name,i)=>{
        phaseNumbers[i].textContent=fmt(r[name]*360);
        bars[i].style.transform='scaleX('+r[name]+')';
      });
      slit.setAttribute('transform','translate('+(80*r.m)+' 0)');
      const x=68+r.m*150;
      probe.setAttribute('x1',x);probe.setAttribute('x2',x);
      [Math.cos(t),Math.sin(t)].forEach((v,i)=>{
        points[i].setAttribute('cx',x);points[i].setAttribute('cy',29-21*v);
        voltages[i].textContent=(v<-.0001?'−':'+')+Math.abs(v).toFixed(2);
        lights[i].setAttribute('opacity',.06+.94*(1+v)/2);
      });
      flare.setAttribute('opacity',.68+.30*Math.cos(t));
    }
    function remember(){
      if(!box.isConnected)return;
      try{sessionStorage.setItem(spare,slider.value)}catch{}
    }
    function edit(){
      paint();remember();
      if(inArticle)box.dispatchEvent(new CustomEvent('encoder-angle',{detail:+slider.value}));
    }
    function rotate(run){
      rotating=run;
      spin.setAttribute('aria-pressed',String(run));
      spin.setAttribute('aria-label',run?'停止转动码盘':'慢速转动码盘');
      spin.title=spin.getAttribute('aria-label');
      spin.innerHTML=run?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2V14M11 2V14" stroke="currentColor" stroke-width="3"/></svg>':'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1L14 8L3 15Z" fill="currentColor"/></svg>';
      if(!run){
        launch=false;cancelAnimationFrame(raf);raf=last=0;
      }else start();
    }
    function stop(){if(rotating){rotate(false);edit()}}
    function start(){
      if(visible&&rotating&&!document.hidden&&box.isConnected&&!raf)raf=requestAnimationFrame(tick);
    }
    function tick(now){
      raf=0;
      if(!box.isConnected){destroy();return}
      if(!visible||document.hidden||!rotating){last=0;return}
      const dt=last?Math.min(now-last,80):0;
      // 慢转 0.45°/s 约合 1.28 个主道电周期/秒。用连续时间积分，
      // 避免每帧向 0.01° 取整后，转速随屏幕刷新率改变。
      if(!last)spinAngle=+slider.value;
      last=now;elapsed+=dt;
      spinAngle+=dt*.00045;
      const a=launch?42-2.16*(1-Math.min(1,elapsed/4800)):spinAngle;
      slider.value=mod(Math.round(a*100),36000)/100;
      paint();
      if(launch&&elapsed>=4800){stop();remember();return}
      start();
    }
    let spinAngle;
    function setMode(value,initial=false){
      if(!initial&&mode!==value&&!reduced.matches&&desc.animate){
        copyIn?.cancel();
        copyIn=desc.animate([{opacity:.18,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:365,easing:'cubic-bezier(.18,.84,.21,1)'});
      }
      mode=value;
      const index=['whole','light','split'].indexOf(mode);
      cover.dataset.mode=mode;
      cover.classList.remove('opening-disc');
      toggles.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
      plate.setAttribute('aria-label',[
        '光学码盘与读头。可横向拖动转盘，或点加号放大读头、展开码道。',
        '读头的透射光路放大示意。横拖观察间隔四分之一栅距的两个检测位置。',
        '三条码道沿轴向分离，依次标出 M、N、S 电角度。实际码道分布在同一盘面。'
      ][index]);
      desc.textContent=[original,
        '读头像两只眼睛，错开四分之一格看光。两路亮度都先减去中间值，再除以各自的变化幅度，得到 −1 到 1 之间的 X、Y。负号表示比中间值暗。',
        '把盘面上的三圈刻纹分开看，每圈叫一条码道。主道 M 有 1024 格，旁边的 N 少一格。试着在 0° 和 90° 之间切换，看哪一条能分清这两个位置。'
      ][index];
      if(!inArticle){
        primary.innerHTML=['拆解码盘 <span aria-hidden="true">↗</span>','读懂光栅 <span aria-hidden="true">→</span>','放大读头 <span aria-hidden="true">→</span>'][index];
        // 视图属于当前首页的历史项。专题里旋转轴只更新机械角，返回时仍能对照
        // 离开前的放大图或三条码道。直接打开新首页则从整机视图开始。
        if(!initial)try{history.replaceState({...history.state,discMode:mode},'')}catch{}
      }
      if(!initial)paint();
    }
    if(!inArticle)primary.onclick=()=>{
      if(mode==='light'){remember();location.assign('encoder/#optical');return}
      stop();setMode(mode==='whole'?'split':'light');
    };
    toggles.forEach(b=>b.onclick=()=>{stop();setMode(b.dataset.mode)});
    poses.forEach(b=>b.onclick=()=>{stop();slider.value=b.dataset.pose;edit()});
    spin.onclick=()=>{launch=false;rotate(!rotating);edit()};
    slider.onpointerdown=stop;
    slider.oninput=()=>{stop();edit()};
    slider.onchange=()=>{stop();edit()};
    // 指针移动超出阈值才算拖动。读头上的手势可以反向拖回，松手不会误触放大。
    plate.addEventListener('pointerdown',event=>{
      if(drag||!event.isPrimary||event.button!==0)return;
      stop();
      drag={id:event.pointerId,x:event.clientX,angle:+slider.value,width:plate.getBoundingClientRect().width,
        open:event.target.closest('[data-open]')?.dataset.open,moved:false};
      plate.setPointerCapture(event.pointerId);
    });
    plate.addEventListener('pointermove',event=>{
      if(event.pointerId!==drag?.id)return;
      const dx=event.clientX-drag.x;
      if(!drag.moved&&Math.abs(dx)<3)return;
      drag.moved=true;
      // 放大视图横穿整幅图只转两个电周期，便于在触屏上停在一个栅距内。
      const span=mode==='light'?720/1024:360;
      slider.value=mod(Math.round((drag.angle+dx*span/drag.width)*100),36000)/100;
      edit();
    });
    plate.addEventListener('pointerup',event=>{
      if(event.pointerId!==drag?.id)return;
      if(!drag.moved&&drag.open)setMode(drag.open);
      drag=null;remember();
    });
    plate.addEventListener('lostpointercapture',()=>{drag=null});
    cover.addEventListener('click',e=>{
      if(e.target.closest('a')){stop();remember()}
    },options);
    const observer=new IntersectionObserver(list=>{
      visible=list[0].isIntersecting;
      if(!visible){last=0;if(rotating){if(inArticle)stop();else remember()}}
      else start();
    });
    observer.observe(box);
    window.addEventListener('hashchange',()=>{if(!box.isConnected)destroy()},options);
    window.addEventListener('pagehide',()=>{stop();remember()},options);
    // 浏览器从往返缓存复用上一页时，再次采用专题里最后确认的角度。
    window.addEventListener('pageshow',event=>{
      const back=event.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward';
      if(back){
        if(!box.isConnected)return;
        // 往返缓存内可能留着进入专题前的角度。先用新数据提供转场快照，
        // 下一帧再检查原生表单恢复是否写回了旧值，不能让旧值反向覆盖记录。
        if(rotating)rotate(false);
        const latest=recall()??slider.value;
        slider.value=latest;edit();
        requestAnimationFrame(()=>{
          if(!box.isConnected||rotating||slider.value===String(latest))return;
          slider.value=recall()??latest;edit();
        });
      }
    },options);
    reduced.addEventListener('change',()=>{if(reduced.matches)stop()},options);
    document.addEventListener('visibilitychange',()=>{last=0;start()},options);
    function destroy(){observer.disconnect();abort.abort();cancelAnimationFrame(raf)}
    current={destroy};
    const priorMode=!inArticle&&history.state?.discMode;
    setMode(['light','split'].includes(priorMode)?priorMode:'whole',true);
    if(enter){cover.classList.add('opening-disc');slider.value=39.84}
    paint();rotate(enter);
    return {
      set(angle){stop();slider.value=angle;paint();remember()},
      get(){return +slider.value}
    };
  }

  // 仅在首页与专题间接力。记录的只是这次快照的对象，离开时立即清理，
  // 避免浏览器的回退缓存把上次的共享标题带到完全无关的页面。
  const owner=new WeakMap();
  function handoff(event,from,to){
    const transition=event.viewTransition;
    if(!transition)return;
    // 用户快速返回、浏览器撤销页面快照时 ready 可能被拒绝。保留原生导航和焦点。
    transition.ready.catch(()=>{});
    transition.finished.catch(()=>{});
    transition.updateCallbackDone.catch(()=>{});
    if(reduced.matches||!from||!to)return;
    const dest=[from,to].map(url=>new URL(url)).find(u=>/\/encoder\/(?:index\.html)?$/.test(u.pathname));
    if(!dest||![from,to].some(u=>/\/sensor-engineering-lab\/(?:index\.html)?$/.test(new URL(u).pathname)))return;
    // 快速后退时，上一段动画的完成通知可能晚于下一张快照的命名。
    // 只允许最后使用此节点的转场释放它，避免误删刚开始的读数或波形。
    function releaseAfter(node,clear){
      owner.set(node,transition);
      const release=()=>{
        if(owner.get(node)!==transition)return;
        owner.delete(node);
        clear();
      };
      transition.finished.then(release,release);
    }
    const article=document.body.classList.contains('encoder');
    if(!article){
      document.documentElement.dataset.turn='sensor';
      releaseAfter(document.documentElement,()=>{
        if(document.documentElement.dataset.turn==='sensor')delete document.documentElement.dataset.turn;
      });
    }
    const names=dest.hash==='#mns'
      ?[['sensor-angle','.rotate-control output','#angle-value'],['sensor-traces','.disc-readout','#decode-map']]
      :dest.hash==='#optical'
        ?[['sensor-optical','.rotary-plate','[data-kind="optical"]']]
        :[];
    for(const [name,source,target] of names){
      const node=document.querySelector(article?target:source);
      if(!node)continue;
      node.style.viewTransitionName=name;
      releaseAfter(node,()=>{if(node.style.viewTransitionName===name)node.style.viewTransitionName=''});
    }
  }
  window.addEventListener('pageswap',event=>handoff(event,location.href,event.activation?.entry?.url));
  window.addEventListener('pagereveal',event=>handoff(event,window.navigation?.activation?.from?.url,location.href));
  window.EncoderPlate=mount;
  window.encoderDisc=mount(document.querySelector('[data-disc]'));
})();
