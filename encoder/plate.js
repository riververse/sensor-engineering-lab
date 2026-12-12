/* 首页和专题共用同一张机械图。动态部件单独旋转，读头、光束和标注钉在原处。
   刻纹为印刷效果缩绘，三条轨道支撑视觉解释，解算采用 model.js 的数字。 */
(()=>{
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const copper='#ad5e29',ink='#153f3a';
  function engraving(){
    const ring=(r,n,color,w)=>'<circle r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+Math.PI*r/n+'"/>';
    return `<svg class="rotary-plate" role="img" aria-label="光学码盘的结构示意。上方读头照亮三圈同心刻线，转轴带着码盘一起旋转。" viewBox="0 0 654 398">
      <defs>
        <linearGradient id="steel"><stop stop-color="#678d83"/><stop offset=".18" stop-color="#d3dccb"/><stop offset=".33" stop-color="#faf6e0"/><stop offset=".6" stop-color="#799487"/><stop offset=".86" stop-color="#a4b7a9"/><stop offset="1" stop-color="#31554d"/></linearGradient>
        <linearGradient id="face" x2=".6" y2="1"><stop stop-color="#f6f3df"/><stop offset=".52" stop-color="#d0dfd0"/><stop offset=".86" stop-color="#f9f7e6"/><stop offset="1" stop-color="#c5d5c5"/></linearGradient>
        <linearGradient id="bronze"><stop stop-color="#ac763a"/><stop offset=".28" stop-color="#ffdd9e"/><stop offset=".68" stop-color="#c89051"/><stop offset=".88" stop-color="#ffcf81"/><stop offset="1" stop-color="#855627"/></linearGradient>
        <radialGradient id="under"><stop stop-color="#163c33" stop-opacity=".22"/><stop offset=".76" stop-color="#334f40" stop-opacity=".1"/><stop offset="1" stop-color="#244838" stop-opacity="0"/></radialGradient>
        <pattern id="graph" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="#587266" stroke-width=".6" fill="none" opacity=".18"/><path d="M0 0v2M0 0h2" stroke="#73887a" opacity=".5"/></pattern>
      </defs>
      <rect x="4" width="646" y="392" fill="url(#graph)"/>
      <g transform="translate(310 217)" stroke="${ink}" stroke-width="1.5">
        <path fill="none" stroke-dasharray="6 6" stroke-opacity=".5" d="M-297 0H325M0-208V171"/>
        <ellipse cy="42" rx="289" ry="131" fill="url(#under)" stroke="none"/>
        <path d="M-231 0v15a231 122 0 0 0 462 0V0" fill="url(#steel)"/>
        <path d="M-231 8a231 122 0 0 0 462 0" fill="none" stroke-width=".85"/>
        <g transform="scale(1 .528)">
          <circle r="231" fill="url(#face)" stroke-width="2.5"/>
          <circle r="226" fill="none"/><circle r="222" fill="#faf8ee"/>
          <g id="turn-disc">
            ${ring(212,180,ink,13)}${ring(194,176,copper,15)}${ring(176,145,ink,12)}
            <circle r="204" fill="none"/><circle r="184" fill="none"/><circle r="166" fill="url(#face)"/>
            ${repeat(60,i=>'<path transform="rotate('+i*6+')" stroke-width="'+(i%5?1.3:3)+'" d="M0-166v'+(i%5?8:16)+'"/>')}
            ${repeat(6,i=>'<g transform="rotate('+i*60+')"><path fill="#6d897e" d="M-42-133Q0-149 42-133L22-98Q0-104-22-98Z"/><path fill="#bccec0" d="M-36-122Q0-135 36-122L22-98Q0-104-22-98Z"/><g transform="translate(62 -108)"><circle r="8" fill="url(#steel)"/><path d="M-4 1L4-1" stroke-width="3"/></g></g>')}
            <path d="M-8-224V-143L0-130L8-143V-224Z" fill="#bd5824" stroke="#ffedca" stroke-width="2"/>
          </g>
          <circle r="91" fill="url(#bronze)" stroke-width="3"/><circle r="85" fill="none"/>
        </g>
        <path d="M-77 0V-22a77 41 0 0 1 154 0V0a77 41 0 0 1-154 0Z" fill="url(#steel)"/>
        <path d="M-77-7a77 41 0 0 0 154 0" fill="none"/>
        <ellipse cy="-22" rx="77" ry="41" fill="url(#face)"/><ellipse cy="-22" rx="70" ry="37" fill="none"/>
        <path d="M-42-21V-99H42V-21a42 22 0 0 1-84 0" fill="url(#steel)"/>
        <ellipse cy="-99" rx="42" ry="22" fill="url(#face)"/>
        <ellipse cy="-99" rx="33" ry="17" fill="#34564f"/>
        <path d="M-29-92q29-15 58 0Q0-71-29-92" fill="#829b8b"/>
        <path d="M-42-38a42 22 0 0 0 84 0M-42-48a42 22 0 0 0 84 0" fill="none" stroke-width="1"/>
        <g transform="translate(144 -69)">
          <path d="M-13-64L-29 17L27-9L11-66Z" fill="#e88630" fill-opacity=".27" stroke="none"/>
          <path d="M0-69V4M9-69L21-6M-9-69L-21 13" stroke="#c46c22" stroke-width="2" fill="none" stroke-dasharray="3 4"/>
          <path d="M-28-81l53-25v36l-53 25Z" fill="url(#bronze)"/>
          <path d="M-58-102l57 29 62-29v-12l-119 1Z" fill="#14433d"/>
          <path d="M-58-114l59 29 60-29-59-29Z" fill="#468474"/>
          ${repeat(6,i=>'<path stroke-width="3" stroke="#f7cd7d" d="M'+(-34+i*7)+' '+(-108+i*3.5)+'l21-10"/>')}
          <path fill="#112f2d" d="M-20-123l23 11 21-10-22-11Z"/>
        </g>
      </g>
      <g font-size="18" fill="${ink}" font-weight="600">
        <path fill="none" stroke="${ink}" stroke-width="1.3" d="M178 151L126 80H33M491 48L525 30H629M444 312L488 370H619"/>
        <text x="33" y="69">三条码道</text><text x="543" y="23">读数头</text><text x="511" y="362">旋转码盘</text>
        <g fill="${copper}"><circle cx="178" cy="151" r="4"/><circle cx="491" cy="48" r="4"/><circle cx="444" cy="312" r="4"/></g>
      </g>
    </svg>`;
  }
  /** 渲染前先写入角度，避免从专题返回时标线跳回默认朝向。 */
  function mount(box){
    if(!box)return;
    box.innerHTML=engraving()+'<label class="rotate-control"><span>横拖码盘</span><input type="range" min="0" max="359" step="1" value="42" aria-label="转动示意码盘，机械角度"><output></output></label>';
    const slider=box.querySelector('input'),disc=box.querySelector('#turn-disc'),out=box.querySelector('output');
    try{slider.value=sessionStorage.getItem('sensor.disc')||42;}catch{}
    function paint(){
      disc.setAttribute('transform','rotate('+slider.value+')');
      out.textContent=slider.value+'°';
      slider.setAttribute('aria-valuetext',out.textContent);
    }
    slider.oninput=paint;
    slider.onchange=()=>{try{sessionStorage.setItem('sensor.disc',slider.value);}catch{}};
    // 可直接横拖盘面。以按下时的角度和盘宽为基准，跨零回绕，回拖到原点没有累计误差。
    // 标记与刻线都在读数头和转轴下层。松手即定格，便于精确停在遮挡边界。
    const plate=box.querySelector('.rotary-plate');
    let drag=null;
    plate.addEventListener('pointerdown',event=>{
      if(drag||!event.isPrimary||event.button!==0)return;
      drag={id:event.pointerId,x:event.clientX,angle:+slider.value,width:plate.getBoundingClientRect().width};
      plate.setPointerCapture(event.pointerId);
    });
    plate.addEventListener('pointermove',event=>{
      if(event.pointerId!==drag?.id)return;
      const next=drag.angle+Math.round((event.clientX-drag.x)*360/drag.width);
      const wrapped=(next%360+360)%360;
      if(wrapped!==+slider.value){slider.value=wrapped;paint();}
    });
    plate.addEventListener('lostpointercapture',event=>{
      if(event.pointerId!==drag?.id)return;
      drag=null;
      slider.onchange();
    });
    paint();
  }
  window.EncoderPlate=mount;
  mount(document.querySelector('[data-disc]'));
})();
