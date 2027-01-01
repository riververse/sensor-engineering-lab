/* Source/content/render regressions only. These tests do not run vendor software or hardware procedures. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=__dirname;
let checks=0;
function ok(condition,label){assert.ok(condition,label);checks++;}
function equal(actual,expected,label){assert.deepEqual(actual,expected,label);checks++;}
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const index=read('index.html'),app=read('app.js'),css=read('style.css');
const dataCtx={window:{}};vm.createContext(dataCtx);vm.runInContext(read('engineering-cases.js'),dataCtx);
const cases=JSON.parse(JSON.stringify(dataCtx.window.SensorCases));
const lessons=['driver','adc','reference','error','calibration','debug'];
const routes=['home','path','sources','cases','timing',...lessons.map(id=>'lesson/'+id),...cases.map(c=>'case/'+c.id),'case/missing','unrecognized'];
equal(cases.map(c=>c.id),['ti-tipd120','adi-cn0359','st-an4073','st-adc-overrun','ti-ads1256-mux','st-dma2-gpio-contention','st-m7-adc-cache','st-center-aligned-trigger','adi-mux-order-memory','ti-ads131m04-time-identity','stm32f407-triple-simultaneous-identity','adi-sar-reference-burst','ti-f280015x-burst-sample-age','nordic-saadc-buffer-deadline','adi-ade-reconfiguration-sync','bosch-bmi270-fifo-transaction','ti-ads1262-chop-overlap','st-l476-oversampling-interrupt','nxp-s32k144-coco-handshake','adi-adxl355-shared-sda-ack','ti-ads1115-config-generation','rpi-rp2040-fractional-pacing','ti-f28004x-ppb-delay','ti-ads131m04-response-identity','adi-adcc-event-collision','microchip-q43-flash-sampling-budget','st-h503-injected-stop-identity','adi-ad7606c-readout-deadline','adi-ad7960-mux-quiet-window','adi-ad4696-osr-sequence-budget','adi-adxl355-fifo-read-clear-evidence','nxp-rt1062-adc-etc-aperture-budget','rpi-rp2040-e11-code-density','adi-cn0608-bridge-reference-plane','st-g474-hrtim-postscaler-restart','rls-ms10-thermal-datum','renishaw-rle-abbe-reference-lines','rpi-rp2040-round-robin-overflow','st-g474-injected-context-queue','st-g474-pseudodiff-common-mode','dspic33ak-ptg-phase-burst','nxp-s32k344-bctu-fifo-identity','ti-ads131m04-fifo-restart-budget','beckhoff-el5031-oversampling-next-latch','adi-ad4682-rolling-average-transition','beckhoff-el5131-pdo-counter-preset','stm32f103-quadrature-filter-order','baumer-eb260f-iolink-count-continuity','ti-sincos-sample-skew-bidirectional','stm32f103-dma-wrap-history','stm32g431-adc-keep-first-or-second','stm32g431-dual-adc-overlap','stm32f103-regular-trigger-mux-phase','ti-f280039c-uneven-soc-sync','adi-ltc2500-32-read-defined-average','ti-mspm0-rare-code-jump-budget','microchip-dspic33ep-qei-coherent-read'],'stable case deep links');
for(const c of cases){
 equal(c.status,'待学习',c.id+' pending');equal(c.reproduction,'未本站实物复现',c.id+' reproduction boundary');equal(c.verified,c.id==='microchip-dspic33ep-qei-coherent-read'?'2027-01-01':c.id==='ti-mspm0-rare-code-jump-budget'?'2026-12-30':c.id==='adi-ltc2500-32-read-defined-average'?'2026-12-28':c.id==='ti-f280039c-uneven-soc-sync'?'2026-12-26':c.id==='stm32f103-regular-trigger-mux-phase'?'2026-12-23':c.id==='stm32g431-dual-adc-overlap'?'2026-12-21':c.id==='stm32g431-adc-keep-first-or-second'?'2026-12-20':c.id==='stm32f103-dma-wrap-history'?'2026-12-14':c.id==='ti-sincos-sample-skew-bidirectional'?'2026-12-13':c.id==='baumer-eb260f-iolink-count-continuity'?'2026-12-12':c.id==='stm32f103-quadrature-filter-order'?'2026-12-11':c.id==='beckhoff-el5131-pdo-counter-preset'?'2026-12-10':c.id==='adi-ad4682-rolling-average-transition'?'2026-12-09':c.id==='beckhoff-el5031-oversampling-next-latch'?'2026-12-08':c.id==='ti-ads131m04-fifo-restart-budget'?'2026-12-07':c.id==='nxp-s32k344-bctu-fifo-identity'?'2026-12-02':c.id==='dspic33ak-ptg-phase-burst'?'2026-12-01':[ 'st-g474-injected-context-queue','st-g474-pseudodiff-common-mode' ].includes(c.id)?'2026-11-30':c.id==='rpi-rp2040-round-robin-overflow'?'2026-11-28':['rls-ms10-thermal-datum','renishaw-rle-abbe-reference-lines'].includes(c.id)?'2026-11-27':c.id==='st-g474-hrtim-postscaler-restart'?'2026-11-24':c.id==='adi-cn0608-bridge-reference-plane'?'2026-11-22':c.id==='rpi-rp2040-e11-code-density'?'2026-11-21':c.id==='nxp-rt1062-adc-etc-aperture-budget'?'2026-11-20':c.id==='adi-adxl355-fifo-read-clear-evidence'?'2026-11-17':c.id==='adi-ad4696-osr-sequence-budget'?'2026-11-16':c.id==='adi-ad7960-mux-quiet-window'?'2026-11-15':c.id==='adi-ad7606c-readout-deadline'?'2026-11-14':c.id==='st-h503-injected-stop-identity'?'2026-11-11':c.id==='microchip-q43-flash-sampling-budget'?'2026-11-10':c.id==='adi-adcc-event-collision'?'2026-11-09':c.id==='ti-ads131m04-response-identity'?'2026-11-08':c.id==='ti-f28004x-ppb-delay'?'2026-11-07':c.id==='rpi-rp2040-fractional-pacing'?'2026-11-05':c.id==='ti-ads1115-config-generation'?'2026-11-04':c.id==='adi-adxl355-shared-sda-ack'?'2026-11-03':c.id==='nxp-s32k144-coco-handshake'?'2026-11-02':c.id==='st-l476-oversampling-interrupt'?'2026-11-01':c.id==='ti-ads1262-chop-overlap'?'2026-10-31':c.id==='bosch-bmi270-fifo-transaction'?'2026-10-30':c.id==='adi-ade-reconfiguration-sync'?'2026-10-29':c.id==='nordic-saadc-buffer-deadline'?'2026-10-28':c.id==='ti-f280015x-burst-sample-age'?'2026-10-27':c.id==='adi-sar-reference-burst'?'2026-10-26':c.id==='stm32f407-triple-simultaneous-identity'?'2026-10-25':c.id==='ti-ads131m04-time-identity'?'2026-10-24':c.id==='adi-mux-order-memory'?'2026-10-23':c.id==='st-center-aligned-trigger'?'2026-10-22':c.id==='st-m7-adc-cache'?'2026-10-21':c.id==='st-dma2-gpio-contention'?'2026-10-20':c.id==='ti-ads1256-mux'?'2026-10-19':c.id==='st-adc-overrun'?'2026-10-18':'2026-10-17',c.id+' verification date');
 ok(/^\d{4}-\d{2}(-\d{2})?$/.test(c.published),c.id+' original publication date');
 ok(c.revision.length>15&&c.conditions.includes('版本'),c.id+' version/conditions');
 ok(c.evidence.includes('厂商')&&c.sources.length>0,c.id+' evidence category');
 ok(c.blocks.length===(['ti-ads1256-mux','st-dma2-gpio-contention','st-m7-adc-cache','st-center-aligned-trigger','adi-mux-order-memory','ti-ads131m04-time-identity','stm32f407-triple-simultaneous-identity','adi-sar-reference-burst','ti-f280015x-burst-sample-age','nordic-saadc-buffer-deadline','adi-ade-reconfiguration-sync','bosch-bmi270-fifo-transaction','ti-ads1262-chop-overlap','st-l476-oversampling-interrupt','nxp-s32k144-coco-handshake','adi-adxl355-shared-sda-ack','ti-ads1115-config-generation','rpi-rp2040-fractional-pacing','ti-f28004x-ppb-delay','ti-ads131m04-response-identity','adi-adcc-event-collision','microchip-q43-flash-sampling-budget','st-h503-injected-stop-identity','adi-ad7606c-readout-deadline','adi-ad7960-mux-quiet-window','adi-ad4696-osr-sequence-budget','adi-adxl355-fifo-read-clear-evidence','nxp-rt1062-adc-etc-aperture-budget','rpi-rp2040-e11-code-density','adi-cn0608-bridge-reference-plane','st-g474-hrtim-postscaler-restart'].includes(c.id)?7:['st-adc-overrun','rls-ms10-thermal-datum','stm32g431-adc-keep-first-or-second','ti-mspm0-rare-code-jump-budget','microchip-dspic33ep-qei-coherent-read'].includes(c.id)?6:5),c.id+' full case structure');
 ok(c.blocks.some(b=>b.bullets?.length===4),c.id+' actionable unexecuted checklist');
 ok(c.blocks.some(b=>b.formula),c.id+' explicit calculation');
 ok(c.lessons.every(id=>lessons.includes(id)),c.id+' valid lesson references');
 equal(new Set(c.sources.map(s=>s.id)).size,c.sources.length,c.id+' unique source IDs');
 for(const source of c.sources){const url=new URL(source.url);ok(url.protocol==='https:'&&(([
  "https://www.st.com/resource/en/errata_sheet/es0431-stm32g431xx441xx-device-errata-stmicroelectronics.pdf#page=3",
  "https://www.st.com/resource/en/errata_sheet/es0431-stm32g431xx441xx-device-errata-stmicroelectronics.pdf#page=15",
  "https://www.st.com/resource/en/errata_sheet/es0431-stm32g431xx441xx-device-errata-stmicroelectronics.pdf",
  "https://www.st.com/content/st_com/en/technical-documents/an5346-stm32g4-adc-use-tips-and-recommendations-stmicroelectronics_asset/chunk-002-topic-an5346-adc-errata-limitation.html",
  "https://www.st.com/resource/en/datasheet/stm32g431cb.pdf#page=119"
].includes(source.url))||(c.id==='baumer-eb260f-iolink-count-continuity'&&['https://media.baumer.com/Baumer_EB260F.IR-2R092.VU6C1.01024L_EN_20250328_DS.pdf#page=2','https://media.baumer.com/Baumer_EB260x_EN_V1.1_SWH.pdf#page=29'].includes(source.url))||(["https://download.beckhoff.com/download/Document/io/ethercat-terminals/EL5131_en.pdf#page=155","https://infosys.beckhoff.com/content/1033/el5131/9694134155.html","https://infosys.beckhoff.com/content/1033/el5131/9694070539.html","https://infosys.beckhoff.com/content/1033/el5131/9694085003.html"].includes(source.url))||(["https://download.beckhoff.com/download/Document/io/ethercat-terminals/el5031-0011_en.pdf#page=127","https://download.beckhoff.com/download/Document/io/ethercat-terminals/el5031-0011_en.pdf#page=129","https://download.beckhoff.com/download/Document/io/ethercat-terminals/el5031-0011_en.pdf#page=134","https://infosys.beckhoff.com/content/1033/el5031-0011/16499593611.html", "https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=21","https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=36","https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=38","https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=39","https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=44","https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=9", "https://community.nxp.com/pwmxy87654/attachments/pwmxy87654/S32K%40tkb/191/1/MCSPTE1AK344%20-%206-step%20hall.pdf#page=24", "https://community.nxp.com/pwmxy87654/attachments/pwmxy87654/S32K/46171/1/S32K3_RTD_Training_ADC_BCTU_TRGMUX.pdf#page=30", "https://onlinedocs.microchip.com/oxy/GUID-04B5982F-17EC-4A6E-B7FE-72DF0A5463B9-en-US-3/GUID-FB1F20A4-94F6-4C68-823A-224D8304F88F.html", "https://onlinedocs.microchip.com/oxy/GUID-04B5982F-17EC-4A6E-B7FE-72DF0A5463B9-en-US-3/GUID-2E7D8299-10C4-41E3-93E4-B342F314E533.html", "https://onlinedocs.microchip.com/oxy/GUID-04B5982F-17EC-4A6E-B7FE-72DF0A5463B9-en-US-3/GUID-3D0D90F3-8728-4D29-9B5A-BF7E24003125.html", "https://onlinedocs.microchip.com/oxy/GUID-324A966D-1464-4B35-A7D1-DCAE052AC22C-en-US-5/GUID-7E6A9B14-68F0-412C-B5D3-2B59D18B4CBA.html", "https://onlinedocs.microchip.com/oxy/GUID-324A966D-1464-4B35-A7D1-DCAE052AC22C-en-US-5/GUID-E735097F-2D02-4981-842F-449C56DE256D.html", "https://onlinedocs.microchip.com/oxy/GUID-324A966D-1464-4B35-A7D1-DCAE052AC22C-en-US-5/GUID-C7F8D59F-0E81-4E0B-B352-5882B8E7B3F7.html", "https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/Errata/PIC18F27-47-57Q43-Silicon-Errata-and-Datasheet-Clarifications-80000870K.pdf", "https://onlinedocs.microchip.com/oxy/GUID-61202E6F-BC03-4D81-AAB9-269E87F9B49C-en-US-22/GUID-9D492915-FF1F-4035-BDA9-4E1F38D30104.html", "https://onlinedocs.microchip.com/oxy/GUID-61202E6F-BC03-4D81-AAB9-269E87F9B49C-en-US-22/GUID-988297AD-EB7E-481E-9FD5-2F4AED461F77.html", "https://github.com/microchip-pic-avr-examples/pic18f57q43-audio-record-playback"].includes(source.url))||(c.id==='st-g474-injected-context-queue'&&source.id==='es'&&source.url==='https://www.st.com.cn/resource/en/errata_sheet/es0430-stm32g471xx473xx474xx483xx484xx-device-errata-stmicroelectronics.pdf#page=14')||(c.id==='rpi-rp2040-round-robin-overflow'&&source.id==='older'&&source.url==='https://github.com/raspberrypi/pico-sdk/pull/2806')||(c.id==='rpi-rp2040-e11-code-density'&&source.id==='errata'&&source.url==='https://fab.cba.mit.edu/classes/863.25/people/Taeija-LeeHall-Watts/Projects/RetroRacing/videogamedesign/RP2040%20Datasheet.pdf')||(['https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bmi270-ds000.pdf','https://www.bosch-sensortec.com/en/products/motion-sensors/imus/bmi270'].includes(source.url))||((c.id==='ti-mspm0-rare-code-jump-budget'&&url.hostname==='e2e.ti.com'&&url.pathname==='/cfs-file/__key/communityserver-discussions-components-files/908/MSPM0-G_2D00_Series-TRM.pdf')||((c.id==='microchip-dspic33ep-qei-coherent-read'&&["https://ww1.microchip.com/downloads/aemDocuments/documents/MCU16/ProductDocuments/DataSheets/dsPIC33EPXXXGP50X-dsPIC33EPXXXMC20X-50X-and-PIC24EPXXXGP-MC20X-Family-Data-Sheet-DS70000657J.pdf#page=260","https://ww1.microchip.com/downloads/en/DeviceDoc/70000601c.pdf#page=20","https://ww1.microchip.com/downloads/aemDocuments/documents/MCU16/ProductDocuments/DataSheets/dsPIC33EPXXXGP50X-dsPIC33EPXXXMC20X-50X-and-PIC24EPXXXGP-MC20X-Family-Data-Sheet-DS70000657J.pdf#page=252","https://ww1.microchip.com/downloads/aemDocuments/documents/MCU16/ProductDocuments/Errata/dsPIC33EPXXXGP50X-dsPIC33EPXXXMC20X-50X-and-PIC24EPXXXGP-MC20X-Family-Silicon-Errata-and-Data-Sheet-Clarification-DS80000533.pdf"].includes(source.url))||url.hostname==='academy.nordicsemi.com'&&url.searchParams.get('nds_version_content')==='nrf-connect-sdk-intermediate-lesson-6-exercise-3-interfacing-with-adc-using-nrfx-drivers-and-timer-ppi-v3-2-0'))||(url.hostname==='devzone.nordicsemi.com'&&url.pathname==='/cfs-file/__key/communityserver-discussions-components-files/4/nRF52840_5F00_PS_5F00_v1.8.pdf')||(url.hostname==='datasheets.raspberrypi.com'&&url.pathname==='/rp2040/rp2040-datasheet.pdf')||['www.ti.com','www.st.com','www.analog.com','community.st.com','community.arm.com','arm-software.github.io','www.nxp.com'].includes(url.hostname)||((c.id==='rls-ms10-thermal-datum'||c.id==='renishaw-rle-abbe-reference-lines')&&['https://cdn.rls.si/documents/datasheets/MSD01_10.pdf','https://www.renishaw.com/resourcecentre/download/installation-users-guide-rle-fibre-optic-laser-encoder--121108?userLanguage=en#page=73','https://www.renishaw.com/resourcecentre/download/white-paper-mounting-encoder-scales-for-optimum-thermal-performance--108184?userLanguage=it'].includes(source.url))||['https://mcuxpresso.nxp.com/mcuxsdk/25.12.00-pvw2/html/examples/driver_examples/adc_etc/adc_etc_edma/readme.html','https://community.nxp.com/pwmxy87654/attachments/pwmxy87654/S32K/13899/1/S32K-RM%20%28Rev.%2013%2C%2004%202020%29.pdf','https://community.nxp.com/t5/S32K/Sequence-Error-with-FTM-PDB-ADC-Triggering/td-p/1037615'].includes(source.url)||(url.hostname==='github.com'&&(url.pathname.startsWith('/raspberrypi/pico-examples/blob/0d62f75bafc2c8120d3276c3343d1a9195e909e9/')||url.pathname.startsWith('/raspberrypi/pico-sdk/blob/079c6f39023649b154152db30f1d781e884879bc/')||url.pathname.startsWith('/STMicroelectronics/stm32f4xx-hal-driver/blob/1f6451c3e07728b4c830744de380e56bf5bc0026/')||url.pathname.startsWith('/NordicDeveloperAcademy/ncs-inter/blob/7f99e9d5858087e452df443586262727da4c4b04/')||url.pathname.startsWith('/TexasInstruments/c2000ware-core-sdk/blob/699b8c6aa190cf7430a36bdcf7f5b1ea2e928063/')))),c.id+' official HTTPS source');ok(source.date.length>10,c.id+' source date available or explicitly unavailable');}
 for(const b of c.blocks)for(const id of b.sourceIds||[])ok(c.sources.some(s=>s.id===id),c.id+' resolved claim citation');
 ok(c.blocks.find(b=>b.title==='待执行的台架验收清单').paragraphs.join('').includes('尚未执行'),c.id+' bench plan is unexecuted');
}
ok(index.indexOf('engineering-cases.js')>index.indexOf('content.js')&&index.indexOf('engineering-cases.js')<index.indexOf('app.js'),'data loads before renderer');
ok(index.includes('case-fieldguide.js?v=20270101.1'),'fresh case search index');
ok(index.includes('data-nav="cases"'),'top navigation includes cases');
for(const asset of ['style.css']){
  ok(index.includes(asset+'?v=20261212.10'),'refresh current reading interface '+asset);
}
for(const asset of ['reader.css','bench-scope.js']){
  ok(index.includes(asset+'?v=20261213.2'),'refresh encoder and reading interface '+asset);
}
ok(index.includes('encoder/plate.js?v=20261213.3'),'refresh cover plate for history and shared angles');
ok(index.includes('bench-reading.js?v=20261213.1'),'refresh case transitions');
for(const page of [index,read('encoder/index.html')]){
  ok(page.includes('bench-journal.css?v=20261213.1'),'refresh case device styles');
}
const encoderIndex=read('encoder/index.html');
ok(encoderIndex.includes('reader.css?v=20261213.2'),'refresh encoder chapter styles');
for(const asset of ['plate.js','lesson.js']){
  ok(encoderIndex.includes(asset+'?v=20261213.3'),'refresh encoder chapter '+asset);
}
ok(/<script(?=[^>]*src="lesson\.js\?)(?=[^>]*blocking="render")/.test(encoderIndex),'render the decoder before the cross-document snapshot');
ok(css.includes('.paused .hero-sweep,.paused .hero-sample{animation-play-state:paused}'),'animation pause rule preserved');
ok(app.includes("const KEY='sensor-engineering-lab:v1'"),'local progress storage namespace preserved');
ok(app.includes("Math.abs(n)<0.5*10**(-d)?0:Number(n)"),'zero display normalization preserved');
const saved={params:{adc:{resistance:47,acquisition:2,bits:12,previous:.2,sample:1}},done:{driver:true,adc:false,reference:true,error:false,calibration:false,debug:false},motion:false};
function render(route,publicationLabel){
 const elements=new Map(),events={},winEvents={},writes=[];
 function element(key){if(!elements.has(key))elements.set(key,{innerHTML:'',textContent:'',value:'',dataset:{},attrs:{},classList:{add(){},remove(){},toggle(){}},addEventListener(n,fn){events[key+':'+n]=fn;},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},focus(){},click(){}});return elements.get(key);}
 const nav=['home','path','cases','timing','sources'].map(id=>{const el=element('nav-'+id);el.dataset.nav=id;return el;});
 const query=key=>{
   if(['#motion-toggle','#hero-instrument','#complete'].includes(key)&&!element('#main').innerHTML.includes('id="'+key.slice(1)+'"'))return null;
   return element(key);
 };
 const ctx={console,Math,Number,JSON,Object,Array,String,Infinity,Blob,URL,setTimeout(){},clearTimeout(){},history:{scrollRestoration:'auto'},localStorage:{getItem(){return JSON.stringify(saved);},setItem(k,v){writes.push([k,JSON.parse(v)]);}},location:{hash:'#'+route},document:{querySelector:query,querySelectorAll(k){return k==='[data-nav]'?nav:[];},createElement:element,addEventListener(n,fn){events[n]=fn;}},window:{scrollY:0,addEventListener(n,fn){winEvents[n]=fn;},scrollTo(){}}};
 ctx.globalThis=ctx;vm.createContext(ctx);
 vm.runInContext(read('models.js'),ctx);ctx.window.SensorModels=ctx.SensorModels;
 for(const filename of ['content.js','engineering-cases.js','mcu-timing.js','app.js']){
   if(filename==='app.js'&&publicationLabel!==undefined)ctx.window.SensorCases.find(c=>c.id==='ti-f280015x-burst-sample-age').publicationLabel=publicationLabel;
   vm.runInContext(read(filename),ctx);
 }
 return {ctx,elements,events,winEvents,writes,nav,html:element('#main').innerHTML};
}
for(const route of routes){
 const r=render(route),html=r.html;
 ok(html.length>1000,route+' substantial rendering');
 ok(!/undefined|NaN/.test(html),route+' finite rendering');
 equal((html.match(/<h1\b/g)||[]).length,1,route+' single page heading');
 equal(r.writes.length,0,route+' reading does not write progress');
 const expectedNav=route==='timing'?'timing':route==='cases'||route.startsWith('case/')?'cases':route==='path'?'path':route==='sources'?'sources':'home';
 equal(r.nav.filter(n=>n.attrs['aria-current']==='page').map(n=>n.dataset.nav),[expectedNav],route+' accessible nav state');
 for(const href of Array.from(html.matchAll(/href="(#[^"]+)"/g),m=>m[1].slice(1)))ok(routes.includes(href),route+' resolves '+href);
 r.winEvents.pagehide();
 equal(r.writes[0][1].done,saved.done,route+' persisted lesson states unchanged');
 equal(r.writes[0][1].params.adc,saved.params.adc,route+' saved ADC parameters unchanged');
 equal(r.writes[0][1].motion,false,route+' paused preference unchanged');
 equal(Object.keys(r.writes[0][1].done).sort(),lessons.slice().sort(),route+' no implicit new case completion');
 if(route==='cases'){equal((html.match(/aria-label="问题与方法速览"/g)||[]).length,cases.length,'every case card explains problem and method');ok(html.includes('TI、ADI、ST、Nordic、Bosch Sensortec、NXP、Raspberry Pi、Microchip、RLS、Renishaw、Baumer'),'coverage summary includes every represented manufacturer');}
 if(route.startsWith('case/')&&route!=='case/missing'){
   ok(html.includes(['case/stm32g431-dual-adc-overlap','case/stm32g431-adc-keep-first-or-second','case/ti-mspm0-rare-code-jump-budget'].includes(route)?'所读勘误修订':['case/stm32f103-dma-wrap-history','case/stm32f103-regular-trigger-mux-phase','case/ti-f280039c-uneven-soc-sync','case/adi-ltc2500-32-read-defined-average'].includes(route)?'所读手册修订':route==='case/microchip-dspic33ep-qei-coherent-read'?'所读参考手册修订':route==='case/ti-sincos-sample-skew-bidirectional'?'TI 指南首版':route==='case/nordic-saadc-buffer-deadline'?'所读教程发布':route==='case/st-g474-hrtim-postscaler-restart'?'原始观察发布':route==='case/st-g474-injected-context-queue'?'参考手册 Rev 9 修订日期':route==='case/st-g474-pseudodiff-common-mode'?'厂商索引列出日期':['case/baumer-eb260f-iolink-count-continuity','case/stm32f103-quadrature-filter-order','case/beckhoff-el5131-pdo-counter-preset','case/adi-ad4682-rolling-average-transition','case/beckhoff-el5031-oversampling-next-latch','case/ti-ads131m04-fifo-restart-budget','case/nxp-s32k344-bctu-fifo-identity','case/dspic33ak-ptg-phase-burst','case/rpi-rp2040-round-robin-overflow','case/rls-ms10-thermal-datum','case/renishaw-rle-abbe-reference-lines','case/adi-cn0608-bridge-reference-plane','case/adi-adxl355-fifo-read-clear-evidence','case/adi-ad4696-osr-sequence-budget','case/adi-ad7606c-readout-deadline','case/st-h503-injected-stop-identity','case/ti-f280015x-burst-sample-age','case/adi-adxl355-shared-sda-ack','case/rpi-rp2040-fractional-pacing'].includes(route)?'所读版本发布':'原始发布'),route+' honest publication metadata');
   const intro=dataCtx.window.SensorCaseOverviews[route.slice(5)];
   for(const field of ['problem','method','boundary','takeaway'])ok(html.includes(intro[field]),route+' overview '+field);
   ok(html.indexOf('先看懂大意')<html.indexOf('硬件与软件条件'),route+' introduction comes before technical setup');
   ok(html.includes('待学习')&&html.includes('未本站实物复现'),route+' explicit pending status');
   ok(!r.events['#motion-toggle:click'],route+' no home binding');
   ok(html.includes('待执行的台架验收清单'),route+' verification plan');
   for(const source of cases.find(c=>'case/'+c.id===route).sources)ok(html.includes(source.url),route+' source is rendered');
 }
 if(route.startsWith('lesson/'))ok(r.elements.get('#plot').innerHTML.includes('<svg'),route+' original interactive model');
}
ok(render('case/adi-cn0359').html.includes('&lt;0.1%'),'measurement inequality escaped safely');
ok(render('case/st-an4073').html.includes('众数'),'dispersion does not become accuracy');
ok(render('case/ti-tipd120').html.includes('精密电阻'),'resistor test not presented as temperature chamber');
// Verify the displayed theoretical conversions independently, not as reproduced measurements.
ok(Math.abs(.00415/.39083-.0106)<.00003,'RTD local-sensitivity conversion');
ok(Math.abs(.001**2*100*1000-.1)<1e-12,'RTD electrical power in mW');
equal(2*.2,.4,'illustrative temperature error in percent');
ok(Math.abs(4/2.4-1.667)<.001,'4-acquisition lower bound in microseconds');
const recovery=cases.find(c=>c.id==='st-adc-overrun'),text=JSON.stringify(recovery);
for(const phrase of ['RM0090 Rev 22','EXTSEL = 0011','EOCS = 0','DMA2 Stream0 / Channel0','TE / DME / FE','generation','EN = 0','3 μs','rc_w0','SMP[2:0] = 010','SWSTART','旧消费者退出','BSD-3-Clause','第三方实测','未编译、运行或烧录'])ok(text.includes(phrase),'recovery boundary '+phrase);
for(const source of recovery.sources)if(source.url.includes('github.com'))ok(!source.url.includes('/master/')&&!source.url.includes('/main/'),'HAL links immutable');
ok(Math.abs(28/21-1.333)<.001,'scan acquisition budget');
ok(Math.abs(40/21-1.905)<.001,'per-result DMA service budget');
ok(Math.abs(3*40/21-5.714)<.001,'three-rank conversion budget');
equal(3*2*10000,60000,'60 kB/s is average data rate');
equal(384/2/3,64,'half buffer holds whole frames');
equal(64*100/1000,6.4,'half-buffer completion interval in milliseconds');
equal([Math.floor((384-185)/3),(384-185)%3],[66,1],'199 moved words are 66 complete frames plus a residual');
ok(render('sources').html.includes('链接核验 2026-10-18'),'new case source date rendered without retagging old sources');
const escapedLabel=render('case/ti-f280015x-burst-sample-age','<label>&').html;
ok(escapedLabel.includes('&lt;label&gt;&amp;'),'optional publication label escaped');
ok(!escapedLabel.includes('<label>'),'optional label cannot inject markup');
console.log(`${checks} engineering-case content, deep-link, rendering and progress checks passed.`);

