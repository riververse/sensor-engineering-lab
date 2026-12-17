/* 每篇案例用一个独立的纸面反例把现象拆开。题内数字故意使用易复算的假设值。
 * 题库与器件页按稳定 ID 对齐。新增案例尚未配题时沿用原文，不借用相似芯片结论。
 * 每行依次为问题、条件、可推出的答案、常见误判、推算过程、验证办法。 */
(() => {
  'use strict';
  const cases = {
    'stm32f103-dma-wrap-history':['第 5 帧和第 9 帧写完，指针位置相同吗？','循环缓冲区装得下 4 帧。从第 1 格开始，每写完 1 帧就前进 1 格，一圈后回到原点。把滑杆从 5 拖到 9，比较两次的箭头和格内数字。','最后的位置相同','第二次比第一次多走 1 格','5 除以 4 余 1，9 除以 4 也余 1。两次的下一写入位置都是第 2 格，但第二次已多写整整一圈。只留指针快照会漏掉这个差别。','给每帧写入递增序号，再看四个格子里的值。第一次应为 5、2、3、4，第二次为 9、6、7、8。对照序号和交接时刻，判断哪些旧帧已被覆盖。'],
    'ti-tipd120':['两次测温的误差能相互抵消吗？','用同一只标准电阻替代探头。交换两路激励电流前后，换算出的阻值分别是 100.4 Ω 和 99.8 Ω。标准值为 100 Ω。','还偏高 0.1 Ω','平均后正好 100 Ω','两次读数之和为 200.2 Ω。平均能抵消一正一负且等大的部分，这里还剩下共同偏差。','换另一只标准电阻再做一对交换实验。若偏差随阻值放大，还要查从电压换算到阻值的比例。'],
    'adi-cn0359':['电阻测准了，液体也一定准吗？','用 1 kΩ 电阻替代电极，正负半周都测出相同的阻值。换回液体后，降低激励频率，结果开始漂移。','还要检查电极界面','采集读数已经可信','电阻验证了电压和电流的换算。液体与电极的交界处还会积累电荷，激励频率会影响测出的阻抗。','恒温下用同一杯标准液扫频，记录幅值和相位。若标准电阻也跟着漂，先排查电路自身的频率响应。'],
    'st-an4073':['读数更集中，是否也更准确？','理想值为 2048 码。四次转换读到 2050、2052、2050、2052。一个码指数字输出最小的一格。','平均仍偏高 3 码','四点平均能消除偏差','平均为 2051。上下波动的部分被抵消了，四个数却都在理想值同一侧。','分别比较平均前后的中心和散布，再用已知电压核对中心。只记最大值与最小值会漏掉整体偏移。'],
    'st-adc-overrun':['最后两个数可以接着拼吗？','每组固定采 A、B、C，内存里只剩 A₁ B₁ C₁ A₂ B₂。溢出后重启，新一组从 A₃ 开始。','丢弃残组并标出缺口','拿 A₃ 补齐第二组','溢出表示有数据没被及时接走。按三个数一组硬拼，A₃ 会被标成 C₂，后面每个通道都跟着错位。','给三路输入各设一个可区分的固定值。恢复后检查首组顺序，再检查组号是否连续。'],
    'ti-ads1256-mux':['这次读出的值该贴哪张标签？','转换 A 已经结束，控制器先把输入开关切到 B，再移出之前保留的结果。此时 B 的新转换还没结束。','A 的结果','B 的结果','切换输入改变下一次转换的来源。保留结果由上次转换写进寄存器，读出时刻和采样时刻不同。','让 A 和 B 接两个相差明显的模拟值。并列记录输入选择、数据就绪和读回时刻，检查第一轮及跨轮边界。'],
    'st-dma2-gpio-contention':['两次写入能从最后的电平看出来吗？','直接存储器访问（DMA）可按计划把数据送往端口。两次连续写入同一个置位值，端口初始为低。','最终高电平无法区分','两次写入必有两个上升沿','第一次写使电平升高，第二次要求保持高电平。两次写入和一次写入的最终状态一致。','把预期的写入次序与实际引脚波形分开记录。遇到重复值还要核对总线访问证据及芯片版本，不能仅凭波形断定故障原因。'],
    'st-m7-adc-cache':['同一地址怎么会有两个值？','处理器缓存中保留上一批的 42，数据搬运单元已把内存改为 57。这次读取命中了未更新的缓存副本。','处理器仍读到 42','完成通知保证读到 57','缓存是一份靠近处理器的副本。命中时读取绕过了主存，搬运完成仅说明新值到达了目的内存。','给每批数据加序号。先核对搬运单元能否访问该区域，再按器件规则对齐并管理缓存，比较序号。'],
    'st-center-aligned-trigger':['只设置一个比较值，会产生几次匹配？','计数器从 0 数到 100 再退回 0。假设上下行经过 30 时都发出比较脉冲。','每轮 2 次','每轮 1 次','中心对齐计数沿两条方向经过同一个中间值。向上经过一次，向下又经过一次。','分清比较匹配脉冲和内部波形的上升沿。把触发事件与完整计数周期放在同一条时间轴上。'],
    'adi-mux-order-memory':['同一通道为何会记住上一通道？','切换开关后还有初始电压差的 1% 留在采样电容上。目标为 1 V，上一路从 1 V 改为 3 V。','本次读到约 1.02 V','本次读到约 1.01 V','残留按跳变幅度计算。差值 3 − 1 = 2 V，留下 0.02 V，加回目标后得到 1.02 V。','把上一路改成 0 V，预期误差转为负。再拉长等待时间，若偏差收缩，就支持建立时间不足的解释。'],
    'ti-ads131m04-time-identity':['相差半个采样间隔算几度？','电压和电流都为 50 Hz 正弦，采样间隔 1 ms。电流通道额外延迟 0.5 ms。','9°','18°','50 Hz 的一周期是 20 ms。延迟占 0.5 ÷ 20 圈，乘 360° 得到 9°。整点平移一步却会挪动 18°。','给两路同一个正弦输入，在多个频率比较相位。固定时间延迟表现为相位差随频率成比例增加。'],
    'stm32f407-triple-simultaneous-identity':['同时采样等于内存里顺序正确吗？','已知 A、B、C 应分别为 10、20、30。解包后在内存中反复看到 10、30、20。','先查解包和通道映射','先把触发整体推迟','同时触发决定采样的相对时刻。搬运时多个结果可能打包在一个字里，取高低半字的顺序决定它们被贴上哪个标签。','只改变 B 的电压，看哪个内存位置跟着变，再同所选搬运模式逐项比对。'],
    'adi-sar-reference-burst':['参考电压下沉，输出码朝哪边走？','保持输入 1 V，假设转换码与输入和参考的比值成正比。参考从 2.5 V 降至 2.475 V。','约升高 1.01%','约下降 1%','输入是分子，参考是分母。新旧码之比为 2.5 ÷ 2.475 ≈ 1.0101。','把突发采集的首点和末点分别统计，观察参考引脚是否同步变化。整批平均会掩盖短时下沉。'],
    'ti-f280015x-burst-sample-age':['一毫秒收到一包，每路也都一毫秒更新吗？','两个快通道每包都有，第三个槽位依次放温度、供电、湿度。每 1 ms 触发一次。','温度每 3 ms 更新','温度每 1 ms 更新','槽位复用让温度只出现在第 1、4、7 包。把上次温度复制到每个显示帧，数值年龄仍在增加。','给每个通道保留独立采样时刻。算当前时间减去该时刻，和控制允许的最大年龄比较。'],
    'nordic-saadc-buffer-deadline':['一块缓存能给后台留多久？','三路扫描每秒 1000 组，一组写 3 个结果。两块缓存轮换，每块含 300 个结果。','约 100 ms','约 300 ms','每秒实际写入 3000 个结果。第二块填满只需 300 ÷ 3000 秒，随后第一块就可能被复用。','记录从第一块就绪到归还的最长时间，包含排队和抢占。还要扣除换块开销并留余量。'],
    'adi-ade-reconfiguration-sync':['相同的节拍能保证同时起跑吗？','两颗转换器都每隔 100 μs 采一次。改完配置后，一颗从 0 μs 开始，另一颗从 20 μs 开始。','第十次仍相差 20 μs','共用时钟会逐渐对齐','两列时间分别为 0、100、200… 和 20、120、220…。相同周期只能保持这个偏移。','以同一触发为起点，比较重配前后的首个有效样本和后续间隔，按资料核对同步流程。'],
    'bosch-bmi270-fifo-transaction':['为什么接起来比预期多了两个字节？','先进先出队列按帧排队。假设每帧 6 字节，首次访问读 8 字节，第二次从未读完整的帧头重发。','第二帧前 2 字节会重复','第二次从第 9 字节续读','第一次读完一帧又拿走下一帧开头两字节，第二帧尚未被删除。重发从该帧的第一个字节开始。','分别保留两次总线事务的边界。先在离线字节串中标出完整帧，再决定哪些残片应丢弃。'],
    'ti-ads1262-chop-overlap':['平均两笔等于平均四个独立值吗？','为隔离重叠效应，取已统一极性的三个转换值 A、B、C。两次输出为 (A+B)/2 和 (B+C)/2。','B 占最终结果的一半','三个输入各占三分之一','把两次输出再平均得到 (A+2B+C)/4。同一笔 B 被用两次，两次输出因而有关联。','令 A 和 C 都为 0，B 为 4。两次输出都等于 2，最终平均仍为 2。'],
    'st-l476-oversampling-interrupt':['被打断后从哪一笔接着算？','四点平均先收到 10、10，随后插入另一项采样。回到原通道时输入已经变成 30。假设保留前两笔再补两笔。','第一次平均为 20','第一次平均为 30','先前的 10 仍占两个位置，所以 (10+10+30+30)/4 = 20。清空重算才会得到 30。','让切换前后输入明显不同，同时观察首个平均值和到达时间，才能分辨保留与重算。'],
    'nxp-s32k144-coco-handshake':['一直为 1，算几次新的完成通知？','完成标志在连续观察中为 0、1、1、1、0、1。下游只对从 0 到 1 的上升沿响应。','2 次','4 次','高电平占四个位置，真正从低变高只发生在第二和第六个位置。','把读取结果、清除完成标志和下一次请求放在一起看。采集时间分辨率不足时也可能漏掉短暂低电平。'],
    'adi-adxl355-shared-sda-ack':['应答位很低，能认出是哪颗器件吗？','两颗器件共用一根开漏数据线。任意一颗拉低，应答位就读作低电平。','无法仅凭这一位区分','低电平证明目标应答','甲单独拉低、乙单独拉低、两者同时拉低都会得到相同的低电平。','分别只接一个器件，重复相同字节序列并对照应答位置。再结合目标器件可核对的状态确认操作结果。'],
    'ti-ads1115-config-generation':['通道写成功，第一笔就能标成新通道吗？','0 ms 开始转换 A，2 ms 写入通道 B。每次转换假设耗时 4 ms，正在进行的一次沿用旧配置。','4 ms 完成的仍是 A','4 ms 完成的已是 B','0 到 4 ms 这次没有重启。B 要等到 4 ms 才开始，理想情况下到 8 ms 才完成。','让 A、B 输入不同，在记录中标出写入结束和每次转换完成的时刻，避免用读取时间给样本分组。'],
    'rpi-rp2040-fractional-pacing':['平均周期是 10.5 拍，每个间隔是多少？','分频器交替等待 10 拍和 11 拍，每拍 20 ns。','单次 200 或 220 ns','每次恰好 210 ns','两次共 420 ns，平均 210 ns。单次间隔仍会相对平均值提前或推迟 10 ns。','统计相邻采样时刻之差的分布。只用总时长除以样本间隔数，会丢掉这种规律。'],
    'ti-f28004x-ppb-delay':['计数器读到 4，一定只等了 4 拍吗？','延迟由 12 位无符号循环计数器保存，假设每过 4096 拍回到 0。','也可能是 4100 拍','只能是 4 拍','4100 除以 4096 的余数也是 4。仅靠余数无法恢复绕过几圈。','用独立时间戳给等待时间设上界。先证明最长等待小于一圈，才可直接使用计数值。'],
    'ti-ads131m04-response-identity':['校验正确，能把返回值当采样吗？','第 7 帧发起多寄存器读请求，第 8 帧收到上一帧的响应，循环冗余校验通过。','先按第 7 帧命令解释','直接按电压样本解析','校验检查数据位是否符合校验规则。即使寄存器值传输完全正确，把它乘上电压刻度也会得到错误读数。','保存请求与响应的配对序号，切换命令时检查每个返回字的身份和该帧是否包含样本。'],
    'adi-adcc-event-collision':['三个请求同时到达，队列会自动补齐吗？','教学仲裁器只转发同一时刻优先级最高的一项，不保留被拒绝的请求。A、B、C 同时申请，A 优先。','仅 A 获得这次机会','A、B、C 都依次执行','仲裁负责选择，排队才负责保留。这里缺了保留步骤，等 A 完成也不会凭空出现 B、C。','给三个请求错开时间并留出处理间隔，比较请求次数和有效结果数。'],
    'microchip-q43-flash-sampling-budget':['平均够快，最慢一次会怎样？','缓存每 10 ms 需要归还。整理数据耗时 3 ms，写入存储器通常 4 ms，最慢 8 ms，二者串行。','最慢一次会超时 1 ms','还有 3 ms 余量','通常是 3+4=7 ms，最慢却是 3+8=11 ms。双缓冲只是提供等待时间。','用最长持续时间重放一整串写入和采集事件。若写入能阻塞处理器，还要标出中断无法运行的时段。'],
    'st-h503-injected-stop-identity':['看到一笔完成，能认为整组结束吗？','一次请求要采 A、B、C。状态只说明 A 已写入，另外两个槽位还保留上轮的值。','当前只有 A 可确认','三项都已更新','单项完成和整组完成的统计单位不同。旧值也可能落在合理范围里。','用三种可识别的输入对照每个槽位，保留整组完成标记，并按对应勘误核对允许停止的时刻。'],
    'adi-ad7606c-readout-deadline':['这一帧来得及移出来吗？','单条数据线，每时钟移出 1 位，8 路各 18 位。串行时钟为 20 MHz，距结果被更新还有 7 μs。','即使无开销也来不及','余量约 0.8 μs','共需 144 个时钟。20 MHz 每微秒给 20 个时钟，至少要 7.2 μs，还没计入额外状态位。','从允许开始读取到结果更新画出可用窗口，核对最后一个有效位的位置，再扣掉片选等开销。'],
    'adi-ad7960-mux-quiet-window':['可以越晚切换通道越好吗？','假设下一次采样在 100 ns，模拟端需要 60 ns 稳定。当前转换的前 15 ns 需要保持输入开关安静。','理想切换窗口为 15 到 40 ns','只要晚于 15 ns 都行','开始不能早于 15 ns，结束不能晚于 100 − 60 = 40 ns。还要给开关动作时间与时序误差留余量。','分别改变切换时刻和输入电压差，观察旧通道干扰与新通道偏差。真实边界须按电路验证。'],
    'adi-ad4696-osr-sequence-budget':['三个槽位需要几次转换？','每次转换假设占 1 μs。A 一次出值，B 平均 4 次，C 平均 16 次，三路串行。','一轮至少 21 μs','一轮只需 3 μs','输出表只有三项，转换器却要做 1+4+16 次工作。忽略切换开销时，C 占整轮的 16/21。','分别标出每个通道的有效结果时刻。给 C 增加平均次数，也会推迟下一轮的 A。'],
    'adi-adxl355-fifo-read-clear-evidence':['第二次看不到标志，能排除溢出吗？','队列曾经溢出。中断先读状态并清除标志，日志线程稍后才读相同状态，期间没有新溢出。','日志可能只读到 0','两个地方一定都读到 1','读取本身改变了标志。日志看到的是中断读取之后的状态。','让一个入口读状态、保存快照和时间，其他模块复用快照。检查故障计数和快照序号。'],
    'nxp-rt1062-adc-etc-aperture-budget':['同一个触发，三路能看见同一瞬间吗？','甲转换器依次采 A 和 C，乙同时开始采 B。假设两台从 0 μs 起步，单次间隔 2 μs。','C 比 A 晚 2 μs 开始','三路都在 0 μs 开始','同一个触发能让两台并行起步，甲仍要先采完 A 才轮到 C。','把共同的斜坡输入送入三路教学模型。若斜率为 10 mV/μs，等长采样窗下 C 与 A 应差约 20 mV。'],
    'rpi-rp2040-e11-code-density':['只出现偶数码，能断定奇数码不存在吗？','用理想转换器观察一条斜坡，每次采样时电压恰好上升两格，从 0 码开始。','采样本身就会跳过奇数','一定是转换器缺码','采样点依次为 0、2、4、6。即便转换器能输出奇数码，输入也没有在那些位置停下来被读到。','把步幅改为四分之一格并改变起始相位，确认每个码区间都有足够覆盖后再分析。'],
    'adi-cn0608-bridge-reference-plane':['长线损失能在比值里抵消吗？','电源 5 V，导线使桥端只剩 4.9 V。假设固定载荷下电桥输出是桥端激励的 1%，即 49 mV。','用桥端作参考得到 1%','用电源端作参考得到 1%','49 mV ÷ 4.9 V = 1%，而除以 5 V 得 0.98%。分子与分母要跟随同一个激励变化。','固定载荷，分别记录电源、桥端和输出三点电压，改变导线等效电阻后比较两种比值。'],
    'st-g474-hrtim-postscaler-restart':['周期相同就能排除启动相位变化吗？','两次启动后，第一次观察到第 3、15、27 拍触发，第二次是第 7、19、31 拍。','间隔相同，首拍相差 4','启动完全一致','两列相邻项都差 12，但相对启动点整体错开 4 拍。只统计频率无法区分。','以同一启动信号对齐多次波形，分别记录第一拍和稳态间隔。再分辨触发变化与完成通知变化。'],
    'rls-ms10-thermal-datum':['热态归零后，远处为什么还能偏？','尺带均匀伸长万分之一。热态在起点把读数置零，原先相距 500 mm 的两道刻线现在隔多远？','500.05 mm','仍是 500 mm','归零改变位置起点，刻线间距仍按比例伸长。500 × 0.0001 = 0.05 mm。','在多个距离上记录读数和独立长度基准的差值。检查偏差是否随距离近似成比例，注明热固定点。'],
    'renishaw-rle-abbe-reference-lines':['两侧测量取平均一定能消除偏摆吗？','两条测量线在工作线两侧，分别相距 10 mm 和 30 mm。同一偏摆下产生 +1 μm 和 −3 μm 的误差。','简单平均仍差 −1 μm','正负相消，误差为 0','两侧距离不同，误差幅度也不同。若只有这种线性几何误差，给近侧 3/4、远侧 1/4 权重才会抵消。','用同一工作线定义偏距与正负号，再测量偏角。若结构还会弯曲，单一偏摆模型需要重新检查。'],
    'rpi-rp2040-round-robin-overflow':['轮询漏一个值，影响会持续几组？','A B C 循环转换，第一次 B 没有进队列。软件仍每三个值切一组，没有通道标签。','若不重对齐，后续也会错','只损失第一组 B','实际序列变为 A C A｜B C A｜B C A。队列删除了一个位置，硬件通道轮转却没有跟着退一步。','给三个输入不同的固定值，离线删除一个结果，检查解析程序能否识别断点、丢弃残组并重新对齐。'],
    'st-g474-injected-context-queue':['发了三次请求，就安排了三次转换吗？','可等待的配置槽位有两个，原本为空。写 A、B、C 期间没有取走任何配置，满时拒绝新项。','C 没排进去','C 会自动排在 B 后面','A 和 B 已占满两个槽位。发出写请求和硬件成功接受请求是两件事。','分开记录写入次数、队列满标志和完成次数。留出一个槽位后再做相同测试。'],
    'st-g474-pseudodiff-common-mode':['两组差值相同，平均电平也相同吗？','一组为 1.7 V 和 1.5 V，另一组为 2.7 V 和 2.5 V。共模电压指两根输入线的平均电压。','共模电压升高 1 V','共模电压仍是 0.2 V','两组相减都得 0.2 V。相加除以二却分别得到 1.6 V 和 2.6 V。','把两端单独电压、差值和共模值列成三栏，分别按手册允许范围检查。'],
    'dspic33ak-ptg-phase-burst':['触发了六次，得到了几个不同位置？','同一周期基准下，第一轮采样位置为 1、3、5 μs，第二轮为 3、5、7 μs。','共 4 个位置','共 6 个位置','3 与 5 各重复两次。若想拼出周期内更密的波形，先把相位去重。','将第二轮改为 2、4、6 μs，再比较覆盖位置。跨轮拼接还要求被观察的波形足够稳定。'],
    'nxp-s32k344-bctu-fifo-identity':['通道顺序正确，是否一定没有漏触发？','每个触发生成 A、B 两项。实际序列为 A₁ B₁ A₃ B₃，软件只能看到通道标签。','仍可能漏掉整组','A、B 交替就代表完整','第二组整组丢失后，A、B 仍然严格交替。队列达到四项只证明已经收到四项。','对照独立的触发编号和时间戳。缺一项看通道顺序，缺整组还要看时间和组数。'],
    'ti-ads131m04-fifo-restart-budget':['积了两帧，恢复时只按平时的速度读够吗？','待取两帧，距下一批到来还有 80 μs，希望在此之前清空。读每帧需 35 μs，中间另等 15 μs。','还差 5 μs','还余 10 μs','两帧搬运共 70 μs，加上等待是 85 μs。稳定运行时的单帧耗时无法代表追赶积压的耗时。','以恢复命令为起点，记录首帧、第二帧结束及下一次更新时刻。检查最短可用窗口。'],
    'beckhoff-el5031-oversampling-next-latch':['下一块起点能直接贴给当前块吗？','每块 4 个位置，点间隔 25 μs。时间戳 1000 μs 指向下一块第一点，块与块之间连续。','本块起点为 900 μs','本块起点为 925 μs','从当前第一点到下一块第一点要走四个间隔。当前四点为 900、925、950、975 μs。','把相邻两块的点全部展开，确认交界处既没有重叠一个点，也没有多跳一个间隔。'],
    'adi-ad4682-rolling-average-transition':['开始平均之前的旧样本还会起作用吗？','教学窗口保留最近四笔。模式改变后，窗口内容为 0、0、0、100，最新值是 100。','首个平均值为 25','首个平均值为 100','滚动平均每次只换掉窗口中最老的一项。若后面始终为 100，接下来依次输出 50、75、100。','给模式切换前后设置不同的恒定输入，再检查最初几帧。只看稳定后的输出区分不了窗口是否清空。'],
    'beckhoff-el5131-pdo-counter-preset':['标志位对上了，读数起点也一定对吗？','用一份简化的过程数据报文练习。字节依次是 01 00 34 12，实际计数从第 3 字节开始，低字节在前。','计数为 0x1234','计数为 0x3400','第 3 字节 34 放在低位，第 4 字节 12 放在高位。若从第 2 字节取数才得到 0x3400。','分别画出命令和回读的实际映射表。用高低字节明显不同的已知值检查偏移与字节序。'],
    'stm32f103-quadrature-filter-order':['先来的边沿，确认后还能排第一吗？','A 边沿在 0 μs 到达，确认耗时 4 μs。B 在 2 μs 到达，确认耗时 1 μs。','B 先被确认','A 先被确认','A 的确认时刻为 4 μs，B 为 3 μs。按确认后顺序判方向时，先后关系翻转。','把同样的确认延迟代入更慢的信号。若 B 晚到 8 μs，顺序恢复。比较快慢两档并保留原始两路边沿。'],
    'baumer-eb260f-iolink-count-continuity':['恢复时两位状态相同，轴一定没动吗？','中断前后都读到 00。合法正交周期依次为 00、01、11、10、00。','可能漏了一整周期','一定没有位移','不动与走完一圈状态序列都回到 00。即使恢复后的每一次跳变都合法，中断期间的圈数仍未知。','把输出恢复与累计位置恢复分开记录。借助独立位置基准复核，无法确认的区间保留无效标记。'],
    'ti-sincos-sample-skew-bidirectional':['为什么反转后偏差也跟着翻转？','假设测得的两路相差由固定项和随速度变号的时差项相加。相同转速幅值下，正转为 +4°，反转为 −2°。','固定项 +1°，正转时差项 +3°','固定项 +3°，正转时差项 +1°','两次相加再除以二，变号的部分抵消，固定项为 1°。相减除以二得到 3°。若正转时把整份 4° 都扣掉，反转残差会到 −6°。','再测两档速度并保持靶标和安装不变。若变号部分随速度近似成比例，再对照采样时刻检查等效时差。']
  };
  const lessons={
    driver:['运放增益 10，峰值一定会变成 10 倍吗？','信号源有 10 kΩ 内阻，输入负载也是 10 kΩ。设源峰值 0.1 V，频率 1 kHz，暂忽略带宽影响。','输出约 0.5 V 峰值','输出约 1 V 峰值','两只相等的电阻先把信号分成两半。运算放大器实际接到 0.05 V，放大 10 倍后约为 0.5 V。','在实验里改成 1000 kΩ 负载，再升高频率。先查信号进了多少，再判断放大器是否跟得上。'],
    adc:['半个最低有效位到底有多小？','模数转换器（ADC）把 3.3 V 范围分成 4096 格，即 12 位。假设采样结束时电容距离目标还差 0.5 mV。','超过半格','小于半格','一格称为最低有效位（LSB），宽 3300 ÷ 4096 ≈ 0.806 mV。半格约 0.403 mV，所以仍差一点。','把源阻抗调到 47 kΩ、起始电压 0.2 V、首样 12 位。采样窗口从 2 μs 增到 5 μs，看剩余误差何时小于半格。这只检查建立误差。'],
    reference:['参考升高 1%，压力也升高吗？','真值为 50 kPa，输入电压固定不变，参考电压上升 1%，暂时没有纹波。','显示约 49.50 kPa','显示 50.50 kPa','读数由输入除以参考后换算。分母变为原来的 1.01 倍，显示变为 50 ÷ 1.01 ≈ 49.50 kPa。','在实验里切到比率模式，若输入也同幅度跟随参考变化，分子分母的比例就不变。'],
    error:['两种误差为什么不能直接相加？','设置零点偏差 +1 kPa、增益偏差 +2%、随机噪声为 0，参考压力为 50 kPa。','显示 52 kPa','显示 53 kPa','零点偏差在任何输入下都加 1 kPa。增益误差随输入放大，此处是 50 × 2% = 1 kPa。','把参考改成 0 和 100，预期误差分别为 1 与 3 kPa。最后再加随机噪声，看哪些误差会被多次平均减弱。'],
    calibration:['两端校准后还要测中间吗？','把零点、增益偏差和噪声都调为 0，只留下 2 kPa 的中点弯曲误差。用 0 和 100 kPa 两点校准。','50 kPa 处仍读到 52 kPa','50 kPa 处一定准确','两端本来就准确，按它们拟合的直线无需改变。中间那段弯曲没有被这两个点描述。','观察 25 和 75 kPa 的残差，两处应各为 +1.5 kPa。保留未参与拟合的压力点做验收。'],
    debug:['改变一个条件能排除什么？','固定输入读数低 10 码。只把采样窗口延长，偏差缩小到 1 码。','值得检查采样建立','可直接认定零点偏差','采样建立是电容跟随目标电压的过程。给它更多时间后偏差减小，说明误差与时间条件有关。','固定采样窗口，只改变上一路输入。若偏差方向也跟着变，进一步支持电荷残留的解释。'],
    timing:['一次触发为何得到三个时刻？','单个转换器按 A、B、C 顺序工作。每路采样 1 μs，转换 2 μs，不重叠。触发在 0 μs。','C 从 6 μs 开始采样','C 从 2 μs 开始采样','一项占用 1+2=3 μs。A、B、C 分别从 0、3、6 μs 开始，整组到 9 μs 才完成。','把每路的采样开始、采样结束、转换结束分别标出来。若改用并行转换器，要按各自的时间轴重画。']
  };
  const scopes={
    driver:['带宽为 100 kHz，在这个频率还剩多少？','信号源峰值为 0.1 V，闭环增益为 10。10 kΩ 内阻与 100 kΩ 负载先分压，再通过一阶低通模型。','输出峰峰值约 1.29 V','输出峰峰值正好 2 V','先求低频峰值 0.1 × 100 ÷ 110 × 10 ≈ 0.909 V。到带宽处乘 0.707，再乘 2 将峰值换成峰峰值，约为 1.286 V。','把上方频率设为 100 kHz。再降到 1 kHz 观察输出，若仍达不到 2 V，回看输入分压。'],
    adc:['采样窗口关上后，电容还会继续追赶吗？','采样电容从 0.2 V 开始向 2.8 V 充电，时间常数为 0.48 μs。假设只接通 1 μs，断开后理想保持。','保持约 2.476 V','等待足够久便保持 2.8 V','1 μs 结束时差值约为 2.6 × exp(−1 ÷ 0.48) ≈ 0.324 V。此时断开输入，电压停在 2.8 − 0.324 ≈ 2.476 V。','保持采样时间为 1 μs，把光标拖到 3 μs，读数不会继续上升。然后把采样时间本身增到 3 μs，再比较。']
  };
  const chapters={
    optical:['刻线数和计数值为什么能差四倍？','假设每圈 A 相有 500 个周期，B 相相差四分之一周期。完整统计两相的上升沿和下降沿。','每圈 2000 次','每圈 1000 次','每个电周期 A、B 各贡献两个边沿，500 × 4 = 2000 次。这里数的是可区分的跳变。','仅数 A 上升沿得到 500 次。改变计数方式能改变数字步距，不能证明机械误差也缩小四倍。'],
    magnetic:['磁场强弱能单独告诉你方向吗？','平面磁场的两个分量分别为 (3,4) 和 (−3,4)，单位均为毫特斯拉。','大小一样，方向不同','大小一样，方向相同','两者长度都是 √(3²+4²)=5。第一组指向右上方，第二组指向左上方。','保留两个分量的正负号，交换其中一个分量的方向，看估计角落在哪个象限。'],
    inductive:['两路信号同时变弱，角度一定变吗？','感应读头解调后的两路幅值从 (3,4) 等比例变成 (1.5,2)，并假设偏移已消除。','理想角度保持不变','角度也减半','解调是从高频载波中取出随位置变化的量。向量等比例缩短，方向仍相同，幅值却只剩一半。','给其中一路加固定偏差再比较。信号越弱，同样大小的偏差越容易推偏角度。'],
    phase:['为什么求相位要同时保留两个符号？','把余弦分量作为横轴、正弦分量作为纵轴。两组坐标为 (1,1) 和 (−1,−1)。','角度分别为 45° 和 225°','角度都是 45°','纵轴除横轴都等于 1，除法丢了象限。双参数反正切 atan2 同时接收纵、横分量，因此能区分它们。','在相图上比较这两个角，再试 90°。若两路同时为零，向量没有可用方向。'],
    vernier:['两条码道怎样认出整圈中的位置？','简化成 5 周期与 4 周期，零位相同。转到整圈的 30% 时，两路分别走过 1.5 和 1.2 个电周期。','两路小数之差为 0.3 圈','两路小数之差为 0.1 圈','相位只保留小数，0.5 − 0.2 = 0.3。因为周期数只差 1，差相位恰好一整圈重复一次。','改为 6 与 4，周期差变成 2。轴在 30% 和 80% 时都会得到 0.6，单靠差值就会混淆。'],
    mns:['半圈处三个相位怎么看？','主道 M 有 1024 周期，N 有 1023，S 有 992。零位已对齐，正好转到半圈。','主道周期编号是 512','主道相位为零，所以在起点','三路走过 512、511.5、496 个周期，小数为 0、0.5、0。粗位置取 −0.5 的非负小数部分得 0.5，段内位置为 0，于是段号 16，主道编号 512。','和起点对照。起点三路小数全为 0，只有把不同码道的信息合起来才能区分这两个位置。'],
    validation:['跨过零点，误差是接近一圈吗？','基准给出 359.9°，编码器给出 0.1°。两者都按一圈循环，求读数相对基准的最短角差。','+0.2°','−359.8°','把 0.1° 暂写成相邻圈的 360.1°，再减去 359.9°，得到 +0.2°。','交换两者应得到 −0.2°。若目标是累计行程，还需独立圈数或相邻位移小于半圈等条件。'],
    faults:['接收到的数据没变，轴一定没转吗？','两次采样间隔为 100 ms，读数都为 30°。装置只输出单圈角度。','也可能正好转了一圈','可以确认完全静止','600 转/分相当于每秒 10 圈，100 ms 内刚好转完一圈。两次单圈角度仍然相等。','先核对新帧标记，再提高采样频率或对照独立圈数。相同位值无法单独证明静止。'],
    devices:['四个像素能产生多少个方向分量？','假设每个像素都能测量 X、Y、Z 三个方向。现在只选 A、B 两个像素，比较它们的 X 分量。','本次相减只用两个标量','需要先把六个数全部相加','像素表示测量位置，轴表示测量方向。选两个位置的同一方向才能直接解释它们的差。','先画出两个点和它们共用的坐标轴，再标出目标量由哪一对读数组成。'],
    principle:['目标也完全相同会怎样？','假设目标磁场在两点均为 +2 mT，外部干扰也都为 +3 mT，计算两点的半差。','结果为 0 mT','留下 2 mT 目标','两个像素都读到 5 mT，(5−5) ÷ 2 = 0。差分一起消掉了目标和干扰。','重新布置测点，使目标在两处有足够差异，再验证外部干扰是否仍近似相同。'],
    experiment:['只改变 A 点 1 mT，半差会偏多少？','原先两点为 +5 和 +1 mT，保持 B 不变，让 A 变为 +6 mT。','偏高 0.5 mT','偏高 1 mT','原来半差是 2 mT，现在为 (6−1)/2 = 2.5 mT。只有单侧新增的那部分被除以二。','改为两边同时增加 1 mT，检查结果是否回到 2 mT。先确认共同变化，再判断局部影响。'],
    verify:['均匀场下通过能覆盖附近的磁体吗？','同一位置下，均匀场给 A、B 各加 4 mT，附近磁体却分别给它们加 4 和 2 mT。','附近磁体仍留下 1 mT 半差','两种变化都会消掉','均匀场贡献 (4−4)/2 = 0，局部变化贡献 (4−2)/2 = 1 mT。','按位置与干扰源距离分别记录两点原始读数。保留最差条件，不能只看整圈平均值。']
  };

  /** 保持作答在当前推演内，翻页不碰站点学习记录，也不改变主实验的参数。 */
  function promptFor(id,[title,setup,correct,trap,math,verify],compact=false) {
    const make=(tag,value,cls)=>{
      const el=document.createElement(tag);
      el.textContent=value;
      if(cls)el.className=cls;
      return el;
    };
    const box=make(compact?'details':'div','','reason-bench');
    box.dataset.problem=id;
    const head=make(compact?'summary':'div','','reason-head');
    head.append(make('span',compact?'跟算一次':'先判断','reason-mark'),make('strong',title));
    const task=make('div','','reason-task');
    const options=make('div','','reason-options');
    const reply=make('div','','reason-reply');
    reply.setAttribute('role','status');
    reply.setAttribute('aria-atomic','true');
    // 用题名决定顺序，重读时不随机换位。
    const choices=[correct,trap];
    if([...title].reduce((s,c)=>s+c.codePointAt(0),0)%2)choices.reverse();
    for(const [index,choice] of choices.entries()) {
      const button=make('button',choice);
      const letter=make('span',index?'B':'A','answer-letter');
      letter.setAttribute('aria-hidden','true');
      button.prepend(letter);
      button.type='button';
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click',()=>{
        for(const option of options.children){
          option.setAttribute('aria-pressed',String(option===button));
          option.removeAttribute('data-result');
        }
        const ok=choice===correct;
        button.dataset.result=ok?'right':'retry';
        reply.dataset.result=button.dataset.result;
        reply.replaceChildren(make('strong',ok?'判断正确':'再想一步 · '+correct),make('span',math),
          make('strong','怎么验证'),make('span',verify));
        if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
          reply.animate?.([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:250,easing:'ease-out'});
      });
      options.append(button);
    }
    task.append(make('div',setup),options,reply,make('small','独立教学假设 · 数值仅供推算，器件条件见正文。'));
    if(id==='stm32f103-dma-wrap-history')task.insertBefore(ringDemo(),options);
    box.append(head,task);
    return box;
  }

  /** 根据写入帧数逐格推导缓冲区内容。角标标记下一写入位置，不用覆盖后的值倒推历史。 */
  function ringDemo(){
    const demo=document.createElement('div');
    demo.className='ring-demo';
    demo.innerHTML='<div class="ring-values"><b></b><b></b><b></b><b></b></div><label>已写入 <output></output> 帧<input aria-label="模拟连续写入帧数" type="range" min="0" max="9" value="5"></label><small>格内为帧序号，橙色三角标出下一次写入的位置。</small>';
    const slider=demo.querySelector('input');
    function draw(){
      const n=Number(slider.value);
      demo.querySelector('output').textContent=n;
      demo.querySelectorAll('b').forEach((cell,i)=>{
        const last=n-(n-i+3)%4;
        cell.textContent=last>0?last:'—';
        cell.classList.toggle('ring-next',i===n%4);
      });
    }
    slider.addEventListener('input',draw);
    draw();return demo;
  }

  // 每类故障配一幅概念图。曲线只标示典型形状，无测量刻度，避免被误用为器件波形。
  const drawings={
    drift:['M0 37H180','M0 38L10 37 20 39 30 36 40 35 50 35 60 33 70 34 80 30 90 27 100 27 110 24 120 25 130 21 140 18 150 18 160 15 170 12 180 11'],
    jitter:['M0 30H180','M0 31L8 25 13 35 21 24 28 39 32 28 39 33 46 17 51 39 58 32 62 35 70 26 75 29 79 23 85 38 90 34 97 15 103 42 108 25 113 35 120 30 125 18 130 45 136 26 142 36 148 27 154 32 160 14 166 44 172 26 180 30'],
    mixed:['M0 12H32V47H82V12H124V47H180','M0 12H32C40 39 42 41 82 47C91 16 93 15 124 12C130 43 143 45 180 47'],
    lost:['M0 41H10V16H20V41H42V16H52V41H74V16H84V41H106V16H116V41H138V16H148V41H170V16H180','M0 41H10V16H20V41H42V16H52V41H138V16H148V41H170V16H180'],
    slow:['M0 46H45V14H180','M0 46H45C69 46 85 36 97 27S132 14 180 14'],
    sync:['M0 30Q22 -8 45 30T90 30T135 30T180 30','M0 49Q11 49 22 30T67 30T112 30T157 30Q168 11 180 11'],
    protocol:['M0 41H20V16H39V41H50V16H85V41H104V16H126V41H148V16H180','M0 41H20V16H39V41H50V16H85V41H110V16H116V41H148V16H180'],
    position:['M0 22H12V5H32V22H52V5H72V22H92V5H112V22H132V5H152V22H172V5H180','M0 52H22V35H42V52H62V35H82V52H102V35H122V52H142V35H162V52H180']
  };
  function trace(key){
    const [a,b]=drawings[key]||drawings.sync;
    return '<svg viewBox="0 0 180 60" aria-hidden="true" focusable="false"><path class="plot-ref" d="'+a+'"/><path class="plot-issue" pathLength="1" d="'+b+'"/></svg>';
  }
  function diagram(key){
    const el=document.createElement('span');
    el.className='issue-plot';
    el.innerHTML=trace(key)+'<span>'+window.SensorGuide.topics[key]+' · 示意</span>';
    return el;
  }
  const hints={
    drift:'绿虚线代表固定输入的理想读数，橙线的中心随时间偏移。保持输入不变，记录温度和参考值，比较开机前后的均值。',
    jitter:'橙线在绿虚线两侧摆动。固定输入，分别记下平均值与波动范围。两组平均值接近，峰峰值仍可能差很多。',
    mixed:'绿虚线已经切换到下一路，橙线还在向新值靠近。保留通道号，比较切换后首笔读数与后续几笔。',
    lost:'绿虚线标出预期出现的事件，橙线中间有缺口。只看末端记录，无法区分事件没发生、数据被覆盖和日志漏记。',
    slow:'绿虚线跳变后，橙线隔了一段时间才接近新值。比较输入变化时刻、结果就绪时刻和画面刷新时刻，找出等待发生在哪里。',
    sync:'两条曲线周期相同，波峰却没对齐。先核对两个通道实际采样的时刻，再归因于信号自身的相位差。',
    protocol:'橙线中有一个脉冲比绿虚线窄。这里借时序差异说明异常，排查时仍需按具体协议核对帧界、标志位和有效数据。',
    position:'绿虚线和橙实线代表两路相差四分之一周期的方波。看哪一路先翻转，再按实际接线和计数方向判断正反转。'
  };
  function expandPlot(key){
    const details=document.createElement('details');
    details.className='case-signal';
    const summary=document.createElement('summary');
    const graphic=diagram(key);
    const tip=document.createElement('b');
    tip.textContent='读图';
    graphic.querySelector('span').append(tip);
    summary.append(graphic);
    const copy=document.createElement('p');
    copy.textContent=hints[key]+' 图中未使用实测数据。';
    details.append(summary,copy);
    return details;
  }
  /** 搜索结果由原检索器更新。只观察卡片容器第一层，输入词与波形拖动互不触发重绘。 */
  let observer,readoutObserver;
  /** 机械角投影到码盘外圈；电角度用原示教器输出的同一对 X、Y 分量作相量图。
   * 读取现有 SVG 采样点而非根据帧率积分，拖动、自动慢转和标签恢复共享同一帧。 */
  function installMeter(root){
    const cover=root.querySelector('.engine-cover');
    const plate=cover?.querySelector('.rotary-plate'),plot=cover?.querySelector('.mini-plot');
    if(!plate||!plot||!window.MutationObserver)return;
    const points=plot.querySelectorAll('.signal-point'),slider=cover.querySelector('.rotate-control input');
    if(!slider||points.length!==2||!plate.querySelector('.stack-guide'))return;
    const ns='http://www.w3.org/2000/svg',repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    if(!plate.querySelector('.bearing-scale')){
      const scale=document.createElementNS(ns,'g');
      scale.setAttribute('class','bearing-scale');scale.setAttribute('pointer-events','none');
      scale.setAttribute('transform','translate(310 217) scale(1 .528)');
      scale.innerHTML='<circle r="276" stroke="#abbdad" fill="none" stroke-width="1.4"/>'+
        repeat(144,i=>'<path transform="rotate('+i*2.5+')" d="M0 -273v'+(i%12===0?18:i%4===0?12:6)+'" stroke="#447166" stroke-width="'+(i%12===0?2.8:1.35)+'"/>')+
        '<circle class="bearing-arc" r="281" pathLength="360" transform="rotate(-90)" fill="none" stroke="#be5520" stroke-width="4" stroke-linecap="round"/>'+
        '<g class="bearing-cursor"><path d="M-9 -303H9L0-283Z" fill="#b24a1d"/><circle r="5" cy="-281" fill="#f6bb70" stroke="#943710" stroke-width="2"/></g>';
      plate.querySelector('.stack-guide').before(scale);
      const polar=document.createElementNS(ns,'svg');
      polar.setAttribute('aria-hidden','true');polar.setAttribute('viewBox','0 0 80 80');
      polar.setAttribute('class','polar-reading');
      polar.innerHTML='<g fill="none"><circle r="31" cx="40" cy="40" stroke="#67938b"/><path d="M4 40H76M40 4V76" stroke="#65918b" stroke-dasharray="2 3"/>'+
        repeat(36,i=>'<path transform="translate(40 40) rotate('+i*10+')" d="M0 -35v'+(i%3===0?4:1.7)+'" stroke="#88aba0"/>')+
        '<path class="polar-x" stroke="#89e5c8" stroke-width="2.2"/><path class="polar-y" stroke="#f8ad66" stroke-width="2.2"/>'+
        '<path class="polar-radius" stroke="#fff4d2" stroke-width="1.7"/><circle class="polar-tip" r="3" fill="#fdf3d4"/></g>';
      plot.prepend(polar);
    }
    const node=s=>cover.querySelector(s),radial=node('.polar-radius'),tip=node('.polar-tip');
    const xx=node('.polar-x'),yy=node('.polar-y'),arc=node('.bearing-arc'),marker=node('.bearing-cursor');
    function sync(){
      const angle=Number(slider.value);
      arc.setAttribute('stroke-dasharray',angle+' 360');
      marker.setAttribute('transform','rotate('+angle+')');
      const x=40+31*(29-Number(points[0].getAttribute('cy')))/21;
      const y=40-31*(29-Number(points[1].getAttribute('cy')))/21;
      xx.setAttribute('d','M40 40H'+x);yy.setAttribute('d','M'+x+' 40V'+y);
      radial.setAttribute('d','M40 40L'+x+' '+y);tip.setAttribute('cx',x);tip.setAttribute('cy',y);
      slider.style.setProperty('--dial-pos',angle/3.5999+'%');
    }
    sync();readoutObserver=new MutationObserver(sync);
    readoutObserver.observe(points[0],{attributes:true,attributeFilter:['cy']});
    readoutObserver.observe(slider,{attributes:true,attributeFilter:['aria-valuetext']});
  }
  function illustrate(root,route,id){
    observer?.disconnect();
    readoutObserver?.disconnect();
    installMeter(root);
    const guide=window.SensorGuide;
    if(!guide)return;
    const cards=root.querySelector('.field-examples,.case-list');
    if(cards){
      const decorate=()=>{
        for(const card of cards.querySelectorAll('.field-example,.case-card')){
          if(card.querySelector('.issue-plot'))continue;
          const link=card.matches('a')?card:card.querySelector('h2 a');
          const key=guide.cards.get(link?.hash.split('/')[1])?.tags[0];
          if(!drawings[key])continue;
          const graph=diagram(key);
          if(card.matches('a'))card.insertBefore(graph,card.querySelector('small'));
          else card.append(graph);
        }
      };
      decorate();
      observer=new MutationObserver(decorate);
      observer.observe(cards,{childList:true});
    }
    // 在现象索引中提供形状提示，沿用原生按钮的选择状态和键盘行为。
    for(const button of root.querySelectorAll('.case-topics button[data-topic]')){
      const key=button.dataset.topic;
      if(drawings[key]&&!button.querySelector('svg'))button.insertAdjacentHTML('afterbegin',trace(key));
    }
    if(route==='case'){
      const head=root.querySelector('.engineering-case .page-head');
      const key=guide.cards.get(id)?.tags[0];
      if(head&&drawings[key])head.append(expandPlot(key));
      // 分镜和导读使用同一套教学假设，紧挨着读。下面的厂商资料保留原有条件。
      if(head)window.SensorReplay?.(head,id);
    }
  }

  /** 案例页重建正文后再挂题。只在真实内容页插入，保留手册与实验的原始结构。 */
  function attach(){
    const root=document.querySelector('#main');
    if(!root||root.querySelector('.reason-bench'))return;
    const [route,id]=location.hash.slice(1).split('/');
    illustrate(root,route,id);
    if(route==='scope'&&Object.hasOwn(scopes,id)){
      root.querySelector('.scope-topic')?.after(promptFor(id,scopes[id]));
    }else if(route==='case'&&Object.hasOwn(cases,id)) {
      const start=root.querySelector('.engineering-case .explanation');
      const exercise=promptFor(id,cases[id]);
      start?.before(exercise);
      // 直接进入判断题，保留原文锚点与返回路径，键盘读者可继续选择答案。
      const practice=document.createElement('button');
      practice.type='button';practice.className='reason-jump';practice.textContent='试做一题 ↓';
      practice.addEventListener('click',()=>{
        exercise.tabIndex=-1;
        exercise.focus({preventScroll:true});
        exercise.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      });
      root.querySelector('.brief-actions')?.append(practice);
    }else if(route==='lesson'&&Object.hasOwn(lessons,id)){
      root.querySelector('.lab')?.after(promptFor(id,lessons[id]));
    }else if(route==='timing'){
      root.querySelector('.timing-article .page-head')?.after(promptFor(route,lessons.timing));
    }
  }
  if(document.querySelector('#main')){
    attach();
    window.addEventListener('hashchange',attach);
    // 波形示教保留仪表，只替换地址而不触发 hashchange，切换时跟随更新题面。
    document.addEventListener('click',event=>{
      const mode=event.target.closest('.scope-topic [data-scope]')?.dataset.scope;
      if(!Object.hasOwn(scopes,mode))return;
      const current=document.querySelector('#main .reason-bench');
      if(current&&current.dataset.problem!==mode)current.replaceWith(promptFor(mode,scopes[mode]));
    });
  }else{
    for(const [id,exercise] of Object.entries(chapters)){
      const section=document.querySelector('main section#'+id);
      if(section)section.append(promptFor(id,exercise,true));
    }
  }
})();
