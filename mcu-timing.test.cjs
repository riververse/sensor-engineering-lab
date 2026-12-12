/* Pure teaching-model/content checks. No vendor code or hardware is executed. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');let checks=0;
const ok=(x,n)=>{assert.ok(x,n);checks++;};const near=(a,b,n)=>ok(Math.abs(a-b)<1e-9,n);
const c={};vm.createContext(c);vm.runInContext(read('mcu-timing.js'),c);const T=c.SensorTiming;
const d=T.calculate();near(d.acquisition,28/21,'SMP28 acquisition');near(d.conversion,40/21,'12-bit conversion');near(d.last,80+.5+40/21,'third EOC');near(d.frameMargin,100-d.last,'frame margin');near(d.readyMargin,100-.5-40/21,'EOC to next trigger includes latency');ok(d.quiet&&d.frameComplete&&d.triggerFits,'default valid synthetic envelope');
const crossing=T.calculate({period:50,c:95,sample:480});ok(!crossing.frameComplete,'frame crossing detected');ok(crossing.triggerFits,'frame crossing not called ADC trigger overrun');ok(!crossing.quiet,'acquisition crosses quiet window');
const overlaps=T.calculate({a:50,b:50,c:50});ok(overlaps.frameComplete&&overlaps.triggerFits,'three independent ADC intervals may overlap');
for(const period of [50,100,200])for(const sample of [3,15,28,56,84,112,144,480])for(const a of [5,20,50,80,95])for(const b of [5,50,95])for(const z of [5,80,95]){const m=T.calculate({period,sample,a,b,c:z});ok([m.acquisition,m.conversion,m.frameMargin,m.readyMargin,m.last].every(Number.isFinite),'finite boundary math');ok(m.events.every(e=>e.tick>=0&&e.start<=e.hold&&e.hold<e.end),'event order');near(m.events[2].end-m.events[2].start,m.conversion,'duration');ok(m.frameComplete===(m.last<period),'deadline logic');}
for(const bad of [NaN,Infinity,-Infinity,'bad',null,{},-900,99999]){const m=T.calculate({period:bad,a:bad,b:bad,c:bad,sample:bad});ok(Number.isFinite(m.last),'invalid input safe');}
const html=T.render();ok(html.length>15000,'substantive article');ok(!/undefined|NaN/.test(html),'finite article');ok((html.match(/<h1\b/g)||[]).length===1,'single main heading');ok(html.includes('待学习')&&html.includes('未本站实物复现'),'evidence boundaries');ok(html.includes('TIM4_TRGO 不在'),'unsupported route warning');ok(html.includes('S0 / CH0')&&html.includes('S2 / CH1')&&html.includes('S1 / CH2'),'distinct DMA streams');ok(html.includes('MULTI = 00000')&&html.includes('SMS = 100')&&html.includes('SMS = 110'),'independent ADC and sync strategies');ok(html.includes('TMS320F28003x')&&html.includes('6.4 ms')&&html.includes('TIDUAD9'),'other methods included');ok(!read('mcu-timing.js').includes('localStorage'),'new module never changes progress');
for(const [name,url] of Object.values(T.sources)){ok(new URL(url).protocol==='https:','HTTPS source '+name);ok(html.includes(url),'source rendered '+name);}
const index=read('index.html'), reading=read('bench-reading.js');
ok(index.indexOf('mcu-timing.js')<index.indexOf('app.js'),'module before renderer');
// 时序归入「采样与建立」专题，检查新层级与原有案例入口，避免工具再占据首页主导航。
ok(!index.includes('data-nav="timing"')&&index.includes('href="#path" data-nav="path"'),'原理实验为一级入口');
ok(/adc:\[\['#scope\/adc',.*?\['#timing',/.test(reading)&&reading.includes('row.append(topicExtras(id))'),'采样实验目录同时提供波形和时序');
ok(reading.includes("querySelector('.goal').after(topicExtras(id))"),'课程中可以进入对应专题');
ok(read('app.js').includes('c.timingRelated?\'<a href="#timing"'),'时序相关案例仍可进入专题');
console.log(`${checks} MCU timing numerical, evidence and content checks passed.`);
