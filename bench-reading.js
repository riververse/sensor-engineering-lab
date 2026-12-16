/* 阅读与检索只作用于当前路由渲染出的节点，不改变课程参数或学习记录。 */
(() => {
  'use strict';
  const {cards:guide,topics}=window.SensorGuide;
  const queries = {
    cases: {words:'',maker:'',lesson:'',topic:'',bench:false},
    sources: {words:'',maker:'',lesson:''}
  };
  const opened = new Set();
  // 主路由先在原始页面上还原位置。搜索结果、图版和目录追加后高度会变化，
  // 在最终视图再次定位。只保存本页会话的读数，刷新后不保留搜索历史。
  const positions=new Map();
  let homeQuery='',homeTopic='';
  // 对照选择只属于当前案例。同页往返时保留比较对象，不额外写浏览器存储。
  const comparisons=new Map();
  const briefStages=new Map();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  // 跨会话只保存最近阅读的章节和相对位置，搜索词、型号筛选和测量数据仍只在内存中。
  const readingKey='river.sensor.reading.v1';
  let resume=null,saveCurrent;
  function loadReading(){
    try{return JSON.parse(localStorage.getItem(readingKey));}catch{return null;}
  }
  function updateResume(root){
    root.querySelector('.resume-link')?.remove();
    const saved=loadReading();
    if(!saved||typeof saved.title!=='string')return;
    const a=node('a','继续阅读　'+saved.title+' →','resume-link');
    if(saved.route==='encoder'&&/^[a-z]+$/.test(saved.chapter)){
      a.href='encoder/?resume#'+saved.chapter;
    }else if(/^(case|lesson)\/[\w-]+$|^timing$/.test(saved.route)){
      a.href='#'+saved.route;
      a.addEventListener('click',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.button)resume=saved;});
    }else return;
    root.querySelector('.intro-copy')?.append(a);
  }
  window.addEventListener('pageshow',()=>updateResume(document.querySelector('#main')));
  window.addEventListener('pagehide',()=>saveCurrent?.());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)saveCurrent?.();});
  // 只在同页切换时交接图版镜片。直接访问、刷新、复制链接仍使用普通标题。
  let handoff;
  function reveal(el,from,ms,delay=0){
    if(!el?.animate||reduce.matches)return;
    el.getAnimations().forEach(a=>a.cancel());
    return el.animate([from,{opacity:1,transform:'none'}],{duration:ms,delay,easing:'cubic-bezier(.23,.78,.22,1)',fill:'backwards'});
  }

  /** 记录按钮触发瞬间的实际镜片，动画进行中点击也从当前取景位置出发。 */
  function rememberLens(anchor){
    const lens=document.querySelector('.inspection-lens');
    const box=lens?.querySelector('circle')?.getBoundingClientRect();
    if(!box||!box.width||box.bottom<0||box.top>innerHeight)return;
    const copy=lens.cloneNode(true);
    copy.removeAttribute('transform');
    copy.querySelector('.lens-rim')?.remove();
    // 外框本身会裁剪，去掉对旧页面 clipPath 的依赖。
    copy.querySelector('[clip-path]')?.removeAttribute('clip-path');
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','-75 -75 150 150');
    svg.setAttribute('aria-hidden','true');
    svg.append(copy);
    handoff={box,svg,id:anchor.hash};
  }

  function arrive(article){
    const scene=article.querySelector('.case-scene');
    if(!scene||!handoff||handoff.id!==location.hash)return;
    const {svg,box}=handoff;
    const thumb=node('span','','case-lens');
    thumb.append(svg);
    // 保持文字占位，等镜片越过说明区再露出这一行，避免镜片从文字中穿过。
    const caption=node('span',scene.textContent);
    scene.replaceChildren(thumb,caption);
    const to=thumb.getBoundingClientRect();
    const x=box.x+box.width/2-to.x-to.width/2;
    const y=box.y+box.height/2-to.y-to.height/2;
    reveal(thumb,{transform:'translate('+x+'px,'+y+'px) scale('+box.width/to.width+')'},560);
    reveal(caption,{transform:'translateX(10px)',opacity:0},280,275);
    reveal(article.querySelector('h1'),{transform:'translateY(12px)',opacity:.22},375);
    reveal(article.querySelector('.case-overview'),{transform:'translateY(14px)',opacity:.4},445,85);
  }
  // 地址片段变更会先触发 popstate，之后 hashchange 才重绘页面。
  // 因此在前者读取旧页面的高度与折叠状态，不依赖各脚本注册顺序。
  const positionKey=route=>route.startsWith('scope/')?'scope':route||'home';
  let previous=positionKey(location.hash.slice(1));
  let deviceMove;
  // 首页和案例速览显示同一条器件标记。只记录可见标签，长文中途返回时不把视线拉回页首。
  function captureDevice(from,to){
    const entering=from==='home'&&to.startsWith('case/');
    if(!entering&&!(to==='home'&&from.startsWith('case/')))return;
    const route=entering?to:from;
    const card=[...document.querySelectorAll('.field-example')].find(a=>a.hash==='#'+route);
    const source=entering?card?.querySelector('.device-slip'):document.querySelector('.case-scene .device-slip');
    if(!source)return;
    const box=source.getBoundingClientRect();
    if(box.bottom>0&&box.top<innerHeight)return {box,route,entering};
  }
  // 最终排版和滚动位置确定后再量落点。复用真正的文本节点，快速前进后退不会留下悬浮副本。
  function placeDevice(article){
    const {box,route,entering}=deviceMove;
    const card=[...document.querySelectorAll('.field-example')].find(a=>a.hash==='#'+route);
    const target=(entering?article:card)?.querySelector('.device-slip');
    if(!target)return;
    if(card){
      card.getAnimations().forEach(a=>a.cancel());
      card.focus({preventScroll:true});
    }
    const to=target.getBoundingClientRect();
    if(reduce.matches||to.bottom<=0||to.top>=innerHeight)return;
    reveal(target,{transform:'translate('+(box.x-to.x)+'px,'+(box.y-to.y)+'px)'},405);
    if(entering){
      reveal(target.nextElementSibling,{opacity:.05,transform:'translateX(-9px)'},230,145);
      reveal(article.querySelector('.case-overview'),{opacity:.2,transform:'translateY(16px)'},285,95);
    }else reveal(card.querySelector('h3'),{opacity:.3,transform:'translateY(6px)'},230,95);
  }
  window.addEventListener('popstate',()=>{
    saveCurrent?.();
    const context=document.querySelector('.case-context');
    positions.set(previous,{y:scrollY,contextOpen:!!context?.open});
    const next=positionKey(location.hash.slice(1));
    deviceMove=captureDevice(previous,next);
    previous=next;
  });
  const fold = s => s.normalize('NFKC').toLowerCase();
  const makerName = name => name==='STMicroelectronics'?'ST':name;
  // 型号与现象之间缺少空格时也能组合查找，例如“ADC抖动”和“编码器STM32”。
  const termsFor = s => fold(s).replace(/([a-z0-9])([\u4e00-\u9fff])/g,'$1 $2')
    .replace(/([\u4e00-\u9fff])([a-z0-9])/g,'$1 $2').trim().split(/[\s、,]+/);
  const matches = (text,terms) => terms.every(term=>text.includes(term));
  let cleanup;
  let newLookup=false;

  /** 从原文取文字节点，包括型号中的尖括号等字符，避免误作标记。 */
  function node(tag,caption,style=''){
    const el=document.createElement(tag);
    el.textContent=caption;
    if(style)el.className=style;
    return el;
  }

  /**
   * 首页除第一篇导读外，再展示三种常见问题。输入时显示匹配的案例入口，
   * 提交时将相同条件带到完整索引。新检索不沿用上次的厂商和实验限制。
   */
  function homeSearch(root) {
    updateResume(root);
    const form=node('form','','case-lookup');
    form.setAttribute('role','search');
    form.innerHTML=`<input type="search" aria-label="按现象或型号查案例" autocomplete="off" placeholder="输入现象或型号，如温度漂移">
      <button type="submit">查案例</button>`;
    const input=form.querySelector('input');
    input.value=homeQuery;
    const preview=root.querySelector('.case-preview');
    const featured=['stm32f103-quadrature-filter-order','adi-mux-order-memory','ti-ads131m04-time-identity'];
    const all=Array.from(guide.values());
    const results=node('div','','field-examples');
    const more=node('a','','text-link');
    more.href='#cases';
    const heading=node('h2','按故障找案例');
    more.setAttribute('aria-live','polite');
    const head=node('div','','lookup-head');
    head.append(heading,form,more);
    // 首页只选几个常见入口；完整的八类标签、厂商、实验和证据类型在目录里组合。
    // 点击标签覆盖输入词，输入词也会清空标签，避免带着隐藏条件误判为无结果。
    const shortcuts=node('div','','symptom-shortcuts');
    shortcuts.setAttribute('role','group');
    shortcuts.setAttribute('aria-label','常见工程问题');
    for(const key of ['','drift','jitter','mixed','position']){
      const btn=node('button',key?topics[key]:'精选');
      btn.type='button';
      btn.dataset.topic=key;
      const line=node('i','');
      line.setAttribute('aria-hidden','true');
      btn.append(line);
      btn.addEventListener('click',()=>{
        input.value='';
        homeTopic=key;
        show();
      });
      shortcuts.append(btn);
    }
    preview.replaceChildren(head,shortcuts,results);
    function show(){
      homeQuery=input.value;
      const query=input.value.trim();
      const terms=termsFor(query);
      // 让同一条选中线随故障类型移动。文字搜索没有隐含分类，因此清除旧标记。
      const old=shortcuts.querySelector('[aria-pressed=true]');
      const start=old?.querySelector('i').getBoundingClientRect();
      for(const btn of shortcuts.children){
        const line=btn.querySelector('i');
        line.getAnimations().forEach(a=>a.cancel());
        btn.setAttribute('aria-pressed',String(!query&&btn.dataset.topic===homeTopic));
      }
      const active=shortcuts.querySelector('[aria-pressed=true] i');
      if(start&&active&&!reduce.matches){
        const end=active.getBoundingClientRect();
        if(end.width)reveal(active,{transform:'translateX('+(start.left-end.left)+'px) scaleX('+start.width/end.width+')'},320);
      }
      const hits=query ? all.filter(row=>matches(fold(row.keywords),terms))
        : homeTopic ? all.filter(row=>row.tags.includes(homeTopic)).reverse() : featured.map(id=>guide.get(id));
      more.textContent=(query||homeTopic)&&hits.length?'查看 '+hits.length+' 篇结果 →':'全部 '+all.length+' 篇 →';
      results.replaceChildren();
      if(!hits.length)results.append(node('p','未找到相符的案例。可缩短关键词，或用空格分开型号与现象。'));
      for(const row of hits.slice(0,3)){
        const {item,scene,source,kind}=row;
        const link=node('a','','field-example');
        link.href='#case/'+item.id;
        const [part,...issue]=scene.split(' · ');
        const tag=node('span','','field-part');
        tag.append(node('b',makerName(item.maker)+' / '+part,'device-slip'));
        const title=node('h3',issue.join(' · ')||item.title);
        const arrow=node('span','↗');
        arrow.setAttribute('aria-hidden','true');
        tag.append(arrow);
        link.append(tag,title);
        // 数字与单位作为同一组换行，避免窄屏把单位单独挤到下一行。
        link.append(node('small','看排查过程 →'));
        results.append(link);
      }
    }
    function setQuery(){
      Object.assign(queries.cases,{words:input.value.trim(),maker:'',lesson:'',topic:homeTopic,bench:false});
      newLookup=true;
    }
    form.addEventListener('submit',event=>{
      event.preventDefault();
      setQuery();
      location.hash='cases';
    });
    more.addEventListener('click',()=>{
      if(!results.querySelector('a'))input.value='';
      setQuery();
    });
    results.addEventListener('click',e=>{if(e.target.closest('a'))setQuery();});
    input.addEventListener('input',()=>{homeTopic='';show();});
    show();
    const directions=node('nav','','directions');
    directions.setAttribute('aria-label','选择阅读方向');
    directions.innerHTML=`
      <a href="encoder/#optical"><strong>学读头原理 →</strong><span>光学、磁学与电感怎样读出角度</span></a>
      <a href="#path"><strong>动手做实验 →</strong><span>在采集板上选测点，验证误差</span></a>
      <a href="#cases" data-bench><strong>看厂商方案 →</strong><span>只看有台架结果的工程案例</span></a>`;
    directions.querySelector('[data-bench]').onclick=()=>{
      Object.assign(queries.cases,{words:'',maker:'',lesson:'',topic:'',bench:true});
      newLookup=true;
    };
    preview.after(directions);
  }

  function bindPlate(root){
    root.querySelector('.start-case').addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button||e.defaultPrevented)return;
      Object.assign(queries.cases,{words:'',maker:'',lesson:'',topic:'',bench:false});
      positions.set(e.currentTarget.hash.slice(1),{y:0});
      rememberLens(e.currentTarget);
      newLookup=true;
    });
  }

  /** 目录只展示各篇最有辨识度的工况和出处。完整背景、做法和验收清单在正文中保留。 */
  function caseRow(card,row) {
    const {item,source,scene,kind}=row;
    const marker=card.querySelector('.maker');
    const [part,...issue]=scene.split(' · ');
    marker.textContent=marker.textContent.replace('STMicroelectronics','ST');
    marker.append(node('span',part,'case-device'),node('span',kind,'proof-kind'));
    const body=card.querySelector(':scope > div');
    const address=body.querySelector('h2 a');
    address.textContent=issue.join(' · ')||item.title;
    address.setAttribute('aria-label',scene);
    address.title=item.title;
    body.querySelector('.case-flags').remove();
    const excerpt=body.querySelector('.case-overview');
    excerpt.replaceChildren(node('p',source));
    body.querySelector('.source-link').textContent='看排查过程 →';
  }

  /**
   * 原文已有的速览拆成五项，明确区分厂商或社区给出的事实与本站迁移思路。
   * 保留完整出处、核验日期、正文问题和硬件条件，不从任何纸面例子推断已实测。
   */
  function caseBrief(article) {
    const row=guide.get(location.hash.split('/')[1]);
    if(!row||!row.overview)return;
    const {scene,source,kind,overview}=row;
    const head=article.querySelector('.page-head');
    const brief=article.querySelector('.case-overview');
    const context=node('details','','case-context');
    context.append(node('summary','原问题与资料范围'),head.querySelector('.section-label'),
      head.querySelector('.lede'),head.querySelector('.case-flags'));
    const proof=kind==='社区记录'?'社区观察':kind==='厂商台架'?'厂商验证':'资料依据';
    const facts=node('dl','');
    for(const [caption,value] of [
      ['遇到什么',overview.problem],[proof,source],['怎么排查',overview.method],
      ['关键经验',overview.takeaway],['适用边界',overview.boundary]
    ]) {
      const row=node('div','');
      row.append(node('dt',caption),node('dd',value));
      facts.append(row);
    }
    const headline=node('h2','案例速览');
    const stamp=node('span',kind+' · 本站未实物复现','brief-proof');
    const topline=node('div','','brief-top');
    topline.append(headline,stamp);
    const more=node('div','','brief-actions');
    const reference=article.querySelector('.section');
    const analysis=article.querySelector('.explanation');
    const related=similarCases(article,row);
    for(const [caption,target] of [['详细分析 ↓',analysis],['同类对照 ↓',related],['原始资料 ↓',reference]]) {
      if(!target)continue;
      const go=node('button',caption,'text-link');
      go.type='button';
      go.addEventListener('click',()=>jumpToSection(article,target));
      more.append(go);
    }
    const stages=caseSteps(facts,row.item.id);
    brief.replaceChildren(topline,stages,facts,more);
    const sceneLine=node('p',scene,'case-scene');
    if(!handoff){
      const [part,...issue]=scene.split(' · ');
      sceneLine.replaceChildren(node('b',makerName(row.item.maker)+' / '+part,'device-slip'),
        node('span',issue.join(' · ')||row.item.title));
    }
    head.append(sceneLine);
    const firstRead=window.SensorFirstRead?.cases[row.item.id];
    if(firstRead)head.append(node('p','教学举例　'+firstRead,'sensor-intro'));
    brief.after(context);
    // 入门案例保留原始台架结论，另加一段读者可直接理解的推理和相应的教学演示。
    // 厂商使用的转换器与本站教学模型不同，不能将演示读数当成厂商条件的复现。
    if(row.item.id==='adi-mux-order-memory'){
      const bridge=node('aside','','case-bridge');
      bridge.append(node('strong','为什么每次都读得很稳，却依然偏了？'),
        node('p','想象两路电压一高一低。开关刚切到低电压那一路，电路中的电压还没完全降下来。每轮都在相同的时刻读数，就可能每次都偏高一点。对照固定通道和交替扫描，才能把这一点差别找出来。'));
      const next=node('a','用简化模型观察等待时间的影响 →','text-link');
      next.href='#scope/adc';
      bridge.append(muxComparison(),next);
      brief.after(bridge);
    }
  }

  /**
   * 所有案例共用同一份五项速览，切换时只显示相应行，完整内容仍可一键展开。
   * 每个案例单独保留阅读位置。轨迹跟随当前目标，切换不会替换焦点按钮。
   */
  function caseSteps(facts,id){
    const bar=node('div','','case-steps');
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label','切换案例速览内容');
    const rows=[...facts.children], captions=['现场问题','排查做法','经验边界','全部'];
    const groups=[[0,1],[1,2],[3,4],[0,1,2,3,4]];
    const saved=briefStages.get(id)??0;
    let current=-1;
    function select(i){
      if(i===current)return;
      const before=current;
      current=i;
      briefStages.set(id,i);
      // 现场问题与排查做法共用同一条资料。保留它在屏幕上的位置，再移到新行。
      // 连按时读取动画中的实际坐标，随后清理旧轨迹，避免证据反复消失、重现。
      const evidence=rows[1];
      const shared=before>=0&&groups[before].includes(1)&&groups[i].includes(1);
      const top=shared?evidence.getBoundingClientRect().top:0;
      evidence.getAnimations().forEach(a=>a.cancel());
      const oldHeight=facts.getBoundingClientRect().height;
      facts.getAnimations().forEach(a=>a.cancel());
      bar.style.setProperty('--fact-step',i);
      [...bar.children].forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
      rows.forEach((row,j)=>{
        row.hidden=!groups[i].includes(j);
        if(!row.hidden&&before>=0&&!(shared&&j===1)){
          const dir=i>before?1:-1;
          if(!groups[before].includes(j))reveal(row,{opacity:.18,transform:'translateY('+dir*5+'px)'},185,shared?100:0);
        }
      });
      if(shared){
        const dy=top-evidence.getBoundingClientRect().top;
        if(Math.abs(dy)>1)reveal(evidence,{transform:'translateY('+dy+'px)'},240);
      }
      if(oldHeight&&!reduce.matches&&facts.animate){
        // 先只读一次新高度，后续过渡由浏览器完成，结束后回到自适应排版。
        const next=facts.getBoundingClientRect().height;
        facts.animate([{height:oldHeight+'px'},{height:next+'px'}],{duration:245,easing:'cubic-bezier(.2,.7,.18,1)'});
      }
    }
    captions.forEach((caption,i)=>{
      const b=node('button',caption);
      b.type='button';
      b.dataset.caseStep=i;
      b.onclick=()=>select(i);
      b.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();
        const next=(i+(e.key==='ArrowLeft'?3:1))%4;
        bar.children[next].focus({preventScroll:true});select(next);
      };
      bar.append(b);
    });
    select(saved);
    return bar;
  }

  /**
   * 入门案例第三节的独立单极模型。每轮只记录低路，固定和交替两种
   * 输入都取稳态；动画只移动五个误差标记，数值与结论在选择时立即更新。
   * 不复用原理实验的 ADC 参数，避免将两份教学假设或厂商数据混在一起。
   */
  function muxComparison(){
    const modes=[
      ['固定低路',2,'每次都读 1 V，节点已经稳定。用这组结果做基准。'],
      ['交替扫描',2,'从 3 V 切到 1 V，等 2 μs 就读。五次同样偏高，单看读数的波动会漏掉问题。'],
      ['延长等待',5,'仍在 3 V 和 1 V 之间切换。多等 3 μs 能减小残差，也会占用每路的采样时间。']
    ];
    const panel=node('div','','mux-demo');
    const controls=node('div','','mux-controls');
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','切换低电压通道的采样条件');
    const graph=node('div','','mux-graph');
    graph.setAttribute('aria-hidden','true');
    graph.innerHTML='<div class="mux-axis"><span>+15 mV</span><span>0 mV</span></div>'+
      '<div class="mux-points">'+Array.from({length:5},(_,n)=>'<span><i></i>第 '+(n+1)+' 次</span>').join('')+'</div>';
    const report=node('div','','mux-report');
    report.setAttribute('aria-live','polite');
    report.setAttribute('aria-atomic','true');
    const value=node('strong',''),note=node('p','');
    report.append(node('span','低路相对 1 V 的偏差'),value,note);
    const body=node('div','','mux-body');
    body.append(graph,report);
    function choose(index){
      const [,wait,text]=modes[index];
      // 交替时前一轮的高路也带残差。解两路稳态递推得到低路误差
      // (3 V − 1 V) × a / (1 + a)，图中纵轴固定 0 到 15 mV。
      const a=Math.exp(-wait/.4),error=index===0?0:2000*a/(1+a);
      Array.from(controls.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      controls.style.setProperty('--step',index);
      graph.style.setProperty('--error',error/15*100+'%');
      graph.classList.toggle('is-high',index===1);
      value.textContent=error?'+'+error.toFixed(3)+' mV':'0 mV';
      note.textContent=text;
    }
    modes.forEach(([caption,wait],i)=>{
      const button=node('button',caption);
      button.type='button';
      button.dataset.muxMode=i;
      button.append(node('span',wait+' μs'));
      button.onclick=()=>choose(i);
      controls.append(button);
    });
    panel.append(controls,body,node('small','教学模型 · 只看稳态下的五次低路读数，时间常数为 0.4 μs，未加入噪声。图中数值不代表厂商实测。'));
    choose(1);
    return panel;
  }

  /**
   * 用相同的现象标签筛选参照案例，按「依据、排查、适用边界」逐项横向阅读。
   * 取值完全来自两篇原文，不把某个台架的验证范围套给另一篇。下拉菜单列出
   * 所有匹配项并保留详情入口，切换时只重画比对行，键盘焦点留在原控件。
   */
  function similarCases(article,current) {
    const matches=Array.from(guide.values()).filter(row=>row!==current&&row.tags.includes(current.tags[0]));
    if(!matches.length)return;
    // 优先比较同一主要现象且有更多共同标签的案例，例如编码器连续性与丢计数。
    const score=row=>Number(row.tags[0]===current.tags[0])*10+row.tags.filter(tag=>current.tags.includes(tag)).length;
    const suggested=matches.sort((a,b)=>score(b)-score(a));
    const section=node('section','','similar-cases');
    const label=node('label','选择对照案例');
    const select=node('select','');
    label.htmlFor=select.id='comparison-choice';
    for(const row of suggested)select.add(new Option(row.scene,row.item.id));
    const savedId=comparisons.get(current.item.id);
    if(suggested.some(r=>r.item.id===savedId))select.value=savedId;
    const compare=node('div','','comparison-grid');
    const go=node('a','','comparison-link');
    const actions=node('div','','compare-picker');
    actions.append(label,select,go);
    section.append(node('h2','同类对照 · '+topics[current.tags[0]]),actions,compare);
    function render(){
      const other=guide.get(select.value);
      comparisons.set(current.item.id,other.item.id);
      go.textContent='打开对照案例 →';
      go.href='#case/'+other.item.id;
      const first=!compare.children.length;
      // 每行独立成组。窄屏上下对照时，仍可从每段的器件名称辨认来源。
      const fields=[
        ['现象',r=>r.scene.split(' · ').slice(1).join(' · ')],
        ['依据',r=>r.source],['排查',r=>r.overview.method],['边界',r=>r.overview.boundary]
      ];
      fields.forEach(([term,get],i)=>{
        const line=compare.children[i]||node('div','','compare-pair');
        if(first)line.append(node('h3',term));
        // 左侧参照列保持原位。更换案例只替换右侧数据，标签、依据和边界依次交接。
        for(const row of first?[current,other]:[other]){
          const cell=node('div','');
          const title=(row===current?'本篇':'对照')+' · '+row.scene.split(' · ')[0]+' / '+row.kind;
          cell.append(node('span',title),node('p',get(row)));
          if(first)line.append(cell);
          else{
            line.lastElementChild.replaceWith(cell);
            reveal(cell,{opacity:.2,transform:'translateX(14px)'},360,i*55);
          }
        }
        if(first)compare.append(line);
      });
    }
    select.addEventListener('change',render);
    render();
    article.querySelector('.case-related').before(section);
    return section;
  }

  function jumpToSection(article,section){
    const title=section.querySelector('h2');
    title.tabIndex=-1;
    title.focus({preventScroll:true});
    const height=article.querySelector('.chapter-nav')?.offsetHeight||0;
    positionChapter(section,section.getBoundingClientRect().top+scrollY-height-14);
  }

  // 短跳保留相邻段落的空间关系，跨越整屏直接定位，标题轻微显现以提示落点。
  function positionChapter(section,top){
    const short=Math.abs(scrollY-top)<innerHeight;
    window.scrollTo({top,behavior:short&&!reduce.matches?'smooth':'instant'});
    if(!short)reveal(section.querySelector('h2,h1'),{opacity:.55,transform:'translateY(5px)'},210);
  }
  /**
   * 根据页面所列条目建立本地检索。案例支持现象、台架来源、芯片、关键词和所属实验组合筛选。
   * 检索记录只留在本次页面会话，返回索引时还原可见条目。
   */
  function addSearch(root, route, cases, lessons) {
    const sourcePage=route==='sources';
    // 专题手册进入资料搜索。从厂商目录也能直接回到引用段落。
    if(sourcePage){
      const first=root.querySelector('.resource');
      const refs=[
        ['iC-Haus','iC-MNF 绝对式编码器','M/N/S 三码道游标解算与容差，Rev C2 表 104–106。','https://www.ichaus.de/wp-content/uploads/MNF_datasheet_C2en.pdf#page=65','mns'],
        ['Renishaw','光学编码器问答','模拟正交、数字输出与增量位置的区别。','https://www.renishaw.com/en/optical-encoders-frequently-asked-questions--34674','optical'],
        ['TI','TMAG5170 霍尔传感器','磁编码器两轴增益调整，§8.2.1.1。','https://www.ti.com/lit/ds/symlink/tmag5170.pdf#page=49','magnetic'],
        ['Microchip','LX34070 评估板指南','电感编码器接收信号与解调方式，§2.2。','https://ww1.microchip.com/downloads/en/DeviceDoc/LX34070-User-Guide-50003267.pdf#page=11','inductive'],
        ['Renesas','ZMID520x 电感位置传感器','电感编码器线圈与导电靶片中的涡流，§6.1。','https://www.renesas.com/en/document/dst/zmid520x-datasheet#page=9','inductive']
      ];
      for(const [maker,title,desc,url,chapter] of refs){
        const article=node('article','','resource');
        const body=node('div',''),source=node('a','打开官方资料 ↗','source-link'),read=node('a','回到专题解读 →','source-link');
        source.href=url;source.target='_blank';source.rel='noopener noreferrer';
        read.href='encoder/#'+chapter;
        body.append(node('h2',title),node('p',desc),source,read);
        article.append(node('span',maker,'maker'),body);first.before(article);
      }
    }
    const filter=queries[route];
    const list=root.querySelector('.case-list');
    const cards=Array.from(root.querySelectorAll(sourcePage?':scope > .resource':'.case-card'));
    if(!cards.length) return;
    const rows=cards.map((card,i)=>{
      const item=sourcePage?null:cases[i];
      const maker=makerName(item?.maker||card.querySelector('.maker').textContent.trim());
      const row=item&&guide.get(item.id);
      if(row)caseRow(card,row);
      return {card,maker,words:fold(row?.keywords||card.textContent),lessons:item?.lessons||[],row};
    });
    const form=document.createElement('form');
    form.setAttribute('role','search');
    form.className='catalog-search';
    form.innerHTML=`
      <div class="query-input">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" name="words" aria-label="搜索${sourcePage?'资料':'案例'}" placeholder="${sourcePage?'搜索资料名、型号或关键词':'搜索芯片、故障或关键词'}" autocomplete="off">
      </div>
      <select name="maker" aria-label="筛选厂商"><option value="">全部厂商</option></select>
      ${sourcePage?'':'<select name="lesson" aria-label="筛选相关实验"><option value="">全部实验</option></select>'}
      <button type="reset">重置</button>`;
    const controls=form.elements;
    for(const name of [...new Set(rows.map(row=>row.maker))].sort()){
      controls.maker.add(new Option(name,name));
    }
    if(!sourcePage){
      for(const [id,name] of Object.entries(lessons)) controls.lesson.add(new Option(name,id));
    }
    for (const name of Object.keys(filter)) if(controls[name]) controls[name].value=filter[name];

    const status=document.createElement('p');
    status.className='catalog-status';
    status.setAttribute('role','status');
    const chips=node('div','','case-topics');
    if(list){
      const title=root.querySelector('.page-head');
      title.querySelector('.lede').textContent='先选现象，再看工程师怎样排查。打开案例后，还可以对照另一篇的做法和适用条件。';
      root.querySelector('.goal').remove();
      chips.setAttribute('role','group');
      chips.setAttribute('aria-label','按工程现象筛选');
      for(const [key,name] of Object.entries({'': '全部现象',...topics,bench:'只看厂商台架'})){
        const button=node('button',name);
        button.type='button';
        button.dataset.topic=key;
        button.addEventListener('click',()=>{
          if(key==='bench')filter.bench=!filter.bench;
          else filter.topic=filter.topic===key?'':key;
          update();
        });
        chips.append(button);
      }
      list.before(chips);
    }
    (list||cards[0]).before(form,status);

    // 资料按厂商收起，筛选时只展开有命中的厂商。资料行仍是原节点，可由站内搜索直接检索。
    const groups=[];
    if(sourcePage){
      root.querySelector('.page-head .lede').textContent='查具体手册时，输入器件型号或展开厂商目录。学习原理可直接看编码器专题，定位故障可按现象找案例。';
      const byMaker=new Map();
      for(const row of rows){
        if(!byMaker.has(row.maker)){
          const group=node('details','','source-group');
          const title=node('summary','');
          group.append(title);root.querySelector('.privacy-note').before(group);
          const entry={group,title,maker:row.maker,items:[]};
          groups.push(entry);byMaker.set(row.maker,entry);
        }
        const entry=byMaker.get(row.maker);
        entry.group.append(row.card);entry.items.push(row.card);
      }
    }
    function update() {
      const terms=termsFor(filter.words);
      for(const chip of chips.children) {
        const key=chip.dataset.topic;
        chip.setAttribute('aria-pressed',String(key==='bench'?filter.bench:filter.topic===key));
      }
      let n=0;
      for(const row of rows) {
        row.card.hidden=!!((filter.maker&&row.maker!==filter.maker) ||
            (filter.lesson&&!row.lessons.includes(filter.lesson)) ||
            (filter.topic&&!row.row.tags.includes(filter.topic)) ||
            (filter.bench&&row.row.kind!=='厂商台架') ||
            !matches(row.words,terms));
        if(!row.card.hidden) n++;
      }
      for(const {group,title,maker,items} of groups){
        const count=items.filter(card=>!card.hidden).length;
        group.hidden=!count;group.open=!!(count&&(filter.maker||filter.words.trim()));
        title.textContent=maker+'　'+count+' 份';
      }
      const scope=[topics[filter.topic],filter.bench?'厂商台架':''].filter(Boolean).join(' · ');
      status.textContent=(scope?scope+'　':'')+(n?`显示 ${n} / ${rows.length} ${sourcePage?'条参考资料':'篇工程案例'}`:'没有匹配的结果。试试缩短关键词或重置筛选。');
    }
    function change() {
      const pinned=form.getBoundingClientRect().top<=1;
      for(const name of Object.keys(filter)) if(controls[name]) filter[name]=controls[name].value;
      update();
      // 在长列表下方修改筛选时回到第一条匹配项，防止原滚动位置落到页尾。
      if(pinned){
        const top=status.getBoundingClientRect().top+scrollY-form.offsetHeight;
        window.scrollTo({top,behavior:'instant'});
      }
    }
    form.addEventListener('input',change);
    form.addEventListener('reset',event=>{
      event.preventDefault();
      if(list)Object.assign(filter,{topic:'',bench:false});
      for(const name of Object.keys(filter)) if(controls[name]) controls[name].value='';
      change();
      if(!matchMedia('(pointer: coarse)').matches)controls.words.focus({preventScroll:true});
    });
    form.addEventListener('submit',e=>{e.preventDefault();controls.words.blur();});
    update();
    // 主路由会复原旧列表位置。由首页重开一次检索时，避免把新结果滚出屏幕。
    if(list&&newLookup){
      newLookup=false;
      const top=filter.words||filter.topic ? chips.getBoundingClientRect().top+scrollY-8 : 0;
      window.scrollTo({top,behavior:'instant'});
    }
  }

  /**
   * 章节跳转沿用现有标题，保留 #case、#lesson 等深链接。
   * 下拉选项与页面块一一对应，离开路由后销毁监听，避免旧目录影响新章节。
   */
  function addChapters(root) {
    const head=root.querySelector('.page-head');
    const sections=Array.from(root.querySelectorAll('.lab:not(.timing-lab), .case-overview, .explanation, .timing-route, .case-related, .similar-cases, .lesson-complete, .section'));
    if(!head||!sections.length)return;
    const nav=document.createElement('nav');
    nav.className='chapter-nav';
    nav.setAttribute('aria-label','页内目录');
    nav.innerHTML=`
      <label>
        <svg width="19" height="19" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.6" aria-hidden="true"><path d="M2 4h2m3 0h11M2 10h2m3 0h11M2 16h2m3 0h11"/></svg>
        目录
        <select aria-label="跳至章节"></select>
      </label>
      <button type="button">回到顶部 ↑</button>
      <div class="read-track" aria-hidden="true"></div>`;
    const select=nav.querySelector('select');
    const bar=nav.querySelector('.read-track');
    const placeholder=new Option('跳至章节','');
    placeholder.disabled=true;
    select.add(placeholder);
    sections.forEach((section,i)=>{
      const label=section.querySelector('h2')?.textContent || (section.matches('.lab')?'交互实验':'完成与复习');
      select.add(new Option(`${String(i+1).padStart(2,'0')}　${label}`,String(i)));
    });
    head.after(nav);
    // 使用浏览器原生滚动和焦点。长跳转直接定位，避免经过中间各节时打断选择。
    function jump(el) {
      const target=el.querySelector('h1,h2')||el;
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      positionChapter(el,el===head?0:el.getBoundingClientRect().top+scrollY-nav.offsetHeight-14);
    }
    select.addEventListener('change',()=>jump(sections[Number(select.value)]));
    nav.querySelector('button').addEventListener('click',()=>jump(head));
    let frame=0,timer;
    const route=location.hash.slice(1);
    saveCurrent=()=>{
      if(!root.contains(head))return;
      const point=nav.offsetHeight+16;
      const chapter=sections.findLastIndex(s=>s.getBoundingClientRect().top<=point+2);
      const s=sections[chapter];
      const offset=s?Math.min(1,Math.max(0,(point-s.getBoundingClientRect().top)/s.offsetHeight)):0;
      const title=head.querySelector('h1').textContent.trim();
      try{localStorage.setItem(readingKey,JSON.stringify({route,chapter,title,offset}));}catch{}
    };
    if(resume?.route===route){
      const section=sections[resume.chapter];
      const top=section?section.getBoundingClientRect().top+scrollY-nav.offsetHeight-16+section.offsetHeight*(+resume.offset||0):0;
      positions.delete(positionKey(route));resume=null;
      window.scrollTo({top,behavior:'instant'});
    }
    function paint(){
      frame=0;
      let current=-1;
      const point=nav.offsetHeight+30;
      sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=point) current=i;});
      if(document.activeElement!==select) select.selectedIndex=current+1;
      const end=root.getBoundingClientRect().bottom+scrollY-innerHeight;
      bar.style.transform=`scaleX(${Math.min(1,scrollY/Math.max(1,end))})`;
      clearTimeout(timer);timer=setTimeout(saveCurrent,250);
    }
    const sync=()=>{if(!frame) frame=requestAnimationFrame(paint);};
    select.addEventListener('blur',sync);
    window.addEventListener('scroll',sync,{passive:true});
    window.addEventListener('resize',sync);
    sync();
    cleanup=()=>{
      clearTimeout(timer);saveCurrent=null;
      window.removeEventListener('scroll',sync);
      window.removeEventListener('resize',sync);
      cancelAnimationFrame(frame);
    };
  }

  /* 单独包裹绘图区，窄屏下它可以跟随滚动，不影响数值更新和图例。
     只折叠第 4 篇起的扩展阅读，避免为标记课程而滚过几十篇案例。 */
  function enhanceLesson(root,route) {
    const plot=root.querySelector('.plot-area');
    const screen=document.createElement('div');
    screen.className='plot-screen';
    screen.append(plot.querySelector('.plot-heading'),plot.querySelector('#plot'),plot.querySelector('#legend'));
    plot.prepend(screen);
    const lab=root.querySelector('.lab');
    function syncPresets(){
      lab.querySelectorAll('[data-preset]').forEach(button=>{
        button.setAttribute('aria-pressed',String(button.classList.contains('is-active')));
      });
    }
    lab.addEventListener('click',syncPresets);
    lab.addEventListener('input',syncPresets);
    syncPresets();
    const id=route.split('/')[1];
    const example=window.SensorFirstRead?.lessons[id];
    if(example){
      const intro=root.querySelector('.page-head .lede');
      intro.textContent=example.start;
      const section=node('section','','explanation');
      const reading=node('div','','reading sensor-calc');
      const pre=node('pre','');
      pre.append(node('code',example.code));
      const copy=node('button','复制 Python 代码','sensor-copy');
      copy.type='button';
      copy.onclick=async()=>{
        try{
          await navigator.clipboard.writeText(example.code);
          copy.textContent='已复制';
        }catch{
          window.getSelection()?.selectAllChildren(pre);
          copy.textContent='代码已选中，可手动复制';
        }
      };
      reading.append(node('h2','用 Python 核对一组读数'),node('p',example.question),pre,
        node('output','示例输出\n'+example.result),copy,node('p',example.reason),
        node('p','这是固定条件下的教学算例。可复制到 Python 3 里运行，调节面板只改变上方图表。','sensor-caption'));
      section.append(node('span','跟着算','section-label'),reading);
      root.querySelector('.model-note').before(section);
    }
    if(extras[id])root.querySelector('.goal').after(topicExtras(id));
    const list=root.querySelector('.case-related .road-tags');
    if(!list||list.children.length<=3)return;
    const related=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent=`其他 ${list.children.length - 3} 篇相关案例`;
    const extra=list.cloneNode(false);
    extra.append(...Array.from(list.children).slice(3));
    related.append(summary,extra);
    list.after(related);
    related.open=opened.has(route);
    related.addEventListener('toggle',()=>related.open?opened.add(route):opened.delete(route));
  }

  // 学习状态由原课程按钮维护，原理目录只读取手动标记。禁用本地存储时仍在本页同步。
  let done={};
  try{done={...JSON.parse(localStorage.getItem('sensor-engineering-lab:v1')||'{}')?.done};}catch{}
  const chapters=[
    ['输入与采样','先看信号从探头进入采集电路后，哪些环节会改变读数。',['driver','adc']],
    ['误差与标定','区分参考电压变化、随机波动和固定偏差，判断怎样校准。',['reference','error','calibration']],
    ['排查与验证','当多个原因都能解释同一条波形时，用对照实验逐个排除。',['debug']]
  ];
  const extras={
    driver:[['#scope/driver','波形 · 运放的频率响应']],
    adc:[['#scope/adc','波形 · 采样与保持'],['#timing','进阶 · MCU 三路采样时序']]
  };
  function topicExtras(id){
    const extra=node('nav','','topic-extras');
    extra.setAttribute('aria-label',id==='driver'?'运放驱动的补充演示':'模数转换的补充演示');
    for(const [url,text] of extras[id]){
      const link=node('a',text+' →');
      link.href=url;
      extra.append(link);
    }
    return extra;
  }
  /** 将每个补充示例归入对应实验。课程顺序与“下一站”一致，沿用原本的六个深链接。 */
  function principles(root,lessons) {
    const roadmap=root.querySelector('.roadmap');
    const old=roadmap.lastElementChild;
    root.querySelector('.page-head .lede').textContent='六个实验沿着测量链展开。按顺序学习，或从案例里遇到的环节开始。';
    const progress=node('div','','lesson-progress');
    const ids=Object.keys(lessons);
    const count=ids.filter(k=>done[k]===true).length;
    const meter=node('progress','');
    meter.max=ids.length;
    meter.value=count;
    meter.setAttribute('aria-label','原理实验进度');
    progress.append(node('span','已学 '+count+' / '+ids.length),meter);
    // 所有课程都可单独进入。仅依据用户亲自勾选的进度推荐下一节。
    const nextId=ids.find(id=>done[id]!==true);
    const next=node('a',nextId?(count?'继续学习 · ':'从这里开始 · ')+lessons[nextId]+' →':'从工程案例复习 →');
    next.href=nextId?'#lesson/'+nextId:'#cases';
    progress.append(next);
    root.querySelector('.page-head').append(progress);
    roadmap.replaceChildren();
    let n=0;
    for(const [label,description,ids] of chapters){
      const section=node('section','','principle-section');
      const lead=node('div','');
      lead.append(node('h2',label),node('p',description));
      const rows=node('div','','principle-list');
      for(const id of ids) {
        const row=node('div','','principle-row');
        const a=node('a','','principle-main');
        a.href='#lesson/'+id;
        const copy=node('div','');
        copy.append(node('h3',window.SensorContent[id].title),node('span',lessons[id]));
        a.append(node('i',String(++n).padStart(2,'0')),copy,node('span',done[id]===true?'已学 ✓':'→'));
        row.append(a);
        if(extras[id])row.append(topicExtras(id));
        rows.append(row);
      }
      section.append(lead,rows);
      roadmap.append(section);
    }
    const future=node('details','','path-future');
    future.append(node('summary','后续方向与自学建议'),old.querySelector('p'),root.querySelector('.privacy-note'));
    roadmap.after(future);
  }

  /* 目录与正文使用同一套中文标题。保留案例的器件型号、时序单位和核验日期。 */
  function clarifyHeadings(root,route) {
    const headings={
      path:'原理实验',cases:'工程案例',sources:'参考资料与模型边界',timing:'MCU 三路采样时序'
    };
    if(headings[route]) {
      root.querySelector('h1').textContent=headings[route];
      document.title=headings[route]+' · 传感器工程实验室';
    }
    const lesson=route.startsWith('lesson/');
    const more=lesson||route==='timing'||route.startsWith('scope/');
    if(more) {
      for(const link of document.querySelectorAll('[data-nav]')){
        const active=link.dataset.nav==='path';
        link.classList.toggle('active',active);
        if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
      }
    }
    const back=root.querySelector('.breadcrumb a[href="#home"]');
    if(back){
      back.textContent=more?'← 原理实验':'← 首页';
      if(more)back.href='#path';
    }
    if(lesson){
      const returnLink=root.querySelector('.lesson-complete a');
      if(returnLink){returnLink.href='#path';returnLink.textContent='回到原理实验 ↑';}
      root.querySelector('#complete')?.addEventListener('click',e=>{
        const button=e.currentTarget,id=route.split('/')[1];
        done[id]=button.getAttribute('aria-pressed')==='true';
        // 主程序已同步更新本次进度与提示。读回浏览器记录再描勾，避免临时状态看起来像保存成功。
        // 撤销时主程序会清空按钮内容，未结束的旧动画随之销毁。
        if(!done[id]){button.textContent='我学过这一节了';return;}
        let saved=false;
        try{saved=JSON.parse(localStorage.getItem('sensor-engineering-lab:v1'))?.done?.[id]===true;}catch{}
        if(!saved){button.textContent='本次已标记 · 点击取消';return;}
        button.innerHTML='<svg class="learned-mark" viewBox="0 0 24 24" aria-hidden="true">'+
          '<circle cx="12" cy="12" r="10" pathLength="1"/><path d="M7 12l3.5 3.5 6.5-7" pathLength="1"/></svg>已标记学过 · 点击取消';
      });
    }
    const lab=root.querySelector('.lesson-heading-line');
    if(lab){
      const number=lab.querySelector('.section-label').textContent.slice(0,2);
      root.querySelector('.lab-title').textContent='实验 '+number+' · 预设条件';
      root.querySelector('.controls-heading span')?.remove();
      lab.querySelector('.lesson-meta')?.remove();
    }
    for(const label of root.querySelectorAll('.section-label')){
      if(label.closest('.engineering-case .page-head'))continue;
      const n=label.textContent.match(/^(\d+)\s*\//);
      if(label.closest('.explanation')&&n)label.textContent='第 '+Number(n[1])+' 节';
      else if(label.closest('.timing-route'))label.textContent='STM32F407';
      else if(label.textContent.includes('2026-10-17'))label.textContent='资料核验于 2026-10-17';
      else if(!/[\u4e00-\u9fff]/.test(label.textContent))label.remove();
      else if(label.closest('#timing-lab'))label.textContent='教学推演';
    }
    const related=root.querySelector('.case-related h2');
    if(related)related.textContent=lab?'相关工程案例':'相关实验';
    for(const source of root.querySelectorAll('.timing-article .maker')) source.textContent='原始资料';
  }

  /* 由 defer 保证主程序先注册 hashchange 处理器。这里始终读取已生成的页面，
     即使遇到无效深链接，增强界面也与主程序回退后的内容一致。 */
  function attach() {
    cleanup?.(); cleanup=null;
    const root=document.querySelector('#main');
    const route=location.hash.slice(1);
    const position=resume?.route===route?null:positions.get(positionKey(route));
    const freshLookup=route==='cases'&&newLookup;
    clarifyHeadings(root,route);
    if(root.querySelector('.engine-cover'))homeSearch(root);
    if(root.querySelector('.atlas-plate'))bindPlate(root);
    const article=root.querySelector('.engineering-case');
    if(article)caseBrief(article);
    const lessons={driver:'输入与运放驱动',adc:'ADC 采样与建立',reference:'参考电压与读数',error:'误差与重复性',calibration:'零点与增益标定',debug:'从波形找到问题'};
    if(route==='path')principles(root,lessons);
    if(root.querySelector('.case-list')) {
      addSearch(root,'cases',window.SensorCases,lessons);
      // 随收录案例更新厂商范围，不在旧索引说明中遗漏新厂商。
      const makers=[...new Set(window.SensorCases.map(c=>makerName(c.maker)))];
      const note=root.querySelector('.privacy-note');
      note.textContent=note.textContent.replace(/^本批覆盖 .*? 的 /,`本批覆盖 ${makers.join('、')} 的 `);
    }
    if(route==='sources'){
      addSearch(root,route,[],lessons);
      const note=root.querySelector('.privacy-note');
      note.lastChild.textContent=note.lastChild.textContent.replace('外部字体加载可能连接 Google Fonts，无法访问时自动使用系统字体。','页面使用设备自带字体。');
    }
    if(root.querySelector('.lesson-heading-line')) enhanceLesson(root,route);
    if(root.querySelector('.lesson-heading-line,.engineering-case,.timing-article')) addChapters(root);
    if(position&&!freshLookup) {
      const context=root.querySelector('.case-context');
      if(context&&position.contextOpen)context.open=true;
      window.scrollTo({top:position.y,behavior:'instant'});
    }
    if(article)arrive(article);
    if(deviceMove)placeDevice(article);
    deviceMove=null;
    handoff=null;
  }
  window.addEventListener('hashchange',attach);
  attach();
})();
