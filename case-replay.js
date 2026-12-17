/* 案例开篇的三步图解。上半幅画对象与观察位置，下半幅逐项核算。
 * 所有示意图仅说明原理，器件接线、引脚与时序以各篇原始资料为准。 */
(() => {
  'use strict';
  const make = (tag, text='', cls='') => {
    const el=document.createElement(tag);
    el.textContent=text;
    if(cls)el.className=cls;
    return el;
  };
  const each = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const label = (x,y,text)=>'<text x="'+x+'" y="'+y+'">'+text+'</text>';
  const path = (d, cls='')=>'<path class="'+cls+'" d="'+d+'"/>';
  const chip = (x,name) => '<g transform="translate('+x+' 18)">'+
    '<rect width="83" height="40" rx="4" class="housing"/>'+
    each(6,i=>path('M'+(10+i*13)+' -5v5m0 40v5'))+
    '<circle cx="6" cy="6" r="1.3" fill="currentColor"/>'+label(42,25,name)+'</g>';

  // 采用案例 ID 指定装置，避免把相邻器件的原理或波形套在一起。
  function instrument(id){
    if(id==='ti-tipd120'){
      return '<rect x="23" y="11" width="100" height="52" rx="6" class="housing"/>'+
        label(73,42,'测温仪')+label(196,16,'探头引线')+
        path('M123 25H294M294 55H123')+
        path('M123 25H294M294 55H123','travel')+
        path('M123 40H275V55','compensate amber')+
        '<rect x="285" y="15" width="68" height="50" rx="11" class="housing"/>'+
        path('M285 25H320V29L312 32 328 36 312 40 328 44 312 48 320 51V55H285','amber');
    }
    if(id==='adi-cn0359'){
      return chip(31,'激励源')+path('M114 26H149Q159 26 159 16T169 6H221V55M114 48H169Q179 48 179 38V21H267V55')+
        '<path d="M198 36q12 -5 23 0t23 0t23 0t23 0v31h-92Z" class="pool"/>'+
        path('M198 22V67H290V22M221 32V55M267 32V55')+
        path('M226 47H262','travel')+label(334,50,'液体');
    }
    if(id.includes('thermal-datum')||id.includes('abbe')){
      return path('M21 17H358V36H21ZM21 60H358')+
        each(34,i=>path('M'+(24+i*10)+' 17v'+(i%5===0?14:7)))+
        '<g class="carriage">'+path('M73 10V63M69 58L73 63 77 58','amber')+
        '<rect x="49" y="26" width="48" height="23" rx="4" class="housing"/>'+label(73,43,'读头')+'</g>';
    }
    if(id==='stm32f103-quadrature-filter-order'){
      // 横向每格 1 微秒。改变 A 的等待时间，B 固定在第 2 微秒，直接比较两个边沿。
      return label(26,23,'A')+label(26,51,'B')+
        each(4,i=>path('M'+(99+64*i)+' 5V59','guide')+label(99+64*i,78,i+' µs'))+
        '<svg x="51" y="0" width="293" height="32" overflow="hidden"><g class="edge">'+path('M-195 28H48V8H293','amber')+'</g></svg>'+
        path('M51 55H227V35H344');
    }
    if(id==='st-center-aligned-trigger'){
      return label(26,17,'100')+label(26,53,'30')+path('M53 65L191 10 329 65')+
        path('M53 48.5H329','guide')+
        '<circle cx="94.4" cy="48.5" r="4" class="up-match"/>'+
        '<circle cx="287.6" cy="48.5" r="4" class="down-match"/>'+
        label(94,79,'第 30 拍')+label(288,79,'第 170 拍');
    }
    if(id==='adi-mux-order-memory'){
      return label(30,13,'3 V')+label(30,53,'1 V')+label(30,74,'0 V')+
        path('M62 49H350','guide')+
        each(3,i=>path(['M62 49H350','M62 9H94C113 9 122 47 237 47L350 49','M62 69H94C113 69 122 50 237 50L350 49'][i],'settle settle-'+i))+
        path('M237 24V67','amber')+label(237,15,'读数时刻');
    }
    if(/el5131|eb260f|sincos|el5031/.test(id)){
      return '<g class="rotor"><circle cx="66" cy="37" r="31" class="housing"/>'+
        '<circle cx="66" cy="37" r="23" stroke-dasharray="3 3" stroke-width="9"/>'+
        '<circle cx="66" cy="37" r="8"/>'+path('M74 37H97','amber')+'</g>'+
        path('M86 37H230','travel')+'<rect x="104" y="24" width="64" height="26" rx="3" class="housing"/>'+
        label(136,42,'读头')+chip(231,'位置数据');
    }
    if(/mux|ads1115/.test(id)){
      return label(50,23,'输入 A')+label(50,61,'输入 B')+
        path('M82 18H146M82 56H146M187 37H243')+
        '<g class="contact">'+path('M187 37L146 18','amber')+'</g>'+
        '<circle cx="146" cy="18" r="3"/><circle cx="146" cy="56" r="3"/>'+
        chip(243,'转换器');
    }
    if(/fifo|buffer|dma-wrap|cache|queue|overflow|transaction|coco/.test(id)){
      return label(47,43,'写入')+label(330,43,'读取')+path('M74 38H296','travel')+
        each(5,i=>'<rect class="cell" x="'+(104+i*35)+'" y="19" width="29" height="38" rx="3"/>')+
        '<rect class="scan" x="104" y="19" width="29" height="38" rx="3"/>';
    }
    if(/tim|budget|age|sync|collision|pacing|ptg|postscaler|deadline|overlap|response-identity|sda|ppb-delay/.test(id)){
      return label(46,26,'时序')+label(46,60,'记录')+
        path('M84 30'+each(6,()=> 'h10v-17h19v17h13'))+
        each(6,i=>'<rect class="cell" x="'+(94+i*42)+'" y="45" width="27" height="18" rx="2"/>')+
        '<g class="cursor">'+path('M102 7V68','amber')+'</g>';
    }
    return label(52,42,'输入')+path('M82 38H137M222 38H294','travel')+
      chip(137,'采集板')+label(325,42,'读数');
  }

  function panel(id) {
    const board=make('div','','replay-board');
    // 图形内容均为本文件内的常量。可变的分镜数据始终通过 textContent 写入。
    board.innerHTML='<svg viewBox="0 0 378 86" aria-hidden="true" focusable="false">'+instrument(id)+'</svg>';
    const readouts=make('div','','replay-fields');
    for(let i=0;i<3;i++){
      const display=make('span');
      display.append(make('span'),make('b'));
      readouts.append(display);
    }
    board.append(readouts);
    return board;
  }

  /** 教学模块完成标题和故障图的绘制后调用。一个页面只挂一个分镜。
   * 点击任意帧立即停止连播。换页后清理定时器，不保存播放状态或学习进度。 */
  let cleanup;
  window.SensorReplay = (head,id)=>{
    cleanup?.();
    const scene=window.SensorCaseFrames?.[id];
    if(!scene||head.querySelector('.case-replay'))return;
    const replay=make('figure','','case-replay');
    replay.setAttribute('aria-label',scene.title+'，三步教学示意');
    const board=panel(id),fields=board.querySelector('.replay-fields');
    const body=make('figcaption'),top=make('div','','replay-top');
    const play=make('button','▶ 连播');
    play.type='button';
    top.append(make('span','教学推演 · 假设数据'),play);
    const captions=make('div','','replay-caption'),controls=make('div','','replay-steps');
    captions.setAttribute('aria-live','polite');
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','逐步查看推演');
    let frame=0,timer=null;
    function draw(index){
      frame=index;
      const [,values,focus]=scene.frames[index];
      board.style.setProperty('--frame',index);
      board.dataset.step=index;
      if(id==='ti-sincos-sample-skew-bidirectional')board.style.setProperty('--frame',[1,-1,0][index]);
      if(id==='stm32f103-quadrature-filter-order')board.style.setProperty('--offset',[0,192,64][index]+'px');
      board.style.setProperty('--probe',focus);
      values.forEach((value,i)=>{
        const field=fields.children[i];
        const [name,result]=value.split('\n');
        field.firstElementChild.textContent=result?name:'';
        field.lastElementChild.textContent=result||name;
        field.classList.toggle('illuminated',focus===i);
        controls.children[i].setAttribute('aria-pressed',String(index===i));
        captions.children[i].setAttribute('aria-hidden',String(index!==i));
      });
    }
    function stop(){
      clearTimeout(timer);
      timer=null;
      play.textContent=frame===2?'↻ 重播':'▶ 连播';
    }
    function advance(){
      if(!replay.isConnected || document.hidden){stop();return;}
      draw(frame+1);
      if(frame===2)stop();
      else timer=setTimeout(advance,8000);
    }
    play.addEventListener('click',()=>{
      if(timer!==null){stop();return;}
      if(frame===2)draw(0);
      play.textContent='Ⅱ 暂停';
      timer=setTimeout(advance,8000);
    });
    scene.frames.forEach(([button,,,explanation],i)=>{
      const step=make('button',button);
      step.type='button';
      step.setAttribute('aria-label','第 '+(i+1)+' 步，'+button);
      step.addEventListener('click',()=>{draw(i);stop();});
      controls.append(step);
      captions.append(make('p',explanation));
    });
    body.append(top,make('strong',scene.title),captions,controls);
    replay.append(board,body);
    head.append(replay);
    draw(0);
    cleanup=()=>{
      stop();
      window.removeEventListener('hashchange',cleanup);
      document.removeEventListener('visibilitychange',stop);
      cleanup=null;
    };
    // 导航本身也由 hashchange 触发，延迟挂钩，避免当前事件清掉新页的监听器。
    queueMicrotask(()=>{
      if(cleanup&&replay.isConnected){
        document.addEventListener('visibilitychange',stop);
        window.addEventListener('hashchange',cleanup,{once:true});
      }
    });
  };
})();
