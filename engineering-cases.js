/* Source-checked engineering reading. No hardware connection, executable vendor code, or progress migration. */
window.SensorCases = [
  {
    id: 'ti-tipd120', maker: 'TI', title: '三线 RTD：先消掉失配，再谈标定',
    subtitle: 'TIPD120 · 比率测量 / 电流换向 / 精密电阻台架',
    question: '为什么用了 24 位 ADC，仍然要交换两路激励电流？',
    summary: '把共模漂移、引线误差、标定残差和真实温度误差分开验收。',
    published: '2013-12', revision: 'SLAU520A · 2014-11 修订', verified: '2026-10-17',
    evidence: '厂商参考设计 + 精密电阻台架实测', reproduction: '未本站实物复现', status: '待学习',
    lessons: ['reference', 'calibration', 'adc'],
    conditions: 'ADS1247；AVDD/DVDD 3.3 V；双路 IDAC 各 1 mA；PGA ×4；20 SPS；RREF 820 Ω。原文给出寄存器配置与 chopping 方法，未给出可锁定的测试固件版本或哈希。',
    sources: [
      {id:'report', label:'TI SLAU520A · §§3、6 / pp.8–10、22–26', url:'https://www.ti.com/lit/pdf/SLAU520', date:'首发 2013-12；修订 2014-11（PDF 页脚）'},
      {id:'design', label:'TI TIPD120 · 参考设计与设计文件', url:'https://www.ti.com/tool/TIPD120', date:'页面列出的文档日期与 PDF 页脚不同；本文版本以 PDF 为准'}
    ],
    blocks: [
      {label:'01 / THE REAL CONSTRAINT', title:'三根线省成本，也引入匹配条件', paragraphs:[
        '厂商方案：ADS1247 把 PGA、ADC、复用器和两路电流源集成起来。输入与参考采用比率结构；交换两路 IDAC 后分别测量、取平均，减轻电流失配。TI 还提示，输入与参考的差分滤波应匹配。',
        '本站分析：比率结构首先处理共同变化；三线引线补偿还有“对应引线足够匹配”的前提。电流更大能提高信号幅度，却会增加自热，也可能耗尽电流源和 PGA 的电压余量。不能把这几类误差一起交给一次数字标定。'
      ], sourceIds:['design','report']},
      {label:'02 / WHAT WAS MEASURED', title:'测的是采集电路，不是整个温度系统', paragraphs:[
        '厂商实测：§6.1 用校准过的精密电阻代替 RTD，覆盖 20–400 Ω；增益/偏移校正后，报告最大电阻误差 ±0.00415 Ω。§6.2 在 220 Ω 下记录 1,000 点，峰峰噪声约 3.45 µV。',
        '本站判断：这证明了该台架的电路表现，不能覆盖探头公差、自热、热接触、滞后与真实环境温漂。原文未给出可供本站复核的逐点原始数据，也未在此段明确独立留出验证集；不要把拟合后的曲线直接当作独立验收。'
      ], sourceIds:['report']},
      {label:'03 / CALCULATE, DO NOT CLAIM', title:'把电阻残差换成温度，要写明工作点', formula:'0.00415 Ω ÷ 0.39083 Ω/°C ≈ 0.0106 °C\nP = I²R：1 mA、100 Ω 时，探头耗散 0.1 mW', paragraphs:[
        '理论换算：第一式使用 Pt100 在 0 °C 附近的灵敏度，复核原文式 (49)，不是全温区实测温差。第二式只算电功率；没有探头散热系数和安装条件，不能由 0.1 mW 推出自热温升。',
        '可迁移方法：先以电阻标准隔离电路问题，再接探头验证热学问题。换成其他 ADC、Pt1000 或更长电缆时，应重新核算参考、输入共模、激励余量、滤波和完整成对测量的耗时，不能照搬 20 SPS 为最终刷新率。'
      ], sourceIds:['report']},
      {label:'04 / BENCH ACCEPTANCE', title:'待执行的台架验收清单', paragraphs:['以下为本站建议，尚未执行。仅用于已确认安全隔离的低压台架；换接电阻和探头前断电，先按器件额定值核对连接。'], bullets:[
        '冻结记录：板卡版本、寄存器、供电、室温、参考电阻实测值和标准器不确定度；保留未标定原始码。',
        '在低、中、高电阻点比较“不交换 / 成对交换”。每次换向后等待规定的模拟与数字滤波建立，标记有效样本，不把旧码混进新相位。',
        '另选未参与拟合的电阻点，报告最大绝对残差、重复性、样本数和刷新延迟。门限来自应用误差预算，不直接照抄厂商最佳结果。',
        '最后连接实际探头，改变激励电流、引线和安装介质；检查残差是否随之变化。电阻台架通过、探头不通过时，继续查自热与热耦合。'
      ]},
      {label:'05 / BEFORE YOU REUSE', title:'什么值得学，什么需要重新证明', paragraphs:[
        '值得学的是分层验收：先确认模拟结构抵消了什么，再校准能拟合的项，最后验证未进入模型的项。三线方案适合有线数约束、引线匹配可控的场景；极低误差或引线变化明显时，应比较四线方案的成本和收益。',
        '接口检查重点是“配置与数据属于同一次测量”：把电流方向、增益、参考、有效标志与每个样本一起保存。本文不提供 SPI 时序或寄存器写入脚本；真实固件必须按具体器件文档验证。'
      ]}
    ]
  },
  {
    id: 'adi-cn0359', maker: 'ADI', title: '电导率：量程正确，还要激励正确',
    subtitle: 'CN0359 · 交流激励 / 模拟前端 / 自动量程 / 温度补偿',
    question: '精密电阻测得很准，为什么换成液体探头后仍会漂？',
    summary: '同看电路精度与探头物理，别让自动量程掩盖电极和温度问题。',
    published: '2015-11', revision: 'CN-0359 Rev. C · 2023-02', verified: '2026-10-17',
    evidence: '厂商参考设计台架 + 工程技术文章', reproduction: '未本站实物复现', status: '待学习',
    lessons: ['driver', 'reference', 'calibration', 'debug'],
    conditions: 'EVAL-CN0359-EBZ / ADuCM360 / AD8253；评估供电 6 V；交流激励、双极性采集与软件自动量程；可接 Pt100/Pt1000。评估板带预装固件，原文未指定测试固件版本或哈希。',
    sources: [
      {id:'report', label:'ADI CN-0359 Rev. C · pp.4–9 / Figure 6', url:'https://www.analog.com/media/en/reference-design-documentation/reference-designs/cn0359.pdf', date:'首发 2015-11；Rev. C 2023-02（p.10 修订记录）'},
      {id:'article', label:'ADI Analog Dialogue · 电导率测量工程文章', url:'https://www.analog.com/en/resources/analog-dialogue/articles/fully-automatic-self-calibrated-conductivity-measurement-system.html', date:'所读网页未显示可确认的原始发布日期；仅作工程背景，硬件版本以 Rev. C 为准'}
    ],
    blocks: [
      {label:'01 / THE REAL CONSTRAINT', title:'探头会被测量方法本身改变', paragraphs:[
        '厂商设计：交流激励配合电压/电流采集，AD8253 自动调增益，使 ADC 读数处于满量程的 10%–90%。Rev. C 强调激励幅度、频率和残余直流应符合探头要求，避免电解与极化。',
        '工程背景：ADI 的技术文章区分电导 G（S）与电导率 κ（S/cm）；后者还依赖探头池常数 K。温度补偿与探头几何同样进入测量链，因此“自动测量”不代表任意探头接上就准确。'
      ], sourceIds:['report','article']},
      {label:'02 / WHAT WAS MEASURED', title:'先确认 <0.1% 到底属于哪场测试', paragraphs:[
        '厂商实测：Rev. C Figure 6 使用 1 Ω–1 MΩ 精密电阻模拟电导池，报告最大误差 <0.1%。同页约 0.6% 的最坏情况预算和 0.22% 的 RSS 估算是计算，不能与这条实测曲线互换。',
        '本站判断：电阻不会极化，也没有溶液的温度梯度与污染。此测试有助于隔离电子链路，但不能推出全部真实溶液、全部探头或全宣传量程都有 <0.1% 误差；报告也没有提供这一测试的完整原始数据与不确定度预算。'
      ], sourceIds:['report']},
      {label:'03 / CALCULATE, DO NOT CLAIM', title:'一次温差，可能盖过整个前端误差', formula:'G = I / V；κ = K × G\n示意假设：温度系数 2%/°C × 温差 0.2 °C ≈ 0.4%', paragraphs:[
        '理论示意：第二式是人为选择参数的局部一阶估算，不是 CN0359 的实测结果或任何溶液的固定系数。若应用只容许 0.2% 误差，这个例子说明应先核对温度与补偿模型，而不是只换更高位 ADC。',
        '本站分析：自动增益减少小信号被噪声吞没或大信号削顶的风险，却产生量程切换瞬态。必须把增益状态和有效采样配对，检查切换附近连续性；不能把不同增益下的原始码直接拼成同一物理量。'
      ]},
      {label:'04 / BENCH ACCEPTANCE', title:'待执行的台架验收清单', paragraphs:['以下为本站建议，尚未执行。先使用安全隔离低压电源和电阻负载；液体测试遵循探头与样品安全要求，不用于判断饮用水是否安全。'], bullets:[
        '记录板卡/固件、激励幅度与频率、量程、原始 ADC 码、池常数、温度和补偿系数。更改接线前断电。',
        '先用可溯源电阻跨量程测试，特别测增益切换边界的上下行；分别报告稳态误差、瞬态、丢弃样本数和恢复时间。',
        '接入适合量程的已知标准液与探头，待温度稳定，比较补偿前后结果；另用未参与调整的标准液验证。门限应包含标准液和温度计的不确定度。',
        '在探头允许范围内检查激励改变、气泡、清洁、浸入深度与线缆是否引入漂移。电阻通过而标准液失败时，先查物理边界与温度，不先加重滤波。'
      ]},
      {label:'05 / BEFORE YOU REUSE', title:'更好的方案，取决于你测什么', paragraphs:[
        '可迁移的是“电阻替代台架 → 真实介质 → 独立验证”的分层方法，以及量程状态与样本有效性绑定。低功耗、小尺寸、隔离要求或高速变化场景未必适合这套前端，应重新比较功耗、成本、更新率和传感器接口。',
        '保留原始量、补偿后量、温度与质量标志，比只向上位机发送一个漂亮数值更有助于排障。此建议是本站的接口设计思路，不是对参考板已有协议功能的声称。'
      ]}
    ]
  },
  {
    id: 'st-an4073', maker: 'ST', title: 'STM32 ADC：固件活动也会进入噪声',
    subtitle: 'AN4073 §3 · Flash/ART / 码分布 / 平均与延迟',
    question: '关闭所有加速功能，就一定让 ADC 更安静吗？',
    summary: '用同条件对照测试分离数字活动、码分散与绝对测量误差。',
    published: '2012-03-19', revision: 'AN4073 Rev. 5 · 2013-07-02', verified: '2026-10-17',
    evidence: 'MCU 厂商典型实验室对照测试', reproduction: '未本站实物复现', status: '待学习',
    lessons: ['adc', 'error', 'debug'],
    conditions: '仅取 §3：STM32F407ZGT6 最小测试板，25 °C；VDD/VDDA/VREF+ 均 3.3 V；CPU 144 MHz，ADC 36 MHz、12 bit、3 周期采样；通道 2 单次转换，每个固定输入采集 50,000 次。原文附算法，未锁定编译器或固件构建版本。',
    sources: [
      {id:'report', label:'ST AN4073 Rev. 5 · §3 / Tables 2、4、5', url:'https://www.st.com/resource/en/application_note/an4073-how-to-improve-adc-accuracy-when-using-stm32f2xx-and-stm32f4xx-microcontrollers-stmicroelectronics.pdf', date:'首发 2012-03-19；Rev. 5 2013-07-02（p.31）'}
    ],
    blocks: [
      {label:'01 / THE REAL CONSTRAINT', title:'输入不变，软件配置仍能改变分布', paragraphs:[
        '厂商测试比较 ART 全开、全关、以及数据/指令缓存开但预取关三种配置，同时比较原始码与平均。输入取 0.3、1.65、3 V。这个设计把固件状态也当作测量条件。',
        '本站分析：用“开关全部关闭”代替受控实验并不可靠。数字活动可能经供电、参考或衬底影响采样；调整缓存也会改变执行时序。应比较同样输入、时钟和业务负载，而不是只看某一次曲线更平。'
      ], sourceIds:['report']},
      {label:'02 / WHAT WAS MEASURED', title:'±5 LSB 围绕众数，不是围绕真值', paragraphs:[
        '厂商实测：1.65 V、4 点平均时，ART 全开表中的码分散为 13 LSB，超出众数 ±5 LSB 的比例为 0.05%；缓存开、预取关时分别为 8 LSB、0%。数据来自 Tables 2、4 的同条件栏位。',
        '口径限制：0% 只表示该批样本未越过所定义窗口，不是永不越界。这里也不是绝对电压误差、ENOB 或全温保证。ST 在首页明确说明这些是典型实验室参考数据，未作量产测试。'
      ], sourceIds:['report']},
      {label:'03 / CALCULATE, DO NOT CLAIM', title:'平均得到的收益，要与更新时间一起交付', formula:'理想原始采样间隔 = 1 / 2.4 MSPS ≈ 0.417 µs\n4 次采集的理想时间下限 ≈ 1.667 µs（未计计算与调度）', paragraphs:[
        '厂商计算耗时对照：Table 5 的 4 点平均为 18 CPU 周期，8 点排序后丢弃 4 点为 517 周期；后一实现未优化，不能当所有排序算法的固定成本。',
        '理论推算：上式仅由该配置的原始速率换算。数据传输、算法、调度与窗口群延迟仍要另计。噪声下降不能自动证明零点、增益或采样建立偏差也消失；这正是“误差与重复性”实验需要区分的事。'
      ], sourceIds:['report']},
      {label:'04 / BENCH ACCEPTANCE', title:'待执行的台架验收清单', paragraphs:['以下为本站建议，尚未执行。使用已知安全隔离的低压信号源，先核对 MCU 引脚输入范围、模拟供电和公共参考。'], bullets:[
        '先锁定芯片具体型号/修订与勘误，记录编译器、优化级别、时钟、采样周期、缓存/预取及业务负载。不可把 §3 的结论和 §4 的 F42x/F43x 选项混用。',
        '固定低、中、高三个输入，按相同样本数比较配置；保存原始码直方图、相对参考的均值误差、标准差、峰峰值和越界计数。',
        '在安静状态与代表性通信/计算负载下重复，检查与采样时序的相关性；若更改配置也改变吞吐量，先控制这个混杂因素。',
        '用阶跃测响应，实测总采样到输出延迟、CPU 占用与丢样。应用验收门限应同时约束误差和延迟，不只约束曲线平滑度。'
      ]},
      {label:'05 / BEFORE YOU REUSE', title:'可复制的是对照方法，不是通用开关处方', paragraphs:[
        '这份资料适合学习如何把固件配置纳入模拟测量实验。换到 STM32 其他系列或其他 MCU，Flash、缓存、总线、ADC 结构都可能不同；先读具体参考手册与勘误，再建立自己的对照矩阵。',
        '本篇没有覆盖所有 MCU 厂商，也不证明 ST 的方案比其他厂商更好。是否采用一种优化，应由目标硬件、实际噪声来源、业务时限和可重复证据决定。'
      ]}
    ]
  }
,
{
  "id": "st-adc-overrun",
  "maker": "ST",
  "title": "ADC 停流：恢复搬运之前，先恢复帧边界",
  "subtitle": "STM32F407 · 扫描序列 / OVR / DMA 恢复 / 缓冲区所有权",
  "question": "平均数据量只有 60 kB/s，为什么 DMA 仍可能停住？",
  "summary": "把 ADC 数据寄存器溢出、DMA 错误和软件消费超时分开，再为重启后的第一帧建立身份。",
  "published": "2011-09-15",
  "revision": "RM0090 Rev 22 · 2026-05；HAL 固定提交 1f6451c3e077",
  "verified": "2026-10-18",
  "evidence": "厂商手册与驱动静态核对 + 本站故障设计推演",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "限定 STM32F407、ADC1 独立规则组、三 rank 外部定时触发、12 bit、无注入组。3.3 V，HCLK 168 MHz，PCLK1 42 MHz，PCLK2 84 MHz，ADC 21 MHz。示意缓冲区在 DMA 可达 SRAM1/2，不放 CCM。无指定板卡、编译器或已构建固件；软件版本仅指链接中的 HAL 源码提交，未编译、运行或烧录。原始发布日期指 RM0090 首版，本文不是 2011 年的实测报告。",
  "sources": [
    {
      "id": "rm",
      "label": "ST RM0090 Rev 22 · §§10.5、13.3.8、13.6、13.8.1；表 44 / 68",
      "url": "https://www.st.com/resource/en/reference_manual/dm00031020.pdf",
      "date": "首版 2011-09-15（p.1704）；所核版本 2026-05，Rev 22，1741 页；OVR 恢复见 p.402"
    },
    {
      "id": "dma",
      "label": "ST AN4031 Rev 3 · §§2–3、4.1–4.3 / 4.8",
      "url": "https://www.st.com/resource/en/application_note/an4031-using-the-stm32f2-stm32f4-and-stm32f7-series-dma-controller-stmicroelectronics.pdf",
      "date": "所核修订 2016-06-23；p.31 的停用 / 启用次序与 p.32 的停止后 NDTR 说明"
    },
    {
      "id": "ds",
      "label": "ST DS8626 Rev 12 · 表 67：ADC 获取、转换与上电时间",
      "url": "https://www.st.com/resource/en/datasheet/stm32f407ig.pdf",
      "date": "所核版本 2026-03，Rev 12；pp.135–137，不将典型值当成整板验收"
    },
    {
      "id": "hal",
      "label": "ST ADC HAL · 固定提交：IRQ / Start_DMA / Stop_DMA / ErrorCallback",
      "url": "https://github.com/STMicroelectronics/stm32f4xx-hal-driver/blob/1f6451c3e07728b4c830744de380e56bf5bc0026/Src/stm32f4xx_hal_adc.c",
      "date": "提交 1f6451c3e077（完整 SHA 见链接）；提交者日期 2026-06-05，作者日期 2025-07-04。只作静态阅读，不代表所用工程的 HAL 版本"
    },
    {
      "id": "errata",
      "label": "ST ES0182 Rev 19 · §§2.2.19、2.5.1",
      "url": "https://www.st.com/resource/en/errata_sheet/es0182-stm32f405407xx-and-stm32f415417xx-device-errata-stmicroelectronics.pdf",
      "date": "所核版本 2026-07，Rev 19；按目标芯片标记与 REV_ID 选择适用条目"
    },
    {
      "id": "license",
      "label": "ST HAL · 同一提交的 BSD-3-Clause 许可证",
      "url": "https://github.com/STMicroelectronics/stm32f4xx-hal-driver/blob/1f6451c3e07728b4c830744de380e56bf5bc0026/LICENSE.md",
      "date": "与代码相同的固定提交；厂商文档版权与软件许可证分开，不复制或执行厂商代码"
    }
  ],
  "blocks": [
    {
      "label": "01 / THE REAL CONSTRAINT",
      "title": "扫描是一次短突发，不是平均分配的三次采样",
      "paragraphs": [
        "本站方案：每 100 μs 用一次 TIM2_CH2 比较事件启动 ADC1 的三 rank 扫描，顺序为 PA0 / IN0、PA1 / IN1、PA2 / IN2；具体封装与板级占用仍须核对。ADC_CR1.SCAN = 1，SQR1.L = 2，CONT = 0，DISCEN = 0，MULTI = 00000；EXTSEL = 0011、EXTEN = 01。这是表 68 支持的具体路由，不是假定任意 TIMx_TRGO 都可用。",
        "时钟假设：APB1 预分频为 4，TIM2 时钟为 84 MHz；PSC = 83、ARR = 99，向上计数，CCR2 = 20。CH2 为输出比较（CC2S = 00、OC2M = 000），不需要把信号输出到引脚。初始化 UG / 预装载完成后清标志、CNT = 0，最后再启动；CCR2 决定每周期的比较位置，CNT 初值只影响起跑。此例没有从模式 Reset，也不以不同 CNT 初值声称稳定相移。",
        "ADC 公共 ADCPRE = 01，得到 84 / 4 = 21 MHz，各通道采样时间为 28 ADC 周期（SMP[2:0] = 010）。ADC1_DR → DMA2 Stream0 / Channel0，16 bit 到 16 bit、外设地址固定、内存递增、直接模式、循环模式，ADC DMA = 1、DDS = 1。384 个半字容纳 128 帧；HT / TC 各交出 64 帧。EOCS = 0 只改变 EOC 标志粒度，不会让 DMA 等序列末才搬走三个结果。"
      ],
      "sourceIds": [
        "rm",
        "ds"
      ]
    },
    {
      "label": "02 / WHAT THE EVIDENCE SAYS",
      "title": "“发生过错误”和“数据可以交付”是两件事",
      "paragraphs": [
        "厂商规则：RM0090 §13.8.1 说明，DMA 模式下出现 ADC OVR 后，DMA 请求被阻断；相关规则转换会被中止，后续规则触发可能被忽略。恢复需重新安排 DMA 目的地址与 NDTR、清 OVR，再重新触发。已正确搬入 RAM 的数据并非因此全部变坏，但可能只是一个不完整序列，不能自动当成完整帧。ADC_SR 的 OVR 为 rc_w0，不套用其他系列的写 1 清除方式。",
        "静态源码证据：所链接 HAL_ADC_IRQHandler 先记录 HAL_ADC_ERROR_OVR，再清硬件标志并调用错误回调。回调里只看 ADC_SR.OVR 可能已经是 0，应保存 HAL 错误码。默认弱回调不实现应用恢复；注释建议 Stop_DMA / Start_DMA，但这些函数不知道帧号、消费者持有哪些缓冲区，也不能撤回已排队的旧通知。",
        "证据边界：本篇没有厂商台架性能结果、第三方实测或本站板测。OVR 表示 ADC 数据路径丢失，不等于 DMA 的 TE / DME / FE；CPU 处理太慢导致循环缓冲覆盖，也未必产生 ADC OVR。三类问题应分别计数。没有 OVR 既不证明全部触发被接受，也不证明消费端及时读完。"
      ],
      "sourceIds": [
        "rm",
        "hal",
        "dma"
      ]
    },
    {
      "label": "03 / TWO DIFFERENT DEADLINES",
      "title": "帧周期很宽，寄存器服务窗口仍可能很窄",
      "formula": "t_acq = 28 / 21 ≈ 1.333 μs\nt_rank = (28 + 12) / 21 ≈ 1.905 μs\nt_scan = 3 × 40 / 21 ≈ 5.714 μs\n平均数据量 = 3 × 2 bytes × 10 kHz = 60 kB/s\n半缓冲完成间隔 = 64 × 100 μs = 6.4 ms",
      "paragraphs": [
        "本站理想计算：一次触发后，三个 rank 紧接着转换。DMA 必须及时读走 DR，不能拿 100 μs 帧周期当每个结果的服务期限；相邻结果间隔约 1.905 μs。AN4031 的仲裁与总线路径说明了为什么平均带宽充足仍不足以证明最坏延迟合格；提高 stream 优先级也不是无限期占用总线的保证。",
        "采样不是同时的：忽略额外间隙，三个保持时刻分别为 t_trigger + Δ + 1.333 / 3.238 / 5.143 μs，末次 EOC 为 t_trigger + Δ + 5.714 μs。Δ 是具体硬件触发传播延迟，不用 ISR 到达时间替代。1.333 μs 获取窗是否足够，要按源阻抗、通道阶跃与驱动器重新验证；这组数字只算时间，不宣称 12 bit 建立已经达标。",
        "第二个期限属于 CPU：HT / TC 的名义完成间隔为 6.4 ms，可将它用作保守处理预算，再扣 DMA 服务、中断延迟、调度与余量；不能从回调实际到达时重新计满 6.4 ms。真正的首个覆盖时刻仍要按扫描突发位置和 DMA 时序核对。块序号和所有权检查用于检测消费超时，ADC OVR 计数不能替代它。"
      ],
      "sourceIds": [
        "ds",
        "dma"
      ]
    },
    {
      "label": "04 / RECOVERY IS A NEW EPOCH",
      "title": "恢复顺序：先隔离旧数据，再重建接收链",
      "paragraphs": [
        "以下是本站推导的应用层状态机，不是已验证固件。限定本例单 ADC、无注入组；不能直接移植到多 ADC 公共 CDR、其他 STM32 系列或安全关键控制。 HAL 适配注意：该提交的 HAL_ADC_Start_DMA 在 EXTEN = 0 时会置 SWSTART。因此使用它时，应保持 TIM2 停止、先恢复 EXTEN = 01，再启动接收链；不能把“关住触发源”机械翻译为调用期间始终 EXTEN = 0，否则会提前启动一次扫描。"
      ],
      "bullets": [
        "1. 进入 FAULT：锁住发布端，记录 HAL 错误码、DMA 错误和块序号；停止 TIM2 新事件并禁止外部触发。仅停定时器不会取消已经开始的 ADC 扫描。回调只发恢复请求，避免在 ISR 中做无上限等待。",
        "2. 进入 QUIESCED：寄存器路径依 AN4031 先停 DMA stream，确认 DMA_SxCR.EN = 0，再停 ADC 并清 ADC DMA 请求；使用有超时的检查。EN = 0 后才重写地址 / NDTR。停 stream 也可能置 TCIF，所以恢复中的 TC 不能发布成正常完整块。",
        "3. 重建接收链：作废未确认的半区与旧回调通知，增加软件 generation；先等旧消费者退出并归还缓冲区，或改用确认空闲的新缓冲区。代次标签不能阻止仍在进行的内存读取。确认 ADC 已停止，再重设 rank 1 起始与缓冲基址，NDTR = 384，清相关 DMA 标志和 ADC OVR。保持触发关闭，先备好接收 stream，再使能 ADC 请求；ADC 上电后至少等 DS8626 的 3 μs 最大稳定时间。HAL 封装的内部顺序不等于这份寄存器清单，使用时须核对固定版本和返回状态。",
        "4. 进入 ARMED 再 RUN：完成 TIM2 的 UG、预装载与清标志，明确 CNT = 0 的起点，最后放行正式比较事件。只发布新 generation 中完整、顺序正确且仍归 CPU 所有的半区。若任一步超时或错误仍在，保持 FAULT；不要用最后一个值冒充新测量。"
      ],
      "sourceIds": [
        "rm",
        "dma",
        "ds",
        "hal"
      ]
    },
    {
      "label": "05 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅在确认安全隔离的低压台架上测试；模拟引脚不得超过数据手册额定值。"
      ],
      "bullets": [
        "冻结芯片标记 / REV_ID、固件哈希、编译选项、寄存器与时钟。先给三路不同已知低压输入，证明 rank 与缓冲索引一致；再用有时间关系的信号核对三路时差。",
        "分别施加合法范围内的总线负载与 CPU 处理延迟：记录 ADC OVR、DMA TE / DME / FE、块序号和消费者超时。延迟处理任务不能被当作必然诱发 ADC OVR 的办法。",
        "在首帧、半区边界附近、运行中停止与重启时检查 generation、丢弃的残缺帧和首个完整块。检验停 stream 造成的 TC、旧队列通知、重复恢复请求均不会让旧数据被再次发布。",
        "按应用要求制定最长恢复时间、允许缺测长度、阶跃建立误差和零错序门限。对照 ES0182 的序列修改及 DMA2 并发访问限制；通过此用例不代表规避了整份勘误。"
      ],
      "sourceIds": [
        "errata"
      ]
    },
    {
      "label": "06 / TRY TO BREAK THE CLAIM",
      "title": "练习：199 个有效数据，等于几帧？",
      "paragraphs": [
        "纸面任务：已知从 rank 1 启动、尚未循环回绕，停稳后读到 NDTR = 185。384 − 185 = 199，即 66 个完整三通道序列加 1 个残余数据。只凭“这些数据有效”不能发布第 67 帧；如果无法证明起始位置、代次和回绕次数，连这项帧数推断也不能照搬。",
        "再回答：把 EOCS 改为 0，为什么仍不能防止 DMA 模式下的 OVR？为什么重启后 NDTR 又是 384，仍不能证明数据从同一个时间原点开始？把答案与第 2、4 节对应，并写出你的消费者如何拒绝旧 generation。OVR 是状态标志，不是精确的漏采样计数器。",
        "复用边界：采用的是错误隔离与帧身份方法，不是承诺某块板的吞吐或恢复时间。厂商文档保留其版权；链接的 HAL 提交采用 BSD-3-Clause，若复制源码或二进制须按原许可证保留所需声明，不用 ST 名义背书。本站未复制厂商实现，也未运行候选代码。"
      ],
      "sourceIds": [
        "rm",
        "license"
      ]
    }
  ]
},
{
  "id": "ti-ads1256-mux",
  "maker": "TI",
  "title": "ΔΣ 轮询：30 kSPS 不等于四路各 7.5 kSPS",
  "subtitle": "ADS1256 · 数字滤波建立 / MUX 轮询 / 模拟保护时间 / 样本身份",
  "question": "第一份有效结果，为什么要等比 1 / ODR 更久？",
  "summary": "把稳态输出率、换通道后有效吞吐和整帧期限分开，找出“换了 MUX 却读到旧通道”的正确解释。",
  "published": "2003-06",
  "revision": "ADS1256 SBAS288K · 2013-09；SBAA535A · 2024-03",
  "verified": "2026-10-19",
  "evidence": "厂商数据手册与应用笔记核对 + 本站独立时序预算",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "driver",
    "error",
    "debug"
  ],
  "conditions": "限定 ADS1256 单 ADC、四组差分输入顺序轮询，每通道每轮保留一个有效结果；不是多 ADC 同时采样或交错模式。教学条件：AVDD 5 V、DVDD 3.3 V、VREF 2.5 V、PGA ×1、输入缓冲开启、30,000 SPS、CLKIN 7.68 MHz、SCLK 1.92 MHz。各模拟引脚假设在 0.5–2.5 V，仍须核对实际共模、差分范围与驱动能力。版本仅锁定文档；无指定板卡、MCU、固件或编译器，未下载、编译、运行或烧录厂商程序。",
  "sources": [
    {
      "id": "ds",
      "label": "TI ADS1256 · SBAS288K：pp.3、6、20–22、27、34–37",
      "url": "https://www.ti.com/lit/ds/symlink/ads1256.pdf",
      "date": "正文首发 2003-06，Rev. K 2013-09；p.38 修订记录为 2013-09-12。所读 PDF 的封装附录另标 2025-11-11，不是电气正文的新版本。"
    },
    {
      "id": "latency",
      "label": "TI SBAA535A · §§2、5.1、6–7：转换延迟与模拟建立",
      "url": "https://www.ti.com/lit/pdf/SBAA535",
      "date": "首发 2022-03；Rev. A 2024-03。只采用延迟分类与模拟建立方法，不把其中 ADS124S08 的寄存器套给 ADS1256。"
    }
  ],
  "blocks": [
    {
      "label": "01 / DEFINE THE DELIVERABLE",
      "title": "要交付四路一帧，先明确“速率”是哪一种",
      "paragraphs": [
        "本站设计任务：四路慢变化传感器，希望每 1 ms 交付一帧，并限制换路造成的残留误差。只比较 4 × 1 kSPS 与 30 kSPS 会漏掉第一次有效转换的成本；本例需要每次换通道后重新建立数字滤波状态。",
        "厂商证据：SBAS288K Table 13 给出 30,000 SPS 时 t18 = 0.21 ms；Table 14 的轮询吞吐为 4,374 results/s，条件是 CLKIN = 7.68 MHz、SCLK = CLKIN / 4 和 3 字节 MUX WREG。它是总通道结果率，不能给每一路都分配 4,374 SPS。",
        "证据边界：这些是文档时序表，不是本文新增台架实测。SBAA535A 区分稳态转换周期、第一份有效结果的延迟与整轮扫描时间。外部模拟信号还没稳定时，内部滤波完成不能替它兜底；24 位输出字也不是 24 位有效精度保证。"
      ],
      "sourceIds": [
        "ds",
        "latency"
      ]
    },
    {
      "label": "02 / CHOOSE THE SEQUENCE",
      "title": "先记住旧通道，再切到新通道",
      "formula": "DRDY(old) → 保存 old 身份 → WREG MUX(next) → SYNC\n→ 满足 t11，并等待额外模拟 guard → WAKEUP → RDATA(old)\n→ 下一次有效 DRDY(next)",
      "paragraphs": [
        "厂商 Figure 19 的关键是流水关系：写下一通道并重新同步之后，RDATA 取出的仍是上一通道结果。本站据此选择显式 RDATA 轮询，在启动前确认不处于 RDATAC 读连续模式，并分别保存 completed_channel 和 converting_channel，不能拿当前 MUX 寄存器给刚读出的数据贴标签。",
        "时序依据：p.6 的 WREG 后命令间隔至少 4 个 CLKIN 周期；SYNC 到 WAKEUP 至少 24 个周期；RDATA 命令后到读数时钟至少 50 个周期。1.92 MHz SPI 下，32 个读命令/数据时钟加 50 / 7.68 μs，约 23.177 μs，可与新通道转换重叠。这不是完整 SPI 驱动或可直接烧录的配置，CS、边沿、建立/保持及返回状态仍须逐项核对。",
        "本站扩展：若要加模拟等待，先用 SYNC 停住转换，再在 WAKEUP 前延长等待；不在旧数据还可能被更新时长时间搁置。这里保持正常供电，不使用 STANDBY；低功耗唤醒、校准和首次启动应另列预算。RDATA 传输时间已在此流水方案中重叠，不能不加解释地再全额叠加到 Table 14 的每个槽位。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "03 / TWO CLOCKS, TWO DEADLINES",
      "title": "四路“够快”的余量，其实只有约 85 μs",
      "formula": "稳态间隔 = 10⁶ / 30000 = 33.333 μs\n名义轮询槽位 t_slot = 10⁶ / 4374 ≈ 228.624 μs\n四路帧周期 = 4 × t_slot ≈ 914.495 μs\n每路更新率 = 4374 / 4 = 1093.5 SPS\n首末通道就绪间隔 = 3 × t_slot ≈ 685.871 μs",
      "paragraphs": [
        "本站换算：这些数值直接由厂商条件表推算，尚未加入软件响应、模拟保护时间、时钟容差和交付处理。Table 13 的 0.21 ms 已舍入，不用它反推出一个与 Table 14 必须逐纳秒相等的命令时间；结果保留小数只是便于复算，不表示器件精度。",
        "还有更短的服务期限：假设 DRDY 后最多 5 μs 开始服务，3 字节 WREG、4 CLKIN 间隔和 1 字节 SYNC 合计到停流约 5 + 24 / 1.92 + 4 / 7.68 + 8 / 1.92 = 22.188 μs，小于名义 33.333 μs 下一次结果更新间隔。若软件延迟失守，旧结果可能被覆盖；不能因为整帧还有余量就继续相信 old 标签。此计算不替代逻辑分析仪验证，也没有覆盖 DRDY 更新禁读窗口。",
        "四个就绪时刻并不相同。这里的 685.871 μs 是结果就绪跨度，不是精确采样孔径或四路公共时间戳；ΔΣ 输出包含一段输入历史。需要瞬时相位关系时，应重新选择同步多 ADC 架构并计算滤波群延迟，不能把同一 frame_id 当作同时采样的证明。"
      ],
      "sourceIds": [
        "ds",
        "latency"
      ]
    },
    {
      "label": "04 / ANALOG SETTLING IS SEPARATE",
      "title": "加上模拟保护时间，1 ms 目标就会失守",
      "formula": "独立假设：ΔV = 2 V，容许残留 ε = 2 μV，τ = 2 μs\nt_guard = τ × ln(ΔV / ε) = 27.631 μs\n每槽额外软件时间 = 5 μs（人为上界，未测量）\nT_frame = 4 × (228.624 + 27.631 + 5) ≈ 1045.019 μs\n帧率 ≈ 956.921 Hz；1 ms 余量 ≈ −45.019 μs",
      "paragraphs": [
        "本站独立一阶模型：e(t) = ΔV × exp(−t / τ)。可把 τ = 2 μs 理解为理想差分 RC，两臂各 R = 1 kΩ、跨接 C = 1 nF 时 τ = 2RC。这里人为规定节点发生 2 V 阶跃，以 2 μV 作为分配给建立残差的绝对误差份额；它不是整机总误差，也不是 ADS1256 的半 LSB 要求。",
        "适用边界：这是共享前端、外部换路或信号源阶跃的保护时间示意，不是 ADS1256 内部 MUX / 采样电容的物理仿真。每通道独立且已稳定的 RC 不会因为内部 MUX 改地址，就必然经历此完整阶跃。开关电荷、输入电流、驱动器非线性、噪声和多极响应均未建模，应按实测最坏阶跃重新分配。",
        "本站选择：把完整 27.631 μs 作为 Table 14 基线之外的额外等待，安排在 SYNC 后、WAKEUP 前；没有把它偷算进已存在的最小命令间隔。5 μs 也作为每槽额外软件占用保守相加。这样四路 1 kHz 目标已失败，还没计最终处理与发布；可放宽刷新率、减少通道或重选前端，不能用平均滤波“修好”漏掉的期限。"
      ],
      "sourceIds": [
        "latency"
      ]
    },
    {
      "label": "05 / KEEP THE IDENTITY",
      "title": "启动、超时和重试，都要重新证明样本归属",
      "paragraphs": [
        "本站实现约束：启动时先确定首通道，完成器件要求的初始化、参考稳定和校准，再同步并等待首次有效 DRDY；没有已知 completed_channel 的前缀不发布。正常槽位记录 scan_id、channel_id、配置版本、原始码、同步/就绪时间和有效标志；整帧仅接受四个不同且顺序正确的通道。",
        "只有 MUX、SYNC / WAKEUP、RDATA 各步骤成功且时限满足，才提交状态转换。SPI 失败、错过服务期限、超时或运行中改变 PGA / 数据率时，作废当前未完成帧并回到已知配置重新起帧；不按“收到第几个中断”盲目增加通道号。ADC 校准需求与耗时另查手册，不纳入这个固定配置稳态例子。",
        "这些是本站应用层规则，未运行在硬件上。重读同一结果不能当作新采样，补上最后一个旧值也不能假装连续测量。显示保留值时，应明确标为 stale，并给出缺测区间；重复启动请求应合并，不能交叉发两套 MUX 命令。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅在已确认安全隔离的低压台架进行，先核对输入、参考和数字电平范围，换接前断电。2 μV 是模型份额，不自动成为可由现有仪器验证的整板合格门限。"
      ],
      "bullets": [
        "冻结 ADS1256 型号、板卡/固件版本、供电、PGA、缓冲、数据率、CLKIN 与 SCLK。逻辑分析仪记录 DRDY、CS、SCLK、DIN、DOUT，检查 WREG / SYNC / WAKEUP / RDATA 及 t11、t6 的最坏值。",
        "四路接不同已知稳定输入，比较固定通道与轮询；使用相反顺序和最大合法通道电平差，检查旧通道归属、首个有效结果和串扰。先量总结果率，再量每路更新率与整帧发布时间。",
        "在安全范围内施加可控源阶跃，扫额外 guard、源阻抗和负载；用独立验证数据报告均值误差、噪声、残差及标准器不确定度，不能把误差平均到看不见就算建立合格。",
        "注入软件服务延迟、SPI 失败、漏 DRDY、重复启动及配置切换；验收零错标签、残缺帧不发布、超时有界与缺测可见。包括首次启动和恢复后首帧；实测最坏帧期与交付延迟才决定是否满足 1 ms。"
      ]
    },
    {
      "label": "07 / MIGRATE THE METHOD",
      "title": "练习：少两路、降数据率，分别改变什么？",
      "paragraphs": [
        "纸面迁移 A：保持相同槽位预算但只测两路，T_frame = 2 × (10⁶ / 4374 + 27.631 + 5) ≈ 522.509 μs，约 1913.841 帧/s。通道数减少会缩短扫描周期，却不会消除单槽的建立成本，也不自动改善单次精度。",
        "纸面迁移 B：仍测四路，把输出数据率改成 2000 SPS。Table 14 对应总轮询率是 1438 results/s；沿用示意 guard 和 5 μs 后，T_frame ≈ 2912.165 μs。请另查这个工作点的噪声和校准要求，再决定是否值得用更新率换噪声表现；不能从“数据率降低”直接宣布误差更小。",
        "请交付自己的预算表：列出数据手册版本、首次/稳态时间、通道数、允许误差、源阶跃、额外等待、软件最坏延迟和采样身份规则；说明哪个值来自厂商、哪个是设计假设、哪个仍待台架验证。换型号必须重新查滤波器重启和数据归属，不能照搬 Figure 19。",
        "版本与许可：本文与数值回归为原创教学材料，未复制或执行厂商固件。TI 数据手册和应用笔记保留各自版权，公开可读不等于开源代码许可证；复用厂商软件应另查其具体许可证。本篇未复刻参考板，也没有第三方实测或生产部署结论。"
      ],
      "sourceIds": [
        "ds",
        "latency"
      ]
    }
  ]
},
{
  "id": "st-dma2-gpio-contention",
  "maker": "ST",
  "title": "DMA stream 没冲突，为什么采样联动仍会错？",
  "subtitle": "STM32F407 · 三路错相 ADC / GPIO 激励 / DMA2 双端口",
  "question": "在已能稳定采集的三路 ADC 旁边加一路定时 GPIO，为什么不能只查 stream 分配表？",
  "summary": "沿请求、地址、总线端口和模拟建立逐项验收，把 DMA2 并发勘误与平均带宽、数据身份分开。",
  "published": "2014-02-04",
  "revision": "AN4031 Rev 3 · 2016-06-23；ES0182 Rev 19 · 2026-07；RM0090 Rev 22 · 2026-05",
  "verified": "2026-10-20",
  "evidence": "厂商手册 + 器件勘误 + 本站原创调度推演；无板卡或第三方实测",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "driver",
    "debug"
  ],
  "conditions": "限定 STM32F407，版本见上方；沿用 MCU 时序页的 TIM1 → TIM2 / TIM3 / TIM4、ADC1 / 2 / 3 独立模式、21 MHz ADC 时钟、12 bit、每帧各一次采样。这里新增的是文档导出的 GPIO 激励控制候选，并非 ST 已交付的完整三路联调参考设计。尚未选定板卡、封装、GPIO 引脚、外部激励电路或固件版本；连线与负载延迟待验证。未运行厂商代码或连接硬件。",
  "timingRelated": true,
  "sources": [
    {
      "id": "errata",
      "label": "ST ES0182 Rev 19 · §2.2.19 / p.13，§2.7.2 / pp.17–18",
      "url": "https://www.st.com/resource/en/errata_sheet/es0182-stm32f405407xx-and-stm32f415417xx-device-errata-stmicroelectronics.pdf",
      "date": "采用 2026-07 修订版；适用器件与硅修订范围见首页和表 3"
    },
    {
      "id": "dma",
      "label": "ST AN4031 Rev 3 · §§1.1、4.9 / pp.6–14、33–35",
      "url": "https://www.st.com/resource/en/application_note/an4031-using-the-stm32f2-stm32f4-and-stm32f7-series-dma-controller-stmicroelectronics.pdf",
      "date": "首发 2014-02-04；采用 2016-06-23 修订版，日期见 p.37"
    },
    {
      "id": "rm",
      "label": "ST RM0090 Rev 22 · 表 44/45/68/98，DMA / ADC / TIM 寄存器",
      "url": "https://www.st.com/resource/en/reference_manual/dm00031020-stm32f405415-stm32f407417-stm32f427437-and-stm32f429439-advanced-armbased-32bit-mcus-stmicroelectronics.pdf",
      "date": "采用 2026-05 Rev 22；本次复核既有完整 PDF。官方远程 PDF 本次读取失败，未把搜索摘要的 Rev 21 当作 Rev 22"
    }
  ],
  "blocks": [
    {
      "label": "01 / A NEW REQUEST IS A NEW PATH",
      "title": "从三路采样，走到采样与激励联动",
      "paragraphs": [
        "本站拟议问题：每个 100 μs 帧内，ADC1、ADC2、ADC3 在 20、50、80 μs 附近开始各自的采集。现在希望 TIM1_CH1 比较事件每帧先更新一次 GPIO 激励状态，再由三路 ADC 观察响应。数据链从“定时器 → ADC → SRAM”扩展为“定时器 → DMA → GPIO → 外部模拟电路 → ADC → DMA → SRAM”。后半条链的延迟和状态也属于测量。",
        "请求路由复核：沿用 ADC1 → DMA2 Stream0 / Channel0、ADC2 → Stream2 / Channel1、ADC3 → Stream1 / Channel2；另选 TIM1_CH1 → DMA2 Stream6 / Channel0。四个 stream 不重叠。同为 Channel0 不表示共享一个 stream；CHSEL 是每个 stream 的请求选择。本例只开 TIM1 的 CC1DE，并保持 CCDS = 0，不同时打开该复用请求上的 CC2DE / CC3DE。GPIO 地址不是请求源，TIM1 的比较才是节拍。沿用 TIM1 的 1 MHz 计数 tick，设 CCR1 = 5、CC1S = 00、OC1M = 000（定时比较）；CC1 预装载值在受控更新边界装载。此内部请求不要求把 TIM1_CH1 输出到引脚。",
        "沿用的三条 ADC 触发链仍是 TIM1 Update/TRGO → ITR0，TIM2_CC2 / TIM3_OC1REF(TRGO、PWM2) / TIM4_CC4 → ADC1 / ADC2 / ADC3。相位由 CCR 决定，Reset 模式会覆盖 CNT 初始偏移；一个 ADC 的扫描是顺序采样，不能换个 DMA 标签就变成三个 ADC 同时采样或交错模式。新 GPIO 候选没有改变这些已说明的模式边界。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "02 / READ THE SILICON LIMIT",
      "title": "不冲突的 stream，仍可能经过有条件限制的端口",
      "paragraphs": [
        "厂商勘误：ES0182 §2.2.19 指出，DMA2 同时服务 AHB 与 APB2 外设请求时，AHB 侧访问可能重复；列出的受影响操作包含经默认 peripheral port 写 GPIO。它特别区分了 GPIO 读取，以及重复访问内部 SRAM 不造成该项数据破坏的情形。不能把这条限制简写成“ADC DMA 一定会坏”，也不能因为没有 stream 冲突就排除它。",
        "本站判断：给 GPIO 分配更高优先级、降低平均吞吐或观察一次 TC，都没有改变实际端口路径；这些办法不是该勘误列出的规避措施。只重复同一个 BSRR 置位/复位字时，逻辑值可能不变，但这不构成整个带时序状态序列的可靠性证明。错误是否可见、是否有诊断标志、延迟有多大，仍要分别验证。",
        "这里没有复现故障，也没有来自独立第三方的发生概率或修复收益。勘误证明的是需要审查的条件；本站例子的失败率、最长延迟和系统精度均未知。"
      ],
      "sourceIds": [
        "errata"
      ]
    },
    {
      "label": "03 / PORT NAMES ARE NOT PHYSICAL DESTINATIONS",
      "title": "先简化硬件路径，再审查端口反转候选",
      "paragraphs": [
        "优先选择：如果激励只需要一个规则方波，而且选定引脚、极性、电气负载及通道资源都允许，可考虑让定时器直接输出 AF 波形，减少 GPIO DMA 这条路径；这不是任意 MUX 地址序列的替代品，也不是已核验的板级接线。本页没有指定 GPIO 引脚或替用户完成外部电路设计。",
        "厂商文档给出的方向：让 GPIO 写入走 DMA2 memory port。AN4031 §4.9 解释两端口的可交换连接、预读、FIFO 及尾部数据约束。按照其机制和 RM0090 表 45 推导，一种待验证的“SRAM 模式字 → GPIOx_BSRR”候选是 DIR = 00，PAR 指向模式数组，M0AR 指向 BSRR；PINC = 1、MINC = 0，PSIZE = MSIZE = 32 bit，PFCTRL = 0、CIRC = 0、DBM = 0、PINCOS = 0，DMDIS = 0 采用直接模式。此模式由硬件令 MSIZE 与 PSIZE 相等、burst 为 single；配置仍写成一致值。NDTR 是 32-bit 命令条数，源数组须 4-byte 对齐并放入 DMA 可达 SRAM1 / SRAM2，不能放 CCM。看起来叫 Peripheral-to-memory，物理目的地仍可以是 GPIO。",
        "这是针对文档端口规则的配置审查单，不是完整驱动。必须逐项核对 stream 请求、对齐、可达 SRAM、模式字内容、NDTR 单位与停止次序。不能只交换 PAR/M0AR 而保留原来的递增位；也不能用 DIR = 10 的 memory-to-memory 模式代替需要定时器节拍的传输。AN4031 的 Quad-SPI 示例不属于 F407，不能照搬其外设、stream 或初始化。",
        "每次请求一字的候选刻意不用 FIFO 阈值攒写：GPIO 没有接收 FIFO，多字在阈值满足后连续送出，可能把本应分开的状态变化挤在一起。直接模式仍有仲裁与总线延迟；它只避免这里讨论的阈值批量释放，不等于 GPIO 与比较事件零延迟。尤其本候选为 direct P2M 且 MINC = 0：RM0090 §10.3.18 指出，前一目标写未结束又来请求时可能触发 DMEIF，并出现两个数据项连续写到同址。DMEIF 不自动停 stream；它与 ES0182 的重复访问是两种不同风险。"
      ],
      "sourceIds": [
        "dma",
        "rm",
        "errata"
      ]
    },
    {
      "label": "04 / BUDGET THE WHOLE CAUSAL CHAIN",
      "title": "采样提前量，要从 GPIO 真正改变时刻起算",
      "formula": "本站假设：T = 100 μs；激励请求 = 5 μs；ADC 触发 = 20 / 50 / 80 μs\nGPIO 路径上界假设 2 μs + 模拟建立 10 μs + 设计余量 2 μs = 14 μs\n最早 ADC 与激励请求间隔 15 μs；15 − 14 = 1 μs（条件性余量）\n获取时间 = 28 / 21 = 1.333 μs；转换总时间 = (28 + 12) / 21 = 1.905 μs",
      "paragraphs": [
        "所有额外延迟和余量都是本站设定的练习参数，不是 F407 保证值或测量值。先保守要求模拟信号在最早的 ADC 触发之前已建立，不借用未知触发传播延迟增加预算。若 GPIO 路径在实际负载下为 4 μs，同样的算式得到 −1 μs，计划不通过；平均带宽再低，也不能补回丢失的建立时间。ADC 自身获取窗和输入源阻抗还要单独验收。",
        "本站纯算术：三 ADC 每帧各搬一个 16-bit 结果，100 μs 帧率下原始结果流为 60,000 byte/s；GPIO 每帧一个 32-bit 模式字，源模式载荷为 40,000 byte/s。100,000 byte/s 是两类逻辑载荷之和，未计每次传输的读写总线交易、仲裁与其他主设备，不能作为 AHB 占用率或最坏延迟。",
        "三路相位不同，记录应保留 frame_id、config_id、激励状态、预定相位与有效标志；DMA 回调到达时刻不是采样孔径。若激励更新超时，就把依赖它的整帧标为无效，不能拿“ADC 数据都到齐”替代“测量条件已成立”。单路 ADC 缺一次结果也不能把随后第 n 个数组元素与另两路第 n 个元素静默拼成一帧。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "05 / STARTUP IS PART OF THE EXPERIMENT",
      "title": "UG、第一帧与模式数组，必须共享起点",
      "paragraphs": [
        "本站拟议协议：在触发关闭的准备阶段完成时钟、定时器预装载与 UG，设置三路 ADC/DMA 和 GPIO 模式流；随后才进入约定的帧起点。配置时的 UG 可能沿更新/TRGO 链传播，不能混进正式数据。预装载也不会自动把四个 stream、三个从定时器及软件标签变成原子事务。运行中改相位或模式表时，先停源、完成受控停流和旧消费者退出，再以新的 config_id 重建对齐；本例不宣称支持无缝热切换。",
        "厂商时钟约束：接收端时钟必须先于主 TRGO 启用，接收事件时不能临时改变目标时钟分频。GPIO 输出锁存值、第一模式字和首个有效 ADC 帧要能对应；即使 ADC 自己运行正确，错一位的激励标签也会制造看似稳定的“传感器误差”。",
        "为便于验收，本候选从有限长度模式表与可识别帧号开始，暂不自动循环 GPIO 模式流。模式表耗尽必须关闭后续激励/采样调度；不能把维持的旧电平标成一条已经执行的新命令。DBM 交替的是 M0AR/M1AR，不能用它为本候选 PAR 上的源模式数组自动双缓冲。三路 ADC 的循环/双缓冲仍须按已完成块移交，不能改动 DMA 正在写的块。停止 GPIO DMA 时出现的 TC 也不能自行证明全部 NDTR 项都按计划送达。以上是待实现状态协议，不是已运行的固件。"
      ],
      "sourceIds": [
        "rm",
        "dma",
        "errata"
      ]
    },
    {
      "label": "06 / UNPERFORMED BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下计划尚未执行。仅在已确认安全隔离的低压台架上开展，GPIO 不直接驱动超额负载；先查引脚耐压、驱动电流、探头额定值及外部电路。"
      ],
      "bullets": [
        "冻结配置：记录完整料号、硅修订、手册版本、时钟树、ITR/TRGO/EXTSEL、DMA 请求与两端口地址、每个递增位、数据宽度、PL 软件优先级、预装载位和模式表。未知封装引脚、外部连接、最坏 GPIO 延迟与模拟建立时间保持“待验证”。",
        "先隔离层次：分别检查定时器标记、真实 GPIO 边沿、外部模拟响应与 ADC 数据；逻辑分析仪只能验证数字边沿，不能证明模拟已建立。对每个有效帧验证激励状态身份和三路数量，保留原始记录。",
        "在明确允许的负载组合下比较单路/并发路径，记录请求到 GPIO 的最大延迟、漏/重复状态、ADC OVR、DMA TE/DME/FE、缺帧与应用积压。通过标准来自预先写出的预算；没有捕获异常不等于排除了低概率勘误。",
        "覆盖首帧、末字、停止中断、重启、模式表变更、延迟超预算、单 ADC 丢样与块处理超时。任一路身份或时限不明就拒绝整帧，不用最后一个旧值冒充成功；清楚区分文档核验、原创模型通过、实际驱动与实物测试。"
      ]
    },
    {
      "label": "07 / TRANSFER THE METHOD",
      "title": "练习：把“采到了”拆成四个验收条件",
      "paragraphs": [
        "练习一：保持 100 μs 帧长与 5 μs 激励请求，将最早 ADC 相位从 20 改为 10 μs。上面 14 μs 的路径假设仍成立时，余量变为 −9 μs；不要只看各 ADC 的 1.905 μs 转换时间小于一帧就判为可行。再把最早相位改为 30 μs，条件性余量为 11 μs，仍需实测证据支撑那个 2 μs 上界。",
        "练习二：模式数组以 0x20001000 为假定起点，每项 32 bit，目标 BSRR 固定。端口反转后连续三次应读取 0x20001000、0x20001004、0x20001008，写入同一目标地址。若把 PINC/MINC 留成 0/1，就会反复读第一个模式字，并走向目标之后的寄存器；这是地址模型反例，不在硬件上执行。",
        "迁移回 MCU 时序页检查三路相位；回到 ADC 建立实验解释“数字事件准时”为什么还不够。四项验收分别是路由合法、数据搬运有序、外部条件已建立、数据身份可信，任何一项都不能由其他项自动替代。",
        "许可与边界：这里仅链接官方手册并提供原创分析、算术和地址模型，没有复制或运行厂商驱动、代码示例或图表。公开手册不是开源代码许可证；后续软件、硬件设计文件及商标分别适用各自许可。本站没有获得或声称第三方测试背书，未证明量产可靠性。"
      ]
    }
  ]
},
{
  "id": "st-m7-adc-cache",
  "maker": "ST",
  "title": "ADC 已搬完，CPU 为什么还读到旧数据？",
  "subtitle": "STM32H743 · Cortex-M7 D-Cache / 32-byte 缓存行 / 接收块所有权",
  "question": "DMA 完成中断到了、数组却没更新，是 ADC 没采到吗？",
  "summary": "把地址可达、缓存可见与缓冲区所有权分开检查，不用关缓存掩盖交接错误。",
  "published": "2016-03-23",
  "revision": "AN4839 Rev 2 · 2018-03-06；RM0433 Rev 9 · 2026-10-02",
  "verified": "2026-10-21",
  "evidence": "厂商缓存示例与手册核对 + 本站接收协议和验收推演",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "教学目标限定单核 STM32H743 的 ADC 接收缓冲区，DMA1/2 写入可达 SRAM，Cortex-M7 D-Cache 开启、目标区域为 Normal write-back。未指定板卡、硅修订、采样时钟、ADC 请求/stream 路由、HAL/CMSIS 构建版本或编译器；不是可直接烧录的配置。AN4839 的原始示例是内存到内存复制，不是本文 ADC 台架实测。原始日期指 AN4839 首版，核验日期不是实验日期。",
  "sources": [
    {
      "id": "an",
      "label": "ST AN4839 Rev 2 · §§2.1、3.2、4；修订记录 p.9",
      "url": "https://www.st.com/resource/en/application_note/an4839-level-1-cache-on-stm32f7-series-and-stm32h7-series-stmicroelectronics.pdf",
      "date": "首版 2016-03-23；Rev 2 2018-03-06。核验 2026-10-21；示例不提供本文 ADC 测试记录。"
    },
    {
      "id": "rm",
      "label": "ST RM0433 Rev 9 · Table 3 p.104、§2.4 p.136、Table 637",
      "url": "https://www.st.com/resource/en/reference_manual/rm0433-stm32h743-753-and-stm32h750-value-line-advanced-arm-based-32-bit-mcus-stmicroelectronics.pdf",
      "date": "首版 2016-12-12；Rev 9 2026-10-02，3329 页。核验 2026-10-21：官方 PDF 下载、文本与互连表图像均已核对；搜索索引仍可能显示旧 Rev 8。"
    },
    {
      "id": "faq",
      "label": "ST 员工技术说明 · DMA is not working on STM32H7 devices",
      "url": "https://community.st.com/stm32-mcus-60/dma-is-not-working-on-stm32h7-devices-97",
      "date": "页面首发 2018-07-23；动态网页未锁定修订号，核验 2026-10-21。仅引用作者正文，不把评论中的建议当实测。"
    },
    {
      "id": "arm",
      "label": "Arm 员工答复 · Cortex-M7 推测读取与 DMA 缓冲区",
      "url": "https://community.arm.com/forums/f/architectures-and-processors-forum/52740/on-cortex-m7-can-speculative-access-bring-accessed-data-to-d-cache/177510",
      "date": "页面只显示相对时间，未确认精确首发日期；核验 2026-10-21。引用 Zenon (Zhilong) Xiu 的机制说明，不引用匿名评论作硬件保证。"
    },
    {
      "id": "cmsis",
      "label": "Arm CMSIS-Core · D-Cache Functions API 文档",
      "url": "https://arm-software.github.io/CMSIS_6/main/Core/group__Dcache__functions__m7.html",
      "date": "CMSIS_6 main 动态文档，核验 2026-10-21；只核对按地址操作的 32-byte 对齐与 byte 长度口径，不声称锁定软件版本。"
    }
  ],
  "blocks": [
    {
      "label": "01 / THE REAL CONSTRAINT",
      "title": "搬运完成与 CPU 看见新值，是两件事",
      "paragraphs": [
        "厂商说明：AN4839 展示 CPU 和 DMA 共享可缓存内存时的可见性问题。clean 把脏缓存行写回内存；invalidate 丢弃缓存中的副本。它们方向不同，不能把两个词当成“刷新”的同义词。",
        "本站问题模型：ADC 结果已由 DMA 写到 SRAM，CPU 却可能命中旧的 D-Cache 副本。volatile 只能约束编译器对访问的处理，不会完成硬件缓存维护；反过来，invalidate 也不会修复 ADC 溢出、错误地址或消费者处理太慢。先判断是哪一层失败。"
      ],
      "sourceIds": [
        "an",
        "faq"
      ]
    },
    {
      "label": "02 / CHECK REACHABILITY FIRST",
      "title": "“不缓存的内存”不一定能被这个 DMA 访问",
      "paragraphs": [
        "精确型号边界：RM0433 Rev 9 Table 3 中，STM32H743 的 DMA1/2 无法访问 ITCM/DTCM；§2.4 给出 DTCM 起点 0x20000000，CPU 和 MDMA 有对应访问路径。AXI SRAM 起点 0x24000000、D2 SRAM1 起点 0x30000000，可供 DMA1/2 使用。是否可缓存则取决于 CPU 路径和 MPU 属性，是另一项检查。",
        "不能把 AN4839 的 SRAM→DTCM 示例拓扑直接套到 H743 DMA1/2，也不能把 H743 结论扩展为所有 F7/H7 或所有 DMA 引擎都相同。本文不指定 ADC 请求编号、引脚或寄存器连线；实际工程须再次核对具体料号、勘误、DMA 请求映射、内存时钟和链接映射。"
      ],
      "sourceIds": [
        "rm",
        "an"
      ]
    },
    {
      "label": "03 / RECEIVE IS AN OWNERSHIP PROTOCOL",
      "title": "接收前清掉隐患，接收后丢掉旧副本",
      "paragraphs": [
        "本站拟议协议，前提是块独占完整缓存行、没有相邻对象共用，旧接收内容可丢弃，缓存已正确初始化。CPU 准备好块后，在启动 DMA 前 invalidate 这些行，避免旧脏行随后被逐出并覆盖 DMA 的新结果；若确有必须保留的旧内容，应先重新设计分区，或在 DMA 尚未启动时按用途完成 clean/invalidate，不能事后补救。",
        "移交给 DMA 后，CPU、其他任务和中断都不得读写该块。确认对应块已完成且 DMA 不再写它，再 invalidate 完整块，然后才由 CPU 读取。Arm 员工说明 Cortex-M7 可能因访问模式、相邻可缓存内存而进行推测读取，所以“代码没有主动读数组”不能替代接收完成后的 invalidate。",
        "CPU 处理结束后才把块归还给 DMA。缓存维护和启动/完成的顺序应使用目标 CMSIS 与架构要求的屏障保证，不能凭空假设普通函数调用或中断就提供全部顺序。发送路径另论：CPU 先写数据、clean 到内存并完成必要顺序，再交给 DMA 读取；不要在 DMA 已写入接收结果后 clean 旧缓存去覆盖它。"
      ],
      "sourceIds": [
        "faq",
        "arm",
        "an",
        "cmsis"
      ]
    },
    {
      "label": "04 / OWN THE WHOLE CACHE LINE",
      "title": "16 个半字是一行，半缓冲边界也要对齐",
      "formula": "缓存行 L = 32 byte；16-bit 样本每行可放 16 个\n示意：每块 96 个样本 × 2 byte = 192 byte = 6 行\n两个独立块共 384 byte；第二块起点 A + 192 仍为 32-byte 对齐\n反例：每半块 50 个样本 = 100 byte；第二半块偏移 100 mod 32 = 4 byte",
      "paragraphs": [
        "本站地址推演：若环形数组首地址 A 已对齐，每半块 100 byte，分界落在从 A+96 开始的那一行。CPU 维护前半块时会碰到 DMA 正在写的后半块；给整个数组加一个对齐声明并不能解决半块共用行。应让每次独立交接的块大小也为 32 byte 的整数倍，并把状态标志、计数器及其他对象放在块外独立缓存行。",
        "范围检查的纯算术为 start = floor(A/32)×32，end = ceil((A+N)/32)×32，维护长度 end−start。向外取整只算出受影响的行，并不授权破坏相邻对象。CMSIS 按地址 API 的长度单位是 byte，不是样本数；真实实现还须检查地址加法溢出和链接器最终布局。"
      ],
      "sourceIds": [
        "cmsis",
        "faq"
      ]
    },
    {
      "label": "05 / COMPLETION IS NOT A LOCK",
      "title": "循环 DMA 不会等 CPU 完成阅读",
      "formula": "本站假设：单通道 48,000 sample/s，每块 96 个 16-bit 样本\n块间隔 = 96 / 48,000 = 2 ms；逻辑数据量 = 96,000 byte/s\n交接延迟 + 缓存维护 + CPU 读取/复制 + 调度余量 < 2 ms",
      "paragraphs": [
        "纯预算，不是测量：若双半缓冲交替填充，某半块完成后，CPU 通常只有另一半块填满的时间窗口；必须按实际启动与重用时刻核对。示意总耗时 2.3 ms 已超出 2 ms 窗口，缓存操作再正确也会发生读写竞态。不要把完成回调视为永久拥有缓冲区的锁。",
        "拟议验收：使用块编号和采集代次记录每次移交；预算不足时，选择暂停源的受控块传输、增加真正独立且可用的缓冲块，或在窗口内复制到 CPU 私有区。超过窗口的块必须拒绝，不能靠事后再 invalidate 修复。元数据不得与 DMA 数据共用维护行，发布它仍须使用适合任务/中断模型的同步。"
      ]
    },
    {
      "label": "06 / UNPERFORMED BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下是依据文档设计的验收方法，尚未执行；没有本站实测性能、错误率或量产可靠性证据。物理 ADC 测试仅限确认安全隔离的低压台架。"
      ],
      "bullets": [
        "冻结条件：完整料号与硅修订、官方勘误、板卡、编译器、优化、HAL/CMSIS 版本、MPU/cache 配置、实际缓冲地址与 map 文件、块长度和维护范围。检查 DMA 可达性与整行独占。",
        "先以可识别序号/模式的受控搬运验证软件交接，再接 ADC 的已知低压输入与可辨识阶跃；前者不是 ADC 精度测试，后者也不能单靠波形看似正确证明没有丢块。",
        "比较专用 Normal non-cacheable 区和 cacheable 区加完整维护协议；可在受控调试配置比较关闭 D-Cache，但须正确初始化/停用，不能运行中粗暴切换或把性能变化误判为协议已修复。",
        "增加允许范围内的 CPU 内存负载和中断延迟，记录旧块、重复块、漏块、相邻哨兵破坏、ADC OVR、DMA 错误、移交到处理结束的最长时间。邻接哨兵应在独立缓存行；故意共用行仅作为软件地址反例，不推荐在实际数据上破坏性验证。 覆盖首块、停流、重启、半块边界与消费者超时。应用门限应在测试前写明：有效块身份完整、无越界修改、无未解释 DMA/ADC 错误，处理有足够时间余量；某次零异常不等于排除了低概率故障。"
      ]
    },
    {
      "label": "07 / TRANSFER THE METHOD",
      "title": "从“加一行 invalidate”改为完整交接约定",
      "paragraphs": [
        "练习一：每块 96 个 16-bit 样本改为 100 个，块长变为 200 byte，200 mod 32 = 8，第二块不再对齐。若只是把缓存维护长度向上取到 224 byte，却仍让下一块紧邻，会触碰别人的数据；应重新安排实际存储间距和 DMA 块长度，而非只改维护参数。",
        "练习二：48 ksample/s 改为 96 ksample/s，96 样本的窗口降为 1 ms。原来 1.2 ms 的处理路径即使在低速时通过，高速也不通过。缓存一致性、内存可达性与实时截止时间必须各自验收。",
        "许可与证据：本站仅链接官方文档并给出原创解释、算术和待执行的验收计划，未复制厂商图表、下载或执行项目代码。公开手册与论坛内容不等于开源软件许可；后续采用 CMSIS、HAL 或示例代码必须分别核对其实际版本与许可证。AN4839 的示例现象不构成本文 H743 ADC 系统的公开实测数据或性能保证。"
      ]
    }
  ]
}
];


/* Plain-language reading introductions. Existing evidence and detailed case objects remain unchanged. */
window.SensorCaseOverviews = {
  "ti-tipd120": {
    "problem": "用三根长导线连接电阻式温度探头时，导线电阻和两路用于测量的电流不一致，会让温度读数偏掉。",
    "method": "让信号与参考共用相关的激励，再交换两路电流、成对测量取平均，减轻共同漂移和电流不匹配；最后用标准电阻校准。",
    "boundary": "TI 用精密电阻验证了采集电路，不是完整温度探头的实测。导线匹配、探头自热和安装误差仍要另查；本站未实物复现。",
    "takeaway": "先从电路结构减少误差，再做标定；不是换一个位数更高的 ADC 就能解决。"
  },
  "adi-cn0359": {
    "problem": "测液体导电能力时，信号大小可能差很多，探头受持续单向电流影响、温度变化也会让读数漂。",
    "method": "让激励方向交替，减少电极极化；自动调整放大倍数，让信号不过小也不超量程，再结合探头参数和温度换算。",
    "boundary": "ADI 的精度曲线来自精密电阻替代测试，不保证所有液体和探头同样准确。实际溶液、温度补偿和清洁状态还需验证；本站未实物复现。",
    "takeaway": "电路测得准只是第一步，探头与被测液体的特性也属于测量系统。"
  },
  "st-an4073": {
    "problem": "输入电压明明没变，STM32 的 ADC 读数仍在抖；原因不一定只在传感器或外部电路。",
    "method": "保持输入、时钟等条件一致，对比不同缓存与预取设置，再比较平均前后的抖动和更新时间，找出更合适的组合。",
    "boundary": "ST 在指定 STM32F407 台架上看到读数分散变小，但这不等于绝对电压误差变小，也不保证别的板子同样有效；本站未实物复现。",
    "takeaway": "固件的运行活动也可能影响模拟采样；用同条件对照测试定位，不要盲目关掉所有加速功能。"
  },
  "st-adc-overrun": {
    "problem": "多通道采样时数据搬运突然停住。直接重启后，残缺的一组数据或旧缓存还可能被当成新测量交出去。",
    "method": "先区分 ADC 结果未及时搬走而溢出、DMA 搬运错误和程序处理太慢；恢复时关住触发、隔离旧数据，再从明确的首通道和新一轮编号重新采集。",
    "boundary": "这是按 STM32F407 手册与驱动推导的恢复方案，还没有板卡实测。它给出检查顺序，不承诺已经解决某块板的停流或恢复时间。",
    "takeaway": "“又有数据了”不等于“数据可信了”；必须同时恢复通道顺序、整组完整性和新旧身份。"
  },
  "ti-ads1256-mux": {
    "problem": "ADC 标着每秒输出 30,000 个结果，轮流测四路却没想象中快；刚切换通道，读出的还可能是上一通道的数据。",
    "method": "把换通道、等待信号与数字滤波稳定、读取结果分别计时，并给结果标清通道归属；按完整的一轮计算刷新率，不直接把标称速率除以四。",
    "boundary": "这是 ADS1256 文档时序加假设条件的预算，不是板测。示例加入额外等待后，四路一轮超过 1 ms，说明目标不满足，而非已经实现。",
    "takeaway": "固定一路持续采集有多快，与换路后拿到第一个可靠结果有多快，是两回事。"
  },
  "st-dma2-gpio-contention": {
    "problem": "三路 ADC 正在采样，再让定时器配合 DMA 控制 GPIO 引脚。即使 DMA 资源没有冲突，数据搬运或采样时刻仍可能出问题。",
    "method": "分开检查资源分配、芯片已知限制、总线访问路径，以及引脚改变后信号是否来得及稳定；逐项算最坏时间，而不是只看平均数据量。",
    "boundary": "这是针对 STM32F407 的文档排查与调度推演，候选改法尚未板测。不同 DMA 资源不冲突，不代表芯片并发限制已经排除。",
    "takeaway": "“配置不打架”只是第一关，还要证明数据能按时搬走、信号稳定后才采样。"
  },
  "st-m7-adc-cache": {
  "problem": "ADC 的数据搬运已经结束，程序读到的却像上一批结果；或者把数组挪到一块“快内存”后，DMA 根本写不进去。",
  "method": "先确认这个 DMA 能到达缓冲区，再按整条缓存行分块；DMA 接收前后做对应的缓存维护，明确 CPU 和 DMA 何时交接每一块。",
  "boundary": "这是按 ST 与 Arm 文档推导的 STM32H743 接收设计和验收计划，尚未做板卡实测。F7/H7 不同型号与 DMA 引擎不能直接套用；缓存正确也不能解决处理超时。",
  "takeaway": "“DMA 搬完了”不等于“CPU 已看到新数据”；内存路径、缓存可见性和块所有权都要对上。"
}
};

// Public documentation case, verified 2026-10-22; original seven cases unchanged.
window.SensorCases.push({
  "id": "st-center-aligned-trigger",
  "maker": "ST",
  "title": "中心对齐 PWM：一周期不一定只有一次采样请求",
  "subtitle": "STM32F407 · 比较脉冲 / OCREF 边沿 / 双更新边界 / 预装载一致性",
  "question": "ADC 已经选“上升沿触发”，为什么一轮 PWM 仍可能采两次？",
  "summary": "先辨认触发信号，再数事件；占空比与采样点也必须属于同一代配置。",
  "published": "2011-09-15",
  "revision": "RM0090 Rev 22 · 2026-05",
  "verified": "2026-10-22",
  "evidence": "厂商参考手册逐项核对 + 本站原创离散时序推演",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "限定 STM32F407、TIM2 内部时钟、中心对齐、ADC1 独立规则组单通道；无从模式、无连续转换、无注入组。示意 VDD/VDDA/VREF+ 均 3.3 V、HCLK 168 MHz、PCLK1 42 MHz、PCLK2 84 MHz、APB1 分频 4，TIM2 时钟 84 MHz；PSC=83，ARR=50，CNT 每步 1 μs，完整往返 100 μs。没有指定板卡、编译器、HAL 或运行固件版本。原始日期指手册首版，不是测试日期。",
  "sources": [
    {
      "id": "ds",
      "label": "ST DS8626 Rev 12 · §6.3.21 Table 67 / pp.135–137",
      "url": "https://www.st.com/resource/en/datasheet/stm32f407ig.pdf",
      "date": "2026-03，Rev 12；2026-10-22 核对 ADC 时钟供电条件、转换时间与外部触发延迟脚注。"
    },
    {
      "id": "rm",
      "label": "ST RM0090 Rev 22 · §§13.5–13.6 pp.399–400；§13.13.3 p.420；ADC_CCR p.430；§18.3.1 pp.595–596；§18.3.9 pp.607–610；§18.4.1 pp.624–625；§18.4.2 p.626",
      "url": "https://www.st.com/resource/en/reference_manual/rm0090-stm32f4xx-reference-manual-stmicroelectronics.pdf",
      "date": "首版 2011-09-15（修订记录 p.1704）；所核版本 2026-05，Rev 22，1741 页；核对日期 2026-10-22。"
    },
    {
      "id": "errata",
      "label": "ST ES0182 · 目标芯片勘误入口",
      "url": "https://www.st.com/resource/en/errata_sheet/es0182-stm32f405407xx-and-stm32f415417xx-device-errata-stmicroelectronics.pdf",
      "date": "2026-07，Rev 19；2026-10-22 获取官方 PDF，核对适用器件表。上板前须按完整料号与 REV_ID 复核，不据此宣称本方案已排除所有硅限制。"
    }
  ],
  "blocks": [
    {
      "label": "01 / NAME THE SIGNAL",
      "title": "“上升沿”属于哪一个信号？",
      "paragraphs": [
        "手册事实：TIM2_CR2.MMS=011 选择 Compare Pulse。它在 CC1IF 将被置位的事件上输出正脉冲，即使该标志此前已经为 1 也会输出。CMS=11 时，输出比较标志在上数和下数匹配时都产生。因此，未清标志不是可靠的触发分频办法。",
        "本站推演：令 CC1S=00、CCR1=20、CMS=11，两个匹配时刻为 20 μs 与 80 μs。每个都是独立正脉冲，各有一个上升沿。ADC1 的 EXTSEL=0110 选择 TIM2_TRGO，EXTEN=01 只选择这些脉冲的上升沿，并不把两个正脉冲变成一个。这里讨论的是 MMS=011 的 CC1 比较脉冲，不是把任意 CC 通道当成 TRGO 源。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "02 / CHOOSE A WAVEFORM",
      "title": "OC2REF 的一升一降，与两个正脉冲不同",
      "formula": "完整中心对齐周期 T = 2 × ARR × (PSC+1) / fTIM\nT = 2 × 50 × 84 / 84 MHz = 100 μs\nCCR=20：上数匹配 20 μs；下数匹配 100−20=80 μs",
      "paragraphs": [
        "另一条明确路由：TIM2_CH2 配为输出（CC2S=00）、PWM mode 1（OC2M=110），CCR2=20、OC2PE=1，ARPE=1；MMS=101 选择 OC2REF。ADC1 仍选 EXTSEL=0110。稳态 OC2REF 在上数匹配处下降、下数匹配处上升；EXTEN=01 因而每完整周期得到一个请求，示意相位为 80 μs。若选 EXTEN=11，则两个边沿都请求转换。",
        "CMS=01/10/11 改变比较标志在哪个方向置位，但手册明确这些中心对齐选择不会改变 PWM OCxREF 波形。不要把 CMS 对标志的方向筛选，误当成 OC2REF 波形的边沿筛选。输出引脚极性也不是内部 OC2REF 的同义词。",
        "本例不配置实际 PWM 功率输出，不连接负载。若需输出到引脚，另核封装、复用、电气和极性。本文只证明文档中的事件路径与理想计数关系；触发同步延迟、ADC 忙状态和实际获取开始时刻尚未测量。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "03 / TWO COMMIT BOUNDARIES",
      "title": "开了 preload，仍可能拼出“新占空比、旧采样点”",
      "paragraphs": [
        "手册事实：TIM2 中心对齐在顶部和底部都可生成更新事件；CCR 的预装载值在更新时转入有效寄存器。两个普通软件写入不是一个不可分割的硬件提交。关闭 CPU 中断也不会阻止定时器到达更新边界。",
        "原创反例：在采用 OC2REF 触发的方案中，让 CH1 独立表示 PWM 占空配置，CH2 表示采样位置；二者都开启预装载。旧值为 CCR1=20、CCR2=20，新值为 30、15。若 49 μs 写完 CCR1，50 μs 顶部更新，51 μs 才写 CCR2，那么下半轮有效组合为 30、20，而不是预期的 30、15。100 μs 底部才装入第二个新值。此时仍可能恰好有一个 ADC 结果，但它对应了错误的配置组合。",
        "迁移方法：为占空比、采样点和帧标签设共同配置编号，明确哪一个更新边界生效。停表重配是易审计的低速台架选择；若连续运行需要用 UDIS 防止半写入提交，必须先论证禁用和恢复更新的时序、延迟生效后果及 ADC 帧归属。本文不把这一思路当作已验证的热更新驱动，也不把 TIM1/8 的重复计数器功能套给 TIM2。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "04 / COUNT REQUESTS, NOT JUST RESULTS",
      "title": "DMA 数量正常，不能反证触发没有多发",
      "formula": "比较脉冲模式：2 请求 / 100 μs = 20,000 请求/s\nOC2REF 单边沿：1 请求 / 100 μs = 10,000 请求/s\n每结果 16 bit：理想载荷分别 40 kB/s 与 20 kB/s\nADCCLK = 84 / 4 = 21 MHz\n获取 = 28 / 21 ≈ 1.333 μs；转换合计 = (28+12) / 21 ≈ 1.905 μs",
      "paragraphs": [
        "以上是原创事件和载荷算术，不是可达吞吐量实测。若 ADC 未就绪、仍忙、发生溢出或软件漏取，结果数未必等于请求数。因此要分开记录定时事件、完整转换结果、DMA 错误和帧编号。缓冲区足够大也不能修复采样相位错误。",
        "新增教学预算：ADC 公共 ADCPRE=01、12 bit、所选通道 SMP=010（28 周期），得到上述获取与转换时间。DS8626 表67在 VDDA 2.4–3.6 V 的 ADC 时钟上限为 36 MHz；本例 3.3 V、21 MHz 在此时钟条件内，不可照搬到低电压条件。模拟输入及源阻抗仍须使采样电容在 1.333 μs 内达到目标误差，不能由时钟合规推出精度合规。",
        "外部规则触发延迟还要计入：表67给出最多 2 个 ADC 周期，脚注7要求另加 1/PCLK2。本例按文档预算约 0.107 μs，因此 80 μs 请求的获取结束不晚于约 81.440 μs、转换结束不晚于约 82.012 μs。若人为假设安静区为 79.5–82.5 μs、EOC 截止为 83 μs，则该理想预算满足；这些窗口是教学假设，延迟参数为文档特性化结果，不是本站测得的板级最坏值。实际同步、噪声和运行条件须另验收。",
        "每一段获取窗口都必须落在实际电路允许的安静区内，而不只是触发点落在里面。CCR 接近 0 或 ARR 时，OCREF 波形可能退化，不能外推内部比较值的“一升一降”计数；本文所有数值推演限定 0<CCR<ARR、稳态且配置不变。"
      ],
      "sourceIds": [
        "rm",
        "ds"
      ]
    },
    {
      "label": "05 / STARTUP IS A DIFFERENT EXPERIMENT",
      "title": "先定义第一帧，再观察稳态",
      "paragraphs": [
        "待实现的启动约定：先关闭 ADC 外部触发检测、停止 TIM2；配置时钟和预装载，执行初始化 UG，再清理状态并建立已知计数方向与 CNT。ADC 与数据接收准备好后，才按经过审查的顺序开放触发和启动计数。手册要求接收触发的 ADC 时钟先启用，接收期间不随意改时钟。",
        "URS=1 只限制哪些更新来源请求中断/DMA，不等于禁止 UG 装载预装载值，也不是 ADC 触发总闸；UDIS=1 才禁止 UEV 与影子寄存器更新，但 UG 仍可重置计数器和预分频器。初始化要允许必要的装载，同时在 ADC 一侧明确关闭外部触发检测。",
        "UG、模式切换及起始 OCREF 电平不能混在稳态事件模型中。第一帧是否有效必须单独验证。此段不是完整寄存器初始化代码，未覆盖 ADC 上电时间、DMA 路由、模拟输入或任何板级驱动；不得直接用于控制功率级。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下建议尚未执行。仅在确认安全隔离的低压台架执行，不接市电、未知开关节点或功率负载。本站没有连接硬件，也没有执行厂商固件。"
      ],
      "bullets": [
        "冻结完整芯片料号、硅修订、勘误、时钟、CMS/MMS、CCR、ADC 触发选择、固件版本与实际引脚复用；记录首帧和稳态为不同阶段。",
        "先固定配置，对比 Compare Pulse / OC2REF，以及 ADC 上升沿 / 双边沿。用经核对的观察信号记录相位与频次；GPIO 中断翻转带有软件延迟，不能冒充实际 ADC 获取边沿。",
        "在 ADC 可完成转换且数据可及时接收的条件下，比较预期请求数和结果数。另查 ADC OVR、DMA 错误与应用漏帧，不以“平均速率正常”作为相位正确的判据。",
        "验证跨顶部/底部边界的更新，检查配置编号和采样位置是否成对生效。先用纯软件模型复现半更新反例，再制定安全硬件测试；不在有负载的系统故意制造混合配置。应用验收门限应包含首帧规则、每周期请求数、配置一致性和获取窗口余量。跨采样点、占空比与负载范围验证；不能以一个 CCR 值通过推断全范围通过。"
      ]
    },
    {
      "label": "07 / TRANSFER THE METHOD",
      "title": "学的是事件身份，不是一个“万能配置”",
      "paragraphs": [
        "练习一：PSC 不变、ARR 改为 100、CCR 改为 30。完整往返为 200 μs，两个比较位置为 30 与 170 μs；Compare Pulse 的请求率变为 10 k/s，OC2REF 上升沿为 5 k/s。不能沿用边沿对齐的 ARR+1 公式计算这里的完整往返。",
        "练习二：如果两次预装载写入都在 50 μs 之前完成，顶部可以提交同一代数值；如果都在顶部之后，需明确等到底部提交。只把写入“尽量靠近”不能替代最坏时间证明。",
        "许可与证据：本文为原创解释、离散算术、反例及待执行验收；仅链接 ST 官方手册，不复制厂商图表、源码或固件。公开可读不代表开源许可，引用文档版权仍属权利人。没有厂商或本站完整系统实测，也没有已验证性能、良率或量产可靠性结论。"
      ],
      "sourceIds": [
        "rm"
      ]
    }
  ]
});
window.SensorCaseOverviews["st-center-aligned-trigger"] = {
  "problem": "PWM 一轮里，ADC 可能被叫了两次；即使结果数量对，采样位置也可能配上上一轮的设置。",
  "method": "先分清比较事件产生的短脉冲和 PWM 内部波形的边沿，再数每轮请求；把占空比、采样点和结果编号作为一组提交。",
  "boundary": "这是 STM32F407 手册核对与原创时序反例，尚未板卡实测，不是可直接部署的驱动。首次启动、输入建立和最坏运行时序仍需验证。",
  "takeaway": "“上升沿触发”没有说明一轮会触发几次；先弄清是哪条信号，再保证整组配置同时生效。"
};


// Original diagnostic teaching addition; vendor bench evidence is labeled separately.
window.SensorCases.push({
  "id": "adi-mux-order-memory",
  "maker": "ADI",
  "title": "换了通道，为什么读数还记得上一通道？",
  "subtitle": "AN-2573 / CN-0292 · 模拟建立 / 扫描顺序 / 偏差与噪声",
  "question": "单通道读得又稳又准，为什么一轮扫描后每路都稳定地偏了一点？",
  "summary": "用固定通道与交替扫描的对照，识别前一通道留下的建立误差；不要只比较直方图宽度。",
  "published": "2014-11",
  "revision": "AN-2573 Rev. A · 2024-04；前身 CN-0292",
  "verified": "2026-10-23",
  "evidence": "厂商参考电路台架对照 + 本站原创单极模型与诊断练习",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "driver",
    "adc",
    "error",
    "debug"
  ],
  "conditions": "厂商案例器件链为 ADA4096-4 → ADG1204 → ADA4898-1 → AD8475 → AD7176-2，外部复用、顺序采集；AD7176-2 是 Σ-Δ ADC，不是 SAR。文档版本为 AN-2573 Rev. A；未锁定台架固件、编译器、原始逐点数据或板卡修订。本文不配置 MCU、ITR/TRGO、DMA 或寄存器脚本。后文 3.3 V、16 bit、0.4 μs 均为独立教学假设，不是这块参考电路的参数。",
  "sources": [
    {
      "id": "report",
      "label": "ADI AN-2573 Rev. A · pp.2–4：版本、信号链与扫描对照",
      "url": "https://www.analog.com/media/en/technical-documentation/app-notes/an-2573.pdf",
      "date": "首版 2014-11；Rev. A 2024-04。p.2 明确由 CN-0292 转换，删除旧评估/安装章节；本次核验 2026-10-23。"
    },
    {
      "id": "settling",
      "label": "ADI Analog Dialogue 52-04 · 输入端电荷共享与驱动稳定性",
      "url": "https://www.analog.com/media/en/analog-dialogue/volume-52/number-2/performance-optimization-of-multichannel-data-acquisition-dac-systems.pdf",
      "date": "原始出版 2018-04（PDF 页眉），不是近期器件发布；核验 2026-10-23。"
    },
    {
      "id": "switch",
      "label": "ADI AN-1024 Rev. 0 · pp.1–3：开关切换与建立分开计算",
      "url": "https://www.analog.com/media/en/technical-documentation/app-notes/an-1024.pdf",
      "date": "Rev. 0；文末文档标识 7/09，即 2009-07；核验 2026-10-23。"
    }
  ],
  "blocks": [
    {
      "label": "01 / A CONTROLLED COMPARISON",
      "title": "两张直方图都很窄，均值却移动了",
      "paragraphs": [
        "厂商台架：AN-2573 p.4 比较固定 CH1 与四通道 +9.6 V / −9.6 V 交替扫描；各取 1,000 个 CH1 样本。42 kSPS 通道切换、4 μs 转换延迟时，均呈现优于 16 bit 的无噪声码分辨率，但扫描后的均值偏移约 300 μV。此处是厂商报告，不是本站复测。",
        "工程解读：直方图宽度描述一组读数有多分散，中心移动描述两种运行方式的系统性差异。窄而偏的分布不能靠“再平均更多点”证明变准；更不能把无噪声码分辨率当作绝对准确度。厂商未提供本页可复核的逐点数据，本文不推断所有温度、通道或板卡都有同一偏差。"
      ],
      "sourceIds": [
        "report"
      ]
    },
    {
      "label": "02 / THE ANALOG MEMORY",
      "title": "数字选通已完成，模拟节点还在追赶",
      "paragraphs": [
        "原理背景：切换时，公共节点上的电荷可能与新通道电容重新分配；运放也要恢复。ADI 2018 年文章提醒，加大储能电容虽可减小瞬间跳动，也可能加重驱动负载与振铃。AN-1024 将数字切换时间与模拟建立时间分开；“开关响应快”不等于整条信号链已进入误差带。",
        "本站设计判断：至少分别检查通道源端、MUX 公共端、ADC 驱动端和 ADC 输入自身。高阻传感器、滤波器、运放、参考与采样架构都会改变结果；单一 RC 只是用来建立直觉，不是完整 SPICE 或芯片模型。对 SAR 可讨论获取窗口；对本例 Σ-Δ 还须独立处理数字滤波与通道切换，不能互套等待时间。"
      ],
      "sourceIds": [
        "settling",
        "switch"
      ]
    },
    {
      "label": "03 / AN ORIGINAL SMALL MODEL",
      "title": "先把“上一通道的影子”算出来",
      "formula": "原创单极模型：a = exp(−t/τ)\ny[n] = x[n] + a × (y[n−1] − x[n])\nLSB = VFS / 2ᴺ；仅给建立残差分配 ε = LSB/2\n单次已知阶跃：t ≥ τ × ln(|y初值−x新值|/ε)，低于门限时取 0",
      "paragraphs": [
        "符号：x 是本次输入（V），y 是采样终点电压（V），t 是该模型可用的建立时间（μs），τ 是时间常数（μs），a 无单位。此假设要求一个稳定的一阶节点在通道之间保留电压，不包含量化、运放压摆、振铃、电荷注入或 Σ-Δ 数字滤波。它不是 AD7176-2 的内部模型。",
        "合成例子：取 VFS=3.3 V、N=16、τ=0.4 μs、t=2 μs，输入在 1 V 与 3 V 交替。稳态两路分别约 1.013386 V 与 2.986614 V，每路偏差约 13.386 mV，约 265.83 LSB。没有加入随机噪声，因此重复读数仍可很稳定，但明显不准确。",
        "若上一节点恰好已在 1 V，下一目标为 3 V，半 LSB=25.177 μV，单次阶跃所需建立时间约 4.513 μs。这只预算一项残差；即使满足，也不能声称总误差小于半 LSB。稳态交替的起点不等于每次都已完全建立，所以上面的稳态值使用递推，而非重复套用同一个固定初值。"
      ]
    },
    {
      "label": "04 / CHANGE THE ORDER, NOT THE CALIBRATION",
      "title": "用扫描顺序做诊断，不先重写标定系数",
      "paragraphs": [
        "本站待验证方法：保持每路真实输入、供电、增益和采样配置不变，对比 A→B→C、C→B→A 与固定 B。按“当前通道、前驱通道、有效建立时间”分组统计均值和离散度。若 B 的均值随前驱电压方向变化，而固定 B 较稳定，应优先检查动态建立；这只是线索，不是排除了接地、参考或数字串扰。",
        "可以把电压相近的通道放在一起减少跳变，但这不是最坏情况证明：实际传感器输入会变化，循环末尾到开头也是一次切换。增加一次丢弃转换同样有条件，必须验证器件是否保留所需状态以及下一点是否真的收敛，不能把“丢一帧”当所有 ADC 的处方。",
        "为结果保留真实通道标签和采样时刻。MUX 已切到下一路时读出的数据，未必属于此刻的 MUX_SEL。顺序三通道即使装在一个软件帧中，也不是三路同时测量。本文不提供可直接使用的定时器连线或数据重排固件。"
      ]
    },
    {
      "label": "05 / PAY FOR THE GUARD TIME",
      "title": "建立时间省下来之前，先算清会丢掉什么",
      "formula": "独立教学调度：三通道严格串行、无重叠\n每路：0.2 μs 切换 + 4.513 μs 建立 + 1 μs 转换/读取\nTframe = 3 × (0.2 + 4.513 + 1) ≈ 17.139 μs\n每路更新率 ≈ 58.35 kSPS；首末采样时刻相差约 11.426 μs",
      "paragraphs": [
        "这组数值完全是假定的顺序采样合同，不是 AN-2573 的时序，也不是任何 MCU 可达速率。若目标为每 15 μs 得到完整三路新帧，此预算不满足；不能因为 ADC 自称 1 MSPS 就直接判定通过。总输出数率与每路更新率必须分开。",
        "转换期间能否提前切下一路、建立能否与转换重叠，要由所选 ADC 的保持/隔离结构、控制时序和允许的输入变化决定。未经核验不能从上述串行总和擅自减去重叠时间。对于快速变化的量，还要对首末采样时差建立误差预算，而非只追求帧率。"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。只在确认安全隔离的低压台架操作；原参考电路有双极性输入能力，不表示 MCU 引脚可直接接负电压。换接前断电，先确认每级输入范围及探头接地。"
      ],
      "bullets": [
        "冻结板卡/器件修订、供电、参考、MUX/ADC 模式、源阻抗、滤波器、固件版本、扫描表及有效采样时刻；保留原始码，不先套新标定。",
        "固定被观察通道；改变前驱通道电平、正反扫描顺序和等待时间。保持采样样本数一致，记录均值变化、标准差、最大残差与异常计数。",
        "观察 MUX 选通信号与关键模拟节点，确认建立后持续留在规定误差带内；探头输入电容可能改变本来要测的节点，需记录探头与测量带宽。",
        "在应用允许的温度、输入跳变、源阻抗和业务负载范围内复验。用未参与调参的输入组合验收误差、每路新样本率、首末时差和丢样，而非只看一张平滑曲线。"
      ]
    },
    {
      "label": "07 / TRANSFER AND CHECK",
      "title": "带走的是对照方法，不是某个固定等待值",
      "paragraphs": [
        "练习一：仍取 τ=0.4 μs，建立窗口改为 5 μs。交替 1 V/3 V 的模型稳态偏差约 7.453 μV，即 0.148 LSB，落入所分配的半 LSB 预算；若 τ 翻倍为 0.8 μs，偏差约 3.853 mV，即 76.53 LSB，又失败。请说明为什么固定等待值不能脱离源阻抗与负载。",
        "练习二：3 V→3 V 的稳态跳变误差为零，不证明 1 V→3 V 同样合格。比较固定通道、同电平多通道与大跳变多通道，各自隔离了哪些问题？顺序优化还遗漏了循环边界吗？",
        "证据与许可：厂商台架数字仅属于 AN-2573 所述条件；2018 年文章中的放大器模型结果不冒充本站或第三方实物测试。本文只作原创解释、合成算术和待执行验收，仅链接官方文档，不转载图表或运行厂商代码。文档版权归 ADI；公开可读不等于获得软件开源许可证。新内容保持待学习。"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-mux-order-memory"] = {
  "problem": "单通道测量很稳定，多通道轮流读后却各自偏了一点；只看噪声大小，可能看不见这个偏差。",
  "method": "先比较固定通道与大电压交替扫描，再改变扫描顺序和等待时间，把前一通道留下的动态误差单独找出来。",
  "boundary": "厂商提供了特定参考电路的对照数据；本站只有独立教学模型，未实物复现，也没有可直接烧录的配置。",
  "takeaway": "切换完成、输入建立完成和读到有效新数据是三件事；直方图很窄，不能证明没有串扰。"
};

// Public-source timing case; no device reproduction claimed.
window.SensorCases.push({
  "id": "ti-ads131m04-time-identity",
  "maker": "TI",
  "title": "同时采样之后，时间戳该贴在哪里？",
  "subtitle": "TIDA-010037 / ADS131M04 · 通道相位 / 滤波群延迟 / 数据身份",
  "question": "四路数据同一帧读回来，为什么仍不能直接说它们代表“现在”？",
  "summary": "把传感器相位、数字滤波时间中心、数据就绪和主机接收分开记录。",
  "published": "2019-03",
  "revision": "TIDUEM8B · 2021-02；SBAS890D · 2021-05",
  "verified": "2026-10-24",
  "evidence": "厂商成熟参考设计与台架结果 + 器件手册 + 本站原创时域模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "calibration",
    "error",
    "debug"
  ],
  "conditions": "版本：TIDUEM8B / SBAS890D。TIDA-010037 使用 ADS131M04 + MSP432P4111、CT 电流前端；HR 高分辨率模式，CLKIN 与 SPI 时钟均为 8.192 MHz，fMOD = CLKIN/2 = 4.096 MHz，OSR 512，输出 8 kSPS；DRDY 通知主机取数。参考设计用软件相位补偿，不是硬件 PHASE 校正效果实测。本站未锁定测试固件构建或逐样本原始记录，不提供可烧录配置。",
  "sources": [
    {
      "id": "design",
      "label": "TI TIDUEM8B · Table 1-1、§2.3.2.3.3、§3 台架测试",
      "url": "https://www.ti.com/lit/pdf/TIDUEM8",
      "date": "PDF 标明首发 2019-03、修订 2021-02；产品页日期不同，本案例以 PDF 为准。"
    },
    {
      "id": "datasheet",
      "label": "TI SBAS890D · §§8.3.5–8.3.7、8.3.10、8.5.1.4、8.5.2；式(5)(6)",
      "url": "https://www.ti.com/lit/ds/symlink/ads131m04.pdf",
      "date": "首发 2019-03；Rev. D 2021-05。"
    },
    {
      "id": "project",
      "label": "TI TIDA-010037 · 官方参考设计入口",
      "url": "https://www.ti.com/tool/TIDA-010037",
      "date": "核验 2026-10-24；不是近期新发布案例。"
    }
  ],
  "blocks": [
    {
      "label": "01 / THE REAL CONSTRAINT",
      "title": "同时采样没有消除传感器自己的相位",
      "paragraphs": [
        "厂商方案：独立 ADC 加主机处理电压、电流测量。指南将相位补偿分成整样本延迟与软件插值，并给出带校准的台架结果；硬件相位校正是另一条实现路线，不是该测试结果的直接证明。",
        "本站分析：同一时刻进入 ADC 的两个信号，可能已在不同传感器和模拟滤波器中经历不同延迟。把数据放入同一结构体，只统一了软件包装，没有统一被测物理量的时间。对于功率等需要跨通道相乘的结果，误差可能主要来自相位，而非单路幅值。"
      ],
      "sourceIds": [
        "design"
      ]
    },
    {
      "label": "02 / FOUR DIFFERENT TIMES",
      "title": "先给四个时间起不同名字",
      "paragraphs": [
        "器件机制：PHASE 以调制器时钟为步长改变通道样本窗口。合法范围随 OSR 变化：OSR≤1024 时为 −OSR/2 至 OSR/2−1；更高 OSR 限于 −512 至 511。OSR 512 对应 −256 至 255；不是所有速率都能使用同一范围。相位配置也影响 DRDY。重新同步后仍要处理滤波建立，不能把刚出现的数据一律视为有效。",
        "本站接口建议：分别保存输入时间模型、数据就绪时刻、传输完成时刻和应用消费时刻。前者是带假设的估计，后三者是可以观察的事件，不应共用一个含糊的 timestamp 字段。",
        "对连续 Σ-Δ 采集，输出来自一段时间内的加权历史，而不是 MCU 发出一次命令后瞬间取得的电压。SYNC 用于对齐过程，不应未经验证当作普通 SAR 的逐点启动脉冲。"
      ],
      "sourceIds": [
        "datasheet"
      ]
    },
    {
      "label": "03 / ORIGINAL FILTER MODEL",
      "title": "125 μs 更新一次，不代表只看过去 125 μs",
      "paragraphs": [
        "以上是本站对理想 sinc³ 的数学推导，不是板卡端到端延迟实测。单个长度 N 的对称滑动平均，其权重中心距最后一个输入点为 (N−1)/2 个输入周期；三个串联，时间中心相加。模型对应手册 §8.3.7.2 式(6)的滤波器，不含额外处理。",
        "因此，稳态更新周期、群延迟和阶跃完全建立是不同指标。将更新率取倒数，只得到输出间隔，不能得到一个新物理事件何时完整反映到输出。",
        "不能直接从主机接收时间减去这个群延迟。还必须明确器件输出对应哪一组调制器样本、通道相位配置、前端传递函数，以及 DRDY 到读取完成的时间。切换滤波模式或启用其他处理后，应重新建立模型。"
      ],
      "formula": "独立理想模型：三个长度 N 的滑动平均串联\n支撑长度 L = 3(N − 1) + 1\n群延迟 τg = 3(N − 1) / (2fMOD)\nN = 512，fMOD = 4.096 MHz\n输出周期 = 125 μs；τg ≈ 187.134 μs",
      "sourceIds": [
        "datasheet"
      ]
    },
    {
      "label": "04 / PHASE ERROR WITHOUT NOISE",
      "title": "没有随机噪声，功率仍可能偏",
      "paragraphs": [
        "这是独立合成算术，不是参考板性能。例中约定额外时间误差令相角增大；若方向相反，误差方向也改变。不要据此直接推断 PHASE 寄存器应写正值还是负值。",
        "两路各自的 RMS 可以仍然正确，跨通道乘积却错了。把两路共同延迟同样的时间，稳态相对相位可以不变，但对外部事件的绝对时序仍会落后。相对对齐与绝对时间标定必须分别验收。",
        "固定时间修正只适合被修正误差可近似为固定延迟的频段。只在一个频率调准，不能证明带谐波的宽带信号也准确。"
      ],
      "formula": "本站假设：50 Hz 正弦，真实电压电流相差 60°\n另加入 Δt = 32 / 4.096 MHz = 7.8125 μs 的相对时间误差\nΔφ = 360° × 50 × Δt = 0.140625°\n功率相对误差 = cos(60° + Δφ) / cos(60°) − 1 ≈ −0.4254%"
    },
    {
      "label": "05 / BUILD A MEASUREMENT CONTRACT",
      "title": "先让每个数据带着自己的身份",
      "paragraphs": [
        "本站实施建议：每批数据保存配置代号、通道号、连续序号、时钟与 OSR、相位修正来源、有效状态，以及可获得的 DRDY 和接收时间。把“测到了什么”和“什么时候收到”分开。",
        "配置改变和重新同步是时间模型的分界点。按具体器件章节确认有效数据条件，在记录中显式标出过渡区；不要通过删掉异常数值来掩盖状态转换。",
        "软件补偿与硬件补偿先二选一建立基线，再研究组合方式。未经核验同时开启两种补偿，可能把同一个误差修正两遍。缓冲索引偏移也要处理启动缺样与末尾缺样，不能靠循环数组静默拼接不同批次。"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下测试尚未执行。仅使用确认安全隔离、满足 ADC 输入范围的低压信号源。原电表参考设计涉及危险电压；此练习不提供市电接线或带电调试步骤。"
      ],
      "bullets": [
        "冻结硬件版本、时钟、OSR、增益、模拟滤波、相位设置和软件构建；确认两路输入幅度与共模范围。先给两路同源正弦，用相同窗口估计相对相位；交换输入路径，区分通道差异与线缆或前端差异。",
        "记录 DRDY、片选、传输结束等可观察事件。改变主机负载，检查接收抖动是否变化，而相对输入相位是否保持；软件中断翻转不是输入获取边沿。",
        "只在允许范围内逐步改变相位设置，验证方向、量化步长、范围和配置切换后的有效帧。保留修正前后数据，不只保存校准后的功率。",
        "用未参与校准的频率和幅度复验，并检查序号连续性、丢帧和过渡区。验收门限来自应用预算，不直接照抄厂商参考板的最佳结果。"
      ]
    },
    {
      "label": "07 / TRANSFER AND CHECK",
      "title": "迁移的是时间合同，不是一个延迟常数",
      "paragraphs": [
        "练习一：仅在上述理想模型中把 N 改为 1024，输出周期变为 250 μs，群延迟约 374.634 μs。说明为什么更新率减半不能自动推出所有端到端延迟恰好翻倍。",
        "练习二：两通道共同增加 20 μs 接收延迟，但输入数据与配对序号不变。稳态跨通道功率是否必然变化？若把每路各自接收时刻错当输入时刻，又会制造什么假相位？",
        "证据边界：厂商公开台架支持特定参考电路的测量结果，不构成本站时间戳设计或硬件相位校正方案的实物验证。本文没有认证、量产可靠性或全温精度结论。",
        "许可：本文为原创说明、合成算术与待执行实验，只链接官方文档，不转载图表、源码或固件。公开可读不等于开源授权；文档版权归相应权利人。新内容保持待学习。"
      ]
    }
  ]
});
window.SensorCaseOverviews["ti-ads131m04-time-identity"] = {
  "problem": "数据同时读到，不代表被测信号来自同一物理时刻；两路各自很准，相乘仍可能偏。",
  "method": "区分传感器相位、滤波时间中心、数据就绪与主机接收；先做同源对照，再验证补偿和数据配对。",
  "boundary": "厂商参考设计采用软件补偿并有台架结果；本站时间模型和验收清单未实物复现，不提供市电实验或可烧录驱动。",
  "takeaway": "同时采样解决了一类时差，不会自动给出正确时间戳。"
};

// Triple ADC frame identity: original explanation and model; not board reproduction.
window.SensorCases.push({
  "id": "stm32f407-triple-simultaneous-identity",
  "maker": "ST",
  "title": "三路同时采到了，为什么内存里还会认错通道？",
  "subtitle": "STM32F407 · 三 ADC regular simultaneous / CDR / DMA mode 1",
  "question": "同一次触发产生三个样本，怎样保住它们的通道身份与帧边界？",
  "summary": "用主 ADC 的共同触发消除有意错相，再用 DMA 数据契约证明每个数来自谁。",
  "published": "2026-05-04",
  "revision": "RM0090 Rev 22 · 2026-05；ES0182 Rev 19 · 2026-07",
  "verified": "2026-10-25",
  "evidence": "厂商成熟外设机制与官方手册 + 本站原创身份/预算模型；不是公开台架性能复现",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "conditions": "对象限定 STM32F407，三 ADC regular simultaneous、各一项规则序列、相同采样时间、12 位右对齐、外部定时触发，禁止 injected。数值预算是假设 fADC=21 MHz、采样56周期、20 kframe/s 的教学配置，并非已验证板卡。板卡封装、引脚和前端未冻结，不提供直接接线或可烧录配置。published 表示所核验手册版本日期，不表示技术首次发表。",
  "sources": [
    {
      "id": "manual",
      "label": "ST RM0090 Rev 22 · §§13.5、13.9、13.9.2、13.13.16；Table 44/68",
      "url": "https://www.st.com/resource/en/reference_manual/rm0090-stm32f405415-stm32f407417-stm32f427437-and-stm32f429439-advanced-armbased-32bit-mcus-stmicroelectronics.pdf",
      "date": "2026-05；修订表 04-May-2026。2026-10-25 直接核验 PDF，非搜索缓存 Rev21。"
    },
    {
      "id": "errata",
      "label": "ST ES0182 Rev 19 · §§2.2.19、2.5.1 与芯片修订适用表",
      "url": "https://www.st.com/resource/en/errata_sheet/es0182-stm32f405407xx-and-stm32f415417xx-device-errata-stmicroelectronics.pdf",
      "date": "2026-07；修订表 17-Jul-2026；核验 2026-10-25。"
    },
    {
      "id": "legacy",
      "label": "ST AN3116 Rev 1 · §2：旧代双 ADC 资料的迁移边界",
      "url": "https://www.st.com/resource/en/application_note/cd00258017-stm32-s-adc-modes-and-their-applications-stmicroelectronics.pdf",
      "date": "2010-03-02；此应用笔记不是 F407 三 ADC 数据打包依据。"
    }
  ],
  "blocks": [
    {
      "label": "01 / THE REAL CONSTRAINT",
      "title": "同时采样、独立错相和单 ADC 扫描是三种问题",
      "paragraphs": [
        "已有独立错相方案把三路采样安排在不同时间；本例恰好相反：希望三个不同输入共享一次采集时刻。单 ADC 扫描三个通道仍是依次取得数据，不能因一个数组含三项就叫同时采样。",
        "共同触发不等于零模拟误差。不同前端的群延迟、源阻抗和采样保持建立仍需验收；本例只解决明确的触发关系和软件身份，不声称跨通道绝对零偏斜。"
      ]
    },
    {
      "label": "02 / MASTER AND SLAVES",
      "title": "一个主触发，不是给三个 ADC 各发一次软件命令",
      "paragraphs": [
        "RM0090 规定由 ADC1 规则组的 EXTSEL 选择外部事件，并把同步触发送到 ADC2/3。本例使用 MULTI=10110；各 ADC 一项序列、相同采样时间，禁用 injected，定时逐帧而非启动后自由连续运行。",
        "表68列出 TIM2_TRGO 对应 EXTSEL=0110；表44列出 ADC1 的 DMA2 Channel 0 Stream 0/4。这里只证明片内路由存在，不替代板卡资源冲突、定时器时钟和引脚检查。",
        "AN3116 Rev1 属于早期双 ADC 语境，甚至说明 ADC3 独立。不能把其中数据寄存器或时钟数字搬到 F407；本例以 RM0090 对应章节为准。"
      ],
      "sourceIds": [
        "manual",
        "legacy"
      ]
    },
    {
      "label": "03 / DATA IDENTITY",
      "title": "mode 1 是 ADC1、ADC2、ADC3 逐项，不是三路装进一个字",
      "paragraphs": [
        "本例只用 common CDR 的 DMA mode 1：每次请求一项半字，三项构成一帧。缓冲解释为 [A0,B0,C0,A1,B1,C1,…]，索引3k+r的r代表ADC身份，不代表先后采样时刻。",
        "手册一致性警告：Rev22 p405 与 p430 描述逐半字，p408 却仍称三次32位传输请求。本教学模型按前两处的 mode1 半字语义建立，必须在台架核对 DMA PSIZE/MSIZE、NDTR 和实际缓冲跨度，不把文字矛盾藏起来。",
        "mode2 的三ADC轮转配对属于 interleaved，不能当作本例优化开关；regular simultaneous 使用 mode2 的适用条件是双ADC。不要把DMA搬运次序误解成三个模拟采样故意错开。"
      ],
      "formula": "mode1：uint16 样本流 → 每帧3项 → 每帧6字节\n双半缓冲若每半含N帧：总长度6N项，每半3N项\n例如N=64：总384项=768字节；每半192项=384字节",
      "sourceIds": [
        "manual"
      ]
    },
    {
      "label": "04 / ORIGINAL TIMING BUDGET",
      "title": "计算并行采集时间，不把三次转换相加",
      "paragraphs": [
        "本站假设 fADC=21 MHz，12位、采样56周期。单 ADC 占用(56+12)/21 MHz≈3.238 μs；三路并行时仍以最长一路占用作为采集预算，不是9.714 μs。50 μs帧周期留下约46.762 μs算术余量，但尚未扣除触发同步、DMA争用与应用处理。",
        "20 kframe/s得到每路20 ksample/s，三路总计60 ksample/s；mode1有效载荷120 kB/s。该数字不等于总线事务占用，也不等于峰值突发带宽。每半64帧给消费者3.2 ms名义处理窗口，必须测最坏路径而不是平均耗时。"
      ],
      "formula": "Tframe = 1/20,000 = 50 μs\nTadc = (56+12)/21 MHz ≈ 3.238 μs\n载荷 = 20,000 × 3 × 2 = 120,000 B/s\n半缓冲时间 = 64 / 20,000 = 3.2 ms"
    },
    {
      "label": "05 / FAILURE AND RECOVERY",
      "title": "数值看起来合理，仍可能已错了一整列",
      "paragraphs": [
        "原创模型用 A、B、C 三个不重叠数值区间和帧号编码检查解包。删掉一个样本后，后续3k分组会全部错位；没有计数、配置代号和有效状态，仅凭波形平滑可能发现不了。模型标签只供离线测试，真实ADC不会自动附带通道号。",
        "RM0090 说明多ADC发生overrun可停止DMA请求。建议故障后先停止触发、保存错误状态并丢弃不完整帧，按所用驱动的已核验流程重新建立ADC/DMA和帧相位，不能只清标志就接着拼。循环DMA与持续DMA请求是不同条件。",
        "冻结芯片REV_ID并核对ES0182。转换中改序列有专门限制；DMA2的AHB/APB2并发问题也有明确受影响路径，不能笼统宣称所有ADC→SRAM传输都会损坏。配置改变应作为新采集段。"
      ],
      "sourceIds": [
        "manual",
        "errata"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下均尚未执行。仅用满足实际ADC输入范围的安全低压信号；封装、引脚、模拟前端未核验，本页不提供直接接线。台架通过前不得把模型测试写成硬件复现。"
      ],
      "bullets": [
        "冻结板卡、芯片REV_ID、固件构建、时钟树、触发源、采样时间、CDR地址及DMA数据宽度。给三个不同输入不同稳定电平，核验每三项的通道次序、NDTR单位及缓冲边界，专门检查手册宽度表述差异。",
        "经三条独立且已验证的模拟路径注入同源低压波形，不让多个ADC同时采同一个物理ADC通道。比较相位，交换路径区分前端与转换器差异；DMA回调GPIO不代表采样保持边沿。",
        "观察定时事件与缓冲完成时间，逐步增加受控CPU/DMA负载，记录ADC overrun、DMA错误、丢帧及最坏半缓冲处理时间；验收门限事先来自应用预算。",
        "在低速安全条件测试停止、重启与错误恢复，确认第一帧重新从ADC1开始且没有旧半帧混入；以不同幅度/频率复验，保留失败记录和原始码，不只保存成功截图。"
      ]
    },
    {
      "label": "07 / TRANSFER AND CHECK",
      "title": "迁移的是采集合同，不是某个 HAL 例程名",
      "paragraphs": [
        "练习一：仅把一个ADC采样时间改成144周期，最长占用成为156/21 MHz≈7.429 μs；原帧周期能容纳，不代表三路采样窗口仍等价。应重新核验有效时刻和前端建立。",
        "练习二：缓冲总长只取3N项，N为奇数时，半传输边界能否落在完整三元组后？说明为什么把“总长可被3整除”当成唯一条件还不够。",
        "许可与证据：本站原创解释、预算和离线数据模型，未执行候选厂商代码、未转载图表。官方资料版权归ST；公开可读不是软件开源许可。三ADC机制成熟不等于本站已完成板卡复现，状态保持待学习。"
      ]
    }
  ]
});
window.SensorCaseOverviews["stm32f407-triple-simultaneous-identity"] = {
  "problem": "三路共享一次触发，内存里却仍可能把通道或帧配错。",
  "method": "用ADC1主触发建立同时采集，用CDR的mode1逐项顺序建立数据身份，并用合成失样检验帧边界。",
  "boundary": "限定F407三ADC规则同时模式；手册宽度表述差异明确保留，未本站实物复现，不提供直接接线或可烧录配置。",
  "takeaway": "采样同时不等于搬运同时；每个数必须知道自己属于哪个ADC、哪一帧和哪套配置。"
};

// Original reference-drive case; prior case bytes retained unchanged.
window.SensorCases.push({
  "id": "adi-sar-reference-burst",
  "maker": "ADI",
  "title": "直流参考很稳，为什么一串采样越读越偏？",
  "subtitle": "AN-931 · SAR 参考驱动 / 突发负载 / 电荷补给",
  "question": "参考电压的万用表读数正确，能否证明每次逐位转换都有足够稳定的标尺？",
  "summary": "先区分输入建立与参考建立，再用突发、连续和不同速率的原始序列定位参考驱动问题。",
  "published": "2008-06",
  "revision": "AN-931 Rev. 0 · 2008-06；Analog Dialogue 47-06 · 2013-06；AD7980 Rev. G · 2021-01",
  "verified": "2026-10-26",
  "evidence": "厂商应用笔记台架比较 + 数据手册 + 本站原创电荷补给模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "reference",
    "adc",
    "error",
    "debug"
  ],
  "conditions": "厂商台架对象为 AD7686，500 kSPS，参考电容22 μF；比较参考驱动与连续/突发采集。模型另用 AD7980 的典型平均参考电流作为量级锚点，不把两款ADC混为同一台架。硬件、固件版本与逐点原始数据未完整公开；本站无板卡连接、无供应商代码执行，也没有新增MCU路由或可烧录配置。",
  "sources": [
    {
      "id": "bench",
      "label": "ADI AN-931 Rev. 0 · pp.2–4 / Figures 2–7",
      "url": "https://www.analog.com/media/en/technical-documentation/app-notes/an-931.pdf",
      "date": "2008-06（末页 AN06943-0-6/08）；核验2026-10-26"
    },
    {
      "id": "drive",
      "label": "ADI Analog Dialogue 47-06 · Voltage Reference Design for Precision Successive-Approximation ADCs",
      "url": "https://www.analog.com/media/en/analog-dialogue/volume-47/number-2/articles/precision-successive-approximation-adcs.pdf",
      "date": "2013-06；Alan Walsh；核验2026-10-26"
    },
    {
      "id": "datasheet",
      "label": "ADI AD7980 Rev. G · Tables 2/3、p.18、p.25",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/ad7980.pdf",
      "date": "首版2007-08；Rev. G 2021-01；核验2026-10-26"
    }
  ],
  "blocks": [
    {
      "label": "01 / THE REAL CONSTRAINT",
      "title": "输入已经保持，不代表参考也被保持",
      "paragraphs": [
        "问题：稳定输入在连续采样时似乎正常，停一会再采一串却出现斜坡或异常码。先把时间顺序留下，不要直接把全部样本做成一个直方图；直方图会隐藏误差是否总发生在突发开始或结束。",
        "方法：把参考驱动看作需要补充电荷的动态节点，而不是一只理想电压源。输入采样电容建立属于采集相位；参考节点还参与SAR转换的逐位比较。前面的MUX残留案例解决“输入从谁切到谁”，本例解决“转换开始后，标尺是否还稳定”。"
      ],
      "sourceIds": [
        "bench"
      ]
    },
    {
      "label": "02 / VENDOR EVIDENCE",
      "title": "厂商确实做过比较，但不是本站的板测",
      "paragraphs": [
        "AN-931使用AD7686、500 kSPS和22 μF参考电容，突发定义为闲置后采8192点。Figures 2–4比较ADR121/ADR365的时间序列；Figure 5在ADR365后加AD8031缓冲，展示改善。这个结论只属于文中条件，不是所有低功耗参考都不能用。",
        "本文不从图片估计新的噪声指标，也不宣称复现原始曲线。文章未给可独立重算的逐点文件；厂商台架、下文AD7980数据和本站假想RC模型严格分开。",
        "2013年文章对AD7980参考电流的观测采用500 Ω串联检测电阻，展示约2.5 mA峰值。那是电流观察方法，不是建议在生产参考路径串500 Ω；峰值也不是手册的平均电流。"
      ],
      "sourceIds": [
        "bench",
        "drive"
      ]
    },
    {
      "label": "03 / TWO DIFFERENT BUDGETS",
      "title": "平均电流能供够，不等于每次位判决都建立",
      "paragraphs": [
        "AD7980 Rev. G的Table 3给出1 MSPS、REF=5 V时330 μA典型参考负载电流，不是最大保证值。p.18要求低阻抗驱动；未缓冲参考的具体例子使用22 μF，不能把本页模型里的10 μF当作统一BOM。p.25要求REF到GND的储能回路短而低阻。",
        "原创预算：假定把半个理想16位LSB全部分配给参考直流下陷，则5 V/131072≈38.147 μV；330 μA对应的总静态电阻预算约0.1156 Ω。它只是初筛，实际应给噪声、漂移、其他误差留份额，而且频率相关输出阻抗不能用一只直流电阻替代。"
      ],
      "formula": "半LSB参考预算 = 5 / 2¹⁷ ≈ 38.147 μV\nR预算 = 38.147 μV / 330 μA ≈ 0.1156 Ω\n假想每转换电荷 q = 330 μA / 1 MHz = 330 pC",
      "sourceIds": [
        "datasheet"
      ]
    },
    {
      "label": "04 / ORIGINAL CHARGE MODEL",
      "title": "增大电容减小单次跳变，却消不掉持续压降",
      "paragraphs": [
        "以下为本站原创离散模型，不是AD7980内部模型：理想5 V源经固定R补给C，每隔T抽取固定电荷q，抽取瞬间电压下降q/C；随后按RC指数恢复。xₙ定义为第n次抽取刚结束的正向下陷，初始完全恢复。所有抽取被集中到一个瞬间，真实逐位电流、码相关性、ESR/ESL、噪声和环路振铃都不在模型里。",
        "取T=1 μs、q=330 pC、R=1 Ω、C=10 μF：首点下陷33 μV，看似在38.147 μV内；第16点已约276.762 μV，稳态峰值约346.775 μV。只看首点会误判通过。",
        "仅把C改为22 μF：首点降为15 μV，但稳态峰值仍约337.557 μV。增大电容延后问题，不会消掉平均下陷R·q/T=330 μV。把R假想降至0.02 Ω且C=10 μF，模型峰值约33.224 μV，才在该单项预算内；这不是某款运放的稳定性证明。"
      ],
      "formula": "a = exp(−T/RC)；x₁ = q/C\nxₙ₊₁ = a·xₙ + q/C\nxₙ = (q/C)·(1−aⁿ)/(1−a)\nx∞ = (q/C)/(1−a)；整周期平均下陷 = R·q/T"
    },
    {
      "label": "05 / DIAGNOSIS, NOT A PATCH",
      "title": "丢几个点、平均或标定，分别能掩盖什么",
      "paragraphs": [
        "原创诊断建议：把每个突发的第1、2、4、8、16点和稳态段分组比较均值与离散度；再改变突发长度、间隔与速率。若只在连续稳态下拟合增益，配置改变后的参考负载可能使旧系数失效。不能看到斜坡就认定参考故障，还需排除输入驱动、热漂、数字读帧和电源耦合。",
        "在本模型中，初始点反而比末尾点接近理想参考；丢首点不能修复持续电阻压降，平均也不消除同向偏差。真实台架可能振铃，不能照搬模型算出的固定丢点数。示波器探头对REF增加的电容和地线电感必须计入；DMA完成时刻不等于参考位判决时刻。",
        "工程候选是适当的低阻参考/缓冲、贴近引脚的储能回路，以及有证据的容性负载稳定性。不是盲目加电容或串电阻；选件、输出摆幅、供电与过量程保护都须另行验证。"
      ],
      "sourceIds": [
        "drive"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下均尚未执行；仅限安全隔离低压台架。不得以网站模型通过代替真实电气额定值、稳定性或精度验收。"
      ],
      "bullets": [
        "冻结板卡与器件版本、参考/缓冲、电容实装有效值、走线、供电、输入幅度、CNV节拍和原始未校正码；检查输入、参考、数字电平各自额定值，改接线前断电。",
        "固定安全输入，分别记录连续及不同长度、间隔的突发；按突发内位置统计均值与标准差，独立保存时间序列。低、中、靠近满量程但留有余量的工作点分别验收。",
        "在已核对测量带宽与探头负载的条件下，观察REF局部节点和转换控制；对比接探头前后的码分布。更换参考或电容时一次只改一个变量，并核验容性负载稳定性。",
        "按应用先定义允许下陷、码偏移、恢复时间、有效首点和最坏温度/速率条件；对比模型预测与实测差异，保留失败数据。未达标时报告限制，不用滤波图或一次标定掩盖。"
      ]
    },
    {
      "label": "07 / TRANSFER AND CHECK",
      "title": "迁移练习：同样的平均速率，不一定同样的误差",
      "paragraphs": [
        "练习一：把模型改为100 kSPS连续采集，或保持1 MSPS突发但只占10%时间。两者长期平均转换数相同，突发内部的T却不同；计算各自的最大下陷，不允许只用平均吞吐量验收。练习二：三路ADC共用参考时，把同时抽取改为错开抽取，比较峰值与平均下陷；这只是共享节点电荷模型，不是新增STM32定时器路由。",
        "边界：参考扰动在真实SAR位判决中可能产生非线性错误，不能直接把xₙ按比例换成一条保证准确的ADC误差曲线。该模型既不生成“厂商实测码”，也不预测INL/DNL或放大器相位裕量。",
        "许可：本站原创文字、公式与测试；官方资料版权归ADI，公开阅读不等于软件开源授权。未复制图表、未下载运行候选程序、未接硬件。案例保持待学习，阅读或测试不自动改动已有六章学习状态。"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-sar-reference-burst"] = {
  "problem": "参考直流读数正确，采样突发中仍可能因补给电荷不足而逐点偏移。",
  "method": "对照厂商突发台架，分开平均电流与瞬态驱动，再用独立电荷模型检查首点和稳态。",
  "boundary": "厂商AD7686台架与AD7980量级计算分开；单极模型不含逐位电流与振铃，未本站实物复现。",
  "takeaway": "参考不仅要电压准，还要在每次位判决需要时提供稳定的标尺。"
};

// Original mixed-rate burst case; all twelve prior cases retained unchanged.
window.SensorCases.push({
  "id": "ti-f280015x-burst-sample-age",
  "maker": "TI",
  "title": "一次触发读三路，为什么五个读数不是同一时刻？",
  "subtitle": "F2800157 · ADC burst / SOC 轮询 / 快慢通道 / 样本年龄",
  "question": "两路要频繁更新，另外三路可以慢一些，怎样分配一次触发的三个转换名额？",
  "summary": "用固定转换槽分配快慢通道，同时给每个值保存自己的采样时间与有效性。",
  "published": "2026-10-01",
  "publicationLabel": "所读版本发布",
  "timingRelated": true,
  "revision": "C2000Ware 26.02.00.00.LTS · commit 699b8c6aa190cf7430a36bdcf7f5b1ea2e928063；SPRUIY4B / SPRSP68D",
  "verified": "2026-10-27",
  "evidence": "厂商成熟外设文档与官方示例 + 本站原创调度算术；没有本站台架结果",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "conditions": "版本：官方示例固定到 C2000Ware 26.02.00.00.LTS 的 2026-10-01 提交，并非该方法首次发表。SysConfig 指定 TMS320F2800157、80PN；单 ADCA、12 位单端、ADCCLK 分频 2、SOC7–15、每槽 9 SYSCLK 获取窗口、末转换中断。TRM SPRUIY4B（2024-05）和数据手册 SPRSP68D（2025-11）用于交叉核对。仅阅读源文件，未生成、编译、执行或烧录示例；不能当作直接接线配置。",
  "sources": [
    {
      "id": "example",
      "label": "TI 官方示例 · 三转换轮询与 ISR",
      "url": "https://github.com/TexasInstruments/c2000ware-core-sdk/blob/699b8c6aa190cf7430a36bdcf7f5b1ea2e928063/driverlib/f280015x/examples/adc/adc_ex11_burst_mode_epwm.c",
      "date": "所读源码版本提交 2026-10-01；核验 2026-10-27；不以版权年份推定首发。"
    },
    {
      "id": "syscfg",
      "label": "同版本 SysConfig · F2800157 / 80PN / SOC7–15",
      "url": "https://github.com/TexasInstruments/c2000ware-core-sdk/blob/699b8c6aa190cf7430a36bdcf7f5b1ea2e928063/driverlib/f280015x/examples/adc/adc_ex11_burst_mode_epwm.syscfg",
      "date": "所读源码版本提交 2026-10-01；核验 2026-10-27；不以版权年份推定首发。"
    },
    {
      "id": "driver",
      "label": "同版本 DriverLib · 参数到寄存器的换算",
      "url": "https://github.com/TexasInstruments/c2000ware-core-sdk/blob/699b8c6aa190cf7430a36bdcf7f5b1ea2e928063/driverlib/f280015x/driverlib/adc.h",
      "date": "所读源码版本提交 2026-10-01；核验 2026-10-27；不以版权年份推定首发。"
    },
    {
      "id": "template",
      "label": "同版本 SysConfig 生成模板 · burstSize + 1",
      "url": "https://github.com/TexasInstruments/c2000ware-core-sdk/blob/699b8c6aa190cf7430a36bdcf7f5b1ea2e928063/driverlib/.meta/adc/adc.board.c.xdt",
      "date": "所读源码版本提交 2026-10-01；核验 2026-10-27；不以版权年份推定首发。"
    },
    {
      "id": "clock",
      "label": "同版本 device.h · 默认时钟条件",
      "url": "https://github.com/TexasInstruments/c2000ware-core-sdk/blob/699b8c6aa190cf7430a36bdcf7f5b1ea2e928063/device_support/f280015x/common/include/device.h",
      "date": "所读源码版本提交 2026-10-01；核验 2026-10-27；不以版权年份推定首发。"
    },
    {
      "id": "trm",
      "label": "TI SPRUIY4B · §§12.5、12.6、12.12 / Table 12-10",
      "url": "https://www.ti.com/lit/ug/spruiy4b/spruiy4b.pdf",
      "date": "原始 2023-02；Rev. B 2024-05；核验 2026-10-27。"
    },
    {
      "id": "ds",
      "label": "TI SPRSP68D · ADC 时序 Tables 6-24、6-25",
      "url": "https://www.ti.com/lit/ds/symlink/tms320f2800157.pdf",
      "date": "原始 2023-01；Rev. D 2025-11；核验 2026-10-27。"
    }
  ],
  "blocks": [
    {
      "label": "01 / THREE SLOTS, FIVE SIGNALS",
      "title": "快通道每次读，慢通道轮流读",
      "paragraphs": [
        "官方例子的三个 burst 分别使用 SOC7/8/9、SOC10/11/12、SOC13/14/15。前两槽都接 A0/A1，第三槽依次接 A2、A3、A4；结果存在各自 SOC 对应的结果寄存器。这里是单 ADC 顺序三转换，不是三 ADC 同时采样，也不是三个从定时器各自产生错相触发。",
        "本站解读：SOC 是转换任务槽，不等于一个永久独占的物理通道。重复安排 A0/A1，是用更多转换机会换取更高更新率；不需要每次中断改通道表。慢通道的旧值仍在内存，不代表这次又测了一遍。"
      ],
      "sourceIds": [
        "example",
        "syscfg"
      ]
    },
    {
      "label": "02 / CHECK THE THREE LEVELS",
      "title": "配置里的 2，为什么最终是三次转换？",
      "paragraphs": [
        "本版本 SysConfig 的 burstSize=2；已核生成模板将它加 1 传给 DriverLib；ADC_setBurstModeConfig 的参数是转换次数，再减 1 写 BURSTSIZE。因此硬件字段 2 对应三次转换，不能把配置值 2 直接抄成 API 参数 2。9 周期获取窗口传给 ADC_setupSOC 后写成 ACQPS=8。",
        "触发链是 ePWM1 向上计数命中 CMPA→SOCA→ADCA burst。示例 TBPRD=1999、CMPA=1000、事件分频为 1；SOCPRIORITY 使 SOC0–6 为高优先级、7–15 为轮询。轮询槽的单独 TRIGSEL 被 burst 触发源覆盖；这是 C2000 内部路由，不使用 STM32 ITR/TRGO 表。",
        "RRPOINTER 指向最近完成的轮询 SOC；示例 ISR 根据 9、12、15 判断哪组完成。它不是累计序号：若中断被长时间阻塞而轮询已绕回，相同指针不能证明中间没有丢帧。高优先级任务插入也会改变实际采样时刻。"
      ],
      "sourceIds": [
        "syscfg",
        "template",
        "driver",
        "trm",
        "example"
      ]
    },
    {
      "label": "03 / CLOCKS ARE NOT COMMENTS",
      "title": "先看真实时钟，再读“50 kHz”注释",
      "formula": "条件算例：TBCLK = 100 MHz，向上计数 0…1999\nTburst = (1999+1)/100 MHz = 20 μs\nf(A0)=f(A1)=50 kSPS；f(A2)=f(A3)=f(A4)=50/3 ≈ 16.667 kSPS\n每秒总转换数 = 3 × 50,000 = 150,000",
      "paragraphs": [
        "50 kHz 只是源码注释在 100 MHz ePWM 时钟下的条件计算。同版本 device.h 的默认 SYSCLK 公式为 120 MHz；不能据注释就认定实际工程是 100 MHz。若实际 TBCLK=120 MHz 且其余参数不变，burst 是 60 kHz、慢通道各 20 kSPS。需核真实时钟树与板卡构建宏。",
        "CNT/TBCTR 初值影响第一次何时命中；CMPA 决定本周期事件位置；TBPRD 决定稳态周期。它们不能互相替代。本文只分析固定参数，不给动态预装载提交或多模块同步配置；若后续加入同步、影子装载或相位重置，必须重新核验首次帧与稳态时序。"
      ],
      "sourceIds": [
        "example",
        "clock"
      ]
    },
    {
      "label": "04 / FINISH BEFORE THE NEXT BURST",
      "title": "获取、转换、结果锁存是三个预算",
      "formula": "相对第一槽开始获取，假设无其他 SOC 插入：\nSYSCLK = 100 MHz，ADCCLK = 50 MHz，获取窗口 = 9 周期 = 90 ns\ntEOC=21 周期；tLAT=23 周期（分频 2）\n三槽最后结果锁存 = [2×(9+21)+9+23]/100 MHz = 0.92 μs\n首末获取终点相差 = 2×(9+21)/100 MHz = 0.60 μs",
      "paragraphs": [
        "这些是文档参数的独立算术，不含外部触发到第一槽的延迟、ISR、总线等待或竞争，不能当作完整处理延迟。tEOC 是允许下一槽开始的间隔；tLAT 是结果寄存器真正更新的间隔，二者不能混用。每个 burst 必须在下次触发前完成，不能仅拿 150 kSPS 平均速率与 ADC 标称峰值比较。",
        "9 周期是示例设置，不是任意源阻抗都适用的模拟建立保证。外部模拟开关切换、驱动恢复与采样电容建立要另外预算；没有核验隔离条件，不能擅自假定它们与转换完全重叠。本例由 ISR 读固定结果寄存器，没有 DMA 请求或 DMA 排列可供照搬。"
      ],
      "sourceIds": [
        "trm",
        "ds",
        "syscfg"
      ]
    },
    {
      "label": "05 / THE AGE OF A VALUE",
      "title": "软件凑齐五个数，不会让它们同时变新",
      "formula": "合成时间轴：触发在 0、20、40 μs，暂忽略槽内亚微秒偏移\n第三次完成时：A0/A1/A4 来自 40 μs；A3 来自 20 μs；A2 来自 0 μs\nA2/A3/A4 的更新间隔均为 60 μs，而非 20 μs",
      "paragraphs": [
        "本站建议的帧合同：每路值携带通道 ID、实际采样时刻或可验证的时刻估计、burst 序号与有效标志。快通道可用于快速闭环，慢通道可用于较慢诊断，但应用要显式接受它们的年龄。三组慢通道全部刷新一次，并不意味着得到五路同一瞬间快照。",
        "若任务要求五路都不超过 30 μs 的年龄，第三次 burst 后 A2 约 40 μs 已失败，即使所有数组元素都非零。若控制算法将五路当作同步向量，需要改采样方案或建立时间对齐模型；简单复制旧值和插值都不能伪装成新实测。",
        "故障判定要记录溢出与序号缺口；只清 ADC 中断溢出标志不等于恢复所有历史样本。本文不承诺 ISR 示例在任意业务负载下无丢样。"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅在确认安全隔离的低压台架，按准确芯片封装和板卡原理图核对 ADC 引脚范围与共地；不据本文接线。"
      ],
      "bullets": [
        "冻结芯片/板卡修订、时钟树、SysConfig 与生成文件版本、输入源阻抗、参考、SOC 表；确认获取窗口满足电气要求。",
        "先用五个可区分的安全 DC 电平验证通道身份，再用已知斜坡观察槽内先后；不要用同电平输入掩盖错位。",
        "用调试事件与捕获时间测量实际 burst 周期、处理截止时间和样本年龄；加业务负载，统计中断溢出、序号缺口和丢弃帧。",
        "测试启动、停止再启动及异常恢复。重新确认 RR 指针/槽组与首帧有效边界，验证从未更新过的通道不会被当成有效测量。"
      ]
    },
    {
      "label": "07 / WHAT TRANSFERS",
      "title": "带走的是采样资源分配，不是现成固件",
      "paragraphs": [
        "练习一：保持总 burst 50 kHz，把每三次触发轮换的慢通道改成四路，其他合同不变。每路慢信号变为 12.5 kSPS，轮询周期 80 μs；请解释为什么增加诊断通道会影响最坏数据年龄。练习二：SYSCLK/TBCLK 都改为 120 MHz，保留寄存器值，独立算出 16.667 μs 触发周期、0.7667 μs 三槽锁存区间与 0.5 μs 首末获取终点差。",
        "适合快慢混合输入且允许单 ADC 顺序采样的系统；不适合无条件要求三相真正同时的测量。迁移到 GD32/STM32 时不能照抄 SOC 轮询寄存器，而应核它们的扫描序列、定时器触发、转换抢占与 DMA 数据身份。",
        "证据：官方维护的示例和器件文档证明机制有明确实现，不证明本站运行或量产性能。源码文件头为 BSD-3-Clause 式三条款许可，具体复用须保留相应声明；TI 文档版权单独适用。本站只原创解释与算术、链接原文，不复制厂商图表或执行候选代码；新案例保持待学习。"
      ],
      "sourceIds": [
        "example",
        "trm"
      ]
    }
  ]
});
window.SensorCaseOverviews["ti-f280015x-burst-sample-age"] = {
  "problem": "想让两路信号每次都更新，另外三路轮流读，却容易把内存里五个数误当成同一帧新测量。",
  "method": "给单 ADC 的转换槽分配不同重复频率，再用槽组、时间戳和序号管理每一路样本的年龄。",
  "boundary": "依据固定版本官方示例和手册；只有独立调度算术，没有本站实物复现或直接可用的固件。",
  "takeaway": "一次触发三次转换，不等于三路同时；五路值都存在，也不等于五路刚刚更新。"
};

// Original SAADC buffer-deadline case; all thirteen prior cases retained unchanged.
window.SensorCases.push({
  "id": "nordic-saadc-buffer-deadline",
  "maker": "Nordic",
  "title": "硬件自动换缓冲，为什么仍会丢掉一整块？",
  "subtitle": "nRF52840 · TIMER / PPI / SAADC / EasyDMA · 两种截止时间",
  "question": "定时器触发和缓冲切换都不经过 CPU，是否就不用再管处理任务有多慢？",
  "summary": "分清采样触发、下一块启动和旧块归还；用三路顺序扫描检验通道顺序与缓冲所有权。",
  "published": "2026-04-21",
  "publicationLabel": "所读教程发布",
  "revision": "Nordic Academy NCS v3.2.0 教程（2026-04-21）；nRF52840 PS v1.8（2023-12-01）；源码参照 7f99e9d（2026-08-11）",
  "verified": "2026-10-28",
  "evidence": "厂商教程和产品规格 + 本站原创帧与缓冲期限算术；不是厂商整机性能报告",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "timingRelated": true,
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "限定 nRF52840 的 PPI/SAADC/EasyDMA，版本按来源冻结。官方教程演示单通道 AIN0、12 bit、50 μs 周期、两块各8000个int16结果；本文三通道96结果是另行推演，不是官方工程原配置。未编译、执行或烧录候选固件；未核定具体板卡引脚与硅版本勘误，不能直接作为接线或量产配置。",
  "sources": [
    {
      "id": "tutorial",
      "label": "Nordic Academy · Lesson 6 Exercise 3 · NCS v3.2.0",
      "url": "https://academy.nordicsemi.com/?nds_version_content=nrf-connect-sdk-intermediate-lesson-6-exercise-3-interfacing-with-adc-using-nrfx-drivers-and-timer-ppi-v3-2-0",
      "date": "页面标注 2026-04-21；核验2026-10-28，不当作技术首次发明日期。"
    },
    {
      "id": "ps",
      "label": "nRF52840 PS v1.8 · §§6.23、6.23.4、6.23.5、6.23.10",
      "url": "https://devzone.nordicsemi.com/cfs-file/__key/communityserver-discussions-components-files/4/nRF52840_5F00_PS_5F00_v1.8.pdf",
      "date": "封面2023-12-01，4413_417 v1.8；官方社区所载厂商原PDF，非声称最新版；核验2026-10-28。"
    },
    {
      "id": "code",
      "label": "Nordic Academy 解答源码 · 固定提交 / 文件头许可",
      "url": "https://github.com/NordicDeveloperAcademy/ncs-inter/blob/7f99e9d5858087e452df443586262727da4c4b04/l6/l6_e3_sol/src/main.c",
      "date": "该文件版本提交2026-08-11；核验2026-10-28，和v3.2.0教程分开标版本。"
    }
  ],
  "blocks": [
    {
      "label": "01 / TWO HARDWARE LINKS",
      "title": "采样准时，与下一块准时启动，是两条链",
      "paragraphs": [
        "教程用 TIMER2 的 COMPARE0 事件触发 SAADC SAMPLE；计数时钟1 MHz，比较点50，COMPARE0→CLEAR短接形成50 μs周期。另一条 PPI 把 SAADC END 接到 START，以免等中断服务才开始下一缓冲。nRF52840 用PPI，不是其他系列的DPPI，也不涉及STM32 ITR/TRGO映射。",
        "START负责准备结果缓冲，SAMPLE才开始采样；教程在READY后启动定时器。把START当成每个样本的触发，或者在缓冲就绪前放行定时器，都会混淆第一帧。本文不提供运行中修改比较值或预装载配置，改频率应另验首帧与稳态。"
      ],
      "sourceIds": [
        "tutorial",
        "code"
      ]
    },
    {
      "label": "02 / SCAN IS NOT SIMULTANEOUS",
      "title": "一拍三路，是三次顺序转换",
      "paragraphs": [
        "PS规定一次SAMPLE遍历已使能通道，按逻辑通道编号从小到大顺序采样；它不是三个同时工作的ADC。RESULT.PTR指向RAM，16 bit结果按通道序列写入。内部采样定时器只支持单通道；三路扫描使用外部TIMER/PPI。",
        "合成约定：使能逻辑CH1、CH2、CH5，它们拟映射到三路模拟输入，实际映射须另行核验。线性缓冲依次为CH1[0]、CH2[0]、CH5[0]、CH1[1]……。逻辑CH编号不等于AIN引脚编号；具体PSELP及板级引脚尚待配置核验。为本例完整帧交付，选择96个结果=32帧，而不是把官方单路8000结果直接搬来称作三路整帧。"
      ],
      "sourceIds": [
        "ps"
      ]
    },
    {
      "label": "03 / ONE FRAME BUDGET",
      "title": "总平均速率够，还要每拍来得及",
      "formula": "合成预算：T = 50 μs，三路各 tACQ = 10 μs，假设每次 tCONV = 2 μs\n单帧转换预算 = 3 × (10+2) = 36 μs\n相对第一路获取开始，三路获取终点 = 10、22、34 μs\n三路各20 kSPS，总结果速率60 kwords/s；首末采样终点差24 μs",
      "paragraphs": [
        "2 μs是本例为便于计算选取的转换预算；PS电气表在典型栏写小于2 μs，不能把此算例当作所有条件下的最大转换保证。还需加触发传播、总线和实测裕量。剩下14 μs不是整个软件处理预算，更不是零抖动承诺。",
        "PS的10 μs获取时间对应源阻抗不超过100 kΩ的表列条件；外部模拟开关、运放恢复和额外RC仍需独立验算。公式只检查时间表，不证明模拟电压已经准确建立；这里没有模拟开关控制链。"
      ],
      "sourceIds": [
        "ps"
      ]
    },
    {
      "label": "04 / DOUBLE BUFFER IS NOT INFINITE",
      "title": "PPI避免切换等待，不会替CPU处理旧块",
      "formula": "合成双缓冲：每块96个16 bit结果，三路每帧 → 32帧/块\n块间隔 = 32 × 50 μs = 1600 μs；双缓冲RAM = 2 × 96 × 2 = 384字节\n只用两块且不复制：旧块处理+排队+归还 必须 < 1600 μs − 安全裕量",
      "paragraphs": [
        "RESULT.PTR在START时锁存，STARTED后才可准备下一地址；END或STOPPED表示EasyDMA不再访问刚结束的缓冲，可读AMOUNT核实际数量。BUF_REQ表示需要提供后续缓冲，DONE表示已有一块结果完成，两个事件不能混当“这块随便覆盖”。",
        "原创所有权合同：FREE→DMA_ACTIVE→READY→PROCESSING→FREE。只有FREE块能再次交给DMA。若处理耗时1.8 ms而下一块1.6 ms就满，两块方案已经不够；提前把仍在读取的A块重新排队，会让分析端看到新旧数据混合。硬件切换速度再快也不能补救该竞争。",
        "可增加受控队列、复制后再处理或降低数据率，但必须显式规定队列满时停采/丢块策略和序号。本文不推断驱动缺缓冲时自动保证无损；不应假设DONE回调的到达时刻就是首样本采样时刻。"
      ],
      "sourceIds": [
        "ps",
        "tutorial"
      ]
    },
    {
      "label": "05 / A FRAME NEEDS AN IDENTITY",
      "title": "缓冲长度正确，不等于样本时间正确",
      "paragraphs": [
        "每块建议携带首帧序号、使能通道表、有效结果数、触发周期和配置版本；只在可验证的无丢触发前提下，由首帧时刻推算后续时刻。一次忙时触发、停止恢复或参数改变都会破坏“数组索引=绝对时间”的假设。",
        "合成检查：96个结果可拆32完整三路帧；95个结果只含31完整帧加2个值，不能强行补零为32个有效帧。消费端遇不完整帧应隔离/标缺测。把两块样本直接连起来做FFT，还要验证边界没有间隙，不是只检查数组长度。"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅在安全隔离低压台架，先核板卡原理图、输入范围、供电及共地；本文不是接线指南。"
      ],
      "bullets": [
        "记录nRF52840具体封装/硅版本、PS与勘误、SDK/nrfx版本、TIMER/PPI资源占用和输入源阻抗，复核实际事件地址。",
        "先用三路不同安全DC电平验证逻辑通道顺序，再用斜坡验证顺序采样的时间偏移；不要用三个相同电平掩盖错位。",
        "注入处理延迟和业务中断负载，统计块序号、AMOUNT、队列深度及丢块；验证PROCESSING块绝不被重新交给DMA。",
        "测试首次启动、停采重启、缺缓冲和改采样率后的首块有效边界；对比跨块连续信号而不是只看平均值。"
      ]
    },
    {
      "label": "07 / WHAT TRANSFERS",
      "title": "迁移所有权模型，不照搬外设名",
      "paragraphs": [
        "练习：块长改为192个结果，三路50 μs周期不变。答案为64帧、3.2 ms块间隔、双块768字节；处理期限变宽，但首次整块交付也更晚。若只增通道数而不增块长，则可用帧数和块时间反而缩短。",
        "适合低中速扫描、连续波形或批量传感采集。需要真正同时采样时应另选硬件；迁移到GD32/STM32要重新核DMA双缓冲/循环模式及触发路由，不能把PPI概念直接写成现成寄存器配置。",
        "成熟度证据是厂商产品规格与公开教学实现，而非本站实物复现。教程及PS有各自版权；所读源码文件头是LicenseRef-Nordic-5-Clause，不是MIT或Apache通用许可，复用需阅读其条款。本页不复制厂商图表或代码，不执行候选工程；仅原创解释和模型，新案例保持待学习。"
      ],
      "sourceIds": [
        "tutorial",
        "ps",
        "code"
      ]
    }
  ]
});
window.SensorCaseOverviews["nordic-saadc-buffer-deadline"] = {
  "problem": "自动触发和自动换缓冲都正常，分析端却可能读到被DMA覆盖的旧块，三路值也容易被误当同时采样。",
  "method": "把TIMER→SAMPLE和END→START分开验收，再用明确的缓冲所有权、通道顺序与块期限管理交付。",
  "boundary": "nRF52840厂商文档与教程机制；三路96结果为原创推演，未做实物复现，不是可直接烧录配置。",
  "takeaway": "硬件准时不等于软件无限慢；块号、样本数与所有权一起决定数据是否可信。"
};

// Original reconfiguration/synchronization case; all fourteen prior cases retained unchanged.
window.SensorCases.push({
  "id": "adi-ade-reconfiguration-sync",
  "maker": "ADI",
  "title": "共用时钟，改完配置为什么又不同步？",
  "subtitle": "AN-2625 · 多 ADC / 配置代际 / 同步验收",
  "question": "几颗 ADC 的时钟没有变，为什么改一次滤波设置后，相位比较就不可信了？",
  "summary": "把配置完成、计数器对齐、滤波建立和数据交付分成四道门，不用一个“同步成功”标志代替全部验收。",
  "published": "2025-09",
  "revision": "AN-2625 Rev. 0；ADEMA124/127 Rev. A（2025-11）；ADE91xx Rev. A（2025-04）",
  "verified": "2026-10-29",
  "evidence": "厂商应用说明与数据手册 + 原创协议 / 时间预算",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "timingRelated": true,
  "conditions": "版本范围：AN-2625 的三颗 ADEMA127 加一颗 ADE9113 菊链示例；共同 MCLK 16.384 MHz，长 SPI 帧。本文阅读硬件文档，不绑定或执行 energy-adc-service 版本；没有板卡实测，也不提供接线、寄存器脚本或可烧录固件。",
  "sources": [
    {
      "id": "note",
      "label": "ADI AN-2625 · 同步、DREADY 与菊链吞吐章节 / Tables 1–2",
      "url": "https://www.analog.com/en/resources/app-notes/an-2625.html",
      "date": "AN-2625 Rev. 0 · 2025-09；核验 2026-10-29，网页与原 PDF（印刷 p.2）的版本日期已核对。"
    },
    {
      "id": "ma",
      "label": "ADEMA124/ADEMA127 Rev. A · pp.35、39–40 / 配置锁与 DSP RAM",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/adema124-127.pdf",
      "date": "初版 2025-07；Rev. A 2025-11（p.2 修订记录）；核验 2026-10-29。"
    },
    {
      "id": "91",
      "label": "ADE9103/ADE9112/ADE9113 Rev. A · pp.42–43 / ALIGN 与 SNAPSHOT",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/ade9103-ade9112-ade9113.pdf",
      "date": "Rev. A 2025-04（p.2 修订记录）；核验 2026-10-29。"
    }
  ],
  "blocks": [
    {
      "label": "01 / SAME CLOCK IS NOT A LIFETIME CONTRACT",
      "title": "时钟一直在走，转换却可能停过一次",
      "paragraphs": [
        "AN-2625 的约束：同步需要共同 MCLK 和相同输出率；含 ADEMA12x 的链中，DATAPATH_CONFIG_LOCK 的切换会停 / 重启转换，可能丢失原来的对齐。厂商推荐改后重新同步。全链均为 ADEMA12x 时同步解锁 / 加锁的替代办法，不能搬到混合链。",
        "本站分析：把“共用振荡器”看成大家走得一样快，把“对齐”看成大家从同一个刻度开始。某一颗中途暂停再走，前一个条件仍成立，后一个条件却未必成立。这个问题不同于随机采样抖动，也不是 DMA 排队延迟；先把新旧配置分段，再判断样本能否一起比较。"
      ],
      "sourceIds": [
        "note"
      ]
    },
    {
      "label": "02 / CONFIGURATION HAS A COMPLETION EVENT",
      "title": "大约 40 μs，不是固定等待后就可以开工",
      "paragraphs": [
        "ADEMA Rev. A pp.35、39–40：重新加锁后，等待 DREADY 拉低确认重启及 ROM→DSP RAM 写入完成，约 40 μs；此前不要做 SPI 交易。启用有关 DSP 功能时，加锁会覆盖 DSP RAM 系数。自定义系数必须按手册在其后取得内存访问、等待 READY 再写入并释放。波形样本有效不等于滤波器已经建立。",
        "这里的 DREADY 必须能归属到正在配置的 ADEMA，才是它的完成证据；不能拿链末端另一颗 ADE9113 仍在跳动的 DREADY，证明所有 ADEMA 已完成 ROM 装载。AN-2625 的单根 DREADY 代表全链以前提同步已经成立；具体板卡如何取得各配置完成事件，必须另行验证。",
        "原创设计建议：每次修改增加 config_epoch，并立即撤销输出有效资格。先完成器件规定的配置事务，再完成同步与建立验收；任何超时、状态缺失或系数核对失败都留在无效状态。不要把上一次成功留下的布尔变量沿用到新配置，也不要为取得 READY 而在手册禁止 SPI 的阶段反复读寄存器。",
        "例如自定义低通系数已写好，随后又改通道设置并重新加锁，就可能重新加载默认系数。CPU 内存中的“已配置”并不能证明芯片当前采用哪组系数；应记录期望配置、完成事件和允许时机的读回证据。这里是验收思路，不是完整驱动状态机。"
      ],
      "sourceIds": [
        "note",
        "ma"
      ]
    },
    {
      "label": "03 / ALIGN IS A CHANGE, SNAPSHOT IS A CHECK",
      "title": "别用不停重同步，掩盖还没验明的原因",
      "formula": "文档周期换算：8 kSPS → 125 μs / 输出周期\nADE91xx ALIGN 的 3 个 DREADY 周期 → 375 μs\n共同 MCLK 16.384 MHz → 1 个计数约 61.035 ns",
      "paragraphs": [
        "ADE91xx Rev. A p.43 要求 ALIGN 后等 3 个 DREADY 周期；运行中对齐可影响最多三个样本，不建议短时间持续重对齐。ALIGN 锁存的是对齐动作前的计数，之后应另做 SNAPSHOT 检查。计数差 ±1 是该同步检查口径，不是整个模拟信号链的相位精度。",
        "原创验收合同：先隔离恢复区间，等规定周期，再拿同一次 SNAPSHOT 的各设备结果比较；不合格则保持数据无效并诊断，不直接自动放行。375 μs 只是上述等待的周期换算，不含配置、SPI、调度或额外滤波建立，所以不是总恢复延迟。",
        "即使计数器对齐，不同数字滤波器、模拟前端和传感器也可能有不同延迟。还要用共同的安全低压测试信号检查通道传递函数；不能据同步计数通过，直接宣称电压 / 电流或不同传感器的物理相位已校准。"
      ],
      "sourceIds": [
        "91",
        "ma"
      ]
    },
    {
      "label": "04 / RATE IS AN INTERSECTION",
      "title": "总线传得动的速率，不一定是器件支持的档位",
      "formula": "AN-2625 示例参数的本站复算：3 × 256 + 128 = 896 bit / 链帧\n20 MHz SPI：896 / 20 MHz = 44.8 μs\n另计 5 μs + 10 ns + 10 ns → 49.82 μs / 交易预算\n1 / 49.82 μs ≈ 20.072 k 次 / s；混合链选 8 kSPS，不是 16 kSPS\n8 kSPS 周期的余量：125 − 49.82 = 75.18 μs",
      "paragraphs": [
        "源中 ADEMA127 / ADE9113 长帧分别为 256 / 128 bit。16.384 MHz 下两系列共同输出档位为 32、8、4、2、1 kSPS；ADE9113 没有 16 kSPS 档。因此该示例总线预算不容许 32 kSPS，下一共同档位是 8 kSPS。数值是文档例子的算术复核，不是实测吞吐。",
        "原创反例：若每拍另外存在不可重叠的 80 μs 调度 / 服务开销，总计 129.82 μs，已超过 125 μs。75.18 μs 不能整块留给算法而不管中断抖动、隔离器传播和其他总线工作。帧能按时读完，仍不证明其配置代际、通道顺序和物理时刻正确。",
        "把速率选择写成三项交集：每个器件实际支持的档位、链路最坏服务期限、应用所需带宽。这里没有提供 SPI 引脚、DMA 请求或定时器映射；换 MCU 或隔离器，必须重做实际时序与信号完整性验证。"
      ],
      "sourceIds": [
        "note"
      ]
    },
    {
      "label": "05 / DATA CARRIES ITS EPOCH",
      "title": "一条旧缓冲，不能搭新配置的便车",
      "paragraphs": [
        "本站原创数据合同：每个交付块携带 config_epoch、sync_epoch、首样本序号、设备列表和 valid。仅在配置完成、所需系数处理完成、同步等待结束、事后快照合格、建立期已确认且所有设备齐全时发布。每个 epoch 只描述本应用的分段，不冒充芯片寄存器。",
        "合成例：旧块标 config=7 / sync=3；开始重配置后目标变为 config=8。即使旧块晚到、CRC 正确且长度完整，也不能把标签改成 8 后接上新数据。缺一个设备、重复设备或混入旧同步代际，都应保留为缺测 / 无效，而不是补零装成正常帧。",
        "对于 FFT、RMS 或通道相位计算，窗口不得无提示跨越重配置和对齐产生的间隙。舍弃整窗、分段分析或采用明确的缺测模型都是应用决策；不能删掉无效点后继续假定原始时间间隔不变。"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。只使用安全隔离的低压信号源；这不是市电测量接线指南。芯片隔离能力不等于整机、探头或操作方式安全。"
      ],
      "bullets": [
        "冻结器件 / 硅版本、文档版本、完整滤波与时钟配置、主机版本和 SPI 链顺序；先用各路不同低压 DC 值确认字段与设备身份。",
        "用共同低压波形对照改配置前后；保存 DREADY、CS、配置完成事件、事后 SNAPSHOT 和原始码，分别检查数字对齐与模拟相位。",
        "在真实允许操作时序内测试延迟、缺设备、状态超时、旧块迟到及失败恢复；确认所有失败都不会携旧 epoch 被标为有效，也不引起无限自动 ALIGN。",
        "记录首次有效样本和整窗交付时刻，覆盖不同滤波 / 采样率及代表性业务负载；验收阈值包含链路余量、建立期与应用误差预算。"
      ]
    },
    {
      "label": "07 / TRANSFER THE ACCEPTANCE CONTRACT",
      "title": "先写无效边界，再写漂亮曲线",
      "paragraphs": [
        "迁移练习：保持同一教学 SPI 参数，把链缩成一颗 ADEMA127 加一颗 ADE9113。链帧为 384 bit，交易预算为 24.22 μs；32 kSPS 的 31.25 μs 周期只剩 7.03 μs。共同档位允许，不代表加上真实开销仍能通过。",
        "反向练习：一个只有 ±1 计数偏差的快照，若来自旧配置或读数不是同一次抓取，能否宣布新链同步成功？不能。数值门限检查的是一次合格观测，不会替你证明观测的身份和前置步骤。",
        "适用思路是多器件采集的重配置验收，不是该型号的性能推荐。厂商文档与软件许可分别成立：本文只作原创解释、公式复算与合成协议测试，不复制厂商图表或代码。未编译、执行或烧录候选工程，未验证 energy-adc-service 的实现，也没有本站或独立第三方实物复现；新案例保持待学习。"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-ade-reconfiguration-sync"] = {
  "problem": "共用时钟的多颗 ADC 改完配置后，数据仍在输出，却可能失去对齐，旧缓冲也可能混入新一轮测量。",
  "method": "把配置完成、同步检查、滤波建立与交付资格分开，给数据标配置代际，失败区间明确无效。",
  "boundary": "厂商文档说明机制；时间预算和有效性合同为原创推演，尚未板测，不是完整驱动或市电接线方案。",
  "takeaway": "同一时钟、同一速率只是起点；每次重配置后，都要重新证明这批样本属于同一有效测量。"
};

// Original FIFO transaction case; all fifteen prior cases retained unchanged.
window.SensorCases.push({
  "id": "bosch-bmi270-fifo-transaction",
  "maker": "Bosch Sensortec",
  "title": "读满了字节，为什么 FIFO 里还是同一帧？",
  "subtitle": "BMI270 · 总线事务 / 半帧重放 / 时间锚点",
  "question": "一次只读走半帧，下一次该接着拼，还是从帧头重新认？",
  "summary": "把总线事务、完整帧出队和样本时间分开，避免一条长度正确却身份错误的数据流。",
  "published": "2019-05-17",
  "revision": "BST-BMI270-DS000-08 · Rev. 1.6 · 2026-03-06；本次修订仅更新免责声明",
  "verified": "2026-10-30",
  "evidence": "厂商数据手册机制 + 本站原创合成事务与预算测试；非厂商台架性能报告",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "conditions": "限定 BMI270 标准配置、2048 字节 FIFO、header mode、无 AUX、加速度计与陀螺仪同 ODR 的稳态。示例选 200 Hz、无外部标签；每帧 1 字节头 + 6 字节陀螺仪 + 6 字节加速度。所读版本 Rev. 1.6；不采用另需配置的 6 KB MaxFIFO。该器件官方面向穿戴 / hearable，本文研究 MCU 接收协议，不宣称工业级资格、工业现场性能或可直接部署。",
  "sources": [
    {
      "id": "ds",
      "label": "Bosch BMI270 Rev. 1.6 · §§4.6.15、4.7 / pp.32–40、86–87、149",
      "url": "https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bmi270-ds000.pdf",
      "date": "正式 Rev. 1.0 2019-05-17；Rev. 1.6 2026-03-06（文档历史）；核验 2026-10-30"
    },
    {
      "id": "product",
      "label": "Bosch BMI270 官方产品页 · 定位、文档与独立 Max FIFO 入口",
      "url": "https://www.bosch-sensortec.com/en/products/motion-sensors/imus/bmi270",
      "date": "页面未显示可确认的原始发布日期；核验 2026-10-30；不据当前页面推断初版性能"
    }
  ],
  "blocks": [
    {
      "label": "01 / A TRANSACTION IS NOT A BYTE PIPE",
      "title": "完整帧才出队，读过不等于删掉",
      "paragraphs": [
        "文档约束：FIFO_DATA 采用 burst 读取。完整帧读完才从设备 FIFO 删除；若在帧中间结束一次访问，下次访问重发整帧，header mode 连帧头一起重发。这里的“下次”是新总线事务，不是同一次连续 burst 内的 DMA 内存分段。",
        "本站判断：主机驱动至少要告诉上层“这批字节属于哪次访问、访问是否正常结束”。只给一条不断增长的 byte 数组，会丢失判断尾部残片能否接续的必要信息。SPI dummy 字节也应由传输层按接口合同剥离，不能当作帧头。",
        "帧长随传感器组合、控制帧和配置改变，不应在通用实现中每 13 字节切一刀。本文固定 13 字节只是为了隔离一个故障机制，不是通用 BMI270 解析器；也不提供 MCU 引脚、DMA 请求或中断映射。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "02 / A SMALL COUNTEREXAMPLE",
      "title": "20 字节加 26 字节，不是连续的 46 字节",
      "formula": "合成 FIFO：A(13) | B(13) | C(13)\n事务 1 读 20：A 全帧 + B 前 7 字节；设备仍保留 B、C\n事务 2 读 26：B 全帧 + C 全帧\n有效交付：A、B、C = 39 字节；线上传输包含 7 字节重放",
      "paragraphs": [
        "原创反例假设：两次访问均成功、期间没有新采样或溢出，不计 dummy 和尾部控制帧。若把第一次剩下的 B 前缀与第二次整帧 B 拼接，第二个“13 字节帧”会含两份 B 开头，后续 C 也错位。缓存长度变长，并不证明获得更多独立样本。",
        "在这个受限模型里，事务结束时只提交完整帧，舍弃未完成的主机尾片；新事务重新从设备返回的帧头解析。反过来，若只是同一连续 burst 被 DMA 分成 20 与 19 字节两块，必须保留第一块尾片再接第二块，才得到 A、B、C。处理方法由总线边界决定，不能由数组大小猜。",
        "若总线报错或完成字节数不可信，情况更严：设备可能已经删掉一个主机没收到的完整帧。此时“再读一次”不能保证无损恢复；应撤销这段连续性资格，按实际驱动和器件状态制定重新建立边界的方案。本文没有证明异常恢复已经可用。"
      ]
    },
    {
      "label": "03 / READOUT TIME IS NOT SAMPLE TIME",
      "title": "尾部时钟，是读出锚点，不是最新样本出生证",
      "formula": "39.0625 μs / tick；200 Hz → 5 ms → 128 tick / 理想周期\n24 位计数回绕：2²⁴ × 39.0625 μs = 655.36 s\n合成旧 / 新计数：0xFFFFF0 → 0x000030，模差 64 tick = 2.5 ms",
      "paragraphs": [
        "文档定义：启用 fifo_time_en 后，FIFO 在 burst 中读空时才发送尾部 sensortime；其值在最后一个样本帧的最后字节被读出时锁存。这不是该样本的采样时刻，也不是中断进入、DMA 完成或主机回调时间。FIFO_LENGTH 不含这个尾部时间帧，读够预先查询的长度未必拿到时间锚点。",
        "原创验收思路：分别记录 host 事务开始 / 结束、设备读出时钟、配置分段与连续性证据。要重建采样时刻，还需正确 ODR 网格、滤波延迟、主机与设备时钟关系及丢失情况；本页不把“末帧时间减若干周期”包装成已验证时间戳算法。",
        "上述模差仅在已知没有复位、并能约束跨越少于一个回绕周期时可解释为 2.5 ms。相同读数也可能对应多圈或设备重启；没有外部时间界限与会话身份，就不能靠一次取模宣布时间连续。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "04 / HEADROOM IS A DEADLINE",
      "title": "FIFO 是有限的喘息空间，不是无限慢的许可证",
      "formula": "教学假设：200 帧/s × 13 字节 = 2600 字节/s\n起点 80 帧 = 1040 字节；无读取再等 300 ms → 140 帧 = 1820 字节\n另从同一起点总共等 400 ms → 160 帧 = 2080 字节 > 2048 字节\n以上忽略控制帧、启动瞬态及预留空间；不是安全等待时间规格",
      "paragraphs": [
        "这个简单反例说明：平均 SPI 速度很快，也不能弥补任务连续几百毫秒没服务。真实截止期限应从水位、最大帧尺寸、最坏唤醒 / 总线占用与控制帧开销推导，留出余量；不能把 2048 / 2600 算出的名义时间当量产保证。标准 2 KB 与另一配置的 6 KB 不应混用。",
        "文档中的两种满缓冲策略决定是丢旧还是丢新；两次访问之间若发生溢出，之前半帧是否还保留也取决于 fifo_stop_on_full。读出期间若消耗速度追不上写入，即使选择覆盖旧数据，仍可能丢新数据并置 fifo_err。",
        "原创交付合同：出现 skip、fifo_err、未知访问结尾或模式变化时，显式生成缺测 / 重新同步边界。skip 计数饱和为 0xFF 后不能当作精确丢失数，更不能把后续点重新编号填满 FFT 窗口，假装等间隔原始序列从未中断。"
      ],
      "sourceIds": [
        "ds",
        "product"
      ]
    },
    {
      "label": "05 / KEEP THE FAILURE VISIBLE",
      "title": "解析通过，与分析窗口可用，是两次验收",
      "paragraphs": [
        "本站原创合成测试分三层：先验证 A/B/C 的完整性与不重复，再验证配置分段一致和访问是否确定，最后检查拟交付窗口是否连续。使用软件自建序号和 read_id 只是主机账本，不冒充器件已有的逐样本序号。",
        "可解析出 32 组数字，却经历过一次未知长度总线错误，仍应拒绝它作为无缝等间隔窗口。拒绝不等于把这批数据全删掉：保留原始事务、原因和状态，允许诊断工具查看；只是不要把它交给要求连续采样的算法。",
        "源文档还区分稳态与启停 / 变配置期间的帧组合。本文测试固定组合时不会触及全部控制帧、AUX、低功耗唤醒或真实溢出状态机；真实实现应分别验证这些功能，不将受限模型扩展成驱动正确性的证明。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅在已确认安全隔离的低压开发板上，按板卡及器件额定值测试；先关电核对连接，不接未知工业现场节点。"
      ],
      "bullets": [
        "冻结器件、初始化配置版本、ODR、FIFO 模式、总线层的 dummy 处理、驱动版本与读取长度；保存逻辑分析仪上的 CS / 时钟或 I²C 事务边界，确认 DMA 分段有没有结束总线访问。",
        "对比帧边界结束、半帧结束和同一 burst 内部分块三组读取；保存原始字节和设备 FIFO_LENGTH，检查完整样本只交付一次，不凭相似波形判断正确。",
        "在可控条件下延迟服务、改变配置并模拟总线错误；核验 skip、fifo_err、未知完成长度及重启都形成可见缺测边界，而不是无提示拼接。",
        "同时记录主机时间与尾部设备时钟，覆盖计数回绕及设备复位；只在明确时间映射和滤波条件后评价采样时间误差，另测最坏负载下服务期限。"
      ]
    },
    {
      "label": "07 / WHAT TRANSFERS",
      "title": "把“下一块从哪里开始”写进接口",
      "paragraphs": [
        "迁移练习：把事务 1 改成 26 字节，再读 13 字节。在相同无新增 / 无溢出假设下，应直接交付 A、B 再交付 C，没有半帧残片。再把 20 / 19 两块放进同一次 burst，说明为什么此时保留 7 字节尾片反而是正确操作。",
        "另一个练习：计数模差 64 tick，但中途有一次设备软复位，能否报告 2.5 ms 连续采样？不能。数据内容、事务边界、配置身份与时间锚点要一起成立；一个漂亮的数字不能补齐缺失前提。",
        "本文为原创解释与合成协议练习，未编译、执行或烧录厂商 / 候选代码，没有本站或独立第三方实物复现。没有复制厂商固件、图表或数据集；厂商资料与软件许可分别适用，公开下载不代表可任意再分发。案例保持待学习，不自动修改既有学习状态。"
      ]
    }
  ]
});
window.SensorCaseOverviews["bosch-bmi270-fifo-transaction"] = {
  "problem": "传感器 FIFO 每次只读固定字节数，可能读到半帧；下一次重发整帧，盲目拼接就会错位或重复。",
  "method": "先分清总线事务与内存分块，再只交付完整且身份明确的帧，并给时间锚点和缺测各自标清含义。",
  "boundary": "依据 BMI270 标准配置的厂商文档和原创合成反例；未板测，不是通用解析器或工业级适用性证明。",
  "takeaway": "读到字节不等于消费了帧；字节完整，也不等于样本连续或时间正确。"
};

// Original chop-overlap case; all sixteen prior cases retained unchanged.
window.SensorCases.push({
  "id": "ti-ads1262-chop-overlap",
  "maker": "TI",
  "title": "偏置消掉了，为什么连续读数仍不能当独立样本？",
  "subtitle": "ADS1262 · 全局 chop / 重叠转换 / 首结果与统计合同",
  "question": "每次 DRDY 都有新结果，是否表示又获得了一次独立、即时的测量？",
  "summary": "沿内部转换复用关系，分开偏置抵消、更新周期、动态响应与平均的不确定度。",
  "published": "2015-02",
  "revision": "ADS1262 / ADS1263 · SBAS661C · 2021-05 修订",
  "verified": "2026-10-31",
  "evidence": "厂商数据手册机制与时序表 + 本站原创重叠配对模型；非板卡噪声实测",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "calibration",
    "debug"
  ],
  "conditions": "限定 ADS1262 的 ADC1、连续转换、全局 input chop 开启而 IDAC rotation 关闭；不是 ADS1263 的 ADC2。文档版本 SBAS661C，名义时钟 7.3728 MHz；时序示例选 400 SPS 档、sinc3、DELAY=0。未指定板卡、MCU 或固件；没有引脚、DMA 或可烧录寄存器脚本。内部转换符号仅用于解释，不声称主机可经 SPI 逐个读出这些内部量。",
  "sources": [
    {
      "id": "ds",
      "label": "TI ADS1262 / ADS1263 · SBAS661C：pp.62–64、73、84、91",
      "url": "https://www.ti.com/lit/ds/symlink/ads1262.pdf",
      "date": "电气正文首发 2015-02；Rev. C 2021-05；核验 2026-10-31。封装附录日期不当作电气正文修订。"
    }
  ],
  "blocks": [
    {
      "label": "01 / ONE NEW RESULT, TWO CONTRIBUTORS",
      "title": "抵消偏置的两次转换，会被下一份结果继续使用",
      "formula": "内部转换：C₁(正向)、C₂(反向)、C₃(正向)、C₄(反向)\n第一内部转换不单独输出\n校正结果：Y₁=(C₁−C₂)/2；Y₂=(C₃−C₂)/2；Y₃=(C₃−C₄)/2",
      "paragraphs": [
        "厂商机制：全局 chop 在内部反转输入极性，再组合两个转换来降低 ADC 输入偏置及其漂移。它是在已有斩波稳定 PGA / 调制器之外的选项，不是对输出数组轮流乘正负号，也不是本网站旧 RTD 案例的双 IDAC 激励交换。",
        "p.84 给出的序列不是互不相交的两两分组：C₂ 同时进入 Y₁、Y₂，C₃ 又进入 Y₂、Y₃。新 DRDY 对应新校正结果，但相邻结果共享一个内部转换。首结果要等两份贡献，稳态每多一份贡献便可更新一次。",
        "这些 C 只表示文档中的内部转换，不能把它们当作 SPI 提供的原始通道或自行拼接的 DMA 半缓冲。主机正常读取的是校正后的结果；本页没有实现芯片内部滤波器或输出接口。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "02 / CORRECTION HAS A TIME SPAN",
      "title": "常偏置能抵消，变化的信号却不能凭空变成“现在”",
      "formula": "原创模型：Cₖ=sₖxₖ−oₖ+nₖ，sₖ 交替为 +1、−1\n常偏置、无噪声：Yⱼ=(xⱼ+xⱼ₊₁)/2\n合成 x：10、12、14 mV → Y：11、13 mV，不是 12、14 mV",
      "paragraphs": [
        "xₖ 是人为指定的内部转换等效输入，oₖ 是偏置，nₖ 是加性噪声；这是解释组合关系的独立离散模型，不是器件的瞬时采样孔径、sinc3 波形或真实时间戳。若 x 与 o 在两次之间保持不变，代数上留下 x、消掉 o。",
        "若输入在变，结果包含两个转换的贡献。示例的 11 mV、13 mV 是相邻值的平均；把它标成最新的 12 mV、14 mV，会把平滑误当成没有延迟。实际每个内部转换本身也覆盖滤波历史，不能由这两个点的中点推算真实器件群延迟。",
        "偏置若在一对内变化，也不会完全抵消：正向后反向的一对留下 (o₂−o₁)/2。例如固定输入 10 mV，偏置从 0.10 变到 0.14 mV，输出为 10.02 mV。数值全是合成反例，不是器件漂移规格；热变化、前端偏置和校准仍要分别验收。"
      ]
    },
    {
      "label": "03 / LATENCY IS NOT THE UPDATE PERIOD",
      "title": "400 SPS 档，不等于 chop 后有 200 个独立结果",
      "formula": "表 9-13：400 SPS / sinc3，t₀=7.924 ms（chop、IDAC rotation 关闭）\nchop-only：T=t₀+D；首结果延迟=2T，稳态更新率=1/T\nD=0：首结果约 15.848 ms；之后约每 7.924 ms 更新，约 126.199 SPS\n另选 D=1.1 ms：首结果约 18.048 ms；稳态约 110.816 SPS",
      "paragraphs": [
        "以上按手册式 (19)、(21) 与表 9-38 复算，名义时钟为 7.3728 MHz，实际速率随时钟改变。表的建立前提是输入在启动前已稳定；t₀ 已是 DELAY=0 的启动到就绪时间，不再另加一次内部 52 µs。表值经过舍入，显示小数是为了可复算，不是测得的最坏延迟。",
        "关闭 chop 的稳态 400 SPS，与每次反转后重新建立所需的 7.924 ms，不是同一个周期。也不能用“每结果两次转换”直接把 400 除以 2；更不能把 126.199 当作每秒独立样本数。首结果两倍时间与后续一次更新间隔来自重叠序列。",
        "D=1.1 ms 只是手册支持的另一教学档位，不代表外部电路已建立。此处不启用 IDAC rotation，也不将 chop 与 IDAC 同时开启时的四倍首延迟套入本例。电源、参考启动、校准、总线服务和主机处理均不在该转换预算内。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "04 / OVERLAP CHANGES THE NOISE BOOKKEEPING",
      "title": "单个读数更安静，不代表再平均时仍能按独立样本算",
      "formula": "仅在独立、零均值、同方差内部噪声假设下：\nVar(Y)=σ²/2；Cov(Yⱼ,Yⱼ₊₁)=σ²/4；相邻相关系数=1/2\n4 个连续输出的均值：极性还原噪声 eₖ 的权重 [1,2,2,2,1]/8\n该模型方差=7σ²/32；误当独立则为σ²/8，低估 1.75 倍",
      "paragraphs": [
        "为看清复用，将按极性校正后的内部噪声记为 eₖ；符号翻转不改变假设中的方差。输出噪声为 (eⱼ+eⱼ₊₁)/2，相邻两项共享 eⱼ₊₁，因此有协方差。这里的 1/2 是本站受限模型推导，绝不是 TI 报告的器件相关系数。",
        "4 个输出只覆盖 5 个内部贡献，且中间 3 个各被使用两次。对权重平方求和得到 14/64=7/32；若仅拿单输出方差 σ²/2 再除以 4，就漏掉了相关项。更多输出、更多小数位，都不能凭空补出独立信息。",
        "手册提到 chop 因两次平均使噪声约降低 1.4 倍；本页不据此为任意带宽或滤波设置承诺相同改善。真实内部噪声可能相关、有色或非平稳，实物还含参考、传感器和环境贡献；应从保存的原始输出检查自相关、长期漂移和平均时间，再报告不确定度。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "05 / DELAY BELONGS AT THE RIGHT BOUNDARY",
      "title": "主机晚一点读取，不会替内部换向补上建立时间",
      "paragraphs": [
        "p.64 说明，chop / IDAC rotation 所需的额外外部建立时间，只能由 DELAY 位提供。启动前由主机等待一次，不等于每次内部换向后都等待；DRDY 后再睡一会儿，也不会改变已经完成的转换。延迟应放在产生误差的边界上，而不是放在日志打印前。",
        "本页不猜外部 RC、驱动器或输入电流的具体响应，不给通用等待值。真实验收应区分模拟建立、内部数字滤波、读取服务、配置切换与校准；手册关于连续转换输入阶跃的表 9-15 注明 chop 和 IDAC rotation 关闭，不能原样当作本模式阶跃响应。",
        "本站建议的交付记录保留配置代际、chop/滤波/DELAY 设置、原始输出、就绪与主机读取时刻及有效标志。配置改变、重启或读数丢失时明确分段；不要用旧均值填满缺口，也不要把主机到达时间声称为内部采样时刻。该记录合同不是寄存器映射或完整驱动。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。只使用安全隔离的低压输入与符合器件额定值的台架；先核对输入共模、参考与供电，换接前断电。本站只运行原创离线模型，不运行厂商候选程序。"
      ],
      "bullets": [
        "冻结芯片、板卡、时钟、滤波、chop 与 DELAY 配置及校准状态。分别记录 START、DRDY、CS 与原始输出，量首结果和后续更新间隔，不仅统计每秒回调次数。",
        "先用稳定低压输入比较 chop 开关前后的偏置与噪声，再以独立保留数据评价；输入、增益、带宽与温度保持可比，不能把校准拟合残差当独立精度。",
        "在安全范围内施加可控慢斜坡和阶跃，扫 DELAY 并保存完整时间线；分别检查动态误差、建立期与主机服务延迟，不把教学中点模型当真实群延迟。",
        "用连续原始输出评估相关性和不同平均长度的误差；覆盖重启、配置改变、漏读与恢复，确认缺口可见、旧段不会被当作新配置的独立有效样本。"
      ]
    },
    {
      "label": "07 / COUNT CONTRIBUTIONS, NOT CALLBACKS",
      "title": "迁移练习：平均的对象，先画出谁和谁重叠",
      "paragraphs": [
        "练习一：把内部贡献改为 10、10、14、14 mV，在常偏置、无噪声的模型中得到 10、12、14 mV。中间的 12 不是一个新的物理输入台阶，而是组合跨越了变化；真实器件阶跃响应仍需要完整滤波与模拟模型。",
        "练习二：保留连续 4 个输出，先写出 5 个内部贡献的权重，再与只取互不重叠配对比较。只有在本例独立内部噪声假设下，不重叠两对才没有共享噪声项；不要由此建议无条件丢掉一半实际数据。应用要同时权衡带宽、更新率和不确定度。",
        "与旧 RTD 激励交换、ADS1256 换路吞吐案例相比，本例的新重点是同一内部贡献被连续校正输出复用，导致“新结果”“独立信息”“最新时刻”三者不能等同。可把这种检查用于任何重叠窗口，但要重新证明对应实现的权重与假设。",
        "TI 手册保留其版权；本文仅链接资料并提供原创解释与合成代数测试，不复制厂商图表、固件或数据集。未下载、编译、执行或烧录候选工程，没有本站或独立第三方实物复现。新案例保持待学习，不推断或改变已有学习完成状态。"
      ]
    }
  ]
});
window.SensorCaseOverviews["ti-ads1262-chop-overlap"] = {
  "problem": "ADC 打开偏置抵消后，每次都有新读数，却可能复用上一次的内部转换，平均效果和时间含义容易被误判。",
  "method": "画出连续结果共享哪次转换，再分别计算首结果延迟、稳态更新间隔与重叠噪声的协方差。",
  "boundary": "依据厂商手册与原创离散模型，未做板卡实验；相关系数是条件化推导，不是器件实测或完整滤波仿真。",
  "takeaway": "新读数不等于独立信息；偏置被抵消，也不等于变化中的输入被无延迟地测到。"
};

// Original oversampling-interruption case; all seventeen prior cases retained unchanged.
window.SensorCases.push({
  "id": "st-l476-oversampling-interrupt",
  "maker": "ST",
  "title": "平均攒够了四次，为什么还不能当作一段连续采样？",
  "subtitle": "STM32L476 · 硬件过采样 / 注入抢占 / 样本年龄与饥饿",
  "question": "更高优先级的注入转换打断平均时，应该保留旧贡献，还是全部重来？",
  "summary": "从累加器的保留与清零规则，分清输出能否完成、贡献是否连续，以及结果还有多旧。",
  "published": "2015-06",
  "revision": "AN4629 Rev. 1；RM0351 Rev. 11（2026-04）；ES0250 Rev. 13（2025-05）",
  "verified": "2026-11-01",
  "evidence": "厂商手册、应用笔记与勘误 + 本站原创完成事件模型；非芯片时序或噪声实测",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "conditions": "限定 STM32L476 单 ADC、单 regular 通道硬件过采样，ROVSE=1、JOVSE=0、TROVS=0，比较 ROVSM=0/1；预置注入序列，不使用 auto-injected、dual ADC、动态 JSQR 或中途 JADSTP。文档版本按实际 PDF 封面及修订历史，不把网页索引更新时间当修订日。没有指定板卡、引脚、触发源、ADC 时钟或 DMA 映射；以下模式字段不是完整可烧录配置。",
  "sources": [
    {
      "id": "rm",
      "label": "ST RM0351 Rev. 11：§18.4.30，pp.556–561；ADC_CFGR2 pp.594–595",
      "url": "https://www.st.com/resource/en/reference_manual/rm0351-stm32l47xxx-stm32l48xxx-stm32l49xxx-and-stm32l4axxx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf",
      "date": "首版 2015-05-28；本版 2026-04-02（封面 April 2026）；核验 2026-11-01。"
    },
    {
      "id": "an",
      "label": "ST AN4629 Rev. 1：ADC hardware oversampling for microcontrollers of the STM32 L0 and L4 series",
      "url": "https://www.st.com/resource/en/application_note/dm00150423.pdf",
      "date": "June 2015，DocID027261 Rev. 1；核验 2026-11-01。"
    },
    {
      "id": "errata",
      "label": "ST ES0250 Rev. 13：器件修订表；§2.8.11，p.28",
      "url": "https://www.st.com/resource/en/errata_sheet/es0250-stm32l471xx475xx476xx486xx-device-errata-stmicroelectronics.pdf",
      "date": "本版 2025-05-26（封面 May 2025）；核验 2026-11-01。"
    }
  ],
  "blocks": [
    {
      "label": "01 / ONE OUTPUT IS A GROUP",
      "title": "先分清“一次触发”和“一份输出”",
      "formula": "本例 N=4，等权算术平均 y=(x₁+x₂+x₃+x₄)/4\nTROVS=0：一次 regular 触发启动整组连续子转换（仍可被 injected 打断）\nTROVS=1：每个子转换分别等待触发；不是本例 continued 模式",
      "paragraphs": [
        "STM32L476 的硬件过采样把多次转换先累加、再移位交给输出寄存器。它不是 CPU 收到四次普通结果后才做平均，也不能直接照搬本站 STM32F407 软件平均的回调计数。AN4629 给出硬件思路，具体抢占规则以本器件 RM0351 为准。",
        "本例用 4 次、右移 2 位解释等权平均；字段名以 ADC_CFGR2 的 OVSR、OVSS 定义为准，不能照抄 p.556 叙述中的 OVFS 拼写。没有由此承诺多出多少有效位、改善多少绝对精度；输入噪声、相关性、建立时间和数据格式仍是独立条件。",
        "p.558 图 113 区分整组触发和逐子转换触发。触发是请求，子转换是贡献，输出是组的交付，三者不能共用一个计数器来证明采样正确。正文后面的时间单位是原创教学时隙，不是该器件的 ADC 周期或吞吐规格。"
      ],
      "sourceIds": [
        "rm",
        "an"
      ]
    },
    {
      "label": "02 / KEEP OR RESTART",
      "title": "continued 保留贡献；resumed 放弃旧累积",
      "formula": "ROVSE=1、JOVSE=0、TROVS=0：\nROVSM=0 / continued：保留注入前已完成且有效的子转换\nROVSM=1 / resumed：清空旧累积，注入结束后从第 1 次重新凑满 N 次",
      "paragraphs": [
        "手册 p.559 的 continued 不是保留正在被中止的半次转换，而是从最后有效的贡献继续。只要注入之间仍能完成 regular 子转换，组可以跨多个空隙积累完成；但“最终攒够”并不保证四次来自同一段连续时间。",
        "resumed 让最终一组来自注入之间的连续转换段，代价是前面已花时间获得的贡献会被丢掉。如果每个空隙都不够完成整组，它可以一直无法交付 regular 结果；注入路径仍在工作，并不表示 regular 路径有进展。",
        "组合限制不能只看一幅图：图 114 标注 TROVS=X，但 p.560 的说明和 p.561 表 119 明确，TROVS=1 与注入共用时强制 resumed，JOVSE 必须为 0，ROVSM=0/TROVS=1 列为不支持。因此本文固定 TROVS=0；也不把两个组都开过采样时的规则混进来。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "03 / COUNT THE AGES",
      "title": "四个数一样多，覆盖的历史却不一样",
      "formula": "原创时隙模型：regular 完成时刻 1、2；注入占用 (2,5]；随后完成 6、7、8、9\ncontinued 首组：[1,2,6,7]，在 7 交付，完成时刻代理均值=4，跨度=6\nresumed 首组：[6,7,8,9]，在 9 交付，完成时刻代理均值=7.5，跨度=3\n合成 x(t)=100+4t：continued=116，resumed=130；各自最新贡献为 128、136",
      "paragraphs": [
        "模型只接收已经完成的 regular 事件和一次清零 / 保留事件；每个 regular 占 1 个时隙，注入占 3 个时隙。规定 t=2 的完成先入账，再处理注入。这是自定义事件顺序，不是对芯片同时到达边沿、抢占延迟或转换孔径的断言；未完成的尝试不入账。",
        "用完成时刻作为人为输入 x(t) 的索引，continued 输出比它最后一份贡献小 12 个合成码值，resumed 小 6 个。相应的完成时刻代理年龄是 7−4=3 与 9−7.5=1.5 个时隙。这些只是线性教学信号上的平均关系，不是实际 ADC 的采样时间戳、群延迟或电压误差规格。",
        "两种结果交付时刻不同，不能只看 116 与 130 谁更接近某个固定数就评判精度。continued 更早凑齐，却含注入前的历史；resumed 更晚交付，但本组连续。控制或诊断任务要先决定最大允许年龄、连续性与期限，再选策略，而不是只要求“每组四次”。"
      ]
    },
    {
      "label": "04 / LIVENESS IS A SEPARATE CONTRACT",
      "title": "不允许混合历史，也可能意味着一直没有新结果",
      "formula": "重复模式：R、R、I、I、I（R 为完成的 regular，I 为注入占用时隙）\n每个空隙只有 2 个有效 R，小于 N=4\ncontinued：第二个空隙可交付首组；resumed：每次只攒到 2 就清零\n若该模式无限持续，resumed 永远无首组；有限测试只能证明观察区间内无输出",
      "paragraphs": [
        "这里仍采用先完成、后注入的明确模型顺序，不预测硬件恰好同沿时谁先执行。离线测试把这个模式重复若干次，检查 continued 的贡献既不丢失也不重复，resumed 则没有输出；随后留出 4 个连续 regular 完成事件，检查 resumed 能恢复交付，不残留旧贡献。",
        "手册所说的注入周期必须足够大，不能简化为只拿两个触发沿相减：注入序列自身占用时间、被中止的尝试及实际 ADC 条件都会吃掉可用空隙。反过来，continued 的“至少能完成一个子转换”也不是有限最坏延迟保证；如果空隙间等待没有上界，输出年龄就没有统一上界。",
        "应用应另设 regular 结果期限和配置代际：超期时标记无新有效结果，不把上一次寄存器值重新盖上当前主机时间。记录触发、交付与接收时刻的不同含义；中断次数、DMA 回调或注入 JEOC 都不能替 regular 完成与新鲜度作证。本页没有实现这些外设或恢复驱动。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "05 / ERRATA ARE NOT AVERAGED AWAY",
      "title": "累加器规则正确，不等于每个贡献都可信",
      "paragraphs": [
        "ES0250 Rev. 13 的 §2.8.11 指出：距上次 ADC 转换或校准超过 1 ms 后的转换结果可能错误；给出的处理是连续做两次、弃首留次。STM32L476 的修订 3（REV_ID 0x1003）与修订 4（0x1007）均须核对此项。不能仅因开了四次平均，就宣称首个错误贡献已经被消除。",
        "本模型假定所有入账的 regular 值有效，不模拟该勘误、ADC 内部状态或模拟前端。硬件验收要单独覆盖空闲后恢复，明确哪次转换被舍弃、何时允许进入累加器，并证明操作符合实际模式；本文不提供一个未经验证的“多读一次”补丁。",
        "为隔离问题，本文不热改注入序列、不发中途停止，也不使用双 ADC 或自动注入；这些配置有各自的手册与勘误边界。4 次、右移 2 的例子只研究贡献的时间分组，不验证所有比率的截断、舍入、阈值比较或 ENOB。"
      ],
      "sourceIds": [
        "errata",
        "rm"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。只在安全隔离、符合器件输入与供电额定值的低压台架测试，换接前断电；本站仅运行原创离线模型，不运行候选固件。"
      ],
      "bullets": [
        "冻结 STM32L476 具体料号、REV_ID、板卡、时钟、采样时间、regular / injected 序列及模式字段；先用手册与勘误逐项审查，再确定实际触发、引脚和读取路径，不从本文推定映射。",
        "先无注入建立基线，再在安全输入上加入可控注入与慢斜坡；保存触发、regular 完成和主机接收的证据，比较 continued 与 resumed 的交付间隔和动态偏差，不拿完成回调时间充当采样孔径。",
        "逐步缩短可用 regular 空隙，确认 resumed 超期能被显式发现；停止高频注入后核验恢复组身份，continued 则检查最旧贡献的允许年龄与长间隔边界。",
        "覆盖校准后 / 空闲超过 1 ms 后恢复、丢失读取及配置变更；独立验证勘误处理和有效标记，不以平均值看起来平滑、注入仍有中断或程序未死机作为验收。"
      ]
    },
    {
      "label": "07 / AVERAGE HAS A HISTORY",
      "title": "迁移练习：换掉等待时间，不要偷偷换掉问题",
      "paragraphs": [
        "练习一：把唯一一次注入占用从 3 改为 8 个时隙。continued 的贡献时刻变为 1、2、11、12，均值 6.5，交付时代理年龄 5.5；resumed 为 11、12、13、14，均值 12.5，年龄仍 1.5，但首结果更晚。增加等待并没有增加一份独立测量信息。",
        "练习二：固定同一个常量输入，两种模式可能给出相同均值。这个测试能检查算术，却不能证明动态新鲜度或不会饥饿；要加入时间变化和缺少足够空隙的反例。与旧 F407 软件平均、C2000 多通道 burst 不同，本例核心是抢占时硬件累加器的保留 / 清零语义。",
        "厂商文档保留各自版权；本文只链接原始资料，提供原创解释、合成事件与算术测试，没有复制厂商图表或固件。未下载、编译、执行或烧录候选代码，没有本站或独立第三方实物复现；不是完整驱动或工业适用性证明。新增案例保持待学习，不改变既有学习状态。"
      ]
    }
  ]
});
window.SensorCaseOverviews["st-l476-oversampling-interrupt"] = {
  "problem": "ADC 平均被高优先级转换打断时，保留旧数据会混合不同年龄，全部重来又可能迟迟没有新结果。",
  "method": "先列出一份平均由哪些完成事件贡献，再分别检查连续性、最旧贡献年龄与结果交付期限。",
  "boundary": "依据 STM32L476 厂商手册和原创事件模型，未板测；时隙不是器件时钟，模式字段不是可烧录配置。",
  "takeaway": "攒够次数不等于连续采样；保持连续，也不等于一定能按时得到新读数。"
};

// Original PDB COCO handshake case; all eighteen prior cases retained unchanged.
window.SensorCases.push({
  "id": "nxp-s32k144-coco-handshake",
  "maker": "NXP",
  "title": "ADC 已经转完，为什么下一轮硬件触发还会停住？",
  "subtitle": "S32K144 · PDB / ADC 握手 · 完成标志电平与新边沿",
  "question": "结果晚一点再读，影响的可能不只是数据保存，还会影响下一轮触发吗？",
  "summary": "沿 PDB 锁、ADC 完成标志与结果读取的反馈关系，分开转换完成、结果消费和触发恢复。",
  "published": "2018-08",
  "revision": "公开历史版：AN12217 Rev. 2.0（2024-09-05）；S32K1XXRM Rev. 13（2020-04）",
  "verified": "2026-11-02",
  "evidence": "厂商公开历史手册、应用笔记与官方技术答复 + 本站原创握手事件模型；非板测或最新版配置认证",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "timingRelated": true,
  "conditions": "仅讨论 AN12217 历史示例中的 S32K144、PDB0 channel 0 到 ADC0 的 direct path，预触发 4–7 对应 SC1E–H；关闭比较与硬件平均及连续转换（ACFE=0、AVGE=0、ADCO=0），不动态写 SC1，不讨论跨 PDB channel 仲裁。所读版本为公开 AN12217 Rev. 2.0 与 RM Rev. 13，非官网目录列出的需账号新版本；当前板卡、掩膜版勘误和完整配置尚未验收。没有给出可直接使用的引脚、DMAMUX、IRQ、时钟树或恢复寄存器脚本。",
  "sources": [
    {
      "id": "an",
      "label": "NXP AN12217 Rev. 2.0：§4.2–4.3，pp.11–13；§6.3 S32K144 示例",
      "url": "https://www.nxp.com/docs/en/application-note/AN12217.pdf",
      "date": "首版 August 2018；实际读取 PDF 为 2024-09-05 Rev. 2.0，30 页；核验 2026-11-02。"
    },
    {
      "id": "rm",
      "label": "NXP S32K1XXRM Rev. 13：COCO p.1222；DMAEN p.1232；PDB §46.4.1 p.1338",
      "url": "https://community.nxp.com/pwmxy87654/attachments/pwmxy87654/S32K/13899/1/S32K-RM%20%28Rev.%2013%2C%2004%202020%29.pdf",
      "date": "April 2020，Rev. 13；NXP 公开社区附件的完整历史手册；核验 2026-11-02，不称最新版。"
    },
    {
      "id": "support",
      "label": "NXP TechSupport：Sequence Error with FTM-PDB-ADC Triggering",
      "url": "https://community.nxp.com/t5/S32K/Sequence-Error-with-FTM-PDB-ADC-Triggering/td-p/1037615",
      "date": "PetrS 答复 2020-03-03；原提问设备是 S32K146，仅作为同系列机制的补充答复，不冒充 S32K144 实测。"
    },
    {
      "id": "versions",
      "label": "NXP S32K1 官方文档目录：公开版与需账号新版的边界",
      "url": "https://www.nxp.com/products/S32K1?tab=Documentation_Tab",
      "date": "核验 2026-11-02：目录列 RM 14.2（2026-02-10）、AN12217 3.0（2026-03-23）为 Account Required；未登录或读取其受限正文。"
    }
  ],
  "blocks": [
    {
      "label": "01 / COMPLETION FEEDS BACK",
      "title": "自动采样链不只有向前的数据流",
      "formula": "请求：PDB 预触发 / trigger → ADC 转换\n反馈：对应 SC1n 的 COCO 新上升沿 → PDB 预触发锁释放\n消费：读取对应 Rn → COCO 清零，为后续新上升沿准备",
      "paragraphs": [
        "常见直觉是“定时器管采样，CPU 只要之后把结果搬走”。这个例子多了一条反馈：PDB 触发后的锁要看到对应 ADC 完成标志的新上升沿，才能解除。结果寄存器的读取不仅取得数值，也改变下一次反馈能否形成的条件。",
        "AN12217 的 direct path 示例使用预触发 4，背靠背示例扩展到 4、5、6、7，对应 ADC0 的 SC1E–H。它是在同一个外部模拟通道 12 上连续转换四次，不是四个模拟引脚，也不是把软件数组的下标直接接到 ADC 引脚。这里只复述来源明确的对应关系，不据此提供板级映射。",
        "本文读到的直链 PDF 仍是 Rev. 2.0，RM 是公开历史 Rev. 13。官网目录已有需账号的新版本，本次没有登录或读取受限正文。因此这是固定公开版本的机制案例，不是最新手册或现行掩膜版勘误审查完成的证明。"
      ],
      "sourceIds": [
        "an",
        "rm",
        "versions"
      ]
    },
    {
      "label": "02 / LEVEL IS NOT AN EDGE",
      "title": "“COCO 还是 1”不等于“又来了一次完成反馈”",
      "formula": "锁 L 与完成标志 C 分开记：\n接受预触发：L←1\n转换完成且 C 原为 0：C 由 0→1，产生新边沿，L←0\n转换完成但 C 原为 1：没有新的 0→1\n读结果：C←0；它本身不是 COCO 上升沿",
      "paragraphs": [
        "RM p.1338 写的是上升沿释放锁，不是一直保持高电平就持续解锁。第一次完成已把 COCO 置 1；若一直没有重新清零，下一次完成不能凭“再置 1”制造第二个上升沿。转换器内部可能已不忙，反馈锁却仍然活跃，所以只检查忙状态并不足够。",
        "RM p.1222 还说明，写对应 SC1n 也会清 COCO；不能说读取是唯一清除方式。但本文固定配置，不把运行中改 SC1 当成无副作用的补救。比较、硬件平均、校准以及配置写入会改变完成标志条件，不能把简化模型扩展成所有 ADC 模式的状态机。",
        "2020 年官方支持答复也要求读取结果，使 COCO 清零后可以再次置位；原问题设备是 S32K146，不是本站 S32K144 台架复现。本文的芯片范围来自所读手册及应用笔记，社区答复只作补充，不用网友的时钟或 DMA 数字替自己完成配置核验。"
      ],
      "sourceIds": [
        "rm",
        "support"
      ]
    },
    {
      "label": "03 / A SMALL FAILURE TRACE",
      "title": "少一次读取，可能隔一轮才暴露为停流",
      "formula": "原创单结果槽模型：pretrigger 4 → SC1E / R[4]；时间单位任意，转换耗时 3：\nt=1 请求 → t=4 完成：C 0→1，L 1→0\n未读取；t=11 再请求 → t=14 完成：C 仍为 1，L 仍为 1\nt=15 才读结果：C→0，但没有新的完成边沿\nt=21 再请求：同通道仍有锁，模型置 ERR 并拒绝触发",
      "paragraphs": [
        "这是根据公开握手关系写出的抽象反例，不是 S32K 的周期精确仿真。1、4、11、14、15、21 是人为事件时刻，不是 PDB 的 DLY 寄存器值；尤其不能把模型起点改成零就推导器件允许零延迟预触发。模型不包含内部同步器、模拟采样、触发 gasket、DMA 或中断延迟。",
        "第一次完成释放了当时的锁，所以即使结果未及时读取，下一次请求仍可能被接受；但旧高电平没有重新准备好。原模型检查的是这种延后显现的失败路径，不能用“刚才又成功转换一次”证明服务期限足够。正常对照是在 t=5、15、25 分别读出，每次完成后都重新准备下一次边沿。",
        "t=15 的迟到读取和随后单独清 ERR，都不能在模型里凭空产生 COCO 上升沿。这个结论只是“两个动作不等价”，不是建议某种寄存器写序列可以通用恢复。真实恢复还须处理当前转换、锁、错误、未读结果、触发入口与配置身份，丢失的历史不能靠重启补造。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "04 / TWO DIFFERENT BUDGETS",
      "title": "留够转换时间，也要留出结果服务余量",
      "formula": "另设保守应用策略：本轮读出 + 余量 G 在下轮请求前完成\n假设周期 P=10、转换时间 T=3、读出延迟 L=5、G=1\nT+L+G=9 < P，余量为 1 个教学时间单位\nL=8 则 12 > 10：违反该策略；不因此断言硬件必然失效",
      "paragraphs": [
        "转换时间约束防止新预触发撞上尚未完成的转换；结果服务约束则防止完成标志一直未被重新准备。它们不是同一条预算。这里人为选择“下轮请求前读完”的充分性策略，留出 G，便于验收；没有宣称这是芯片唯一或最晚允许的读出期限。",
        "例如抽象模型中，上一份结果在 t=12 读取，虽然晚于第二轮 t=11 请求，却仍早于 t=14 完成，因此第二次边沿可以出现。这特意展示“保守策略失败”不等于“硬件必坏”。实际允许窗口与读写交叠语义要按所用器件版本验证，不在同沿边界上赌先后。",
        "背靠背转换也不是零间隔的同时采样：历史 RM 说明，收到相应 acknowledgment 后再过 2 个外围时钟周期发出下一个背靠背预触发，并忽略该项 delay。这个固定管线关系不等于完整 ADC 转换时间，更不等于 CPU 回调时刻；从首请求到整组读出仍要分别预算。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "05 / READ THE RIGHT RESULT",
      "title": "自动搬运可以分担服务，但不能混淆请求来源",
      "paragraphs": [
        "ADC_SC2[DMAEN] 对应 ADC 转换完成事件的 DMA 请求；PDB_SC[DMAEN] 则与 PDBIF 事件相关。两处都叫 DMAEN，却不能互换：用定时事件搬数据，不自动证明所读结果已完成，更不证明读的是该次需要清 COCO 的结果槽。本文没有给出未经核对的 DMAMUX 源号或传输描述符。",
        "背靠背例子包含 E、F、G、H 四个配置 / 结果槽。只在最后一项有中断，不等于前面每个结果都已被消费。应用应核验实际读地址、每项完成与读取顺序，以及整组配置代际；不要把“收到了一个完成回调”直接当作四项新结果齐全。",
        "RM 的序列错误检测限定于同一个 PDB channel 内的预触发；跨 PDB channels 的冲突不能靠“ERR 没置位”证明安全。发生异常后，建议先停止向应用交付未经确认的组，保存证据并划出缺测段；重新允许触发前，要由具体版本验证的流程重新建立一致状态。这是验收合同，不是已修好的驱动。"
      ],
      "sourceIds": [
        "rm",
        "an"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅在安全隔离、符合额定值的低压开发板与模拟输入上测试，不连接未知工业节点或电机功率级；换接前断电。本页只运行原创离线模型，不运行候选工程。"
      ],
      "bullets": [
        "冻结 MCU 具体料号、掩膜版、板卡、实际时钟、公开 / 已获授权的手册版本及适用勘误；先核 direct path 与结果槽，不把历史示例当作最新完整映射。",
        "保存每次请求、可观察完成状态、读取地址 / 次数和 PDB 错误；分别制造转换间隔不足与读出服务延迟，对照排查，不用单一 ISR 计数判断链路正常。",
        "从一项转换验证后再扩展四结果槽；检查读取覆盖、最坏负载及 DMA / CPU 所有权，观察工具读取结果寄存器本身也可能改变标志，避免调试器替程序悄悄清状态。",
        "中断读取服务后按独立审查的流程停止、清理并重建触发链；给恢复后首个有效组标记新代际，检查旧数据、缺项、重复与期限，不保证某一清 ERR 或开关 PDB 的脚本普适。"
      ]
    },
    {
      "label": "07 / CONSUMPTION CAN BE CONTROL",
      "title": "迁移练习：把取数和重计算分开验收",
      "paragraphs": [
        "练习一：把迟到读数从 t=15 移到 t=12。模型第二次完成会形成新边沿；再移回 t=15，读动作仍发生过，却已错过该次边沿重新准备的窗口。写清时间顺序，比一句“我已经读过 ADC”更能定位问题。",
        "练习二：四槽记录里只有 E、F、H，或 H 来自上一轮。即使数值都在正常范围，也不能交付成完整的新组。这个外部身份检查不等于芯片会替你标上序号；真正的生产者、消费者、配置代际和异常恢复还需自己设计并验证。",
        "与旧 STM32 overrun、缓存可见性和 L476 过采样案例不同，本例的新增重点是消费结果对下一次硬件反馈边沿的影响。可及时取走结果、随后再计算，但必须分别证明取数期限和后续缓冲所有权，不能把 CPU 更空闲当作证据。",
        "厂商资料保留各自版权；本文提供原创解释、合成事件与边界测试，不复制厂商图表或固件。未下载、编译、执行或烧录候选项目代码，没有本站或独立第三方实物复现；不是量产配置、现行勘误覆盖或汽车安全资格证明。新案例保持待学习，旧内容与用户学习状态不变。"
      ]
    }
  ]
});
window.SensorCaseOverviews["nxp-s32k144-coco-handshake"] = {
  "problem": "ADC 已经完成转换，结果却迟迟没有读走；完成标志停在高电平，可能让下一轮触发失去新的反馈。",
  "method": "把请求、完成标志边沿、结果读取与锁状态分开画成时间线，再分别验证转换间隔与取数服务期限。",
  "boundary": "依据公开历史手册与原创握手模型，未板测；需账号新版未读取，不能当最新配置或通用恢复驱动。",
  "takeaway": "完成过一次不等于又完成一次；读取结果有时也是下一轮硬件控制成立的条件。"
};


// Public-source bus-participation case; no firmware or hardware execution.
window.SensorCases.push({
  "id": "adi-adxl355-shared-sda-ack",
  "maker": "ADI",
  "title": "地址不冲突，为什么总线应答仍会出错？",
  "subtitle": "ADXL355 · 共享 SDA / 非目标应答 / 拓扑与验收",
  "question": "扫描到两个不同地址，就能证明它们适合共用一条 I²C 总线吗？",
  "summary": "先核对数据阶段的参与者，再把字节内容、应答来源与总线隔离分开验证。",
  "published": "2025-06",
  "publicationLabel": "所读版本发布",
  "revision": "ADXL354/ADXL355 Rev. D · 2025-06；UM10204 Rev. 7.0 · 2021-10-01",
  "verified": "2026-11-03",
  "evidence": "厂商数据手册限制 + 协议原文 + 原创逻辑反例",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "debug",
    "adc"
  ],
  "timingRelated": false,
  "conditions": "仅讨论数字输出 ADXL355 的 I²C 接口，不是模拟输出 ADXL354。固定所读资料版本为 Rev. D（2025-06），ADXL355 的 7 位地址设为 0x1D 或 0x53，且与另一器件共享 SDA。没有指定 MCU、外设实例、引脚映射、驱动或固件版本，也没有推定某系列 MCU 能修复此器件限制。本文仅给出文档分析与离线逻辑模型，不提供实际接线或热切换脚本。",
  "sources": [
    {
      "id": "adxl",
      "label": "ADI ADXL354/ADXL355 Rev. D · p.29 I²C Protocol；p.2 版本日期",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/adxl354_adxl355.pdf#page=29",
      "date": "所读 Rev. D：2025-06；不是本次新发布"
    },
    {
      "id": "i2c",
      "label": "NXP UM10204 Rev. 7.0 · §§3.1.1、3.1.6、3.1.10",
      "url": "https://www.nxp.com/docs/en/user-guide/UM10204.pdf",
      "date": "所读 Rev. 7.0：2021-10-01；协议背景，非 ADXL355 合格证明"
    }
  ],
  "blocks": [
    {
      "label": "01 / PAYLOAD IS NOT AN ADDRESS",
      "title": "看的是数据字节，不只是地址表",
      "paragraphs": [
        "厂商明确限制：Rev. D p.29 说明，ADXL355 即使未被寻址，也可能在共享 SDA 上传输特定数据字节时应答并拉低 SDA。地址设为 0x1D 时对应 0x3A/0x3B；设为 0x53 时对应 0xA6/0xA7。其他器件的读写数据中也可能出现这些值，通信可能被打断。",
        "因此，只有地址扫描和几次正常读数的验证不够。本站分析：一个系统可能长期只发送有限范围的数据，直到量程变化、负数编码或某个计数值出现才暴露问题；不能因为失败与“数据值”一起变化，就先归因于模拟传感器饱和。此处是故障假设，不是对任何实际产品的诊断。"
      ],
      "sourceIds": [
        "adxl"
      ]
    },
    {
      "label": "02 / ACK HAS NO NAME TAG",
      "title": "线上看到低电平，并不告诉你是谁拉低的",
      "paragraphs": [
        "协议背景：普通双向 I²C 用开漏或开集方式实现线与。每字节后的第九个时钟是应答位，发送方释放 SDA，由接收方拉低表示 ACK；保持高电平表示 NACK。7 位目标地址与读写方向共同组成地址字节。",
        "本站推论：在一个观察点只看到 ACK，不能唯一反推出响应者身份。若预期接收方想表达 NACK，非目标器件却拉低 SDA，观察到的总线电平便不再能代表预期接收方的意图。即使双方都拉低，也可能在电平上看不出有额外参与者。这个逻辑反例并不保证每次命中特定字节都导致同样的后续故障。"
      ],
      "sourceIds": [
        "i2c"
      ]
    },
    {
      "label": "03 / AN ORIGINAL COUNTEREXAMPLE",
      "title": "六个合成字节，分开检查两种地址配置",
      "formula": "教学载荷：[0x11, 0x3A, 0x3B, 0xA6, 0xA7, 0x55]\n7 位地址 a 的两个方向字节：2a 与 2a+1\na=0x1D → 0x3A/0x3B；a=0x53 → 0xA6/0xA7\n模型：观测到 ACK = 预期接收方 ACK 或 非目标方拉低 SDA",
      "paragraphs": [
        "原创离线模型只枚举完整字节的风险条件：固定上述载荷，共享 SDA 且 ADXL355 地址为 0x1D 时标出第 2、3 个字节；改成 0x53 时改标第 4、5 个字节。换地址只是移动了命中集合，不是证明任意载荷安全。两个配置各自遍历 0…255 字节时均有两个风险值，不能把这个计数写成真实故障概率。",
        "再人为令预期接收方不应答：普通字节的抽象 ACK 结果为假，风险字节却可因旁路拉低而为真。令预期接收方本来就应答，两者电平结果相同。模型帮助说明“有 ACK”不足以验明来源，而不是模拟 ADXL355 内部状态机、总线波形或 MCU 错误标志。",
        "独立 SDA 对照仅在逻辑模型里取消另一总线的可见性，风险标记随之消失；真实硬件仍须验证隔离、电平、上电状态、负载与引脚复用。本站未测量 ACK 宽度、恢复时间、错误率或吞吐，也没有运行厂商工程。"
      ]
    },
    {
      "label": "04 / FIX THE TOPOLOGY CONTRACT",
      "title": "优先把共享条件移除，而不是反复补救软件",
      "paragraphs": [
        "厂商给出的解决方向之一是让 ADXL355 连接独立 SDA。本站将它作为需要电路审查的结构方向，不把它简化成“随便换一个 GPIO”：MCU 控制器资源、引脚复用、电平、上拉、上电状态和板上连通性都必须另行确认。",
        "同页的替代办法写作 CS/SCL 并称通常接地；但 p.12 Table 9 把 pin 1 CS/SCL 定义为 I²C 时钟，把 pin 2 SCLK/VSSIO 定义为 I²C 模式选择，p.29 另一段也要求后者接地。本文保留这处命名不一致，不自行猜测应切哪一脚，不展开热切脚、GPIO 接管或切换模式操作；也没有宣称不改硬件即可可靠消除问题。",
        "本站分析：重试只说明重新传了一次，未改变共享 SDA 和同一载荷时，原触发条件仍可能存在。应用校验能帮助发现异常，不等于恢复了电气隔离；若目标协议没有端到端校验，也不能凭空假定 CRC 会保护数据。暂不因 ACK 正常而交付未验证的测量值。"
      ],
      "sourceIds": [
        "adxl"
      ]
    },
    {
      "label": "05 / CONTENT AND TIMING ARE DIFFERENT",
      "title": "降低负载不等于排除了非目标响应",
      "paragraphs": [
        "本案例新增的是数据内容与总线参与者合同，与既有采样时刻、DMA 缓冲、FIFO 事务边界问题不同。先分清失败发生在地址阶段、载荷阶段还是终止阶段，再讨论吞吐、截止时间和样本身份；一个成功的 DMA 回调并不证明外部器件都遵守了预期参与关系。",
        "原创诊断矩阵建议同时变更一个条件：载荷是否命中、ADXL355 地址选择、SDA 是否共享、预期接收方本应 ACK 还是 NACK。保持其他条件可比较，记录正常对照与失败对照。改变时钟后症状消失，只能作为线索，不能单凭这一点否定手册公开限制。",
        "不要过滤掉原始测量中的某两个字节来让通信“通过”。字节属于数值编码，删改会改变数据含义；除非整个发送接收协议明确支持并已验证一种编码，否则软件转义也不是传感器寄存器总线的通用补丁。"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。只用于经过电路审查、安全隔离且额定电压匹配的低压台架；接线变更前断电，不连接未知工业节点或带电改线。本页没有提供可直接部署的固件。"
      ],
      "bullets": [
        "冻结器件标识、ADXL355 手册版本、MCU/板卡/固件版本、实际地址与 SDA 连通图；分别记录协议约束、管脚模式与电气条件，未知项不以系列名称替代。",
        "用合适且不改变被测连接的逻辑分析工具被动捕获正常与异常事务；保留原始 SDA/SCL、地址/数据阶段、预期 ACK/NACK 及软件返回结果，不能只截图“扫描发现地址”。",
        "在经过审查的测试夹具中对比安全普通字节与命中字节，并对两种地址分别检查；断电完成独立 SDA 设计后重复同一矩阵。不要在不了解寄存器含义的真实传感器上任意写遍 256 个值。",
        "验收必须覆盖其他器件的最终读字节、明确拒收情形及异常后应用数据处理；逐笔核对来源、完整性与新鲜度。留存未通过项，不用重试成功率代替已消除根因的证明。"
      ]
    },
    {
      "label": "07 / TRANSFER THE LESSON",
      "title": "迁移练习：把“谁说的”补进验收条件",
      "paragraphs": [
        "练习一：预期接收方 NACK，旁路器件 ACK，线上会读到什么？再让预期接收方 ACK，解释为什么两种内部情形可以产生同一个观测。若证据不能区分两者，就补充拓扑与对照实验，不将解码器的 ACK 标签当作身份认证。",
        "练习二：把合成载荷里的 0x3A 改成 0x39，模型风险标记消失；再改成另一地址配置的 0xA6，重新检查。写清配置和数据共同决定结果，但模型不能预测真实设备是否会恢复、损坏哪一字节或丢失哪个样本。",
        "回到安全调试课程，把“预期现象 → 可观察证据 → 对照条件 → 仍未证明什么”写成四列；回到 ADC 课程，区分模拟建立误差与串行交付错误，不把重采样或数字滤波当成修复总线的手段。",
        "ADI 与 NXP 原文保留各自版权；这里只链接原始文档，提供原创解释与合成逻辑检查，不转载厂商图表、驱动或电路文件。未下载、编译、执行或烧录候选项目代码，未做本站或独立第三方实物复现；不是产品安全或协议合规认证。新材料保持待学习，旧课程与手动进度不变。"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-adxl355-shared-sda-ack"] = {
  "problem": "两个传感器地址不同，但其中一只仍可能回应另一只的数据字节，让共享总线的应答失去预期含义。",
  "method": "把地址阶段、数据内容、应答来源与连接拓扑拆开，对照普通字节和风险字节，再审查独立数据线方案。",
  "boundary": "依据厂商公开限制与原创逻辑反例，未板测；不提供未经核对的热切脚、通用驱动或电路修复保证。",
  "takeaway": "收到应答不等于目标器件正确收到了数据；总线兼容性需要检查参与者，而不只是地址。"
};

// Original ADS1115 configuration-generation case; all twenty prior cases retained unchanged.
window.SensorCases.push({
  "id": "ti-ads1115-config-generation",
  "maker": "TI",
  "title": "配置写成功，为什么下一笔仍是旧通道？",
  "subtitle": "ADS1115 · 连续转换 / 配置代际 / 结果归属",
  "question": "把采样率调快后，只等一个新周期就读数，真的读到了新配置吗？",
  "summary": "用旧转换与新转换的交接反例，分清命令已送达、转换已完成与结果可归属。",
  "published": "2009-05",
  "revision": "TI SBAS444E 电气正文，2024-12 修订；包装附录日期不作为转换机制版本。",
  "verified": "2026-11-04",
  "evidence": "厂商数据手册机制 + 本站原创配置代际模型；非台架性能报告",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "timingRelated": true,
  "conditions": "限定普通 ADS1115（非 ADS1115L、非 ADS1115-Q1），SBAS444E 版本；连续模式中一次配置变更，无第二次覆盖写。未选 MCU、驱动或电路，未连接硬件。模型使用已知、严格排序的转换边界，忽略总线耗时、模拟建立和时钟误差，不是器件模拟或可部署驱动。",
  "sources": [
    {
      "id": "ds",
      "label": "TI ADS111x SBAS444E · §5.5 p.5；§7.4.2 p.18",
      "url": "https://www.ti.com/lit/ds/symlink/ads1115.pdf",
      "date": "首发 2009-05；电气正文修订 2024-12；资料核验 2026-11-04"
    }
  ],
  "blocks": [
    {
      "label": "01 / TWO CONFIGURATIONS AT ONCE",
      "title": "寄存器已改，不等于在途转换改了",
      "paragraphs": [
        "手册 §7.4.2.2：连续转换中写入新设置，在途转换仍按旧设置完成，之后才启动采用新设置的转换。§5.5 给出的数据率变化为 ±10%。",
        "本站分析：把“当前想要的配置”直接贴到下一笔数值上，会把合法旧结果误标成新结果。它可能幅度合理、通信也成功，因此不能只靠数值越界检测。这里检查配置生效边界，不重复模拟节点建立时间或多 ADC 同步问题。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "02 / AN ORIGINAL TIMELINE",
      "title": "新周期很短，旧转换却还没结束",
      "formula": "原创名义模型：旧速率 128 SPS，新速率 860 SPS\nT旧 = 1000 / 128 = 7.8125 ms\nT新 = 1000 / 860 ≈ 1.1628 ms\n变更发生于旧转换开始后 0.5 ms\n旧结果：t = 7.8125 ms；首个新结果：t ≈ 8.9753 ms",
      "paragraphs": [
        "假定 t=0 已开始旧配置 A 的转换，在 t=0.5 ms 瞬时提交配置 B。旧转换不被取消。若从写配置后只等一个新周期，读取时刻约为 1.6628 ms，连这次旧转换都尚未完成；模型里读到的是更早保留的 A 结果。",
        "即使在 t=8 ms 读取，模型给出的仍是刚完成的 A 结果。到 t=9 ms 才可得到已完成的 B 结果。这些时刻仅检验给定名义时间轴，不是硬件等待常数、采样孔径或延迟保证。"
      ]
    },
    {
      "label": "03 / A BUDGET IS NOT A DRIVER",
      "title": "把旧周期加回来，也还不是可直接部署的延时",
      "formula": "仅此模型：写入到首个新结果 = T旧 − 写入相位 + T新\n0.5 ms 相位：约 8.4753 ms\n若两种实际速率均为名义值的 90%，两个整周期之和约 9.9725 ms",
      "paragraphs": [
        "原创相位扫描让写入时刻从旧转换早期移向末尾，首个新结果的等待随之缩短。只用新周期的算法遗漏了在途旧转换，这个反例并不需要模拟噪声。",
        "9.9725 ms 只是在慢速假设下的周期和，不是完整系统上界。提交被器件接收的时刻、边界竞争、总线传输、调度、模拟源建立及错误恢复均未建模。若没有证据确定配置写入与转换边界的先后，就标记未知，不把恰好相等的时间戳强行排序。"
      ]
    },
    {
      "label": "04 / IDENTITY BEFORE PUBLICATION",
      "title": "读到了两次，不等于完成了两次",
      "paragraphs": [
        "本站建议的应用验收合同：分别记录 requested_config、已证明生效的配置代际、转换完成证据与读取时间；这些是应用元数据，不是声称 ADS1115 会在数值中携带通道标签。",
        "模型把多次读同一结果保留为同一个 completion_id。在旧结果更新前连续读两次，不能因为“已经丢弃第一读”就把第二读当新数据。只有可确认属于 B 且尚未交付的完成事件才能进入 B 数据集。",
        "若提交结果不确定、完成事件缺失、顺序无法确定或再次请求配置，暂停该代际的交付并重新建立边界证据。本文不规定通用丢弃次数、不把总线 ACK 当转换完成，也不声称只读回配置就证明了结果来源。"
      ]
    },
    {
      "label": "05 / SINGLE SHOT IS A DIFFERENT CONTRACT",
      "title": "改用单次模式，也要检查忙状态",
      "paragraphs": [
        "手册 §7.4.2.1：单次模式在转换进行时写 OS=1 无效；从关断状态唤醒约 25 μs 后开始转换。这个约数不是最大启动时间。",
        "本站设计建议：若选用单次调度，先明确设备确已空闲，再把配置请求、被接受的启动与对应完成串成同一条记录。忙时重复发启动不能充当任务队列。模式选择需要另行权衡吞吐和可观测性，不能直接把连续模式模型当作单次驱动。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅限经过电路审查、安全隔离且额定电压匹配的低压台架；接线变更前断电。本页无接线处方或可烧录固件。"
      ],
      "bullets": [
        "冻结完整料号、手册版本、供电与输入范围、控制器和固件版本；记录旧/新配置、真实提交边界与完整通信事务。",
        "选取安全且可区分的两种输入条件，对比早期/中期/末期配置写入；保留原始完成证据和读取记录，不只保存处理后的曲线。",
        "覆盖重复读取、漏掉一次完成、提交失败或结果不确定、再次配置及超时；未能证明归属的数据必须保留无效原因，不能静默拼进新数据集。",
        "分别验证模拟建立、数值换算、配置归属和时间预算；在器件规定条件下考察时钟与调度余量。任何待验证项都不以本页合成结果代替。"
      ]
    },
    {
      "label": "07 / TRANSFER THE CONTRACT",
      "title": "练习：先问结果属于哪一代，再问它是多少",
      "paragraphs": [
        "练习一：固定新速率，将旧速率改为 8 SPS。模型中旧周期变成 125 ms；说明为什么同一个“新周期等待”不能覆盖不同起点。再让旧/新速率相同但通道不同，解释时间间隔正确为何仍不能自动证明通道正确。",
        "练习二：在 t=1 ms 与 t=2 ms 两次读取同一个旧结果，再在 t=8 ms 读到另一个旧结果。按完成身份而非 API 调用次数记账，指出哪些记录应拒绝进入 B 数据集。",
        "TI 原文保留版权；这里只链接原始资料并提供原创解释和离线教学模型，不转载驱动、图表或电路。未下载、编译、执行或烧录候选项目代码，没有本站或独立第三方实物复现。新材料保持待学习，旧内容和手动进度不变。"
      ]
    }
  ]
});
window.SensorCaseOverviews["ti-ads1115-config-generation"] = {
  "problem": "配置命令已经写入，但正在完成的仍可能是旧配置，下一次读取因此会被贴错通道或量程标签。",
  "method": "把配置提交、在途旧转换、新转换完成和重复读取画在同一时间轴，按已证明的代际接收数据。",
  "boundary": "依据公开手册与原创名义事件模型，未板测；时钟、总线和边界竞争仍需验证，不提供万能延时。",
  "takeaway": "配置写入成功与新配置结果已经可读不是同一件事；读数次数也不是转换完成次数。"
};

// Original RP2040 fractional-pacing case; all twenty-one prior cases retained unchanged.
window.SensorCases.push({
  "id": "rpi-rp2040-fractional-pacing",
  "maker": "Raspberry Pi",
  "title": "平均采样率对了，每个间隔也一样吗？",
  "subtitle": "RP2040 · ADC 分数节拍 / DMA 搬运 / 时间轴误差",
  "question": "DMA 收满一块数据，能否直接证明这些点严格等间隔？",
  "summary": "从官方采集示例出发，把分频量化、逐间隔变化与结果搬运拆成三个不同问题。",
  "published": "2025-02-20",
  "publicationLabel": "所读版本发布",
  "revision": "RP2040 Datasheet build 3184e62-clean（2025-02-20）；Pico SDK 2.3.1 与示例分别冻结到官方仓库提交。",
  "verified": "2026-11-05",
  "evidence": "厂商手册机制 + 固定官方源码静态核读 + 原创整数时间模型；非板测报告",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": ["adc", "error", "debug"],
  "timingRelated": true,
  "conditions": "限定 RP2040，非 RP2350；单 ADC、单输入、48 MHz 理想 clk_adc、稳定连续转换、无丢样。SDK 版本为 2.3.1，commit 079c6f39023649b154152db30f1d781e884879bc；示例 commit 0d62f75bafc2c8120d3276c3343d1a9195e909e9。两者分别只读核验，未证明配套构建。44.1 kSPS 是本站另设的教学目标，不是官方示例原参数。无实物、板卡引脚验收、固件构建或可部署驱动。",
  "sources": [
    {"id":"ds", "label":"RP2040 Datasheet · §§4.9.2.2、4.9.2.5 / Table 572，pp.559–561、566", "url":"https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf", "date":"所读 build-date 2025-02-20；build-version 3184e62-clean；不是本次新发布"},
    {"id":"example", "label":"官方 pico-examples · adc/dma_capture/dma_capture.c · 固定提交", "url":"https://github.com/raspberrypi/pico-examples/blob/0d62f75bafc2c8120d3276c3343d1a9195e909e9/adc/dma_capture/dma_capture.c", "date":"仓库提交 2026-09-03；示例文件版权 2021，不将提交日期当首发日期"},
    {"id":"api", "label":"Pico SDK · hardware_adc/adc.h · adc_set_clkdiv 与 adc_fifo_drain", "url":"https://github.com/raspberrypi/pico-sdk/blob/079c6f39023649b154152db30f1d781e884879bc/src/rp2_common/hardware_adc/include/hardware/adc.h", "date":"固定 SDK 仓库提交 2026-09-04；只读函数与注释，未执行"},
    {"id":"regs", "label":"Pico SDK · RP2040 ADC 寄存器定义 · DIV.INT / FRAC", "url":"https://github.com/raspberrypi/pico-sdk/blob/079c6f39023649b154152db30f1d781e884879bc/src/rp2040/hardware_regs/include/hardware/regs/adc.h", "date":"固定 SDK 仓库提交 2026-09-04；RP2040 专属路径"},
    {"id":"dreq", "label":"Pico SDK · RP2040 DREQ 表 · DREQ_ADC=36", "url":"https://github.com/raspberrypi/pico-sdk/blob/079c6f39023649b154152db30f1d781e884879bc/src/rp2040/hardware_regs/include/hardware/regs/dreq.h", "date":"固定 SDK 仓库提交 2026-09-04；不是 RP2350 的映射表"},
    {"id":"platform", "label":"Pico SDK · RP2040 platform.h · 默认分频舍入选项", "url":"https://github.com/raspberrypi/pico-sdk/blob/079c6f39023649b154152db30f1d781e884879bc/src/rp2040/pico_platform/include/pico/platform.h", "date":"固定 SDK 仓库提交 2026-09-04；默认 PICO_CLKDIV_ROUND_NEAREST=1"},
    {"id":"version", "label":"Pico SDK · pico_sdk_version.cmake · 2.3.1", "url":"https://github.com/raspberrypi/pico-sdk/blob/079c6f39023649b154152db30f1d781e884879bc/pico_sdk_version.cmake", "date":"固定 SDK 仓库提交 2026-09-04；版本文件为 2.3.1"}
  ],
  "blocks": [
    {
      "label":"01 / THE TIMER IS INSIDE THE ADC",
      "title":"设置的是启动节拍，不是让 DMA 代替采样",
      "paragraphs":[
        "手册 §4.9.2.2 与 Table 572：ADC 的节拍器有 16 位整数和 8 位小数部分。非零分数通过一阶 delta-sigma 改变相邻间隔；稳态平均周期是 1+INT+FRAC/256，单个间隔为 INT+1 或 INT+2 个 clk_adc 周期。写 DIV 字段会重置分频器。这里的 delta-sigma 是数字节拍机制，不是把 SAR ADC 变成了 ΔΣ 转换器。",
        "48 MHz 下完成一次转换需要 96 个 ADC 时钟。本文只分析远大于 96 周期的稳定节拍，不把忙期间忽略触发的机制简化为任意分频值都能使用同一公式；启动、重写 DIV、停机后首个样本的相位不在模型内。"
      ],
      "sourceIds":["ds","regs"]
    },
    {
      "label":"02 / A VERIFIED DATA ROUTE",
      "title":"官方示例证明了哪一条数据通路？",
      "paragraphs":[
        "所读官方 dma_capture 示例选 ADC 输入 0 / GPIO26，DIV=0 全速采集，目标是 1000 个字节。它启用 FIFO 与 DREQ，阈值为 1，结果右移到 8 位；DMA 固定读 ADC FIFO、递增写缓冲区，先启动 DMA 再启动 ADC。样例同时有 PIO 电阻 DAC 演示，本页未复制或运行该部分，也不提供接线建议。",
        "精确映射仅限 RP2040：ADC FIFO → DREQ_ADC=36 → 所分配 DMA 通道。此信号控制结果搬运，不能凭它推导 ADC 启动时间。示例没有固定 DMA 通道号，也没有 STM32 TIM/TRGO、NXP XBAR 或外部定时器到 ADC 的触发映射。",
        "示例完成后清除连续采集并调用 adc_fifo_drain；所读 SDK 函数先等待 READY，再清掉残留 FIFO。其 8 位读取看不到 bit 15 的逐样本错误标志，示例明确关闭该标志。它是采集教学起点，不是无丢样、12 位精度或时间戳完整性的证明。"
      ],
      "sourceIds":["example","api","dreq"]
    },
    {
      "label":"03 / A RATE IS AN AVERAGE",
      "title":"44.1 kSPS 的两种间隔，算出来并不相等",
      "formula":"原创目标：f_adc = 48,000,000 Hz，f目标 = 44,100 SPS\n理想 div = f_adc/f目标 − 1 ≈ 1087.435374\n最近 1/256 格点：INT=1087，FRAC=111\n平均周期 = 1088.43359375 cycles\nf平均 ≈ 44100.072136 SPS，约 +1.635745 ppm\n短间隔 = 1088 cycles ≈ 22.666667 μs\n长间隔 = 1089 cycles = 22.687500 μs",
      "paragraphs":[
        "这是对明示理想时钟和已编码字段的原创算术，不是器件频率测量。相邻间隔相差一个 ADC 时钟，即约 20.833333 ns；即使平均速率非常接近目标，每次采样也不落在完全均匀的网格上。实际时钟误差仍会按比例改变这些数值。",
        "所读 SDK 2.3.1 的 adc_set_clkdiv 接收的是 div，不是含额外 1 的完整周期；默认最近舍入由 RP2040 platform.h 与 ADC 专用开关共同决定，构建配置可以覆盖它。本文冻结 INT/FRAC 后再做整数模型，不声称对任意编译器、浮点输入和配置都重现了 API 行为。",
        "反例：漏减 1 而把 48 MHz/44.1 kHz 当 div，最近格点会给出约 44059.592320 SPS，约 −916.273930 ppm；只用整数周期 1088 则约为 44117.647059 SPS，约 +400.160064 ppm。平均速率误差与逐间隔变化需要分别验收。"
      ],
      "sourceIds":["api","platform","version"]
    },
    {
      "label":"04 / A BOUNDED ORIGINAL MODEL",
      "title":"把时间误差画出来，而不是编造一条芯片波形",
      "formula":"独立教学模型：a₀=0，n=1087，F=111\ncₖ = n+1+floor((aₖ₋₁+F)/256)\naₖ = (aₖ₋₁+F) mod 256\ntₖ = Σcᵢ / f_adc（t₀=0）\n256 个间隔：145 短 + 111 长，共 278639 cycles\n持续约 5804.979167 μs；这是 257 个启动点之间的跨度",
      "paragraphs":[
        "原创累加器只是一个满足平均分频约束的离散模型，a₀=0 是人为选定的初相；不宣称这就是硅片重置后第一个长间隔的位置。改变模型初相会移动长短次序，但一个完整 256 间隔块的总和相同。测试逐项对比独立闭式计数，而不是运行厂商驱动。",
        "在这个模型里，累计时刻与同平均速率的均匀网格之差有界，不随时间无穷增长；它与偏离目标 44100 SPS 的长期速率偏差不是同一个量。不要把 N 个样本写成 N 个首尾间隔：首个到末个启动点只有 N−1 个间隔。",
        "这种确定性的间隔变化不能直接当成独立白噪声抖动，套一个随机抖动信噪比公式。本页不预测杂散幅度、FFT 性能、采样保持孔径、模拟误差、DMA 延迟或任意频率的硬件相位响应。"
      ]
    },
    {
      "label":"05 / TRANSPORT IS NOT A CLOCK",
      "title":"一块完整的内存，不会自动补齐采样时间证据",
      "paragraphs":[
        "本站验收建议：分别保存配置的时钟来源、DIV 字段与采集代际，再核对数据完整性。DMA 完成时间包含转换完成后的 FIFO、总线与调度影响；仅凭最后一次回调，既不能逐点恢复启动时间，也不能证明样本严格等间隔。",
        "模型可以计算名义节拍网格，真实系统仍要证明时钟、初相、无丢样以及配置未变。发生溢出、停启或改 DIV 后，不沿用旧时间轴硬拼下一块。本文没有设计连续 DMA 重装、FIFO 恢复或多通道同步驱动。",
        "若应用必须严格等间隔，先从实际时钟选择可表示的整数周期并评估速率误差，或另行审查支持所需触发的硬件方案；不能把 DREQ_ADC 换成 DMA 定时请求，就宣称改变了 ADC 的取样节拍。"
      ]
    },
    {
      "label":"06 / BENCH ACCEPTANCE",
      "title":"待执行的台架验收清单",
      "paragraphs":["以下为本站建议，尚未执行。仅限经过电路审查、安全隔离且输入额定值匹配的低压台架；变更接线前断电。本文没有可烧录固件，也没有完成硅版本勘误审查。"],
      "bullets":[
        "冻结完整器件与板卡版本、SDK/示例提交、构建舍入选项、clk_adc 来源及实测频率；读取并记录最终 INT/FRAC，不把用户输入的小数直接当硬件字段。",
        "分别对照整数与分数节拍，明确观测点测到的是启动、转换完成、FIFO 读取还是中断。GPIO 中断翻转含服务延迟，不能直接标成采样孔径抖动。",
        "记录完整性标志、首末记录、启动与停机边界；覆盖采集暂停、DIV 变更与 FIFO 异常，验证旧时间轴不会被无证据地续接。错误样本可见性需要重新审查传输位宽。",
        "分开验收平均速率、短长间隔、累计时间偏差与模拟测量质量；保留原始记录和未通过项，不用本页 ppm 算术、合成曲线或 DMA 完成次数代替实测。"
      ]
    },
    {
      "label":"07 / TRANSFER THE LESSON",
      "title":"练习：要的是平均准确，还是每次都准时？",
      "paragraphs":[
        "练习一：把教学目标改为 48 kSPS。理想 48 MHz 时钟对应 INT=999、FRAC=0；模型的间隔全为 1000 cycles。再加入一个假设时钟偏差，说明没有分数间隔变化也不代表绝对采样率准确。",
        "练习二：保持 INT=1087，将 FRAC 改为 128；独立模型在两个相邻整数间隔间变化，完整两间隔块的和固定。改变初相只移动排列；比较同平均网格、目标网格和 DMA 接收时间，分别写明能够证明什么。",
        "资料与代码保留 Raspberry Pi 的版权。手册声明 CC BY-ND 4.0，所读示例与 SDK 文件为 BSD-3-Clause；本页只链接原文，提供原创解释和合成整数检查，不重制手册图表、不分发厂商代码。未编译、执行或烧录候选代码，没有本站或独立第三方实物复现；新材料保持待学习，旧课程与手动进度不变。"
      ]
    }
  ]
});
window.SensorCaseOverviews["rpi-rp2040-fractional-pacing"] = {
  "problem":"采样率的平均值很接近目标，但相邻样本仍可能有不同间隔，完整的 DMA 缓冲也证明不了严格等间隔。",
  "method":"先核对实际分频字段与结果搬运路径，再分别计算平均速率、短长间隔和累计时间偏差。",
  "boundary":"依据官方资料与原创离散模型，尚未板测；不预测硬件初相、采样孔径、杂散或 DMA 延迟。",
  "takeaway":"采样节拍和数据搬运是两条证据链；平均准确、每次准时与完整收到数据，需要分开验证。"
};

window.SensorCases.push({
  "id": "ti-f28004x-ppb-delay",
  "maker": "TI",
  "title": "ADC 排队：触发准时，采样未必准时",
  "subtitle": "F28004x · PPB / DLYSTAMP / 12 位回绕 / 静区验收",
  "question": "定时器每次都准点发出请求，为什么采样仍会撞上开关噪声？",
  "summary": "把触发到采样窗开始的等待单独量出来，并证明时间戳没有回绕歧义。",
  "published": "2015-11",
  "revision": "SPRUI33H · 2024-06 修订；仅审查 F28004x PPB 延迟捕获",
  "verified": "2026-11-07",
  "evidence": "厂商技术参考手册 + 原创有界时间证据模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "conditions": "器件系列固定为 TMS320F28004x，文档版本 SPRUI33H。只讨论一个 PPB 关联一个 SOC、有效硬件触发及对应采样窗开始；没有板卡、固件或硅版本实测。100 MHz、触发时刻、窗口宽度和静区均为原创教学假设，不是完整器件配置。",
  "sources": [
    {
      "id": "trm",
      "label": "TI SPRUI33H · §13.8.4 p.1554 / Table 13-76 p.1683",
      "url": "https://www.ti.com/lit/ug/sprui33h/sprui33h.pdf",
      "date": "首发 2015-11；Rev. H 2024-06，已读取官方完整 PDF"
    }
  ],
  "blocks": [
    {
      "label": "01 / REQUEST IS NOT ACQUISITION",
      "title": "定时器只约定了请求，不替 ADC 清空队列",
      "paragraphs": [
        "厂商说明：同一个 ADC 上的异步控制环可能同时请求转换，使其中一个样本等待。§13.8 的 PPB 功能包含触发至采样开始的延迟捕获；它补充的是调度证据，不会自动消除竞争。",
        "本站去重：既有 F280015x burst 案例讨论轮转通道样本年龄，RP2040 案例讨论分数节拍。本例固定 F28004x，关注已经触发的 SOC 实际等了多久，以及一个很小的寄存器读数为何仍可能不可信。不能跨系列搬用寄存器或时序。"
      ],
      "sourceIds": [
        "trm"
      ]
    },
    {
      "label": "02 / NAME THE TWO EDGES",
      "title": "DLYSTAMP 的终点是采样窗开始",
      "paragraphs": [
        "§13.8.4 先概述为触发到开始转换的 SYSCLK 周期数，紧接着明确硬件过程：12 位 ADCCOUNTER.FREECOUNT 自由运行；关联 SOC 的触发到来时保存 REQSTAMP，实际采样窗开始时做计数差并锁存 DLYSTAMP。Table 13-76 再次明确终点为 actual start of the sample。本文按这个具体端点解释，不把概述中的 converting 当成转换完成。",
        "因此 DLYSTAMP 不是采样保持孔径、采样窗结束、结果锁存、DMA 完成或 ISR 服务时间。它也不是带绝对时刻的连续日志。要把读数和电压码成对使用，软件还需证明同一 SOC、同一配置代际及同一次采样；本页不提供原子读取或 DMA 配置方案。"
      ],
      "sourceIds": [
        "trm"
      ]
    },
    {
      "label": "03 / MODULAR EVIDENCE",
      "title": "小读数可能是短等待，也可能是计数绕了一圈",
      "formula": "原创计数模型：M=4096\nr=T mod M，s=(T+d) mod M\nD=(s−r+M) mod M = d mod M\nT=4090，d=28：r=4090，s=22，D=28\nd=4124 时同样得到 D=28；d=4096 得到 D=0",
      "paragraphs": [
        "手册规定 12 位计数器，并警告触发至采样开始超过 4096 SYSCLK 周期时会得到错误的 DLYSTAMP。模型揭示更保守的唯一性条件：必须从独立调度分析证明 0≤d<4096；恰好一整圈也不能仅由差值区分。计数值跨过零不一定有问题，失去完整圈数才是歧义。",
        "这不是饱和计数器；不能把接近零当成必然没有排队。假设 SYSCLK=100 MHz，一圈是 40.96 μs，28 周期是 280 ns。证明上界必须靠最坏调度与完整性证据，不能反过来拿小 DLYSTAMP 证明等待一定短。"
      ],
      "sourceIds": [
        "trm"
      ]
    },
    {
      "label": "04 / A QUIET WINDOW CONTRACT",
      "title": "等待量可测，还要检查整个采样窗",
      "formula": "独立教学时间轴，单位均为 SYSCLK cycles：\n触发 T=100，假设采样窗宽 W=20\n允许采样窗完整落在闭区间 [108,140]\nd=8 → [108,128]，满足教学判据\nd=28 → [128,148]，越过右边界 8 cycles\n100 MHz 下分别等待 80 ns / 280 ns",
      "paragraphs": [
        "原创判据是 [T+d,T+d+W] 完整包含于指定静区，边界相等按模型约定接受。这里 W=20 是给定量，不是自动生成 ACQPS 或证明模拟输入已经建立；真实允许区间、孔径与裕量必须由具体芯片资料和电路确定。",
        "测试还给出相同采样起点、不同窗口宽度的反例：d=8 且 W=40 时终点为 148，仍不满足。仅比较 DLYSTAMP 是否小于某个阈值会漏掉采样窗宽度。此模型不模拟 ADC 优先级、总线仲裁、硅片延迟或噪声性能。"
      ]
    },
    {
      "label": "05 / REJECT UNSUPPORTED EVIDENCE",
      "title": "软件触发与配对不明，不能套同一个公式",
      "paragraphs": [
        "手册明确：关联 SOC 由软件触发时，sample delay capture 不工作。但若软件触发的是另一个 SOC，导致 PPB 所关联的硬件触发 SOC 延后，后者仍可正确记录延迟。不能简化为系统里出现软件触发就全部无效，也不能用强制触发关联 SOC 来验证这一捕获链。",
        "本站保守验收模型要求硬件触发、当前记录与期望的 SOC/配置代际一致、记录完整性已获独立确认、最坏等待上界小于 4096，且 DLYSTAMP 不超过该上界；任何证据缺失都拒绝给出确定的采样时刻。代际号和完整性标记是应用层教学输入，不是芯片自动附带的字段。",
        "读取一个仍保留的数值不证明发生了新采样；下一次关联采样会更新 DLYSTAMP。本页不建模未完成请求重触发、丢请求、复位、时钟切换或读取竞态，也不提出外推校正算法。厂商提到外推可能减小误差，不意味着未知信号可以无损还原。"
      ],
      "sourceIds": [
        "trm"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。只限经过电路审查、安全隔离且额定值匹配的低压台架；变更接线前断电。没有完成特定硅版本的勘误审查，没有可烧录固件。"
      ],
      "bullets": [
        "冻结具体 F28004x 器件、硅版本、SYSCLK、SOC/PPB 关联、真实触发来源、采样窗宽与其他请求负载；另查对应数据手册、勘误及触发路由。",
        "分别标明观测的是触发、采样窗开始还是中断翻转；确认关联 SOC 使用硬件触发。对不同 SOC 的软件竞争单独测试，避免把不支持的路径当正常样本。",
        "以最坏调度证明等待小于一圈，覆盖跨零、上界和负载变化；独立记录异常和配置代际，确认电压码与延迟读数成对。任何来源不明或覆盖丢失都不拼接旧时间轴。",
        "同时验收完整采样窗是否落在模拟静区、输入建立是否满足、数据是否完整；保留未通过结果。不能用本页合成检查数、GPIO ISR 波形或小 DLYSTAMP 代替硬件证据。"
      ]
    },
    {
      "label": "07 / TRANSFER THE LESSON",
      "title": "练习：数值没变，证据可能已经变了",
      "paragraphs": [
        "练习一：保持 D=28，把已证明的等待上界从 100 改为 5000。读数一样，但不再能唯一恢复等待；模型必须拒绝，而不是输出 280 ns。再把触发计数移到 4090，说明正常跨零与多圈歧义的区别。",
        "练习二：让软件触发另一个 SOC，关联 SOC 仍是硬件触发，解释为何不应一律拒绝；随后改为软件直接触发关联 SOC，即使寄存器碰巧仍为 28，也不能沿用上一条证据。",
        "资料版权归 Texas Instruments；本页仅链接官方 PDF，提供原创解释、合成整数算术和回归，不复制厂商代码或图表。未下载运行候选项目代码，未操作硬件，没有本站或独立第三方实物复现。新材料保持待学习，所有旧案例、课程和手动进度不变。"
      ]
    }
  ]
});
window.SensorCaseOverviews["ti-f28004x-ppb-delay"] = {
  "problem": "触发源每次都准时，ADC 却可能先忙别的请求；很小的延迟读数也可能藏着计数回绕。",
  "method": "核对触发至采样窗开始的两个端点，证明等待上界和数据配对，再检查整个采样窗是否落在静区。",
  "boundary": "依据 F28004x 官方手册与原创有界模型，尚未板测；不模拟孔径、优先级、读取竞态或自动校正。",
  "takeaway": "时间戳先要证明含义、有效范围和所属样本；只有一个数值，还不能证明采样准时。"
};

// Original ADS131M04 response-type case; all twenty-three prior cases retained unchanged.
window.SensorCases.push({
  "id": "ti-ads131m04-response-identity",
  "maker": "TI",
  "title": "CRC 通过，为什么读到的却不是 ADC 数据？",
  "subtitle": "ADS131M04 · RREG 流水 / 同长度异类型帧 / 输出 CRC",
  "question": "一帧恰好 18 字节，CRC 也正确，就能把中间四个字交给测量算法吗？",
  "summary": "按前一帧命令决定本帧含义，避免把合法寄存器响应误当四路采样。",
  "published": "2019-03",
  "revision": "ADS131M04 · SBAS890D（2021-05）；CRC 背景 SBAA106A（2021-08）",
  "verified": "2026-11-08",
  "evidence": "厂商数据手册与应用笔记 + 本站原创字节与类型反例；非板卡通信实测",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": ["adc", "error", "debug"],
  "conditions": "限定普通 ADS131M04，非 ADS131M04-Q1、ADS131A04 或其他通道数器件。版本 SBAS890D；已知稳定通信、24-bit 字长、CCITT 输出 CRC，仅比较 NULL、单寄存器 RREG 与四寄存器 RREG。模型假设命令已正确接收、完整事务边界和前帧身份有独立证据；不模拟输入 CRC、WREG、复位或超时恢复。无指定 MCU、引脚、CLKIN、SCLK 或固件版本，不提供 DMA 路由、可烧录驱动或时钟配置。",
  "sources": [
    {"id":"ds","label":"TI SBAS890D · §8.3.12 p.28；§§8.5.1.7–8.5.1.10.7 pp.36–42；Table 8-12 p.45；MODE p.50","url":"https://www.ti.com/lit/ds/symlink/ads131m04.pdf","date":"电气正文首发 2019-03，Rev. D 2021-05；核验 2026-11-08。后续封装附录日期不当成协议修订。"},
    {"id":"crc","label":"TI SBAA106A · §3 pp.7–10：CRC 余数、位序与错误检测边界","url":"https://www.ti.com/lit/pdf/sbaa106","date":"首发 2020-06；Rev. A 2021-08。仅阅读原理，不复制或运行文中示例代码。"}
  ],
  "blocks": [
    {
      "label":"01 / THE PREVIOUS COMMAND MATTERS",
      "title":"当前发送 NULL，不代表当前收到的是普通数据帧",
      "paragraphs":[
        "手册规定：响应属于前一帧命令。NULL 的响应是 STATUS；单寄存器 RREG 把该寄存器放在响应字，后面仍有 ADC 数据；多寄存器 RREG 的下一帧则输出确认字与寄存器内容，不输出 ADC 数据。",
        "原创时间线：假设前史已确认是 NULL，事务 k 发送四寄存器 RREG，同时仍收到普通 ADC 帧；k+1 发送 NULL，却收到寄存器帧；k+2 再发送 NULL，才回到普通帧结构。只按本次发送的命令选择解析器，恰好会把 k 与 k+1 分错。这里的 k 是通信事务序号，不是转换完成序号。"
      ],
      "sourceIds":["ds"]
    },
    {
      "label":"02 / SAME LENGTH, DIFFERENT MEANING",
      "title":"四个寄存器，刚好占掉四个通道的位置",
      "formula":"24-bit 字长：一个串行字 = 3 bytes\n普通帧：STATUS + CH0 + CH1 + CH2 + CH3 + CRC = 18 bytes\n四寄存器响应：ACK + REG[09h] + REG[0Ah] + REG[0Bh] + REG[0Ch] + CRC = 18 bytes\n两者均为 144 个串行位；相同长度不是相同数据类型",
      "paragraphs":[
        "核对映射：MODE 地址 02h，WLENGTH[1:0] 位于 [9:8]，01b 表示 24-bit。命令、确认、寄存器与 CRC 的有效部分为 16 bit，在此字长中高位对齐、低 8 bit 补零。Table 8-11 的 RREG 编码为 101a aaaa annn nnnn，数量字段是寄存器数减一；多读确认的前缀为 111。",
        "原创编码练习：a=09h、数量=4，命令为 A483h，响应确认 E483h。读取的四个已定义地址分别是 CH0_CFG、CH0_OCAL_MSB、CH0_OCAL_LSB、CH0_GCAL_MSB；没有跨过保留地址 05h，也没有把其他型号的寄存器表搬来。选用复位值作为合成内容 [0000h,0000h,0000h,8000h]，串行字为 [000000h,000000h,000000h,800000h]。这是假设内容，不是上电抓包或立即有效的启动测量。",
        "若错误地将这四字当作 24-bit 有符号 ADC 码，就得到 [0,0,0,−8388608]。最后一项像负满量程，但其实来自增益校准寄存器。滤波、限幅或重标定都无法把寄存器内容变回未收到的通道样本。"
      ],
      "sourceIds":["ds"]
    },
    {
      "label":"03 / CRC CHECKS THE BYTES",
      "title":"完整传输的错误类型，不需要一次比特翻转",
      "paragraphs":[
        "本例固定 CRC_TYPE=0（CCITT），16-bit 多项式 1021h、初值 FFFFh；输出 CRC 始终存在。独立测试采用 MSB-first、RefIn=RefOut=false、XorOut=0000h，按线上顺序对前五个 24-bit 字的 15 字节计算 CRC，保留每个字的填充字节，再将余数高位对齐放进第六字。CRC 字自身及其低 8 bit 填充不参与这 15 字节计算；填充须另检查为零。不是把五个数转换成主机 32-bit 整数后对内存整块计算。",
        "本站分别合成一帧普通数据和一帧 E483h 寄存器响应，各自计算 CRC。寄存器帧载荷 E4 83 00 00 00 00 00 00 00 00 00 00 80 00 00 的余数为 D7F9h，末字为 D7 F9 00；用逐位递推和独立多项式长除法交叉验证。两帧均为 18 字节且各自校验通过；一个仅检查长度与 CRC 的消费者会接收两者。这个反例没有依赖 CRC 碰撞、噪声或器件故障，错误发生在主机把已收到的合法类型贴错标签。",
        "SBAA106A 提醒 CRC 检测能力与多项式、长度和位序有关。通过不能保证绝无误码，更不能证明数值的新鲜度、物理来源或连续性，也不构成来源身份认证。本页的逐位翻转测试只验证指定合成帧的单比特反例，不给出器件误码率或功能安全结论。"
      ],
      "sourceIds":["ds","crc"]
    },
    {
      "label":"04 / TYPE BEFORE DELIVERY",
      "title":"把响应类型写进交付合同，而不是塞进采样数组",
      "paragraphs":[
        "原创受限模型先要求事务完整、字长与 CRC 约定明确，再查已证实的前帧命令。期待四寄存器响应时，核对 E483h 及寄存器字的填充位，交给配置读取结果；期待单寄存器响应时，第一字归寄存器，后四字归 ADC；期待 NULL 时，第一字归 STATUS。即使都有六个字，也不共享一个无类型的 channel[4] 接口。",
        "模型中的 previous、epoch、事务完整性和独立数据有效性证据都是主机或测试预言机输入，不是 ADC 自动携带的序号。模型不会凭 CRC 自己推断一条丢失的命令，也不会自动发现一份被错误标成可信的台账。上层仍需单独处理 STATUS 各状态位、配置一致性、样本新鲜度与缺测。",
        "前帧未知、事务是否完成不明或字长变更时，模型拒绝给出 ADC 身份。恢复需重新证明命令链与数据边界；本页不以“再发一个 NULL”作为通用恢复处方。输入 CRC 出错、WREG 改配置、SPI timeout、复位和半帧均在此模型之外。"
      ]
    },
    {
      "label":"05 / A RESPONSE IS NOT A CONVERSION",
      "title":"回到普通帧结构，也不等于恢复了连续采样",
      "paragraphs":[
        "本站建议将寄存器事务显式留在通信记录里，不把它压缩成 ADC 序列中的四个假样本。正常帧重新出现后，再用独立的就绪、配置和有效性证据决定是否能进入测量窗口；不能只凭事务 k+2 的位置，声称恰好漏了一个转换，或已经恢复等间隔数据。",
        "ADS131M04 是四路同时采样架构，SPI 逐字传输不等于四路顺序转换。本例不计算采样孔径、数字滤波群延迟或连续输出速率；它与已有“同时采样之后的时间戳”案例互补。144 位只说明本例两种帧的线长，不是采样周期；没有 SCLK、片选间隔和服务延迟就不换算传输时间。",
        "稳态类型判断也不是启动验收。上电、重新同步、模拟输入与参考建立、数字滤波建立，以及转换到总线读取的预算，应各自核对具体文档与电路。本文没有把总线就绪当模拟测量有效，没有给出未核实的等待常数或 MCU 触发 / DMA 映射。"
      ],
      "sourceIds":["ds"]
    },
    {
      "label":"06 / BENCH ACCEPTANCE",
      "title":"待执行的台架验收清单",
      "paragraphs":["以下为本站建议，尚未执行。仅用于电路已审查、安全隔离且额定值匹配的低压台架；接线变更前断电。没有固件或实物复现，不用于危险电压测量。"],
      "bullets":[
        "冻结具体器件、板卡、固件、字长、CRC 类型、输入 CRC 设置、实际时钟和通道配置；保留 CS、SCLK、DIN、DOUT 与 DRDY 的原始记录，不只保存驱动返回的四个整数。",
        "分别捕获 NULL、单寄存器 RREG、四寄存器 RREG 的前一帧与后一帧；逐字核对命令、确认、数量、填充位和 CRC 覆盖范围，确认多寄存器响应从未进入 ADC 数据集。",
        "在安全可控的测试中覆盖不完整事务、CRC 不匹配、前帧记录丢失和重新初始化；记录拒收原因，验证未知状态不会靠固定长度、重试次数或数值合理性被静默放行。",
        "寄存器检查前后另验采样连续性、启动建立、最坏服务期限与配置身份；保留缺测边界，不用软件事务计数代替器件转换计数，也不由本页合成结果推断板卡可靠性。"
      ]
    },
    {
      "label":"07 / TRANSFER THE CHECK",
      "title":"练习：同样的字节，先回答“它是什么”",
      "paragraphs":[
        "练习一：让 k+1 的前帧描述符丢失，但保留同一份完整、CRC 正确的寄存器响应。严格模型应报告未知，而不是根据当前发送 NULL 就交付四通道样本。再将期待地址改成 0Eh，说明为什么合法 CRC 也不能替代确认字与请求的匹配。",
        "练习二：改为只读 09h，一个寄存器响应字之后仍有四路 ADC 字。对照多寄存器读取，解释为什么“只要上帧是 RREG 就丢弃整帧”和“每帧都取中间四字”都过于粗糙；即使类型正确，数据有效性仍是下一道验收。",
        "资料版权归 TI；这里只链接官方文档，提供原创序列、整数与 CRC 多项式模型，不转载厂商代码、图表或数据集。未下载、编译、执行或烧录候选项目代码，未操作硬件，没有本站或独立第三方实物复现。新材料保持待学习，旧案例、课程、导航、设计和手动进度不变。"
      ]
    }
  ]
});
window.SensorCaseOverviews["ti-ads131m04-response-identity"] = {
  "problem":"一帧长度正确、CRC 也通过，里面仍可能是寄存器而非传感器数据；按当前命令解析还会错一帧。",
  "method":"按前一帧命令核对响应类型、确认字和字长，再分别交付配置结果与采样数据，未知事务不猜。",
  "boundary":"依据 ADS131M04 官方手册与原创字节模型，尚未板测；仅固定字长的已知命令链，不是完整驱动或恢复方案。",
  "takeaway":"CRC 验证收到的字节，不替你证明字节的类型、样本来源或时间连续性。"
};

// Original ADCC event-admission case; prior twenty-four cases retained unchanged.
window.SensorCases.push({
  "id": "adi-adcc-event-collision",
  "subtitle": "ADSP-CM408F · 事件竞争 / 时钟单位 / 双 ADC 配对",
  "question": "一个周期安排三路采样，怎样区分事件被丢弃、排队延迟和真正同时采样？",
  "timingRelated": true,
  "maker": "ADI",
  "title": "FIFO 还有空位，三次采样为什么仍会少两次？",
  "summary": "ADSP-CM408F：把事件匹配、排队、实际采样和帧交付分开验收。",
  "published": "2013-09",
  "revision": "AN-1267 Rev. A（2014-09）与 ADSP-CM40x HRM Rev. 0.3（2015-11）",
  "verified": "2026-11-09",
  "evidence": "厂商应用笔记与硬件手册 + 本站原创离散事件反例；未运行厂商代码或实测硬件",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "conditions": "文档对象限定 ADSP-CM408F / ADSP-CM40x ADCC，版本固定为所列历史文档。两片内部 ADC、24 个可配置事件、两个 ADCC 定时器。本站只验证同接口同拍竞争与整数时间单位，不模拟完整三阶段流水线、TRU、模拟建立、DMA 或中断。未锁定板卡、工具链、芯片修订和当前勘误，不给出可直接烧录的触发接线或寄存器初始化。",
  "sources": [
    {
      "id": "an",
      "label": "ADI AN-1267 Rev. A · pp.6–9：事件、三阶段时序与预触发",
      "url": "https://www.analog.com/media/en/technical-documentation/app-notes/an-1267.pdf",
      "date": "初版2013-09；Rev. A 2014-09。以PDF修订历史为准，核验2026-11-09。"
    },
    {
      "id": "hrm",
      "label": "ADI ADSP-CM40x HRM Rev. 0.3 · §§26-16–19、26-26–29、26-32–37",
      "url": "https://www.analog.com/media/en/dsp-documentation/processor-manuals/ADSP-CM40x-hrm.pdf",
      "date": "Revision 0.3，2015-11，Part Number 82-100120-01。历史手册，不是当前芯片勘误认证。"
    }
  ],
  "blocks": [
    {
      "label": "01 / MATCH BEFORE QUEUE",
      "title": "先看入口能接几件事，再看队列能装几件事",
      "paragraphs": [
        "三个输入需要在一周期内读完，可以安排三个不同时间的事件；给同一 ADC 的三个事件写同一个时间，并不会让它们变成同时采样。HRM §§26-32–33 将条件写得更具体：同一 ADCC 定时器、相同 TIME、同一 ADC 接口的多个普通事件发生冲突时，只转发最高优先级事件，其余漏掉；即使 pending FIFO 仍有空间也不能补救。§26-18 的概述应结合这组具体条件阅读，不能扩大为所有同拍事件。",
        "同一定时器内，事件编号越小优先级越高。若两个普通事件分别属于 TMR0、TMR1 且同拍送往同一 ADC，手册明确先转发 TMR0，再转发 TMR1；后者在 FIFO 有空位时可以排队，不能一概判为丢失。转发后遇 ADC 忙可进入该接口的 8 深 FIFO，并置 ECOL；FIFO 已满则置 EMISS。已排队事件按顺序处理，不再按事件 ID 重排。"
      ],
      "sourceIds": [
        "hrm"
      ]
    },
    {
      "label": "02 / THREE EVENTS",
      "title": "一个简单反例：队列是空的，仍只收到一个事件",
      "formula": "合成输入：TMR0 → ADC0；事件 ID = 0、1、2\n相同匹配拍：TIME = 1600、1600、1600\n入口仲裁：0 获胜；1、2 漏掉；FIFO 空间不能救回它们\n改为三个不同拍：1600、1601、1602，只消除了同拍入口冲突",
      "paragraphs": [
        "本站原创模型把这一条入口规则单独拎出来测试：先按 ADC 接口、定时器与匹配拍分组，每组按事件 ID 选择胜者；不同定时器的胜者按 TMR0、TMR1 顺序转发，再接受忙状态与队列容量检查。它没有实现真实 ADC 的服务时间或流水线。用“把所有同拍事件都排进空 FIFO”的错误模型对照，能直接看到漏检。",
        "不同拍的三个事件仍可能排队，实际采样会晚于设定事件时间；若通道切换建立不足，拿到三个数字也不代表测量有效。本文的 1 SYSCLK 间隔仅用于逻辑反例，绝不是建议的模拟采样间隔、最大吞吐率或不丢样配置。"
      ],
      "sourceIds": [
        "hrm"
      ]
    },
    {
      "label": "03 / TWO CLOCKS",
      "title": "事件时间与 ADC 串行时钟，不能用同一把尺",
      "formula": "采用手册时间定义的教学换算：SYSCLK = 80 MHz → 12.5 ns/tick\nTIME = 1600 → 匹配偏移 20 μs\nACLK = 40 MHz → 25 ns/tick；误用它会算成 40 μs\n目标匹配20 / 50 / 80 μs → 1600 / 4000 / 6400 SYSCLK ticks",
      "paragraphs": [
        "HRM §§26-16–18 明确内部定时器按 SYSCLK 计数，事件 TIME 也是系统时钟单位；片选宽度、NCK、TCSCK、TCKCS 与 TCSCS 则按 ADC 时钟计。AN-1267 p.7 图8附近却把事件时间写成 ACLK 单位，两份官方材料存在文字差异。本站按更晚 HRM 做这组算术，并保留冲突，不声称已经获得厂商勘误确认或在芯片上验证。",
        "这组三相位是原创安排，不是某个产品的完整配置。要落实到板上，仍需查实际触发主从映射、时钟树、输入通道与模拟建立，先测到匹配和实际采样的关系；不要从本例推断 STM32 或其他系列的 ITR/TRGO 路由。"
      ],
      "sourceIds": [
        "hrm",
        "an"
      ]
    },
    {
      "label": "04 / SAMPLING AFTER CONTROL",
      "title": "450 ns 是哪一段，1350 ns 又是哪一段？",
      "formula": "AN-1267 示例参数：ACLK=40 MHz，TCSCK=1，NCK=8，TCKCS=0，TCSCS=9\n一个阶段周期：(1+8+0+9) / 40 MHz = 450 ns\n三阶段合计：3 × 450 ns = 1350 ns\n图示再加平均 DMA 50 ns 与 IRQ 200 ns → 1600 ns",
      "paragraphs": [
        "控制字先选择通道，随后采样/转换，最后读回数据。AN-1267 图10分别标出采样偏移450 ns、转换完成1350 ns、应用数据可用1600 ns；其表2却把 tCONV_ADC 列成450 ns。这里按图与三阶段公式区分含义，明确保留表格歧义，不把450 ns写成完整转换周期。",
        "HRM §§26-35–36另说明：空闲 ADC 从事件匹配到控制阶段片选断言有4–5 SYSCLK周期延迟；在80 MHz下为50–62.5 ns。DLYCNT更新于控制阶段起点，并非采样孔径时刻。忙状态、配对等待和TRU同步还会增加延迟。因此1600 ns图示不是端到端最坏期限，也不能直接当成测量时间戳。",
        "AN-1267建议用上一周期的PWM同步启动GP定时器，把下一次触发提前，以补偿固定偏移。必须给上一帧所有事件留足结束窗口，并验启动首帧与跨周期归属。本文不提供未核实的预触发寄存器方案；单纯减去450 ns也无法消除排队或不确定的同步延迟。"
      ],
      "sourceIds": [
        "an",
        "hrm"
      ]
    },
    {
      "label": "05 / PAIR AND FRAME",
      "title": "两路可以配对，第三路仍要安排自己的时刻",
      "paragraphs": [
        "HRM §§26-27–29要求同步对来自不同 ADC 接口、同一 ADCC 定时器、相同事件时间，并满足 SIMSAMP、共享片选等配置约束。它们会等待两个接口都准备好；一侧已有排队工作会拖后整对。相同 TIME 本身不保证实际同时，配对也没有抢占此前普通事件的特权。",
        "只有两个 ADC，三个物理输入不能凭三个事件号实现三路同一瞬间采样。可以研究“两路同步对 + 一路后续”的分时方案，但第三路的时间差、源阻抗和建立预算必须显式记录。本文没有给出配对位域的完整驱动或实际通道映射。",
        "DMA模式下，手册的帧结束还等待相关数据写入内存并收到响应。FISTAT帧完成状态需要确认清除，否则下一触发会被忽略并报触发溢出。事件匹配、采样、数据接收、DMA完成与允许下一帧应分别验收；未完成帧不能按预期长度补齐成一帧。"
      ],
      "sourceIds": [
        "hrm"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅适用于电路已审查、低压且额定值匹配的受控台架，不操作电机功率级或危险电压。"
      ],
      "bullets": [
        "冻结具体芯片修订、板卡、手册/勘误、实际SYSCLK/ACLK和触发映射；分别记录TIME、事件ID、所属定时器、ADC接口及通道，保留原始时序证据。",
        "分别验证同接口同拍、不同拍、FIFO积压及双ADC同步对；对照ECOL、EMISS、DLYCNT和真实采样时刻，不用“最终拿到一个值”代替期限验收。",
        "用两个已知低压输入和可控通道跳变检查模拟建立、采样偏移及配对等待；核对第三路采样差异，检查错误时不会交付旧值或伪造缺失样本。",
        "验证上一周期预触发的首帧、稳定帧、负载变化和异常停止；记录DMA完成、帧状态确认和下一触发之间的最坏余量。未经台架证据不宣称时序配置达标。"
      ]
    },
    {
      "label": "07 / TRANSFER THE CHECK",
      "title": "练习：先列事件清单，再画采样时间轴",
      "paragraphs": [
        "练习一：三个事件放在同一定时器、同一ADC、同一TIME，FIFO为空时预计哪个ID胜出？把其中一个移到TMR1但保持同拍，又会怎样？将TIME分开后，还缺哪些证据才能证明三路都按时采样？",
        "练习二：在80 MHz系统时钟下，分别计算1600 ticks和4–5 ticks的时间；再解释为什么不能把DLYCNT当作ADC结果的采样时间。对照上一页的FIFO容量与本页入口竞争，写出“容量足够仍可漏事件”的反例。",
        "资料版权归Analog Devices；本站只链接原始文档，提供原创解释、整数算术和受限仲裁模型，不转载图表或厂商示例代码。未运行候选固件、开发工具或硬件；没有本站或独立第三方实物复现。当前器件勘误、完整TRU映射、模拟输入预算和真实最坏延迟仍待项目核验。新材料保持待学习，不改变手动进度。"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-adcc-event-collision"] = {
  "problem": "同一定时器的三个采样事件送往同一ADC且TIME相同，即使FIFO还空着，也可能只处理一个；队列深度无法替代入口仲裁检查。",
  "method": "分开核对事件匹配、FIFO排队、双ADC配对、实际采样和帧交付，再按各自时钟换算时间。",
  "boundary": "历史ADI手册与原创受限模型，未板测；官方事件时间单位及表格存在差异，没有给出可烧录配置。",
  "takeaway": "先证明每个事件被接收，再证明它何时采样，最后证明整帧已交付，三步各要自己的证据。"
};

// Original Q43 flash-write budget case; all twenty-five prior cases retained unchanged.
window.SensorCases.push({
  "id": "microchip-q43-flash-sampling-budget",
  "maker": "Microchip",
  "title": "DMA 已经接上，写 Flash 为什么还要挑时机？",
  "subtitle": "PIC18F57Q43 · 非易失写入 / 最坏时间 / 样本打包",
  "question": "连续采样时，怎样同时检查一次写入的阻塞时间和一整块数据的保存期限？",
  "summary": "把典型写入时间、最大写入时间、每样本空隙和缓冲区复用分开计算。",
  "timingRelated": true,
  "published": "2020-07",
  "revision": "AN3548 Rev. B（2020-10）；DS80000870K §2.1；Q43 在线 NVM 章节 en-US-22",
  "verified": "2026-11-10",
  "evidence": "厂商应用笔记与存储器规格 + 本站原创期限算术；未执行候选固件或硬件",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "对象限定 AN3548 的 PIC18F57Q43 Curiosity Nano（DM164150）内部 PFM 录音路径；文档版本如上。原系统还用 AC164162 底板、Mic Click 与自制放大器，外部 Flash 2 Click 是另一存储路径。本例只讨论 10 kHz、8 位样本、256 字节块与 16 位 PFM 字，不提供固件、接线或寄存器初始化。未锁定实际芯片修订、工具链及板级最坏延迟；没有实物复现。",
  "sources": [
    {
      "id": "an",
      "label": "Microchip AN3548 §3.3 · 内部 PFM 写入调度",
      "url": "https://onlinedocs.microchip.com/oxy/GUID-324A966D-1464-4B35-A7D1-DCAE052AC22C-en-US-5/GUID-7E6A9B14-68F0-412C-B5D3-2B59D18B4CBA.html",
      "date": "Rev. B：2020-10；在线章节核验 2026-11-10。完整 AN3548 PDF 本次读取受大小限制，未完整审阅。"
    },
    {
      "id": "adc",
      "label": "Microchip AN3548 §3.1 · ADC 到双缓冲",
      "url": "https://onlinedocs.microchip.com/oxy/GUID-324A966D-1464-4B35-A7D1-DCAE052AC22C-en-US-5/GUID-E735097F-2D02-4981-842F-449C56DE256D.html",
      "date": "AN3548 Rev. B；只存 ADRESH 的 8 位结果；核验 2026-11-10。"
    },
    {
      "id": "history",
      "label": "Microchip AN3548 §10 · 文档修订历史",
      "url": "https://onlinedocs.microchip.com/oxy/GUID-324A966D-1464-4B35-A7D1-DCAE052AC22C-en-US-5/GUID-C7F8D59F-0E81-4E0B-B352-5882B8E7B3F7.html",
      "date": "A：2020-07；B：2020-10。网页版权年份不当作首发日期。"
    },
    {
      "id": "errata",
      "label": "Microchip DS80000870K · §2.1 / Table 2-1 存储器规格",
      "url": "https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/Errata/PIC18F27-47-57Q43-Silicon-Errata-and-Datasheet-Clarifications-80000870K.pdf",
      "date": "固定采用 Rev. K，PDF 页脚 ©2019–2022；核验 2026-11-10。非当前所有掩膜适用性认证。"
    },
    {
      "id": "nvm",
      "label": "Microchip PIC18F27/47/57Q43 §10 · NVM 单位",
      "url": "https://onlinedocs.microchip.com/oxy/GUID-61202E6F-BC03-4D81-AAB9-269E87F9B49C-en-US-22/GUID-9D492915-FF1F-4035-BDA9-4E1F38D30104.html",
      "date": "在线文档标识 en-US-22；16 位字、128 字页；核验 2026-11-10。"
    },
    {
      "id": "word",
      "label": "Microchip PIC18F27/47/57Q43 §10.3.5 · Word Write",
      "url": "https://onlinedocs.microchip.com/oxy/GUID-61202E6F-BC03-4D81-AAB9-269E87F9B49C-en-US-22/GUID-988297AD-EB7E-481E-9FD5-2F4AED461F77.html",
      "date": "在线文档标识 en-US-22；预擦除、NVM 完成与中断边界；核验 2026-11-10。"
    },
    {
      "id": "repo",
      "label": "Microchip 官方项目首页 · 仅用于版本边界核对",
      "url": "https://github.com/microchip-pic-avr-examples/pic18f57q43-audio-record-playback",
      "date": "首页核验 2026-11-10；README 与项目目录型号文字不同，未固定代码提交、未核验代码许可证。"
    }
  ],
  "blocks": [
    {
      "label": "01 / STORAGE IS A REAL-TIME CLIENT",
      "title": "先搬到 RAM，不等于已经写进 Flash",
      "paragraphs": [
        "AN3548 的采样 DMA 把 ADC 结果送入相邻的 ping / pong 缓冲；DMA5 再把完整的 256 字节块搬到 NVM 缓冲 RAM。真正写入内部 PFM 的工作仍交给 NVM 控制器。应用笔记选择逐字写，在采样定时器中断安排写入，并要求 ADC 已完成采样和保存后再进行。",
        "文档明确描述 CPU 写入停顿和对采样率的影响，但这不等于证明 ADC 转换电路或所有 DMA 通道都会一起停住。本站未核验这些单元在每种 NVM 操作、仲裁与芯片修订下的行为，不以“ADC 全冻结”解释丢样，也不以“DMA 独立”承诺采集不受影响。这里审查的是写入窗口的期限合同。"
      ],
      "sourceIds": [
        "an",
        "adc"
      ]
    },
    {
      "label": "02 / TYPICAL IS NOT A DEADLINE",
      "title": "50 μs 是典型值，预算不能只留另外一半",
      "formula": "采样周期 T = 1 / 10 kHz = 100 μs\nAN3548：字写约 50 μs（典型）\nDS80000870K MEM37：字写最大 75 μs\n100 − 75 = 25 μs：尚未扣除采集、搬运、软件与余量\nMEM35 页写最大 10 ms；MEM36 页擦除最大 11 ms",
      "paragraphs": [
        "应用笔记用约 50 μs 说明逐字调度思路；固定版本勘误的 Table 2-1 在 Max 栏列出 75 μs，而非把它列为典型值。这里按该规格的标准工作条件计算。不同电压、温度、芯片修订及后续文档仍需项目重新核对，不能把一次常温测量当成最坏时间。",
        "10 ms 和 11 ms 分别相当于 100、110 个 100 μs 周期。这只是时间长度的比值，不是实测丢样数量，也不能由此断言有 100 或 110 次 ADC 转换被阻止。更大的 RAM 块不会缩短一次不可抢占的 Flash 操作。"
      ],
      "sourceIds": [
        "an",
        "errata"
      ]
    },
    {
      "label": "03 / TWO BYTES PER WORD",
      "title": "8 位样本与 16 位字，要先统一单位",
      "formula": "1 样本 = 1 字节；1 PFM 字 = 2 字节\n256 样本 / 块 = 256 字节 = 128 个 PFM 字\n块形成时间：256 × 100 μs = 25.6 ms\n假设每个周期可写一字：128 个周期预算 = 12.8 ms\n128 × 75 μs = 9.6 ms：纯写入时间之和，不是整块端到端时间",
      "paragraphs": [
        "原应用将 12 位 ADC 结果左对齐，只搬 ADRESH 中的高 8 位，因为播放 DAC 也是 8 位。不能把它说成无损 12 位采集。本页为了验证单位，原创约定相邻两样本打成一字：低字节 s[2k]、高字节 s[2k+1]；例如 0x12、0xA5 合成 0xA512，读回再按同一约定拆开。这不是已核验的厂商源码字节序。",
        "128 个可用写入槽足以装下一个块的 128 个字，是在每槽都按时可用、没有重试且块交接另有预算的假设下。12.8 ms 不是测得的完成延迟，更不能替代单次写入能否落在安全空隙的证明。奇数字节的末块需要明确有效长度与填充规则；本页模型直接拒绝，不悄悄补成有效样本。"
      ],
      "sourceIds": [
        "adc",
        "nvm"
      ]
    },
    {
      "label": "04 / WORST CASE CHANGES THE ANSWER",
      "title": "一个原创反例：整块来得及，单次却没有余量",
      "formula": "条件性单周期余量 M = T − A − H − W − G\nT=100 μs；A=12 μs；H=8 μs；G=5 μs（均为教学假设）\n按典型 W=50 μs：M=25 μs\n按最大 W=75 μs：M=0 μs → 不通过本文严格正余量条件\n若 A=8 μs、H=6 μs：M=6 μs（仍仅为条件性算术）",
      "paragraphs": [
        "A 表示从周期起点到样本已采集且已保存的最坏时间，H 为写入前后额外服务时间的总预算，G 是预留保护时间。三者不能重复计数；H 必须包含该路径需要的中断延迟、控制、完成确认及必要校验。本页数值都不是 PIC18F57Q43 的实测开销或推荐参数。",
        "原创判据要求预擦除、样本保存已确认、单周期 M>0，并且块写入槽数足够且块截止期另有正余量。边界等号也不放行。即使256周期平均吞吐量看起来充足，75 μs 最坏字写仍能让本例的每槽审查失败。减少写入频率可以降低平均负荷，却不会缩短一次字写；延期也会吃掉块截止期。模型不预测 ADC、DMA 或 NVM 的真实仲裁。"
      ]
    },
    {
      "label": "05 / ERASURE IS NOT FREE",
      "title": "把预擦除、完整性和寿命留在合同里",
      "paragraphs": [
        "手册的 Word Write 面向预擦除位置；已有内容不能当成可任意覆盖的 RAM。当前在线步骤还要求在写入完成前保持中断禁用。本文没有把 11 ms 擦除藏进 75 μs 字写，也不提供采集中擦页的通用恢复方法。应把擦除准备、地址边界、写错误检查、读回校验以及断电后的有效长度分别设计与验证。",
        "固定版本勘误把 Flash 最低耐久度列为 1k 次，在表列温度条件 −40°C 至 +85°C 下，一次循环按一轮行擦除加一次自定时写定义。它不是“每个音频样本可永久覆盖 1000 次”的寿命保证；具体日志布局、反复编程限制和掉电策略仍待设计。本文不计算产品寿命，也不把保存在 RAM 等同于持久化成功。"
      ],
      "sourceIds": [
        "word",
        "errata"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅用于已审查、安全隔离、额定值匹配的低压台架；没有固件或实物复现，不用于危险电压测量。"
      ],
      "bullets": [
        "冻结芯片修订、板卡、供电与温度范围、文档和实际采样时钟；确认内部 PFM 路径，而非误把外部 SPI Flash 的行为套入同一预算。",
        "同步观察采样触发、结果保存、NVM 操作起止和缓冲复用；在负载与边界条件变化时量到 A、H 与字写持续时间，分别证明单槽和整块期限，不由 DMA 完成回调代替实际采样时间。",
        "用带位置身份的已知低压输入或原创测试序列核对字节打包、块交接、尾块有效长度和读回；覆盖延期、写错误、复位与掉电，不静默补值或把未保存块标为成功。",
        "把擦除移到明确授权的非采集阶段后另验启动首块；核对存储地址不覆盖程序、配置或元数据。记录耐久度假设与掉电有效性，不凭本页模型声称硬件可靠性。"
      ]
    },
    {
      "label": "07 / TRANSFER THE CHECK",
      "title": "练习：把“写得快”改成两个可检验的条件",
      "paragraphs": [
        "练习一：保持 W=75 μs、A=12 μs、H=8 μs、G=5 μs，把采样周期从100 μs改成125 μs，重算单槽余量及256样本的块形成时间。再把H增加到30 μs，说明为什么整块平均吞吐量不能替代瞬时期限。",
        "练习二：256个8位样本需要多少次16位写？如果128个写入槽中有一个因证据不足被跳过，能否按128周期窗口宣布整块已保存？把“采到了”“RAM中完整”“Flash写完”“读回匹配”列成不同证据，不凭预期长度推断成功。",
        "资料版权归Microchip。这里只链接文档并提供原创说明、打包与预算算术，不转载图表或厂商代码。AN3548完整PDF本次受读取大小限制，正文采用可读官方章节；官方项目README写57Q43，而当前目录名含56Q43。项目目录未能读取，代码提交、实际目标和许可证均未核验，不能仅凭公开仓库称为开源或可复现。未下载、编译、执行或烧录候选代码，未操作硬件；新材料保持待学习。"
      ],
      "sourceIds": [
        "history",
        "repo"
      ]
    }
  ]
});
window.SensorCaseOverviews["microchip-q43-flash-sampling-budget"] = {
  "problem": "连续采样同时写内部Flash，缓冲区够大、DMA已经搬完，也不代表下一次采样前还有足够时间。",
  "method": "先统一样本、字节和PFM字的单位，再分别核对最大字写时间、每周期空隙与整块保存期限。",
  "boundary": "基于Microchip文档与原创算术，未板测；不假设ADC或所有DMA停顿，源码目标与许可证尚未核验。",
  "takeaway": "平均吞吐量和一次操作的最坏阻塞是两道题，典型写入时间不能替代期限保证。"
};

// Original H503 injected-stop identity case; all twenty-six prior cases retained unchanged.
window.SensorCases.push({
  "id": "st-h503-injected-stop-identity",
  "maker": "ST",
  "title": "停下 ADC 后，三个通道的读数还对得上吗？",
  "subtitle": "STM32H503 · 注入序列 / 停止边界 / 数据身份",
  "question": "停止多通道注入采样时，怎样避免把寄存器里的值认成错误通道？",
  "summary": "把整组完成、停止请求和通道身份分开检查，用已知输入验证停止边界。",
  "timingRelated": true,
  "published": "2026-04-03",
  "publicationLabel": "所读版本发布",
  "revision": "ES0561 Rev. 6（2026-04-03）§2.3.4；表2与表3核对硅版本",
  "verified": "2026-11-11",
  "evidence": "厂商勘误 + 本站原创事件与身份验收模型；未做硬件复现",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "限定 STM32H503CB/EB/KB/RB 注入转换停止边界；版本依据 ES0561 Rev.6。A、Z、Y 修订的 REV_ID 分别为 0x1000、0x1001、0x1002，表3均列此限制适用。本页没有选择板卡、引脚、触发映射、DMA模式、软件库或具体时钟树，不是完整初始化配置。使用前仍需按实际芯片核对 RM0492、数据手册与最新勘误。",
  "sources": [
    {
      "id": "errata",
      "label": "ST ES0561 Rev.6 · §2.3.4 / 表2与表3",
      "url": "https://www.st.com/resource/en/errata_sheet/es0561-stm32h503cbebkbrb-device-errata-stmicroelectronics.pdf",
      "date": "所读版本2026-04-03；初版2023-03-02；未核实该条勘误首次出现日期。核验2026-11-11。"
    }
  ],
  "blocks": [
    {
      "label": "01 / KNOW WHICH CHANNEL",
      "title": "值看起来正常，也要知道它属于谁",
      "paragraphs": [
        "教学设想：三路低压输入分别代表A、B、C，平时依次记入一组记录。读数都在正常范围，只能说明没有明显越界；如果B的值被贴上A的标签，后续校准和判断仍会出错。",
        "这里检查“通道—结果”的对应关系。它与前面DMA缓冲是否溢出、三ADC是否同时采样是不同问题；本例也没有把单ADC顺序转换写成三路同时采样。"
      ]
    },
    {
      "label": "02 / THE DOCUMENTED WINDOW",
      "title": "一个很窄的停止窗口，可能改变结果位置",
      "paragraphs": [
        "ST说明：AHB与分频后ADC时钟之比大于10，且JADSTP停止命令恰逢注入数据就绪时，结果可能写入JDR1，原本应落在JDR2、JDR3或JDR4。厂商给出的措施是在设置JADSTP前检查JEOS。",
        "这里“可能”保留原意。不能凭软件延迟推算碰撞概率，也不能认为没有观察到错误就排除了风险。"
      ],
      "formula": "风险时钟条件：f_AHB / f_ADC > 10\nf_ADC：经过预分频后的ADC时钟\nJADSTP：请求停止注入转换\nJEOS：整组注入转换完成标志\nJDR1…JDR4：注入转换结果寄存器",
      "sourceIds": [
        "errata"
      ]
    },
    {
      "label": "03 / ONE GROUP AT A TIME",
      "title": "把结束一组与结束一次分清楚",
      "paragraphs": [
        "原创读图顺序：A得到结果 → B得到结果 → C得到结果 → 整组完成 → 再进入停止检查。中间某次有结果，不代表这一组全部到齐。",
        "不要把这条时间线当成可直接抄写的驱动。标志何时清除、如何阻止下一轮触发、停止后怎样确认静止，都要结合实际配置审查；本页没有证明“读到一次JEOS之后，任意延迟再停都安全”。"
      ],
      "formula": "教学组：A → B → C → 整组完成\n应用验收：组完整 + 身份匹配 + 停止边界证据\n任一证据缺失 → 暂不把该组作为有效测量"
    },
    {
      "label": "04 / AN ORIGINAL IDENTITY CHECK",
      "title": "用三个不同的标签，练习识别错位",
      "paragraphs": [
        "原创合成记录：预期A=100、B=200、C=300，单位仅为教学计数。正常组的标签和值一一对应。再人为构造“B的200出现在A位置”的故障输入，检查验收是否拒收，而不是根据数值大小重新排序。",
        "这些数字不是芯片测量，也不表示任何真实输入电压。测试只验证应用的拒收规则，不模拟硅内部电路、竞态概率或真实寄存器写入。实际台架的稳定输入需预先测量并留出误差容限。"
      ]
    },
    {
      "label": "05 / WAIT WITH A DEADLINE",
      "title": "等不到整组完成，要明确留下失败记录",
      "paragraphs": [
        "建议把“等待整组完成”“超时”“停止完成待确认”“本组有效”保留为不同状态。超时不应自动补齐数据，也不应直接把旧寄存器值拼成一组。",
        "原创模型用是否获得本组完整证据作为输入，再检查身份与期限。真实程序必须另证该证据属于当前组，尤其要防止沿用旧完成标志；模型不替代中断、时钟与触发配置验证。"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为本站建议，尚未执行。仅面向额定值匹配、安全隔离的低压台架，不提供连线或烧录操作。"
      ],
      "bullets": [
        "记录确切料号、硅版本与文档，确认AHB和分频后的ADC时钟；不能拿CPU主频或ADC上游时钟直接相除。",
        "给每路输入设置可区分、稳定且已独立测量的低压值，核对通道顺序、结果位置与允许误差；不要只检查数组长度。",
        "在实际触发策略下记录本组完成、停止请求和静止确认，覆盖组中停止请求、等待超时与重复启动；测量工具自身的扰动也需记录。",
        "异常组保留原始标签、时间与错误状态并作废，不排序修复、不拿旧值补齐。恢复策略单独审查；未完成台架验证前保持待学习。"
      ]
    },
    {
      "label": "07 / TRANSFER THE CHECK",
      "title": "练习：哪一步证据还不够？",
      "paragraphs": [
        "教学时钟例：AHB=120 MHz，ADC=12 MHz，比值为10；改为ADC=10 MHz，比值为12。前者不满足本文勘误的严格大于条件，后者满足；这不表示前者所有采样行为都安全，也不表示后者必然每次出错。",
        "练习：三项数据都收到但B、C标签对调，能否接受？只看到一次完成回调却没有本组身份依据，能否宣布测量有效？说明缺少什么证据，再设计验收。",
        "资料版权归ST。本站仅提供原创说明与合成事件检查，不转载厂商图表或代码；公开勘误不等于固件开源许可。未下载或执行候选工程、未操作硬件。本例是成熟器件限制的学习材料，不作为新突破或本站实测。"
      ]
    }
  ]
});
window.SensorCaseOverviews["st-h503-injected-stop-identity"] = {
  "problem": "多通道读数看似正常，停止注入转换时仍可能把结果认成错误通道。",
  "method": "核对精确芯片与时钟条件，再用整组完成证据、通道标签和停止边界逐项验收。",
  "boundary": "依据ST勘误与原创合成记录，未做实物复现，也未提供可直接部署的驱动配置。",
  "takeaway": "数据的数值范围、通道身份和整组完成状态都要有证据，不能互相替代。"
};

// Original AD7606C readout-deadline case; all twenty-seven prior cases retained unchanged.
window.SensorCases.push({
  "id": "adi-ad7606c-readout-deadline",
  "maker": "ADI",
  "title": "同时采到的八路数据，能在下一次更新前读完吗？",
  "subtitle": "AD7606C-18 · 同时采样 / 串行搬运 / 结果代次",
  "question": "八路同时采样，为什么还要给读数安排截止时间？",
  "summary": "将采样时刻、结果更新和串行传输分开，避免读错一轮或跨过覆盖边界。",
  "timingRelated": true,
  "published": "2025-12-11",
  "publicationLabel": "所读版本发布",
  "revision": "AD7606C-18 Rev. B（2025-12-11），表3、表5、Digital Interface与Reading During Conversion",
  "verified": "2026-11-14",
  "evidence": "厂商数据手册 + 本站原创传输期限模型；未做硬件复现",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "版本限定 AD7606C-18 Rev. B。教学预算采用无过采样、无状态附加字、无CRC的八通道完整数据帧。20 MHz仅为计算假设，须另核VDRIVE、负载、主机建立保持时间和CS/SCLK波形；未选择板卡、MCU、DMA配置或触发连线，不能直接作为驱动配置。",
  "sources": [
    {
      "id": "datasheet",
      "label": "ADI AD7606C-18 Rev. B · 表3/5、图101与串行接口",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/ad7606c-18.pdf",
      "date": "所读版本2025-12-11；核验2026-11-14。"
    },
    {
      "id": "product",
      "label": "ADI 官方产品页 · 数据手册版本日期",
      "url": "https://www.analog.com/en/products/ad7606c-18.html",
      "date": "官网列Rev.B日期2025-12-11；核验2026-11-14。"
    }
  ],
  "blocks": [
    {
      "label": "01 / READOUT",
      "title": "先拍同一张照片，再把照片搬走",
      "paragraphs": [
        "同时采样解决各通道观察时刻的一致性。串行接口解决结果如何送到主机。即使只关心其中三路，也应分别记录采样时间、通道身份和帧编号；不能用接收完成时刻冒充采样时刻。",
        "本例讨论八路完整帧的传输，不宣称仅读三路也必须传完八路。部分读取的通道顺序和帧终止规则需另查手册。"
      ]
    },
    {
      "label": "02 / READOUT",
      "title": "BUSY下降沿会换上新一轮结果",
      "paragraphs": [
        "BUSY高表示转换正在进行。此时读取的是此前已完成的结果，而非正在转换的那一轮。手册允许读取从BUSY低开始、延续进下一次转换，但要求在下一次BUSY下降更新前结束。"
      ],
      "formula": "转换第 n 轮期间 → 可读已完成的第 n−1 轮\n第 n 轮 BUSY下降 → 输出寄存器更新为第 n 轮\n读取结束 → 留出至少25 ns → 下一次BUSY下降",
      "sourceIds": [
        "datasheet"
      ]
    },
    {
      "label": "03 / READOUT",
      "title": "先算位数，再留系统余量",
      "paragraphs": [
        "八通道、每通道18位、单DOUT输出的完整帧需要144个时钟。软件模式四DOUT并行输出可用36个时钟传完同样八路；主机必须能同时接收这些数据线，普通单输入SPI不会自动获得四倍带宽。",
        "这里仅算数据位占用。CS间隔、启动延迟、总线争用、DMA搬运、软件处理及可能启用的附加位，都要再计入。20 MHz不是板级可用性证明。"
      ],
      "formula": "完整帧：8 × 18 = 144 位\n假设SCLK = 20 MHz，即每位50 ns\n单DOUT位预算：144 × 50 ns = 7.2 µs\n四DOUT位预算：36 × 50 ns = 1.8 µs",
      "sourceIds": [
        "datasheet"
      ]
    },
    {
      "label": "04 / READOUT",
      "title": "一条能手算的时间线",
      "paragraphs": [
        "原创合成事件：某轮结果在10 µs更新，下一轮在20 µs更新。假设实际末位输出时刻等于“开始时刻 + 7.2 µs”，并已把其他开销单独预留。12 µs开始，19.2 µs结束，还剩0.8 µs，其中至少0.025 µs不能占用。",
        "若拖到12.8 µs才开始，末位恰好落在20 µs更新点，应拒收。即使19.99 µs结束仍不满足25 ns要求。这个模型只检查已给定事件的期限，不模拟芯片、总线或实际中断抖动。"
      ],
      "formula": "允许的最晚末位：20 − 0.025 = 19.975 µs\n例一余量：20 − 19.2 − 0.025 = 0.775 µs\n例二：20 − 20 − 0.025 < 0 → 不合格"
    },
    {
      "label": "05 / READOUT",
      "title": "截止时间不能用最慢转换时间推算",
      "paragraphs": [
        "表3列出无过采样转换时间0.5～0.65 µs，以及读转换期间的25 ns保护间隔。安排读取期限时应防最早更新，不能以0.65 µs当作每次都有的空闲时间。",
        "实际预算需结合CONVST、BUSY边沿及表3定义审查。开启过采样会改变转换时间与测量含义，开启状态或CRC会改变帧长，不能继续照搬本例。"
      ],
      "sourceIds": [
        "datasheet"
      ]
    },
    {
      "label": "06 / READOUT",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为建议，尚未执行；只面向安全隔离、额定值匹配的低压台架。"
      ],
      "bullets": [
        "记录精确料号、版本、VDRIVE、串行模式和附加位配置，核对全部接口时序，保留原始波形。",
        "给每路设置可区分的已知输入，核对通道顺序与帧代次；同时记录CONVST、BUSY、CS和SCLK。",
        "覆盖最慢主机服务与总线竞争，测末位到下一BUSY下降的最小间隔；DMA回调时间不能替代引脚时序证据。",
        "故意延迟读取验证超时拒收与丢帧计数；不把不同代次的字拼成有效帧，不用上一帧补齐异常帧。"
      ]
    },
    {
      "label": "07 / READOUT",
      "title": "练习：拿到数据之后，还缺哪张标签？",
      "paragraphs": [
        "给每帧附上采样序号、采样时刻、接收状态与错误计数。练习：主机在第11轮转换期间读取，得到的正常完整结果应标第几轮？若末位距离下次更新只有20 ns，应该如何处理？答案：第10轮；期限不合格，保留异常记录而不作为有效测量。",
        "资料版权归ADI。本站采用原创说明和合成时间例，不复制厂商图表或代码；公开手册不等于开源许可。未运行候选工程、未做实物复现。这是成熟接口方法，不作为新突破。"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-ad7606c-readout-deadline"] = {
  "problem": "同时采样后的结果仍需串行搬运，延迟可能导致读错代次或跨过覆盖边界。",
  "method": "计算完整帧位预算，给末位安排截止时间，并核对通道与采样序号。",
  "boundary": "依据ADI手册与原创期限模型，未做板级实测或给出主机驱动。",
  "takeaway": "采样同步、传输带宽和结果身份，需要分别验收。"
};

// Original AD7960 quiet-window case; all twenty-eight prior cases retained unchanged.
window.SensorCases.push({
  "id": "adi-ad7960-mux-quiet-window",
  "maker": "ADI",
  "title": "已经开始转换，为什么换通道仍会弄坏当前结果？",
  "subtitle": "AD7960 · MUX 切换静区 / 建立时间 / 时序不确定性",
  "question": "下一通道建立得及，是否就能随时切换？",
  "summary": "分别检查当前转换的禁切窗口与下一次采样的建立余量。",
  "published": "2014-07",
  "revision": "AD7960 Rev. C（2014-03）；Analog Dialogue 48-07（2014-07）",
  "verified": "2026-11-15",
  "evidence": "厂商器件手册 + 厂商台架报告 + 本站原创区间模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "driver",
    "debug"
  ],
  "timingRelated": true,
  "conditions": "硬件为 AD7960、ADG774 和两路 ADA4899-1；资料版本见上。厂商报告使用 5 MSPS、差分满量程阶跃与 LVDS 主机接口，未给出可锁定的主机固件版本。本文不提供 MCU 接线、ITR/TRGO 映射或可直接烧录配置。",
  "sources": [
    {
      "id": "ds",
      "label": "AD7960 Rev. C · p.16 静区；p.5 时序；p.2 修订记录",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/AD7960.pdf",
      "date": "器件手册首发 2013-08；采用 Rev. C 2014-03；核验 2026-11-15。"
    },
    {
      "id": "bench",
      "label": "Analog Dialogue 48-07 · 多路采集系统 · pp.2–4",
      "url": "https://www.analog.com/media/en/analog-dialogue/volume-48/number-3/articles/demystifying-data-acquisition-systems.pdf",
      "date": "原始文章 2014-07；不是近期新突破；核验 2026-11-15。"
    }
  ],
  "blocks": [
    {
      "label": "01 / TWO CONSTRAINTS",
      "title": "先保护正在转换的值，再准备下一通道",
      "paragraphs": [
        "当前通道已被采样保持，只说明采样电容进入了转换阶段。外部切换造成的扰动能否忽略，还要看这颗 ADC 的规定。",
        "AD7960 手册要求：CNV 上升沿后 90～110 ns 内不要切换复用器输入，否则当前转换可能出现最高 15 LSB 的损坏。这个窗口属于 AD7960，不能推广到所有 SAR ADC。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "02 / VENDOR EVIDENCE",
      "title": "厂商演示用了明确的切换相位",
      "paragraphs": [
        "2014 年厂商台架报告使用 ADG774 和两路 ADA4899-1 驱动 AD7960，在每 16 次转换后切换一次差分满量程输入，切换点约在 CNV 上升沿后 10 ns。",
        "这证明的是指定信号链的测试。每 16 次切一次，与每次都轮换三通道的压力不同；本站未执行该实验，也未复制其图片或程序。"
      ],
      "sourceIds": [
        "bench"
      ]
    },
    {
      "label": "03 / INTERVALS",
      "title": "控制边沿要用一个范围表示",
      "formula": "假设实际切换时刻范围 = [标称时刻 − 误差上界，标称时刻 + 误差上界]\n避开闭区间 [90, 110] ns：整个范围在 90 ns 之前，或在 110 ns 之后",
      "paragraphs": [
        "本站原创模型：将定时器量化、传播延迟变化和测量误差合并为已知上界。这里的切换时刻指 ADC 输入受到换通道影响的时刻，不是软件写寄存器的时间。",
        "把边界也排除，是教学模型采用的保守判定；真实设计还需额外留裕量，并核查孔径、完整切换瞬态及供电耦合。只知道标称值不够。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "04 / WORKED EXAMPLE",
      "title": "三个时刻，分别会怎样？",
      "formula": "教学假设：下一次 CNV 在 200 ns；总建立需求 70 ns；时间误差 ±5 ns\n20 ns → 实际 [15,25]：避开静区，剩余 175 ns，建立余量 105 ns\n100 ns → 实际 [95,105]：落入静区，即使下一次来得及也不接受\n130 ns → 实际 [125,135]：避开静区，但剩余 65 ns，建立余量 −5 ns",
      "paragraphs": [
        "70 ns 与 ±5 ns 都是合成参数，不是芯片保证值或本站实测。计算只说明两项检查不能互相替代；第一行通过这两项，也不等于整个电路已经验证。",
        "不能把运放在某个小阶跃下的建立时间，直接当作全链路、满量程阶跃的保证。实际还包括开关、驱动器、ADC 获取阶段和所需误差容限。"
      ]
    },
    {
      "label": "05 / CURRENT AND NEXT",
      "title": "分别观察当前结果与下一结果",
      "paragraphs": [
        "待验证思路：固定两路已知低压输入，逐步改变切换相位。分别记录切换所在转换的结果、下一转换的结果和通道标识，而不把两者混进一个平均值。",
        "若当前结果随切换相位异常，优先核查扰动窗口；若下一结果随等待时间改善，建立不足是候选原因。两种现象可以同时出现，单次对照不能证明根因。"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下清单尚未执行。仅用于已确认安全隔离、幅值及接口均符合额定条件的低压台架。"
      ],
      "bullets": [
        "先核查实际器件、参考电压、差分共模范围与 LVDS 主机能力；不将高速差分口直接套用普通 MCU SPI。",
        "同时观察 CNV、MUX 控制和实际模拟输入瞬态；分别测量固定延迟、抖动与测量不确定性。",
        "测试静区前后、满量程正反跳变、每次换通道和原文每 16 次换通道；保留当前与下一结果的独立标签。",
        "核对最坏建立余量与误差上界；不以曲线平滑、平均值正常或一次成功代替全条件验收。"
      ]
    },
    {
      "label": "07 / TRANSFER",
      "title": "迁移时，重画两条边界",
      "paragraphs": [
        "练习：把第三个例子的标称切换时刻改成 120 ns。实际范围为 [115,125] ns，距离下一次采样至少 75 ns，减去假设的 70 ns 建立需求还余 5 ns。这只是模型判定通过，5 ns 是否足够要靠真实误差预算回答。",
        "资料版权归 ADI，公开手册不授予图文或代码的开源许可。本站只给原创解释、计算与原文链接。换 ADC 后应重新核查静区、孔径和获取过程；本例没有实现或验证任何 MCU 触发连线。"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-ad7960-mux-quiet-window"] = {
  "problem": "下一通道能及时建立，仍可能因切换落入禁区而破坏当前转换。",
  "method": "分别检查实际切换时间范围、当前禁切窗口与下一采样的建立余量。",
  "boundary": "依据厂商资料与原创区间计算，尚未实物复现，不提供可部署的 MCU 配置。",
  "takeaway": "当前结果不被扰动与下一结果充分建立，需要各自独立的验收证据。"
};

// Original AD4696 OSR schedule case; all twenty-nine prior cases retained unchanged.
window.SensorCases.push({
  "id": "adi-ad4696-osr-sequence-budget",
  "maker": "ADI",
  "title": "三路轮询加上平均后，每路还多久更新一次？",
  "subtitle": "AD4696 · 高级序列器 / 混合 OSR / 等间隔验收",
  "question": "给慢通道多采几次，会不会悄悄拖慢快通道？",
  "summary": "把序列槽展开成真实转换次数，再检查每路更新间隔与测量时间。",
  "published": "2023-04",
  "publicationLabel": "所读版本发布",
  "revision": "AD4695/AD4696 Rev. B · 2023-04；本文仅讨论 AD4696",
  "verified": "2026-11-16",
  "evidence": "厂商数据手册 + 本站原创离散时刻模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "conditions": "AD4696，高级序列器，温度通道关闭，外部等间隔 CNV，非 autocycle。BUSY 指配置为忙指示的通用引脚，不是 SDO。资料版本 Rev. B；每路 OSR 表示形成一个输出所用的转换次数。以下 2 μs 周期及通道顺序为原创教学假设，不是可直接部署的 MCU 配置；未指定或运行驱动版本。",
  "sources": [
    {
      "id": "ds",
      "label": "ADI AD4695/AD4696 Rev. B · pp.44–46、82、84–86：序列器、接口预算与逐通道速率",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/ad4695_4696.pdf",
      "date": "所读 Rev. B 发布 2023-04，非新产品公告；核验 2026-11-16"
    }
  ],
  "blocks": [
    {
      "label": "01 / THE BOTTLENECK",
      "title": "一个通道占一格，未必只用一次转换",
      "paragraphs": [
        "厂商规则：高级序列器可分别设置通道 OSR。某路的规定转换数未完成，MUX 不前进；使用过采样时，BUSY 要等该输出完成才拉低。标准序列器的配置规则不同，不能把两者混用。SDO 忙指示采用高阻和外部上拉，并受 CS 状态影响，不能套用通用引脚的电平假设。",
        "本站推论：把列表写成 A、B、C，并不足以得到“三次转换一轮”。若 B 要平均 4 次、C 要平均 16 次，它们会占用更多转换机会；A 也只能等整轮结束后再次更新。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "02 / EXPAND THE SCHEDULE",
      "title": "三路各输出一次，需要 21 次转换",
      "formula": "A：1 次；B：4 次；C：16 次\n一轮转换数 = 1 + 4 + 16 = 21\n一轮周期 = 21 × 2 μs = 42 μs\n每路输出率 = 1 / 42 μs ≈ 23.81 kSPS",
      "paragraphs": [
        "原创算例：CNV 每 2 μs 到来一次。选择 A、B、C 各一个序列槽，OSR 分别为 1、4、16。展开后是 A，BBBB，随后 16 个 C。这里每路每轮只得到一个输出，所以三路输出率相同。",
        "把总转换率 500 kSPS 直接除以三个通道，会得到 166.67 kSPS；这个算法遗漏了平均所消耗的转换次数。21 是本例的算术结果，不是所有三通道系统的固定值。"
      ]
    },
    {
      "label": "03 / WHICH MOMENT",
      "title": "一个平均值来自一段时间，不能当作同一瞬间",
      "formula": "首轮 CNV 时刻：\nA：0 μs\nB：2、4、6、8 μs\nC：10、12、…、40 μs\n等权时间中心：A = 0，B = 5，C = 25 μs",
      "paragraphs": [
        "上述时刻标记转换启动边沿，未包含器件孔径偏移、末次转换时间与 SPI 读出延迟。等权时间中心是本站分析这组采样时刻得到的标签，不是芯片自动输出的时间戳。",
        "原创解释：若输入在这一小段时间近似线性，平均值可对应这些时刻的平均时间；输入有快速弯曲、跳变或高频成分时，这种简化不足。三个输出一起进入软件数组，也不能证明三路同时采样。"
      ]
    },
    {
      "label": "04 / AVERAGE IS NOT UNIFORM",
      "title": "多插一个快通道，先检查最长间隔",
      "formula": "改成 A、B、A、C：一轮 (1 + 4 + 1 + 16) × 2 = 44 μs\nA 的启动时刻：0、10、44、54、… μs\n相邻间隔：10、34、10、34、… μs\n平均输出率：2 / 44 μs ≈ 45.45 kSPS",
      "paragraphs": [
        "原创反例：A 的平均吞吐量增加了，但最长等待仍是 34 μs。如果假设要求 A 任意两次更新间隔不超过 20 μs，这个方案仍不合格。20 μs 仅为本练习门限。",
        "厂商在逐通道有效采样率章节特别讨论恒定间隔。普通等间隔 FFT 不能只填一个平均采样率，就忽略上述 10 / 34 μs 的交替。调整序列后，应逐个检查跨轮边界，而非只数每轮出现次数。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "05 / DELIVERY CONTRACT",
      "title": "计数通过之后，还要分别证明建立和读出",
      "paragraphs": [
        "本模型只计转换机会。模拟输入是否建立、SPI 帧是否读完、主机是否漏边沿，仍需独立预算。厂商的接口预算将转换时间、SPI 传输与下一 CNV 前保护间隔分开；混合 OSR 还要核对对应帧长。",
        "建议每条记录带通道、序列轮次、OSR、有效性及时间来源。改变 OSR 或序列后建立新的配置编号，避免旧设置的数据按新顺序解释。这里不给 ITR/TRGO、ADC 触发或 DMA 寄存器映射；这些取决于选定的主机。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下仅为计划，尚未执行；没有本站或独立第三方实物复现。先在符合器件额定条件的低压台架验证，再迁移到目标系统。"
      ],
      "bullets": [
        "冻结器件封装、板卡、供电、参考、输入滤波、固件与寄存器快照；记录各通道 OSR 和序列。",
        "同时观察 CNV、BUSY 与 SPI，按轮次核对各路结果数，检查跨轮间隔；触发计数不能代替结果计数。",
        "给三路不同且已知的输入，验证通道身份；改变输入并检查平均窗口、建立时间及异常后恢复，保留原始读数。",
        "在最坏总线与 CPU 负载下统计最长更新间隔、读出截止余量和缺失计数；门限由应用提出，不用平均速率代替。"
      ]
    },
    {
      "label": "07 / TRY IT",
      "title": "把平均速率和最坏等待分别算一遍",
      "paragraphs": [
        "练习：将第一例 C 的 OSR 改为 4，仍保持 A、B、C 和 2 μs CNV 周期。一轮是 9 次转换、18 μs，每路约 55.56 kSPS；这只说明调度变快，不证明噪声、精度或带宽达到要求。",
        "本站只运行原创离散时刻与边界测试，未下载运行候选工程、未操作硬件。资料版权归 ADI，公开可读不等于开放图文或代码许可；本站提供原创解释与直接来源链接。"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-ad4696-osr-sequence-budget"] = {
  "problem": "三个通道使用不同平均次数时，快通道也可能被慢通道占用的转换时间拖住。",
  "method": "把每个序列槽展开为转换时刻，分别计算吞吐量、最长间隔与平均时间中心。",
  "boundary": "依据厂商手册与原创离散计算，未实物复现，不提供可部署的主机触发配置。",
  "takeaway": "提高平均输出率之后，仍须检查跨轮最长等待、非等间隔与每路数据的时间身份。"
};

// Original ADXL355 read-to-clear case; all thirty prior cases retained unchanged.
window.SensorCases.push({
  "id": "adi-adxl355-fifo-read-clear-evidence",
  "maker": "ADI",
  "title": "读到溢出位为零，就能证明没有丢样吗？",
  "subtitle": "ADXL355 · FIFO entry 单位 / read-to-clear / 三轴身份",
  "question": "一次调试读取，怎样让后来者失去丢样证据？",
  "summary": "先区分轴条目与完整三轴组，再保留会被读取清除的状态证据。",
  "published": "2025-06",
  "publicationLabel": "所读版本发布",
  "revision": "ADXL354/ADXL355 Rev. D · 2025-06；本文只讨论 ADXL355",
  "verified": "2026-11-17",
  "evidence": "厂商数据手册 + 本站原创离散记录模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "driver",
    "adc",
    "debug"
  ],
  "conditions": "ADXL355 民用振动记录，资料版本 Rev. D；讨论 stream FIFO 与 Status 的读取语义，不指定 MCU、总线配置或固件。1 kHz 仅作教学 ODR，模型按完整 XYZ 组入队，不模拟器件内部逐轴写入或并发边沿。未下载运行候选工程。",
  "sources": [
    {
      "id": "ds",
      "label": "ADI ADXL354/ADXL355 Rev. D · pp.29、31–32、37：数据组、FIFO 与清状态",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/adxl354_adxl355.pdf",
      "date": "所读 Rev. D 修订 2025-06；核验 2026-11-17"
    }
  ],
  "blocks": [
    {
      "label": "01 / THE EVIDENCE",
      "title": "后来读到零，不会倒转已经发生的丢失",
      "paragraphs": [
        "厂商规则：FIFO_OVR 在超过 96 个位置而丢失数据时置位；读取 Status 会清除它，只有之后再次丢失数据才重新置位。stream 模式会用新数据覆盖最旧数据。",
        "本站例子：记录线程尚未读取，诊断线程先看到 OVR=1，随后记录线程看到 0。第二次结果只反映清除后的状态，不能说明整个采集区间没有丢失。把两个观察者的读取顺序省掉，就会产生错误结论。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "02 / COUNT UNITS",
      "title": "96 个位置，不是 96 组三轴",
      "paragraphs": [
        "手册的每个 FIFO 位置保存一轴数据及标记；完整 XYZ 组需要三个位置。X 标记和空指示帮助检查记录身份；空指示为真时不能当作有效加速度。",
        "原创容量换算：96 / 3 = 32 组。在假设 1 kHz 且从空队列、完整组入队的模型中，32 个周期对应 32 ms 的数据量。这不是允许主机晚来 32 ms 的保证；首个数据相位、已有积压、服务时延和读取过程都没有被这一个除式计入。"
      ],
      "formula": "96 entries ÷ 3 entries/XYZ = 32 XYZ groups\n32 groups ÷ 1000 groups/s = 32 ms 数据量（非保证服务窗口）",
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "03 / RECORD OWNERSHIP",
      "title": "让清除发生时也留下不可丢的记录",
      "paragraphs": [
        "本站建议：指定状态读取的负责人，将每次读取值、观察者、顺序编号和时间来源保存到普通软件日志；其他分析者使用日志副本。若调试工具也可能读取 Status，应将其列入审计，不能把读取当作完全无副作用的观测。",
        "不要把硬件位直接等同累计计数。一位 OVR 可以合并多次丢失，读到一次 1 只能证明发生过丢失，不能给出准确少了几组。丢失数未知时应保留未知，不靠补零让波形连续。"
      ]
    },
    {
      "label": "04 / GROUP IDENTITY",
      "title": "一轴三字节完整，不代表三轴跨时刻读取也完整",
      "paragraphs": [
        "手册区分 FIFO 的单轴字节一致性与直接 XDATA/YDATA/ZDATA 读取的组连续性。直接读各轴并不无条件保证它们属于同一采样时刻；读出过程跨越更新边界可能混入不同批次。",
        "原创反例：软件先拿到组 8 的 X，再拿到组 9 的 Y、Z。每轴值都能解码，拼成的 XYZ 却不是完整组。软件接收时间相同也不能消除这种身份偏差。这里不假设三轴模拟孔径偏差为零，也不从 SPI 顺序推断真实轴间采样偏差。",
        "本页模型主动用组号揭露混组；真实器件未提供这个合成组号。若已经发生覆盖，仅凭 OVR 和剩余条目不能重建所有已丢组。哪一组三轴完整丢失、是否有残留轴，必须结合实际读取边界和记录证据判断。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "05 / SYNTHETIC TRACE",
      "title": "33 组进入只能留 32 组，是模型而非硅片仿真",
      "paragraphs": [
        "原创模型假设组 0 到 32 原子入队，容量 32 组且无人取走：最后保留 1 到 32，组 0 完整丢失，OVR 为 1。诊断者读取清位后，业务读取为 0；模型仍保留组 0 丢失的历史。",
        "原子组入队是为了给出可核对的反例，不描述真实器件逐轴写入和主机读指针竞态。满但还没有新增写入，与满后再写一次必须分开。事件若恰好同时到达，本模型只测试明确排序，不宣称芯片采用该顺序。"
      ],
      "formula": "32 组入队：满，但本模型尚未丢组\n第 33 组入队：丢最早一组，OVR=1\n诊断读取 → 1；业务随后读取 → 0；丢失历史仍存在"
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下只是待验证计划，尚未执行；限符合额定条件的民用低压振动采集台架，不提供烧录或寄存器操作脚本。"
      ],
      "bullets": [
        "冻结器件、板卡、ODR、接口与软件版本；所有容量注明字节、轴条目或三轴组。",
        "记录状态读取的所有者与顺序，包括诊断工具；保存首次 OVR 证据，不以最后一次值替代历史。",
        "分别检查水位到服务的最长延迟、读取期间的新增数据和恢复边界；不把 32 ms 当作截止保证。",
        "确认完整三轴身份及空读、混组和丢失后的有效性标记；硬件计时、孔径偏差与真实丢失数量仍须独立证据。"
      ]
    },
    {
      "label": "07 / TRANSFER",
      "title": "自动化审查应先审观察动作",
      "paragraphs": [
        "纸面练习：两次 Status 读取之间没有新丢失，观察值为 1、0。结论是前一次已证明发生过丢失，第二次不能撤销它；缺少累计或逐组证据时，不报告精确丢失数量。",
        "本站只运行原创队列、观察顺序及内容回归测试，未下载运行候选代码、未采集实物。公开资料版权归 ADI，不等于开源许可。与共享 SDA 案例不同，本例关注状态读取副作用；与 FIFO 字节解析不同，本例关注证据和完整组归属。"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-adxl355-fifo-read-clear-evidence"] = {
  "problem": "诊断读取清除了溢出位，后来者误把零当作全程未丢样。",
  "method": "区分轴条目和三轴组，保留状态读取顺序与数据组身份。",
  "boundary": "原创离散证据模型，未实物复现；不保证服务时间，不模拟器件并发边沿。",
  "takeaway": "状态位会被清除，历史证据不能随之消失；可解码也不等于完整同组三轴。"
};

// Original mixed-aperture budgeting case; all thirty-one prior cases retained unchanged.
window.SensorCases.push({
  "id": "nxp-rt1062-adc-etc-aperture-budget",
  "maker": "NXP",
  "title": "一个 PWM 触发采三路，为什么只有两路接近同时？",
  "subtitle": "i.MX RT1062 · eFlexPWM / ADC_ETC / 双 ADC 采样时刻",
  "question": "三路数据都在一帧里，哪两路才可以用在同一次快速计算？",
  "summary": "对照 NXP 双 ADC 同源链，分别验收采样窗、通道时间差和整帧交付截止。",
  "published": "2024-01-05",
  "revision": "PMSMRT1060B Rev. 0 · 2024-01-05；PMSMRT1060 Rev. 0 · 2022-07（旧版路由）；MCUXpresso SDK 25.12.00-pvw2 独立示例",
  "verified": "2026-11-20",
  "evidence": "厂商用户指南与 SDK 示例文档 + 本站原创时序预算",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "driver",
    "debug"
  ],
  "conditions": "i.MX RT1062（MIMXRT1060-EVKB 平台），只对照 NXP 的 12 位硬件触发双 ADC 演示拓扑；不假设厂商示例与另读的 SDK 示例软件版本一致。IMXRT1060RM Rev. 4.0 官网目录标注需账户，本次未取得正文；2022 年指南补充了该版 RT1060 参考设计的信号路径，不据此认定 2024 示例的具体路由编号、ADC 时钟/分频、寄存器设置或硅片勘误适用性。",
  "sources": [
    {
      "id": "foc",
      "label": "NXP PMSMRT1060B Rev. 0 · §3.1.1–3.1.2，图 10：PWM 与双 ADC 同步",
      "url": "https://www.nxp.com/docs/en/user-guide/PMSMRT1060B.pdf",
      "date": "2024-01-05；核验 2026-11-18"
    },
    {
      "id": "route2022",
      "label": "NXP PMSMRT1060 Rev. 0 · §2.4、§3.1.2 与图 12：旧版 RT1060 的 XBARA1 路由",
      "url": "https://www.nxp.com/docs/en/user-guide/PMSMRT1060.pdf",
      "date": "2022-07（原文仅标月份）；核验 2026-11-20"
    },
    {
      "id": "edma",
      "label": "NXP MCUXpresso SDK 25.12.00-pvw2 · adc_etc_edma 单输入示例",
      "url": "https://mcuxpresso.nxp.com/mcuxsdk/25.12.00-pvw2/html/examples/driver_examples/adc_etc/adc_etc_edma/readme.html",
      "date": "文档页未列原始发布日；版本 25.12.00-pvw2；核验 2026-11-18"
    },
    {
      "id": "index",
      "label": "NXP i.MX RT1060 产品文档目录 · IMXRT1060RM Rev. 4.0",
      "url": "https://www.nxp.com/products/i.MX-RT1060?tab=Documentation_Tab",
      "date": "目录列手册版本日期 2026-01-15；目录核验 2026-11-18，未读手册正文"
    }
  ],
  "blocks": [
    {
      "label": "01 / SHARED START",
      "title": "共同起跑，不等于整条链都同时采样",
      "paragraphs": [
        "NXP 的 MIMXRT1060-EVKB 演示用 PWM1 子模块 0 的 VAL4 匹配产生触发，经 ADC_ETC 启动双 ADC。两边各有一条两槽转换链（2+2），开启同源同步及链内背靠背转换。2024 年指南在两边转换完成后由 ADC_ETC 中断运行快速环，没有将其描述为三路 DMA 同时采样。",
        "对应的三个时刻要分别记：PWM 发出触发、ADC 输入进入采集窗、转换结果可供上层使用。两条链可共用起点；链内第二项位于第一项之后，双 ADC 的实际采样孔径偏差仍需验证。"
      ],
      "sourceIds": [
        "foc"
      ]
    },
    {
      "label": "02 / PWM PHASE",
      "title": "INIT、VAL4 与结果时刻不能互换",
      "paragraphs": [
        "演示的子模块 1、2 随子模块 0 的主重载对齐。INIT 是重载后计数起点，VAL4 是产生采样触发的比较点；不能把一次上电写入计数器的偏移当作每轮稳态偏移。其他 MCU 的 ITR/TRGO、预装载提交规则及第一帧启动行为不能照搬。",
        "2022 年 NXP 指南将 EVKB 列为支持板卡；该版的 RT1060 路由图把 FLEXPWM1_PWM1_OUT_TRIG0_1 经 XBARA1 接到 ADC_ETC_XBAR0_TRIG0。这是旧版参考设计的具名信号路径，不代表已核实 2024 年 EVKB 示例的具体初始化或两版的中断语义、时钟与分频相同。",
        "迁移前要分别核对 PWM 与 ADC 时钟、更新生效边界、XBAR 路由、链长编码和结果槽位。本次未读到对应参考手册正文，不给寄存器值或可直接用的 SDK 配置。"
      ],
      "sourceIds": [
        "foc",
        "route2022",
        "index"
      ]
    },
    {
      "label": "03 / TIMING BUDGET",
      "title": "短安静窗里，优先让快变化的两路对齐",
      "paragraphs": [
        "原创三路模型：A、B 是需要比较的快速量，C 是慢变量。假设每周期 50 µs，触发在 9 µs，模拟前端在 9 µs 前已建立，采集安静窗为 8–13 µs。每槽采集 1 µs、后续转换 2 µs，先忽略路由、孔径偏差和额外间隔。该窗只约束采集；若实测也要求转换全程安静，必须重算。",
        "单 ADC 顺扫 A/B/C，采集窗从 9、12、15 µs 开始，C 超出安静窗，A/B 相差 3 µs。两 ADC 的 2+1 教学安排不是 NXP 示例：ADC1 采 A 后 C，ADC2 采 B；窗口从 9、9、12 µs 开始，三个采集窗恰好放进安静窗，但末项无正裕量，不能据此验收。真正需要三个通道都同一时刻时，2+1 也不合格；要评估三 ADC 或外部同步采样方案。"
      ],
      "formula": "单 ADC：A/B/C 采集起点 = 9 / 12 / 15 µs\n双 ADC（理想 2+1）：A/B/C 采集起点 = 9 / 9 / 12 µs\n最后采集窗 12–13 µs：裕量 0 µs；最后转换结束 15 µs"
    },
    {
      "label": "04 / DELIVERY",
      "title": "最后一个值转完，才开始算交付余量",
      "paragraphs": [
        "假设帧可读后，最坏软件交付耗时 4 µs，消费截止为周期内 20 µs。双 ADC 模型交付时刻为 19 µs，余量 1 µs；这不能抵消安静窗余量为零。首次或重配后的采样还要单独验收，不能从稳态帧推出。",
        "如果改用 DMA，单输入 PIT 示例只证明厂商有这条单结果演示，不证明两条链的请求可以合并成完整三路帧。多路 DMA 请求线、读取宽度、结果槽位和次序、混帧防护及缓冲区所有权均待验证；不要拿 DMA 写入时间冒充模拟采样时间。"
      ],
      "sourceIds": [
        "edma"
      ],
      "formula": "双 ADC 教学交付：15 + 4 = 19 µs\n交付余量：20 − 19 = 1 µs；采集窗余量仍为 0 µs"
    },
    {
      "label": "05 / FRAME IDENTITY",
      "title": "每路都读到了，不代表它们属于同一周期",
      "paragraphs": [
        "教学记录按周期号和通道检查：A=周期 7，B=周期 7，C=周期 6，三个数都完整仍应拒绝；应用生成的周期标签只是工程手段，不宣称 ADC_ETC 自动附带这样的标签。数据只有通过通道身份、同周期归属、采样时间差和交付时限四道检查才可用于融合。"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为待验证计划，尚未执行。限符合器件额定条件的隔离低压采集台架，不需要接电机功率级。"
      ],
      "bullets": [
        "先核对完整料号、板卡与硅片版次、参考手册、触发路由、时钟和 SDK 版本；分开记录启动与稳态。",
        "用可重复的低压输入标记采集窗与 A/B 相对孔径；PWM 触发标记和 DMA 完成标记不能代替模拟证据。",
        "扫描负载与触发相位，分别测最坏建立、采集偏差和整帧交付延迟；保留正裕量。",
        "覆盖缺一路、重配首帧、跨周期拼接以及传输拥塞，确认不完整帧显式失效。"
      ]
    },
    {
      "label": "07 / TRANSFER",
      "title": "下一步先判断要保哪一种同时性",
      "paragraphs": [
        "纸面练习：保持触发在 9 µs，把末端安静窗延长至 14 µs，并加入全链 0.5 µs 的保守晚到量。末项采集到 13.5 µs，剩 0.5 µs；交付到 19.5 µs，也剩 0.5 µs。共享晚到不等于两路的相对偏差也只有 0.5 µs，后者还需独立证据。",
        "仅运行本站原创时序和帧身份检查；没有运行厂商软件、做实物复现或给出实际电气保证。NXP 文档保留其版权，本文只释义和链接，不复制图、表或源代码。"
      ]
    }
  ]
});
window.SensorCaseOverviews["nxp-rt1062-adc-etc-aperture-budget"] = {
  "problem": "三路结果落在同一帧里，但背靠背转换可能让第三路错过安静窗。",
  "method": "把快变化的两路分到两个 ADC；分别核算采集、转换和整帧交付。",
  "boundary": "厂商双 ADC 指南与原创三路时序模型；未实物复现，不是可直接烧录的配置。",
  "takeaway": "同一触发不是同一采样时刻；安静窗和交付截止要分别留余量。"
};

// Original code-density diagnostics case; all thirty-two prior cases retained unchanged.
window.SensorCases.push({
  id: 'rpi-rp2040-e11-code-density',
  maker: 'Raspberry Pi',
  title: 'ADC 直方图有空格，是真缺码还是扫漏了？',
  subtitle: 'RP2040-E11 · 斜坡码密度 · 采样相位对照',
  question: '看到某个输出码计数为零，能否认定 ADC 的传输曲线缺了这一级？',
  summary: '先验证输入扫得到每个码区间，再用码密度定位宽码和疑似缺码；两点标定不能覆盖局部异常。',
  published: '2025-02-20',
  publicationLabel: '所读版本发布',
  revision: 'RP2040 Datasheet build 3184e62-clean · 2025-02-20；ADI AN-835 网页版',
  verified: '2026-11-21',
  evidence: '芯片厂商勘误与厂商测试方法 + 本站原创合成模型',
  reproduction: '未本站实物复现',
  status: '待学习',
  lessons: ['adc','error','calibration','debug'],
  conditions: '只针对所读版本列明的 RP2040 B0/B1/B2 和理想单调量化示例。不指定 ADC/DMA 配置、引脚或采样频率；真实板卡需核对供电参考、模拟输入、采样时刻和采集完整性。',
  sources: [
    {id:'errata',label:'Raspberry Pi RP2040 Datasheet · build 3184e62-clean · §4.9.3–4.9.4 与图 117 / 附录 B RP2040-E11（MIT 镜像固定版本）',url:'https://fab.cba.mit.edu/classes/863.25/people/Taeija-LeeHall-Watts/Projects/RetroRacing/videogamedesign/RP2040%20Datasheet.pdf',date:'2025-02-20（文档构建日期）；核验 2026-11-21'},
    {id:'ramp',label:'ADI AN-835 · DC Testing / Linearity：已知斜坡分布与码密度',url:'https://www.analog.com/en/resources/app-notes/an-835.html',date:'网页未列原始发布日期；核验 2026-11-21'}
  ],
  blocks: [
    {label:'01 / KNOWN ERRATUM',title:'勘误给出异常位置，不给出整板误差',
     paragraphs:['Raspberry Pi 在 E11 中列出 512、1536、2560、3584 四处 DNL 误差峰，涉及 B0、B1、B2，未列规避办法。异常位置不等于四个码都缺失，也不能据此断言每块板上峰值相同。',
     '12 位输出码并不保证 12 位有效精度。勘误列出的 8.7 位是该资料的实测 ENOB，不是本站测量，也不等于任意电压范围的静态校准精度。已有 RP2040 采样节拍案例解决的是时间轴；本案关注电压轴。'],sourceIds:['errata']},
    {label:'02 / WIDTH',title:'数每个码出现多少次，用的是对输入分布的假设',
     paragraphs:['固定参考与量程，向 ADC 提供经过独立检查、近似线性的慢斜坡，只分析被完整扫过的内部码窗。在采样点于电压轴充分覆盖、且有效样本未丢失时，出现次数近似反映码宽。可用完整内部码的平均计数归一化，也可用独立校验后的参考计数；只取一个异常小窗时，局部平均不一定等于理想 1 LSB。',
     '若改用正弦，靠近峰顶的输入停留更久，期望计数本就不等；不能套用同一个均匀分母。码密度也丢掉了样本的先后顺序，不能单凭直方图证明单调。'],formula:'均匀覆盖且参考计数 Cref > 0：DNL[k] ≈ C[k] / Cref − 1（LSB）',sourceIds:['ramp']},
    {label:'03 / FALSE HOLES',title:'同一相位重复八次，只反复踩到同样的两块砖',
     paragraphs:['原创 4 码教学例，把电压用理想 LSB 归一化，四个窗口宽度均为 1。每次斜坡只在 0.5、2.5 处采样，重复八次，得到 [8, 0, 8, 0]，尽管理想 ADC 没有缺码。不断重复同一相位，只能把错误假设伪装成更高的样本量。',
     '在保持斜坡条件不变的另一批，采样相位移到 1.5、3.5，得到 [0, 8, 0, 8]。合并后 [8, 8, 8, 8]。台架可有计划地平移启动相位或改变采样间距，但必须独立检查覆盖，不能把合成例的两相规则照搬到任意硬件。'],
     formula:'原相位 [8,0,8,0] + 移相 [0,8,0,8] = [8,8,8,8]'},
    {label:'04 / REAL WIDTH',title:'覆盖确认后才谈宽码与疑似缺码',
     paragraphs:['另一组合成、单调量化窗口宽度为 [1, 2, 0, 1]；用每 1/8 LSB 一个中点样本扫过整个窗口，计数为 [8, 16, 0, 8]，参考为 8。模型的第 2 号码（从 0 编号）确实没有宽度，第 1 号码变宽，而端到端总宽未变。',
     '在真实数据中，零计数只是候选证据。加密扫描并检查相位、斜坡局部线性、输入噪声、端点饱和与采样/传输丢失；条件不明时报告疑似，必要时以精密小步进和重复测量明确转换边界。该合成窗口不是 RP2040 的码宽或勘误曲线。'],
     formula:'[8,16,0,8] ÷ 8 − 1 = [0,+1,−1,0] LSB；端到端宽度仍为 4 LSB'},
    {label:'05 / CALIBRATION',title:'增益和偏置修完，不会把消失的信息补回来',
     paragraphs:['两点标定把端点对齐，不能独立约束内部每个码宽。若一整段电压共用同一个原始码，单值查表也不能从这个码恢复段内位置。插值、平均或有意加入抖动可能在另一些经过验证的条件下改善估计，但不能仅凭平滑后的输出证明器件传输曲线已修复。',
     '若只需要小范围测量，先验证实际工作区间与温漂；若规格要求全范围单调或更严线性，应比较有明确规格的采集链并留独立验收数据。不要把全范围一次小样本通过当成器件保证。']},
    {label:'06 / BENCH ACCEPTANCE',title:'待执行的台架验收清单',
     paragraphs:['以下为隔离低压台架方案，尚未执行，不包含可直接复制的寄存器配置。'],
     bullets:['记录芯片版次、参考电压、温度、输入缓冲和采集程序；先独立确认斜坡的局部线性和端部保护。',
     '按扫幅、斜率和采样间距检查码窗覆盖，保留上/下扫和不同启动相位，不以触顶码作归一化。',
     '逐批检查样本总数、丢帧/溢出、位宽以及是否混入增益转换或滤波；先保存原始 ADC 码。',
     '只在覆盖可复查时比较重复出现的宽窄码；用独立小步进验证疑似零宽区，保留边界和未验证项。']},
    {label:'07 / TRANSFER',title:'下次看到空桶，先要求一份覆盖证据',
     paragraphs:['纸面练习：两次相位输出 [6,0,6,0] 与 [0,6,0,6]，合并为 [6,6,6,6]，能否据此断言任意速率下都无缺码？不能；它只反驳这组有限记录中由相位造成的零计数。实际设计还要规定有效量程、温度和输入条件。',
     '仅执行原创教学模型，无厂商代码运行或实物复现。资料保留原版权；Raspberry Pi 所读文档标 CC BY-ND 4.0，本文只释义、链接，不复刻原图表。']}
  ]
});
window.SensorCaseOverviews['rpi-rp2040-e11-code-density'] = {
  problem:'斜坡直方图出现零计数，可能是硅片特性，也可能是扫幅、相位或采集链漏掉了样本。',
  method:'分离采样覆盖与码宽，改变相位复查，再用独立输入步进验证边界。',
  boundary:'RP2040 厂商勘误和 ADI 方法；计数为原创教学数据，未实物复现。',
  takeaway:'次数多不等于覆盖好；把验证资源先用在区分真缺码和假空桶上。'
};

// Original bridge reference-plane and settling case; all thirty-three prior cases retained unchanged.
window.SensorCases.push({
  id:'adi-cn0608-bridge-reference-plane',
  maker:'ADI',
  title:'同一个激励源，为什么换根线称重就偏了？',
  subtitle:'CN-0608 · 四线与六线称重桥 · 参考取样点与建立时间',
  question:'ADC 的信号和参考都来自同一个电源，线缆压降和上电瞬态会自动抵消吗？',
  summary:'先找信号和参考共同经历的压降，再分开验收稳态比例与复电后的可用采样窗。',
  published:'2026-09',
  publicationLabel:'所读版本发布',
  revision:'ADI CN-0608 Rev. 0 · 2026-09（PDF 修订表；发布页标 2026-09-14）',
  verified:'2026-11-22',
  evidence:'ADI 厂商参考电路与数据手册 + 本站原创合成模型',
  reproduction:'未本站实物复现',
  status:'待学习',
  lessons:['adc','reference','error','calibration','debug'],
  conditions:'以所读版本为准，仅讨论桥臂附近的差分激励和两条测量路径，不给出器件配置或选取滤波元件的数值。全部算例是理想分压 / 一阶响应，不是 AD4170-4 内部结构、输出时序或精度保证。',
  sources:[
    {id:'circuit',label:'ADI CN-0608 Rev. 0 · pp.3–6、8 / Figs. 1–3：比例测量、缓冲器与四线/六线接法',url:'https://www.analog.com/media/en/reference-design-documentation/reference-designs/cn0608.pdf',date:'Rev. 0 首发 2026-09（p.8 修订表）'},
    {id:'index',label:'ADI CN0608 发布页 · 参考电路与评估条件',url:'https://www.analog.com/en/resources/reference-designs/circuits-from-the-lab/cn0608.html',date:'发布页面标 2026-09-14；核验 2026-11-22'},
    {id:'adc',label:'ADI AD4170-4 数据手册 Rev. A · Reference Input / Reference Buffers / Bridge Power-Down Switch / Digital Filter',url:'https://www.analog.com/media/en/technical-documentation/data-sheets/ad4170-4.pdf',date:'Rev. 0 2024-05；Rev. A 2025-10（PDF p.3 修订表）；核验 2026-11-22'}
  ],
  blocks:[
    {label:'01 / SAME SOURCE?',title:'同一个电源，不代表测的是同一对端点',
     paragraphs:['固定载荷下，桥的差分输出随实际桥端激励成比例。若参考电压取自板端电源而非桥端，激励正负线的压降先改变分子，却没有进入分母。四线接法没有额外桥端感测对；CN-0608 图 2 展示这种本地参考接法。六线接法另外取桥端 SENSE±，图 3 将它们接入差分参考，使激励线上的压降能在理想稳态比例中抵消。', '这不是给桥补电：这里的感测线是给 ADC 测参考，不是稳压器的远端闭环反馈。不做本例的实物外推，也不把六根线当成所有误差的万能解法。'],sourceIds:['circuit']},
    {label:'02 / STATIC RATIO',title:'在纸上把同一次掉压放到两个分母',
     paragraphs:['原创例：固定载荷比例 k = 0.002 V/V，5 V 理想源，桥等效输入电阻 350 Ω，往返激励线总电阻 7 Ω。假定感测不取电流、ADC 无误差，则桥端电压为 4.90196 V，差分输出约 9.80392 mV。先按精确值计算再四舍五入。', '用板端 5 V 作参考，读数约 1.96078 mV/V，比真实比例低 1.9608%；改用桥端 4.90196 V，结果回到 2.00000 mV/V。两种接法的原始输出同样小于 10 mV，抵消发生在比例中。'],
     formula:'V桥 = V源 × R桥 / (R桥 + R线总)\nV信号 = k × V桥\n板端参考：V信号/V源 = k × 350/357；桥端参考：V信号/V桥 = k'},
    {label:'03 / CALIBRATION',title:'校准可以吸收固定误差，不会预测下一根线',
     paragraphs:['假定在 7 Ω 时完成理想两点标定，只改变总线阻到 14 Ω，其他条件不变。板端参考下，新旧斜率之比为 357/364 ≈ 0.98077，相对旧标定仍低 1.9231%。这不是说接入任何线缆都会出现相同误差，而是说明一次标定无法预知之后发生的线阻或连接变化。', 'ADI 的六线实例还用了 PDSW1 桥电源开关。其导通压降在该接法的稳态比例中可共同出现；是否仍有足够的参考电压、PGA 共模/差分范围或信噪表现要另核。信号越小，固定的输入噪声相对于信号也可能越大。'],sourceIds:['circuit','adc']},
    {label:'04 / SETTLING',title:'低频比例正确，复电后第一笔仍可能偏',
     paragraphs:['CN-0608 对信号和参考都配置外部 RC。AD4170-4 参考输入被内部开关电容持续采样；该设计启用参考缓冲，避免把大外部 RC 与未经缓冲的参考输入直接等同。真实接法仍要按数据手册验证；缓冲开启本身并不是复电后全链已经建立的证据。', '另一个独立教学例：同一理想阶跃经过信号 τs = 2 ms 和参考 τr = 4 ms，两条路径从零开始，各自产生自己的建立曲线。设信号稳态等于 k 乘参考稳态，t = 8 ms 时比例是约 1.1353k，仍高 13.53%；若两时间常数相等，理想比例在分母非零时才恒定。真实器件还要核对参考有效范围、传感器热/机械响应和数字滤波建立，合成的 8 ms 不提供丢样阈值。'],sourceIds:['circuit','adc'],
     formula:'比例/k = (1 − exp(−t/τs))/(1 − exp(−t/τr))（t > 0，且参考分母有效）'},
    {label:'05 / ACCEPTANCE WINDOW',title:'把有效参考、模拟建立与数字滤波分开留证',
     paragraphs:['先在允许量程内，确认参考端和信号端分别何时落入各自的容差；只在这之后再看原始输出的年龄和历史窗口。ADC 有新转换指示，不代表该结果没有用到更早的过渡样本。CN-0608 的噪声结果只对应所列六线、输入 RC、滤波和负载条件，与本例计算的早期比例偏差是两种证据。', '不能只看比值：两路都衰减到同一比例时，输出近似没变仍可能已经不在线性量程内，或者信噪比不再满足用途。每次首次可用结果都按整条测量链审查。'],sourceIds:['circuit','adc']},
    {label:'06 / BENCH ACCEPTANCE',title:'待执行的台架验收清单',
     paragraphs:['下面是符合额定条件的低压测试思路，尚未执行，不提供用于实际设备的接线或寄存器值。'],
     bullets:['确认零载和一个独立已知载荷；同批记录板端激励、桥端激励、原始码和温度，不把一个零载点当成增益检查。','在受控的线阻与接触条件下比较两种参考位置时的稳态斜率，并复查 ADC 输入及参考是否落在手册允许范围。','若已采用间歇激励，同步记录复电事件、差分电压、参考和原始码；用稳态窗口作对照，分别标注未建立、饱和和已可用。','重复几个温度/载荷条件并保留最差窗口与正裕量；把未测的共模变化、EMC 和开机状态单列。']},
    {label:'07 / TRANSFER',title:'排查时先问：共同变化是否真的进入了两条路径？',
     paragraphs:['纸面练习：桥电压下降 5%，输出也下降 5%。若参考始终固定，比例低 5%；若参考也同比、同步下降且一切在线性范围，理想比例不变。只看到同源的接线标牌，还回答不了参考位置和动态建立。', '本站只运行原创算例和内容测试；未运行厂商代码、接线或验证任何设备。厂商资料保留其版权，本站只释义和链接，不复制原图表。']}
  ]
});
window.SensorCaseOverviews['adi-cn0608-bridge-reference-plane'] = {
  problem:'信号和参考名义上同源，但本地参考漏掉了激励线压降，动态建立还可能不同步。',
  method:'在分子和分母上标实际测量端点；先检查稳态比，再分开核模拟与数字的有效时间。',
  boundary:'ADI CN-0608 参考设计和原创分压 / 一阶响应；未实物复现，不指定器件参数。',
  takeaway:'比例法只抵消两条路径共同经历的变化，不会抵消量程问题或不同的建立过程。'
};

// Append-only HRTIM restart-phase case; prior cases and overviews unchanged.
window.SensorCases.push({
  "id": "st-g474-hrtim-postscaler-restart",
  "maker": "ST",
  "title": "同样是每 12 周期一次，为什么重启后第一笔先到了？",
  "subtitle": "STM32G474RE · HRTIM ADC 触发后分频 · 批次首笔相位",
  "question": "定时器计数归零、采样稳态频率正确，能否保证重启后的第一笔 ADC 转换仍落在指定 PWM 周期？",
  "summary": "分别验收波形事件、触发后分频和 ADC 完成；保留余数的分频器可以在相同稳态频率下产生不同首笔相位。",
  "published": "2023-05-23",
  "publicationLabel": "原始观察发布",
  "revision": "STM32G474RE · RM0440 Rev 9（2025-03-14）与 ES0430 Rev 10（2026-11）",
  "verified": "2026-11-24",
  "evidence": "ST 厂商参考手册、勘误、员工回复 + 社区 GPIO 观察 + 本站原创事件模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "driver"
  ],
  "conditions": "按所引版本核对 STM32G474RE 的一个有效事件链。示例路由与论坛工程独立；未核实论坛 ADC 选择、硅片版次、具体时钟和寄存器快照，不作为配置模板或其他 MCU 的复位保证。",
  "sources": [
    {
      "id": "manual",
      "label": "ST RM0440 Rev 9 · 表 67/166、图 278–281、HRTIM_ADC1R 与 HRTIM_ADCPS1/2",
      "url": "https://www.st.com/resource/en/reference_manual/rm0440-stm32g4-series-advanced-armbased-32bit-mcus-stmicroelectronics.pdf",
      "date": "2025-03-14（修订表）"
    },
    {
      "id": "thread",
      "label": "ST 社区 · STM32G474RE 停启观察与 ST 员工答复",
      "url": "https://community.st.com/stm32-mcu-products-25/hrtim-repetition-counter-resets-on-stop-start-but-adc-postscaler-does-not-is-there-a-way-to-manually-reset-the-postscaler-1571",
      "date": "原帖 2023-05-23；员工答复 2023-06-01"
    },
    {
      "id": "errata",
      "label": "ST ES0430 Rev 10 · 表 1/2、HRTIM §§2.11.1–2.11.2",
      "url": "https://www.st.com/resource/en/errata_sheet/es0430-stm32g471xx473xx474xx483xx484xx-device-errata-stmicroelectronics.pdf",
      "date": "2026-11（PDF）"
    }
  ],
  "blocks": [
    {
      "label": "01 / FIRST PHASE",
      "title": "频率一样，第一笔可以落在不同周期",
      "paragraphs": [
        "PWM 定时器决定候选事件出现的时刻；ADC 触发后分频再决定放行哪些候选。论坛记录中的 STM32G474RE 以 96 kHz PWM 与 8 kHz 更新工作，两路平均都每 12 周期一次，但停启并写零定时器计数后，ADC 完成相对 HRTIM 更新的位置仍变化。",
        "ST 员工说明，在所讨论的 HRTIM 停启场景，ADC 后分频内部计数不会随停启清零；首次触发先走完旧计数。这个说法与该观测相符，不把它外推到整个外设复位、其他型号或所有启动方式。"
      ],
      "sourceIds": [
        "thread"
      ]
    },
    {
      "label": "02 / ROUTE",
      "title": "先核对事件源、ADC 组别、活动配置",
      "paragraphs": [
        "独立的合法路由例：Timer A period → HRTIM_ADC1R.ADC1TAPER → HRTIM ADC trigger 1 → ADC1 常规组（ADC_CFGR.EXTSEL = 21，即 0b10101）。RM0440 表 67/166 支持这条路：同一个选择值在 ADC1 注入组的 JEXTSEL 指向 trigger 5。这里的 trigger 1 是 HRTIM 输出编号，不是 ADC1 实例的专用信号。",
        "以中心对齐的 Timer A 周期事件为例，ADROM=10 选择峰顶（CNT = PER），ADROM=01 选择谷底（CNT = 0），而 00 允许两个端点；源选择和活动值核对后，再数后分频真正收到的事件。PSC=11 的每 12 个候选一次，只在设定路径上且没有混入额外源时适用；每个 PWM 周期不一定只有一个候选事件。"
      ],
      "sourceIds": [
        "manual"
      ]
    },
    {
      "label": "03 / COUNT MODEL",
      "title": "用同一事件序列隔离两个状态",
      "paragraphs": [
        "合成例：每个 PWM 周期仅有一个峰顶候选，首个有效候选编号从 1 开始；只模拟事件计数，不模拟 ADC 忙、IRQ 延迟、DMA 或模拟取样。旧分频 N=12，停前本轮已走 r=5 个候选。若内部相位保留，重启后在第 7、19、31 个候选放行；若在边界明确使其回到零相位，则在第 12、24、36 个放行。",
        "假定更新参照在第 12、24、36 周期且其本身已独立对齐，两列的相对偏移分别恒为 −5 与 0 周期。以理想周期 1/96 kHz 换算，5 周期约 52.08 µs；这是两个候选索引的间隔，不是转换延迟或论坛重测值。"
      ],
      "formula": "第一个放行候选 k₁ = N − r，0 ≤ r < N\nkₘ = k₁ + (m − 1) × N"
    },
    {
      "label": "04 / BOUNDARIES",
      "title": "写零 CNT、更新预装载与复位外设是三件事",
      "paragraphs": [
        "HRTIM 主计数器、各时基的 REP 与各 ADC 触发后分频计数分开核查。RM0440 说明触发选择和分频编程寄存器可预装载；读回设定比例，不能证明活动值已经装载或内部剩余计数已回到初值。论坛里的停在指定候选前是条件性思路，不能当作立即停机或任意拓扑下可复制的配置。",
        "RCC_APB2RSTR.HRTIM1RST 是 HRTIM1 外设复位，和单纯改 CNT 或停计数不同，会波及该外设其他配置；本例没有实测它的首笔相位，也不把随意外设复位当成运行时方案。"
      ],
      "sourceIds": [
        "manual",
        "thread"
      ]
    },
    {
      "label": "05 / ERRATA",
      "title": "分清更新标记本身是否可信",
      "paragraphs": [
        "ES0430 Rev 10 §2.11.1 描述特定 up-down 与峰顶 ROM 条件下，计数器复位可能产生意外寄存器更新；触发条件见勘误的 TxREPU、TxRSTU、RSYNCU 联合配置。§2.11.2 描述特定 burst idle 后从峰顶异常起跑。两者不能替代对 ADC 后分频余数的解释，也不能证明论坛工程命中过这些条件。先按实际芯片标记或 REV_ID 和设置核查。",
        "论坛示波记录标的是 HRTIM 更新中断和 ADC 转换完成中断中的 GPIO，不等于直接测到了模拟采样孔径。出现相移时还要分开核对事件生成、转换开始/完成、软件响应和数据进入缓冲区的序号，不能只对比两条中断 GPIO。"
      ],
      "sourceIds": [
        "errata",
        "thread"
      ]
    },
    {
      "label": "06 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "下面是隔离低压、非功率运行条件下的验证清单，本站尚未执行。先固定单路输入和一条候选路径，再扩大到多个 ADC 触发。"
      ],
      "bullets": [
        "保存具体 MCU、REV_ID、手册版本、HRTIM 时钟、period 事件选择、PSC、ADC 触发沿和 ADC 常规/注入组配置；确保快照能区分活动与预装载。",
        "建立明确的候选事件时间参照，分别记录重启后第一个候选、首次 EOC 和首个缓冲区标记；可用硬件同步标记候选事件，GPIO 中断只记录软件可见点。",
        "选择多种停止相位重复；比较仅停启/写零 CNT 与经独立验证的初始化方案，分开统计首笔候选索引和稳定间隔，记录 ADC 忙、溢出或丢帧。",
        "若业务需要三路错相，在每一输出路单独验收 ADROM、活动触发源、转换/建立预算、数据与时间戳对应；不可把同一批 DMA 通知视作三路同时采样。"
      ]
    },
    {
      "label": "07 / TRANSFER",
      "title": "验收不止每秒几笔，还要首笔是第几笔",
      "paragraphs": [
        "纸面练习：N=12，停前 r=11，假设没有漏事件，保留相位时重启后第 1 个候选放行；清零相位时第 12 个才放行。把首笔策略写进启动契约；若应用不能在指定候选等待，明确过渡数据无效的条件而不是假定重启一定对齐。",
        "测试只运行本站整数计数教学模型和内容回归，没有运行厂商代码或实物。厂商资料和社区波形保留原权利，本站仅释义并链接。"
      ]
    }
  ]
});
window.SensorCaseOverviews["st-g474-hrtim-postscaler-restart"] = {
  "problem": "波形能重启，ADC 也保持目标频率，但首笔相对 PWM 的周期索引可能漂移。",
  "method": "拆开候选事件、ADC 触发后分频和完成标记，按多个停止相位核对首笔与稳态。",
  "boundary": "STM32G474RE 手册、勘误与社区 GPIO 观察；算例为原创事件模型，未实测。",
  "takeaway": "同一输出频率不约束首笔相位；重启验收要独立写明首个有效候选。"
};

// Append-only first-party metrology case; prior case bytes unchanged.
window.SensorCases.push({
  "id": "rls-ms10-thermal-datum",
  "maker": "RLS",
  "title": "磁尺热了，为什么重新归零还会差？",
  "subtitle": "RLS MS10 / TRS · 热基准 · 长度比例误差",
  "question": "钢载体会随温度伸长。把热态读数重新置零，能让整段行程都回到参考位置吗？",
  "summary": "先分清固定点、读数零点和独立长度基准。归零能去掉该点的偏差，但不会消掉误差随距离增加的斜率。",
  "published": "2026-10-07",
  "publicationLabel": "所读版本发布",
  "revision": "RLS MSD01_13 Issue 13（2026-10-07）· MS10 与 TRS",
  "verified": "2026-11-27",
  "evidence": "厂商数据手册及安装资料 + 本站独立合成量纲模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "error",
    "calibration",
    "debug"
  ],
  "conditions": "仅对应所引 MS10 版本及允许滑移的 TRS 安装关系。模型用均匀温升、固定热基准、理想稳定独立参考，假设自由栅距随载体均匀伸长。不推断已装整机的有效热系数。",
  "sources": [
    {
      "id": "datasheet",
      "label": "RLS MSD01_13 · 第 8 页载体与第 22–23 页 TRS 热基准",
      "url": "https://cdn.rls.si/documents/datasheets/MSD01_10.pdf",
      "date": "2026-10-07（PDF 封面版本；网址文件名滞后）"
    },
    {
      "id": "mount",
      "label": "Renishaw · 编码器尺带安装与热行为白皮书",
      "url": "https://www.renishaw.com/resourcecentre/download/white-paper-mounting-encoder-scales-for-optimum-thermal-performance--108184?userLanguage=it",
      "date": "2019-01（发布页；只用于解释耦合机制）"
    }
  ],
  "blocks": [
    {
      "label": "01 / THE DATUM",
      "title": "固定点决定从哪里开始伸长",
      "paragraphs": [
        "MSD01_13 第 8 页为 MS10 所在型号组列了不锈钢载体约 17 ppm/K；第 22–23 页说明 TRS 导轨可让尺带伸缩，夹块给出热固定点，按需求设在端点或中央。导轨材料自身的系数不能当作尺带的系数。",
        "物理固定点是机械约束，显示归零点是坐标定义，磁参考标记用于找基准。这三个点有时重合，但不能默认相同。"
      ],
      "sourceIds": [
        "datasheet"
      ]
    },
    {
      "label": "02 / CONDITIONS",
      "title": "先定参照系，再讨论读数偏大还是偏小",
      "paragraphs": [
        "合成比较中，一米目标保持真实坐标不动，尺带变长使同一目标跨过的名义刻度更少。因此材料伸长为正，显示减真值可为负。如果参考也热伸缩或固定点在实验室坐标中移动，不能沿用这个符号和数量。",
        "粘贴、机械夹紧和允许滑移的安装，可能让尺带追随自身、基底或介于两者之间的热行为。白皮书解释这一机制，不提供该磁尺安装的补偿系数。"
      ],
      "sourceIds": [
        "datasheet",
        "mount"
      ]
    },
    {
      "label": "03 / SYNTHETIC SCALE MODEL",
      "title": "一米伸了 170 µm，显示约少 170 µm",
      "formula": "q = 1 + αΔT；x_ind = d/q（从固定点量）\ne(d) = x_ind − d = d(1/q − 1)\ne_rezero(d) = e(d) − e(d₀)",
      "paragraphs": [
        "取 α=17 ppm/K、ΔT=+10 K，名义一米的同一段材料伸长 +170 µm；独立真实参考在 +1 m 固定，显示误差为 −169.971 µm。",
        "在热态把 d₀=+100 mm 处的误差对零，d=+1 m 还剩 −152.974 µm。若固定点在中间且温度均匀，原本在两侧等距处的误差符号相反。所有数值为合成算例。"
      ]
    },
    {
      "label": "04 / MEASUREMENT",
      "title": "用多点拟合把零漂与比例漂移拆开",
      "paragraphs": [
        "每个温度下用独立量具记录多个位置的显示减参考，不只拿一个原点来拟合。截距的变化可反映零偏；斜率的变化可反映长度比例。残差若随位置弯曲或升降温路径分叉，先查温度梯度、基底约束和迟滞。",
        "独立参考也有温度与几何误差。要记录它的温补、线位和不确定度；同一只尺的读数不能反过来充当其标定真值。"
      ]
    },
    {
      "label": "05 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "本站尚未执行以下台架验证，未使用厂家内部测量数据。"
      ],
      "bullets": [
        "记录尺带、底座、夹块与参考点布局，固定坐标符号和所读资料版本。",
        "同步记录尺带与机架多点温度、真实参考和被测读数；等待达到规定稳定度。",
        "每个条件测近点、中点和远点，先保留原始零点，再比较重归零的残差斜率。",
        "留出至少一个长度和一个温度点作独立检验，分开报告安装重复性与不确定度。"
      ]
    },
    {
      "label": "06 / EXERCISE",
      "title": "把固定点改在中间，再画一次误差线",
      "paragraphs": [
        "纸面练习：在相同升温下把热固定点放中间，目标分别距其 −500、+500 mm，误差约 +84.986、−84.986 µm。安装改变后应重测，而不是直接把原系数写进补偿。",
        "本站只运行合成模型。产品图与手册版权归权利人；本站仅释义与链接。"
      ]
    }
  ]
});
window.SensorCaseOverviews["rls-ms10-thermal-datum"] = {
  "problem": "热态同一点重新归零以后，远处仍会留下与距离相关的偏差。",
  "method": "先定机械热固定点，再用稳定长度参考分开估计零偏与尺度斜率。",
  "boundary": "RLS 手册的载体系数不是整机有效系数；理想模型未验证现场安装。",
  "takeaway": "单点重新归零能消掉该点的截距误差，但远处仍会留下随距离变化的比例误差。"
};

// Append-only first-party metrology case; prior case bytes unchanged.
window.SensorCases.push({
  "id": "renishaw-rle-abbe-reference-lines",
  "maker": "Renishaw",
  "title": "两条测量线取平均，就能消掉阿贝误差吗？",
  "subtitle": "Renishaw RLE · 阿贝臂长 · 有符号的测量线",
  "question": "参考和反馈都测位移，却离工作线不同距离。带偏摆的滑台在两条线上的残差能直接求平均吗？",
  "summary": "先标测量线相对工作线的有符号偏移。对称时可消掉一阶项，不对称时应按臂长外推到工作线。",
  "published": "2026-06",
  "publicationLabel": "所读版本发布",
  "revision": "Renishaw RLE 安装指南 M-5225-0568-08-A2 · C.1–C.2",
  "verified": "2026-11-27",
  "evidence": "厂商安装指南几何模型 + 本站原创合成双线算例",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "error",
    "calibration",
    "debug"
  ],
  "conditions": "仅用所引指南版本中指定的 d·sinθ 投影几何；合成的两条测量线同一姿态、共同零基准、刚体。未运行激光系统，不把共模偏差当作已校正。",
  "sources": [
    {
      "id": "rle",
      "label": "Renishaw RLE 安装指南 · 第 73–74 页，附录 C.1 与 C.2",
      "url": "https://www.renishaw.com/resourcecentre/download/installation-users-guide-rle-fibre-optic-laser-encoder--121108?userLanguage=en#page=73",
      "date": "2026-06（PDF 版次）"
    }
  ],
  "blocks": [
    {
      "label": "01 / REFERENCE GEOMETRY",
      "title": "工作线、反馈线和临时参考线并不自动重合",
      "paragraphs": [
        "RLE 指南采用测量线与工作线相距 d、平台俯仰或偏摆 θ 的几何；该图景下阿贝项为 d·sinθ，小角度约为 d·θ，θ 用弧度。另一种几何不必满足同一个精确三角式。",
        "对同一角度，测量线在工作线不同侧可取带符号的 d；把它们都当正值会弄错校正方向。"
      ],
      "sourceIds": [
        "rle"
      ]
    },
    {
      "label": "02 / SYNTHETIC PAIR",
      "title": "一边 35 mm，另一边 25 mm，简单平均偏了",
      "formula": "e(d)=b+d·sinθ\nb=(d₊·e₋−d₋·e₊)/(d₊−d₋)",
      "paragraphs": [
        "合成同姿态：工作线上的残差 b=8 µm，d₊=+35 mm，d₋=−25 mm，θ=+0.4 mrad。两条线的残差约为 +22、−2 µm，算术平均 +10 µm，而按臂长外推在 d=0 得 +8 µm。",
        "θ 改为 −0.4 mrad 时，读数约为 −6、+18 µm，算术平均 +6 µm，外推仍为 8 µm。8 µm 是共同残差，不因外推而消失。"
      ]
    },
    {
      "label": "03 / LIMITS",
      "title": "两台仪器各自有偏差，就不能把斜率全当偏摆",
      "paragraphs": [
        "若两线各有独立标定残差、读数不是同一时刻，或者平台不满足刚体假设，双线拟合的截距与斜率都可能受污染；两线太近也会放大角度估计中的差分读数噪声。",
        "余弦误差是测量方向和行程方向不平行的投影误差；数据龄对应的是速度乘延迟。它们和阿贝臂长乘姿态变化是不同的证据路径。"
      ],
      "sourceIds": [
        "rle"
      ]
    },
    {
      "label": "04 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下为计划，本站尚未执行。先做静态多点比较，不上来就从运动记录反推补偿量。"
      ],
      "bullets": [
        "画出三条参考线和工作面的关系，标明每个偏移的符号与量具。",
        "在同一姿态、同一物理位置采两条线的数据，另外记录可复核的偏摆或俯仰。",
        "改变姿态符号或交换测线，观察与 d 成比例的项是否反转，识别各通道偏差。",
        "留出多个位置和速度工况；动态比较单独核实时间基准，再报告残差与量测不确定度。"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "什么时候能求平均，什么时候该改变装法",
      "paragraphs": [
        "纸面练习：两条线改成 +25、−25 mm 且仍满足共同残差假设，等权平均会回到 8 µm。若能将反馈和参考进一步靠近工作线，通常比增加数学补偿更直接地降低该几何敏感度。",
        "算例只用于隔离几何量；没有激光精度、认证或物理测量结论。厂商图片与手册图未复制，本站只作释义和链接。"
      ]
    }
  ]
});
window.SensorCaseOverviews["renishaw-rle-abbe-reference-lines"] = {
  "problem": "两条测量线对工件的偏移不同，同一微小偏摆会造成不同的位置残差。",
  "method": "给横向臂长定符号，在同一姿态下用两条线的残差外推，或把测量线移近工作线。",
  "boundary": "RLE 指南提供几何，双线数值是合成算例；未验证真实机械与时间同步。",
  "takeaway": "只有在臂长对称且其他偏差条件满足时，等权平均才抵消该几何项。"
};

// Append original round-robin overflow identity case; retain all existing case bytes.
window.SensorCases.push({
  "id": "rpi-rp2040-round-robin-overflow",
  "maker": "Raspberry Pi",
  "title": "三路 ADC 漏一笔，过了下一帧还会串道吗？",
  "subtitle": "RP2040 · 轮询通道 · FIFO 溢出后的样本身份",
  "question": "三路依次转换，DMA 每三个数拼一帧。一次 FIFO 溢出后，为什么 DMA 仍能填满缓冲区，三条曲线却可能持续串道？",
  "summary": "轮询按转换完成推进，DMA 按成功取出的结果计数。FIFO 丢一个结果后，两条计数轴会错开，直到有可信的新边界。",
  "published": "2026-11-19",
  "publicationLabel": "所读版本发布",
  "revision": "RP2040 Datasheet Release 13 · build 4c5ccacb2c2f（2026-11-19）；对照固定版 Pico SDK 源码与SDK 维护者勘误。",
  "verified": "2026-11-28",
  "evidence": "厂商手册与 SDK 注释对照 + 本站原创合成事件验证",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug"
  ],
  "conditions": "只讨论 RP2040，非 RP2350。所读版本定义自由运行、单 ADC 依次转换及 FIFO 搬运行为。合成模型选择 ADC 输入 0、1、2，不给出可直接部署的 DMA 配置，不假定三路同时采样。",
  "sources": [
    {
      "id": "ds",
      "label": "RP2040 Datasheet Release 13 · §§4.9.2.2–4.9.2.5、FCS 与 FIFO 表 591–592",
      "url": "https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf",
      "date": "2026-11-19（PDF build 日期）"
    },
    {
      "id": "sdk",
      "label": "Pico SDK · 固定提交的 hardware/adc.h（BSD-3-Clause）",
      "url": "https://github.com/raspberrypi/pico-sdk/blob/079c6f39023649b154152db30f1d781e884879bc/src/rp2_common/hardware_adc/include/hardware/adc.h",
      "date": "SDK 2.3.1（文中使用固定提交）"
    },
    {
      "id": "older",
      "label": "Raspberry Pi Pico SDK · 勘误 PR #2806",
      "url": "https://github.com/raspberrypi/pico-sdk/pull/2806",
      "date": "2026-02-08（勘误合并）"
    }
  ],
  "blocks": [
    {
      "label": "01 / TWO COUNTERS",
      "title": "ADC 在轮询，DMA 在数收到的字",
      "paragraphs": [
        "自由运行时，第一笔来自启动前 AINSEL 指定的输入；此后每次转换结束，AINSEL 转到 RROBIN 掩码的下一路。即使起始输入不在掩码里，第一笔仍来自起始输入。三路示例把起始设为 0、掩码设为 0x07；顺序就是 0、1、2 循环。",
        "FCS.EN 让结果进入 FIFO；FCS.DREQ_EN 配合阈值产生 DMA 请求，RP2040 系统 DREQ 表给 ADC 的编号为 36。它只控制搬运。FIFO 字包含转换值和可选错误位，没有通道号。FCS.OVER 是写 1 清除的粘滞状态，不能指出具体丢了哪笔或一共几笔。"
      ],
      "sourceIds": [
        "ds",
        "sdk"
      ]
    },
    {
      "label": "02 / ONE HOLE",
      "title": "少了一个结果，下一帧的三列仍会错开",
      "formula": "真实通道 = 转换号 mod 3\n软件贴的通道 = 已接收结果号 mod 3\n两者的相位差 = 已丢结果数 mod 3",
      "paragraphs": [
        "取 48 MHz 理想 ADC 时钟、背靠背每次 96 周期，转换间隔为 2 µs，三次构成 6 µs 的轮询；同帧首末转换节拍相差 4 µs。这里用转换完成事件计数，不把它当孔径测量，也不把 DMA 的完成时刻当采样时刻。",
        "在假定深度为 8 的合成例中，前八次结果（转换号 0–7）填满 FIFO，第九次（转换号 8，输入 2）到来时被丢弃，FIFO 仍保留前八字。此时搬运恢复，后续的转换号 9、10、11 顺利入队。软件收到的编号为 0、1、2、3、4、5、6、7、9、10、11……，第三组真实输入成了 0、1、0，下一组起会持续旋转成 1、2、0。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "03 / LIMITS AND RECOVERY",
      "title": "用新一轮启动恢复通道身份",
      "paragraphs": [
        "Release 13 手册与固定 SDK 2.3.1 源码都给出 8 字深。旧 SDK 2.2.0 的注释还写 4 字，维护者在勘误 #2806 说明两颗芯片均为 8 字；RP2040 的 4 字是过时资料。本站未量测硬件，合成模型用实际文档的 8 字，也用假想的 4 字对照，验证错位机制不依赖容量。即使恰好丢三笔，通道标签相位恢复也不能补回一整轮样本和时间。",
        "保守做法：将可能跨过溢出点的缓冲区标为无效，保存溢出证据，停止发布该代帧。暂停自由运行并等 CS.READY；确认 DMA 与软件不再并发取 FIFO，舍弃尾部，清理旧状态，重新明确 AINSEL 和掩码，先让新 DMA 就绪再开新轮询。检查粘滞位只能缩小受影响区间，不能倒推出首个丢样位置；具体驱动停机和寄存器写法须单独验证。"
      ],
      "sourceIds": [
        "ds",
        "sdk",
        "older"
      ]
    },
    {
      "label": "04 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下是拟验证步骤，本站尚未执行。只在适合该板的低压台架上用三路稳定且可区分的输入。"
      ],
      "bullets": [
        "冷启动多次，记录 AINSEL、掩码与第一组电平码，验证起始路和后续顺序。",
        "先建立无溢出的基线，再受控暂停消费，记录 LEVEL、FULL、OVER 与实际搬运字数。",
        "恢复消费但先不重启，检查电平码是否与按数组下标贴的通道标签错位；同时保留未溢出的对照。",
        "重新开始采集，核对旧代被拒绝、新代第一个完整组来源正确，并复验不同搬运负载。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "DMA 又填满了，能直接信任新帧吗？",
      "paragraphs": [
        "练习：设只丢一字，后续没有再丢，推导后续三个完整组的标签；再把假设改为恰好丢三字，解释为什么位置标签恢复后还必须标记时间缺口。把 DMA 计数、采样序号和有效帧数分成三个指标。",
        "与本站已有 RP2040 分数节拍案例相比，本例假定理想等间隔，重点是结果遗失后的通道身份；与 ADXL355 的读出证据案例相比，本例的 FIFO 无通道标签。本文只用原理释义、链接和原创算例，未复制手册图表（Release 13 文档许可为 CC BY-ND 4.0）。"
      ]
    }
  ]
});
window.SensorCaseOverviews["rpi-rp2040-round-robin-overflow"] = {
  "problem": "三路轮询的 DMA 缓冲区填满后，按下标贴出的通道标签仍可能错位。",
  "method": "区别转换号和接收号，先查 FIFO 溢出状态，再用已知起始通道开新一轮。",
  "boundary": "手册给出 8 字深；本站只验证合成事件，未测硬件最大可服务间隔。",
  "takeaway": "缺少通道标签时，少收到一笔就会错开后续相位；重新分组不能自己找回边界。"
};

// Append original ADC injected context queue case.
window.SensorCases.push({
  "id": "st-g474-injected-context-queue",
  "maker": "STMicroelectronics",
  "title": "三次定时触发，为什么第三路没有采到？",
  "subtitle": "STM32G474RE · ADC 注入转换的两级上下文队列",
  "question": "一帧三个采样窗口分别需要 A、B、C。定时器三次都准时，为什么第三个窗口仍可能空着，或者又采了一遍 B？",
  "summary": "两个队列位置装的是采样配置，不是结果。向满队列写入第三项会被忽略，空队或重用上一项取决于 JQM。",
  "published": "2025-03-14",
  "publicationLabel": "参考手册 Rev 9 修订日期",
  "revision": "STM32G474RE · ADC1；RM0440 Rev 9 §§21.4.20–21.4.21、表 67、图 99–102；另核对 ES0430 Rev 10 §§2.7.1–2.7.2。",
  "verified": "2026-11-30",
  "evidence": "厂商参考手册与勘误 + 本站原创合成时序验证",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug"
  ],
  "conditions": "仅讨论所引版本的 ADC1 独立注入组：JQDIS=0、JAUTO=0、JDISCEN=0，三个上下文各一项且使用同一外部触发。例中时刻为合成，未给定 PWM、DMA 或可直接烧录的配置，不当作同步采样。",
  "sources": [
    {
      "id": "rm",
      "label": "ST RM0440 Rev 9 · 表 67、§21.4.21、图 99–102",
      "url": "https://www.st.com/resource/en/reference_manual/rm0440-stm32g4-series-advanced-armbased-32bit-mcus-stmicroelectronics.pdf",
      "date": "2025-03-14（修订表）"
    },
    {
      "id": "es",
      "label": "ST ES0430 Rev 10 · ADC 注入队列勘误 §§2.7.1–2.7.2，pp. 14–15",
      "url": "https://www.st.com.cn/resource/en/errata_sheet/es0430-stm32g471xx473xx474xx483xx484xx-device-errata-stmicroelectronics.pdf#page=14",
      "date": "2026-11-02（Rev 10 修订表）"
    },
    {
      "id": "doc",
      "label": "ST STM32G4 文档索引 · 核对当前勘误编号和版次",
      "url": "https://www.st.com/en/microcontrollers-microprocessors/stm32g4-series/documentation.html",
      "date": "滚动更新，核验时列 Rev 10"
    }
  ],
  "blocks": [
    {
      "label": "01 / QUEUE CONTENT",
      "title": "两个 JSQR 条目放的是下一次怎么采",
      "paragraphs": [
        "一次写入 ADC_JSQR 定义一个上下文：触发源与边沿（JEXTSEL、JEXTEN）、序列长度（JL）和各序位通道（JSQx）。在使能上下文队列时，ST 定义最多两项。注入序列结束后才轮换到下一项；读取 JSQR 看到的是当时活动项，不是队列全景，也不是上一次结果的通道标签。",
        "RM0440 表 67 对 ADC1/2 注入组列出 JEXTSEL=0 对应 TIM1_TRGO、1 对应 TIM1_CC4。例子让三项都使用同一个已验证触发源，只更换通道。表映射不定义比较相位和周期，还要核对实际 TIM1 事件来源、计数方向、预装载和启动次序。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "02 / FULL THEN EMPTY",
      "title": "提前写第三项，可能比稍后补写更糟",
      "formula": "合成窗口：10 / 30 / 50 µs\nA 完成：14 µs；B 完成：34 µs\n推荐的模型补写时刻：16 µs，在 A 完成之后且留在 B 完成之前",
      "paragraphs": [
        "在第一个窗口之前写入 A、B。若在 12 µs 写入 C，A 尚未完成，队列仍满。按手册这次写入被忽略并置 JQOVF，原队列不变。定时器继续产生同样的三个触发，不代表 C 已排入队列。",
        "如果不重试，JQM=1 时前两项用完，50 µs 触发被忽略；JQM=0 保留最新活动的 B，第三次仍按 B 执行。在 JQM=1 的合成正常案例，16 µs 补 C，三个完成项才是 A、B、C。JQOVF 报告配置写入溢出，不证明数据寄存器拿到了哪个通道。"
      ],
      "sourceIds": [
        "rm"
      ]
    },
    {
      "label": "03 / TIMING BUDGET",
      "title": "序列完成、空队补写和结果归属分别验收",
      "paragraphs": [
        "这张时序表假定一项从触发到结束需 4 µs，包括示例中的全部采样和转换占用，时钟与采样孔径并未实测。实际应按 ADC 时钟、采样周期、分辨率、转换与同步延迟算边界，再测补写最坏延迟和余量。一次序列含三路时是顺序转换，不能复用这里的三次独立触发口径。",
        "ES0430 Rev 10 §§2.7.1–2.7.2 对 Z/Y/X 硅片列出两条限制：JQDIS=0、JQM=0 时，序列完成后改变注入触发源或极性，可能不等触发先转换；刚完成时写入比前一项更长的新上下文，可能合并上下文并漏掉前一序列。此模型固定触发源、极性和单项长度，没有覆盖这两条异常条件。核对实际 REV_ID；如改为多 ADC，还要另核 §2.7.11 的采样及逐次逼近重叠条件。"
      ],
      "sourceIds": [
        "rm",
        "es",
        "doc"
      ]
    },
    {
      "label": "04 / BENCH ACCEPTANCE",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "以下清单本站尚未执行。先固定可区分且在合法范围内的输入与采样条件，不在控制闭环上首次试验。"
      ],
      "bullets": [
        "把触发源、边沿、JSQR 写入时刻、JQM 和硅片版次留在同一份记录中。",
        "记录定时器事件、JQOVF 和 JEOS，在下一结果覆盖前读取 JDR1；观察标记与真正孔径分开表述。",
        "在合成时序对应的满队和空队场景核对 A、B、C 身份，对照同一时序下及时补写一组。",
        "在真实负载复核最晚补写时间、第三路有效性以及下一轮首路；按实测结果再决定换队列或改采样架构。"
      ],
      "sourceIds": [
        "rm",
        "es"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "为什么三次中断不等于采齐三路？",
      "paragraphs": [
        "练习：人为不补 C，比较 JQM 两种模式的有效结果数、通道集合和定时器事件数。用已知未溢出的 A、B、C 对照，说明为什么软件不能按第三个结果的到达次序给它标为 C。",
        "本例不同于已有的 H503 停转换误写和 G474 HRTIM 后分频案例：关注运行中配置队列的入队时序。只使用手册释义、原始链接和本站合成数据，不复用厂商图表或驱动代码。"
      ]
    }
  ]
});
window.SensorCaseOverviews["st-g474-injected-context-queue"] = {
  "problem": "定时器三个窗口都到了，注入上下文仍可能没装入第三路。",
  "method": "分别记录队列写入、完成与触发，按 JQM 判断空队与上个配置重用。",
  "boundary": "针对 STM32G474RE 注入组与指定手册；只验证合成时序，未测试台架和厂商勘误。",
  "takeaway": "事件数相等不能证明通道齐全，先核实结果属于哪一项配置。"
};

// Append original pseudo-differential range and offset code case.
window.SensorCases.push({
  "id": "st-g474-pseudodiff-common-mode",
  "maker": "STMicroelectronics",
  "title": "同样是 60 mV 差分，为什么只有一组能按规格采？",
  "subtitle": "STM32G474RE · 伪差分 ADC 的共模窗口和结果编码",
  "question": "当两根线都在 0 到 3.3 V 之间，且减出来是同一个数，能否直接连接伪差分 ADC？",
  "summary": "先检查两个引脚，再检查两者均值。落在引脚范围内，不代表共模满足差分转换规格。最后才把 12 位原码解释为差分电压。",
  "published": "2026-11-03",
  "publicationLabel": "厂商索引列出日期",
  "verified": "2026-11-30",
  "revision": "STM32G474RE；ST AN6606 Rev 1（封面 2026-10，索引 2026-11-03）、DS12288 Rev 6（p. 138 ADC 特性）",
  "evidence": "厂商应用笔记与数据手册 + 本站原创合成电压/编码验证",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "driver",
    "adc",
    "error"
  ],
  "conditions": "仅讨论所引手册版本的 STM32G474RE 且 VREF−＝VSSA＝0 V、VREF+＝3.3 V、12 位右对齐、不启用加偏移或过采样时的理想解释。四组静态值为合成，不给出引脚接线、采样触发或寄存器配置。",
  "sources": [
    {
      "id": "an",
      "label": "ST AN6606 Rev 1 · §§1.1–1.3、1.5–1.7 伪差分输入与编码",
      "url": "https://www.st.com/resource/en/application_note/an6606-introduction-to-adc-pseudodifferential-mode-on-stm32-mcus-stmicroelectronics.pdf",
      "date": "2026-10（封面月份）"
    },
    {
      "id": "ds",
      "label": "ST DS12288 Rev 6 · STM32G474 ADC 电气特性，p. 138",
      "url": "https://www.st.com/resource/en/datasheet/stm32g474re.pdf#page=138",
      "date": "Rev 6，2021-11（厂商发布记录）"
    },
    {
      "id": "idx",
      "label": "ST STM32G4 文档索引 · AN6606 版本与登记日期",
      "url": "https://www.st.com/en/microcontrollers-microprocessors/stm32g4-series/documentation.html",
      "date": "AN6606 Rev 1 索引登记 2026-11-03"
    }
  ],
  "blocks": [
    {
      "label": "01 / TWO LIMITS",
      "title": "两个引脚和它们的平均值，都必须过线",
      "formula": "Vdiff = Vp − Vn；Vcm = (Vp + Vn)/2\nVREF− = 0 V，VREF+ = 3.3 V\nDS12288 的差分共模：1.65 V ± 0.18 V → 1.47 到 1.83 V",
      "paragraphs": [
        "在对应引脚支持差分并正确设置的前提下，先分别验 Vp 与 Vn 是否处于转换电压范围，再验证平均值是否处于共模窗口。共模窗口不等于模拟引脚绝对最大额定值。"
      ],
      "sourceIds": [
        "ds",
        "an",
        "idx"
      ]
    },
    {
      "label": "02 / SAME DIFFERENCE",
      "title": "同样的 60 mV，不能同时承诺有效结果",
      "paragraphs": [
        "合成 A：1.68/1.62 V，差分 +60 mV，共模 1.65 V，两种范围检查都通过。合成 B：2.68/2.62 V，差分也为 +60 mV，但共模 2.65 V，已超窗口；不对 B 报出有效 ADC 码。",
        "加一个反向输入 C：1.62/1.68 V，共模仍为 1.65 V，差分符号相反。再看 D：3.31/−0.01 V，平均刚好 1.65 V，但两个引脚越出转换范围，仍然不合格。D 只做算术，不接实物。"
      ],
      "sourceIds": [
        "ds"
      ]
    },
    {
      "label": "03 / RAW CODE",
      "title": "零差分在半刻度，不是全零",
      "formula": "理想未取整 C = 2048 × (1 + Vdiff / 3.3 V)\n1 个差分码步 = 6.6 V / 4096 ≈ 1.611 mV\n零差分约 2048；A 约 2085；C 约 2011",
      "paragraphs": [
        "将差分结果按无符号原码读取，再围绕半刻度解释符号；例如直接把 2085 当 12 位二补码会得到错误方向。码值是理想值的就近近似，不宣称转换量化约定、偏置或器件误差在真实输入上恰好如此。"
      ],
      "sourceIds": [
        "an"
      ]
    },
    {
      "label": "04 / MEASUREMENT",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。先确认每个采样对的引脚、源阻抗、实际参考和采样时间；以下不包含超出引脚或共模规格的实物试验。"
      ],
      "bullets": [
        "用足够低阻、可设定的输入源或受控前端，在合法范围内测近零、正差分和负差分。",
        "在合法窗口内，小幅改变共模而保持已知差分；分别测两根引脚和参考，不只记相减结果。",
        "同时保存原始 ADC_DR、分辨率与对齐方式，校验软件符号和增益口径；采样切换时另查前端建立。",
        "如信号共模超窗，先处理偏置、输入缓冲或差分前端，再复测；不要用两点标定掩盖越界。"
      ],
      "sourceIds": [
        "an",
        "ds"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "把 −60 mV 放回原码和共模两张表",
      "paragraphs": [
        "把 A 两线对调，先验共模，再从近似原码 2011 代回公式：结果约 −59.6 mV。若把 A 两线同时抬高 1 V，即使减法仍是 60 mV，也不能沿用 A 的 ADC 预期。",
        "本文只链接官方资料并给原创算例，不转载厂商图表、不实测 CMRR，也不把某系列规格外推到其他 MCU 或电源条件。"
      ]
    }
  ]
});
window.SensorCaseOverviews["st-g474-pseudodiff-common-mode"] = {
  "problem": "两根输入都没超转换电压，差分还可能因共模超窗而不受保证。",
  "method": "先验单端范围和共模，再按半刻度解释原码，用同差分不同共模做对照。",
  "boundary": "只针对指定 STM32G474RE 条件和合成算例，未上板或量测抑制比。",
  "takeaway": "先确认两根线与共模都合规，再把无符号原码换算成有符号毫伏值。"
};

// Append original PWM-relative PTG phase-grid example.
window.SensorCases.push({
  "id": "dspic33ak-ptg-phase-burst",
  "maker": "Microchip",
  "title": "两轮 ADC 突发，为什么只多出一个采样相位？",
  "subtitle": "dsPIC33AK128MC106 · PWM→PTG→ADC 的跨周期相位叠加",
  "question": "同一 PWM 波形分两轮各取 25 点，第二轮晚 1 µs，一定能把 1 µs 的采样网格加密吗？",
  "summary": "把两轮折回同一个 PWM 周期再比较采样相位。整步偏移主要会重复旧点，接近半步才会填补窗口内部的空位。",
  "published": "2025-03",
  "publicationLabel": "所读版本发布",
  "verified": "2026-12-01",
  "revision": "dsPIC33AK128MC106；Microchip DS70005539 Rev C，§§26.1、26.5.2–26.5.2.1",
  "evidence": "厂商数据手册中的示例 + 本站原创整数纳秒模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "driver",
    "error"
  ],
  "conditions": "仅针对所读手册版本。厂商例采用 50 µs PWM 周期和 125 MHz PTG 时钟，同一 ADC1 的两个逻辑通道由同一请求触发，使用通道中断收集。后文折叠模型只使用名义定时器设定，不模拟 ADC 采样、转换和任一外设或 ISR 的实际传播延迟。",
  "sources": [
    {
      "id": "route",
      "label": "Microchip §26.1 · PTG 输入与输出路由",
      "url": "https://onlinedocs.microchip.com/oxy/GUID-04B5982F-17EC-4A6E-B7FE-72DF0A5463B9-en-US-3/GUID-FB1F20A4-94F6-4C68-823A-224D8304F88F.html",
      "date": "2025-03（DS70005539 Rev C 修订历史）"
    },
    {
      "id": "phase",
      "label": "Microchip §26.5.2 · 跨周期交错目标",
      "url": "https://onlinedocs.microchip.com/oxy/GUID-04B5982F-17EC-4A6E-B7FE-72DF0A5463B9-en-US-3/GUID-3D0D90F3-8728-4D29-9B5A-BF7E24003125.html",
      "date": "2025-03（DS70005539 Rev C 修订历史）"
    },
    {
      "id": "program",
      "label": "Microchip §26.5.2.1 · 触发序列、时钟与通道示例",
      "url": "https://onlinedocs.microchip.com/oxy/GUID-04B5982F-17EC-4A6E-B7FE-72DF0A5463B9-en-US-3/GUID-2E7D8299-10C4-41E3-93E4-B342F314E533.html",
      "date": "2025-03（DS70005539 Rev C 修订历史）"
    }
  ],
  "blocks": [
    {
      "label": "01 / ROUTE",
      "title": "每个 PWM 周期给一条起跑线",
      "paragraphs": [
        "厂商示例用 PWM1 的 PG1TRIGA 比较事件作为 ADC Trigger 2 来源，进入 PTG 输入 0。起始相位与比较值在示例中都设为零；PTG 每轮重新等这条事件，从它计时。PTG 的输出 12 映射到 ADC TRGSRC 30，示例让 ADC1 的逻辑通道 0 和 1 都选择这个源。这是同一请求，不是两个可独立错相的通道事件，也不等于两通道的模拟采样孔径重合。"
      ],
      "sourceIds": [
        "route",
        "program"
      ]
    },
    {
      "label": "02 / COUNT",
      "title": "每轮 25 个请求，第二轮改的是首延时",
      "paragraphs": [
        "示例先用一个定时器等首延时，再用另一个定时器给一轮内的请求留间隔。先走一次再回跳 24 次，得到 25 个请求；下一轮首延时从标注的 5 µs 增到 6 µs，之后恢复。125 MHz 的理想时钟步长为 8 ns。指令执行、硬件路由及等待逻辑均可能改变实际边沿间隔，不能直接从定时器装入值承诺测量波形。"
      ],
      "sourceIds": [
        "phase",
        "program"
      ],
      "formula": "模型：A[n] = 5000 + 1000n ns；B[n] = A[n] + Δ；n = 0…24"
    },
    {
      "label": "03 / FOLD",
      "title": "把两轮都对齐到各自的 PWM 起点",
      "paragraphs": [
        "令 Δ=1000 ns：A 相位 5…29 µs，B 相位 6…30 µs。两个列表有 24 个交点，50 个请求只占 26 个相位，窗口内部仍每隔 1 µs 一个点。这里是理想模型的结果，不能拿来判断厂商实物的边沿是否精确重合。",
        "换成合成的 Δ=496 ns（62 个 8 ns 步长），会有 50 个相位，内部相邻点交替相隔 496/504 ns。只是在重复波形的窗口里增加相位密度；各轮仍按原间隔采样，单次变化无法靠拼接重建。准确 0.5 µs 也不是 8 ns 网格上的整数倍。"
      ],
      "sourceIds": [
        "phase",
        "program"
      ]
    },
    {
      "label": "04 / CHECK",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。触发参考、模拟采样孔径（采样保持锁定信号的时刻）、转换完成、结果被 ISR 读取要分别记录。"
      ],
      "sourceIds": [
        "route",
        "program"
      ],
      "bullets": [
        "先用同一 PWM 事件作为相位零点，确认启动及稳态时钟和每轮 25 次请求，分开记录首延时与步间隔。",
        "实测两路是否各得到 25 条、是否有漏样和重复；核实 ADC 核仲裁、输入建立及最坏转换占用时间是否满足相邻请求。",
        "ISR 的 GPIO 只标软件响应。若核验模拟相位，用已知重复激励和实际 ADC 数据交叉确认；勿把不同 PTG/PPS 输出当作等延时复制。",
        "若需要一个 PWM 周期内三路不同相位，逐路查可用的直接 PWM/触发源、结果顺序和缓冲占用。PTGO12 只有一个直接 ADC 源；为 DMA 或其他型号重新验证路由与勘误。"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "改成恰好半步，跟单轮加速分别验证",
      "paragraphs": [
        "在纸上取 500 ns 的理想偏移，写出前两轮的前四个折回相位，再数完整两轮的不同点。答案是均匀 500 ns 网格、共 50 个不同相位。再假设第二轮波形突然变化，说明为什么两轮混排会让结果看似高采样率却不再代表同一条波形。",
        "手册与示例版权归 Microchip。本站链接原文，未转载代码或图，未运行固件；500 ns 和 496 ns 只用于原创练习，不能作为可直接写入硬件的配置。"
      ],
      "sourceIds": []
    }
  ]
});
window.SensorCaseOverviews["dspic33ak-ptg-phase-burst"] = {
  "problem": "请求数量翻倍，折回一个 PWM 周期后相位可能大量重叠。",
  "method": "每轮按 PWM 事件对齐，分别验首延时、间隔、不同相位的数量与 ADC 结果归属。",
  "boundary": "相位叠加要求输入随 PWM 重复；未实测；整数模型不含 PTG 指令延迟、ADC 仲裁或电路建立。",
  "takeaway": "先数不同的相位，再谈加密；要观察单次变化，就在一轮内真实加快采样。"
};

// Append original BCTU FIFO provenance exercise.
window.SensorCases.push({
  "id": "nxp-s32k344-bctu-fifo-identity",
  "maker": "NXP",
  "title": "ADC 通道顺序都对，怎么还会漏掉整组采样？",
  "subtitle": "S32K344 · BCTU 顺序列表、FIFO 水位与采样组归属",
  "question": "FIFO 里每条记录都按 P0、P1 交替，能确认每次定时器触发都留下了两条结果吗？",
  "summary": "水位告诉软件什么时候读，通道标签告诉软件读到什么；要核验有无整组丢失，还需要同一统计窗口内的独立触发证据。",
  "published": "2024-01",
  "publicationLabel": "所读版本发布",
  "verified": "2026-12-02",
  "revision": "S32K344 · MCSPTE1AK344 六步霍尔示例文档 0_1、RTD 3.0.0；S32K3xx ADC/BCTU/TRGMUX 培训（2024-02）",
  "evidence": "厂商公开配置与寄存器说明 + 本站原创丢失模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "针对所读示例版本的 FIFO1 中断路径。合成的 100 µs 周期用于对账练习；不代表示例的 eMIOS 时间基准、转换间隔、ADC 孔径或中断最坏延时。移植需复查目标版本的触发映射、忙时行为与数据出口。",
  "sources": [
    {
      "id": "demo",
      "label": "NXP · MCSPTE1AK344 六步霍尔示例，PDF 第 24 页",
      "url": "https://community.nxp.com/pwmxy87654/attachments/pwmxy87654/S32K%40tkb/191/1/MCSPTE1AK344%20-%206-step%20hall.pdf#page=24",
      "date": "2024-01（初版 0_1）"
    },
    {
      "id": "training",
      "label": "NXP · S32K3xx RTD 培训，ADC FIFO 结果寄存器",
      "url": "https://community.nxp.com/pwmxy87654/attachments/pwmxy87654/S32K/46171/1/S32K3_RTD_Training_ADC_BCTU_TRGMUX.pdf#page=30",
      "date": "2024-02（封面日期）"
    }
  ],
  "blocks": [
    {
      "label": "01 / ROUTE",
      "title": "一次 eMIOS 触发，ADC0 先采 P0 再采 P1",
      "paragraphs": [
        "示例选用 BCTU_EMIOS_0_3，配置 BCTU 启动 ADC0 双条目列表：P0 测直流母线电流，P1 测母线电压并结束列表。P0 转换结束后才做 P1；两个结果依次写入 FIFO1。相同的启动事件可以驱动整张列表，两个模拟采样时刻仍需分开考虑。"
      ],
      "sourceIds": [
        "demo"
      ]
    },
    {
      "label": "02 / WATERMARK",
      "title": "水位通知只反映 FIFO 的存量",
      "paragraphs": [
        "按示例描述，FIFO1 放入两条结果后达到通知条件，回调按当前计数持续取出结果。软件响应若延迟，读取边界可能与采样组边界错开；不能用一次回调代替一个触发周期。",
        "FIFO 结果可带触发源、ADC 实例和通道标签。相同定时器源重复触发时，源标签仍相同。要改成 DMA，先核实实际搬运宽度与字段是否保留。"
      ],
      "sourceIds": [
        "demo",
        "training"
      ]
    },
    {
      "label": "03 / ACCOUNTING",
      "title": "少一整组，剩下的标签照样交替",
      "paragraphs": [
        "合成输入：0、100、200 µs 各触发一次，每次应得到 P0、P1。假设丢掉中间两条，读到 P0、P1、P0、P1，顺序检查仍通过。若只丢中间 P1，未过滤的结果里会出现相邻两个 P0。",
        "用独立触发计数和完整排空后的结果计数对账，可发现少了两条；总数本身不能定位是哪一组，也不能区分触发未受理、FIFO 溢出或软件丢弃。对账窗口必须同起同止，并扣清前一窗口残留和在途转换。"
      ],
      "sourceIds": [
        "demo",
        "training"
      ],
      "formula": "模型：N预期 = 3 × 2 = 6；N读出 = 4；缺口 = 2 条"
    },
    {
      "label": "04 / CHECK",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。分别记录触发边界、转换结果和软件读取，必要时用已知模拟激励检验两个通道的采样孔径。"
      ],
      "sourceIds": [
        "demo",
        "training"
      ],
      "bullets": [
        "先停触发并清空旧结果，再建立采集窗口；结束时先停止新触发，等待在途转换完成并排空 FIFO，再对账。",
        "用独立捕获或计数器记录窗口内源事件，同时记录可用的硬件接受、溢出和结果计数；区分源发生与转换接受。",
        "仅用回调 GPIO 观察服务延迟。核查 P0 建立与转换、P1 建立与转换及余量；另核查最坏服务延迟期间是否会耗尽 FIFO 空位。",
        "若改成三路或并行 ADC，重查触发路由、目标掩码、各通道采样时刻、结果排序和组标识；不能沿用这里的双条目和水位假设。"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "删掉跨组的两条，再做一次对账",
      "paragraphs": [
        "从原序列删掉第一组的 P1 和第二组的 P0，剩下的仍是 P0、P1、P0、P1。即使知道恰好缺两条，也不能据此恢复两条的所属组。若要求逐组恢复或报错，需要可关联到结果的独立事件序号、时间或组标识，并验证它在故障时仍有效。",
        "NXP 原文版权归原权利人；本站链接原文、不转载图或代码。丢失示例为合成推演，未发现或声称原厂项目有这种故障。"
      ],
      "sourceIds": []
    }
  ]
});
window.SensorCaseOverviews["nxp-s32k344-bctu-fifo-identity"] = {
  "problem": "通道标签一直按正确顺序交替，仍可能漏掉整组采样结果。",
  "method": "把源事件和出队结果放在同一窗口内独立计数，再查异常发生在哪一级。",
  "boundary": "适用于所述顺序采样模型；计数只能检测缺口，不能恢复组归属；未实物复现。",
  "takeaway": "标签查来源，水位管通知，同一个窗口对账才能查缺口。"
};

// Append original ADS131M04 FIFO restart budget exercise.
window.SensorCases.push({
  "id": "ti-ads131m04-fifo-restart-budget",
  "maker": "TI",
  "title": "ADS131M04 停读后重启：为什么一帧能读完，两帧却来不及？",
  "subtitle": "两条 FIFO 深度、DRDY 窄脉冲和 SPI 恢复时序",
  "question": "正常运行每次 DRDY 只读一帧就够。若 MCU 停读几拍，能否用同一个等待中断的流程恢复？",
  "summary": "把正常读帧和停读恢复分开预算。在电平式 DRDY 下，第一帧后的窄脉冲可能漏检；采用连续两次完整读取时，第二次不能依赖这个脉冲。",
  "published": "2021-05",
  "publicationLabel": "所读版本发布",
  "verified": "2026-12-07",
  "revision": "ADS131M04 · TI 数据手册 SBAS890D，2021-05 修订；四通道、24 位字，正常数据响应",
  "evidence": "厂商 FIFO、SPI 与 DRDY 说明 + 本站原创时间预算模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "仅适用于所读版本的 ADS131M04。四通道、24 位 SPI 字、无寄存器命令改变响应；将“在下一次转换完成前读完”设为教学验收条件，不是 TI 规定的通用恢复期限。需验证目标板时钟、引脚配置、帧长和相位；本页不提供 MCU 触发映射。",
  "sources": [
    {
      "id": "rate",
      "label": "TI ADS131M04 Rev. D：表 8-2，数据率与 OSR",
      "url": "https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=21",
      "date": "2021-05（Rev. D）"
    },
    {
      "id": "frame",
      "label": "TI §8.5.1.5–§8.5.1.7：DRDY 与 SPI 帧",
      "url": "https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=36",
      "date": "2021-05（Rev. D）"
    },
    {
      "id": "fifo",
      "label": "TI §8.5.1.9.1：FIFO 与恢复条件",
      "url": "https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=38",
      "date": "2021-05（Rev. D）"
    },
    {
      "id": "trace",
      "label": "TI 图 8-20、8-21：SYNC 与连续两次读取",
      "url": "https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=39",
      "date": "2021-05（Rev. D）"
    },
    {
      "id": "sync",
      "label": "TI §8.5.2：同步脉冲与时序约束",
      "url": "https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=44",
      "date": "2021-05（Rev. D）"
    },
    {
      "id": "setup",
      "label": "TI §6.6：数字接口时序要求",
      "url": "https://www.ti.com/lit/ds/symlink/ads131m04.pdf#page=9",
      "date": "2021-05（Rev. D）"
    }
  ],
  "blocks": [
    {
      "label": "01 / FIFO",
      "title": "停读后不能按“只有一个新样本”处理。",
      "paragraphs": [
        "ADS131M04 的读取路径每通道最多保留两个样本。出现漏读后，FIFO 的两份数据可能都在等待读取。STATUS 中该通道的 DRDY 位会维持到两份样本都读出；它不是 FIFO 数量，也不能说明丢了哪次转换。",
        "TI 给出两条恢复路径：符合规格的 SYNC 脉冲清空 FIFO 并重同步，或快速连续读取两个完整数据包。图 8-21 是电平模式（DRDY_FMT=0）：第一包读完后 DRDY 可能出现很窄的脉冲。第二次读不能等这个边沿才开始。脉冲模式的停读表现另见 §8.5.1.5。"
      ],
      "sourceIds": [
        "fifo",
        "trace",
        "frame"
      ]
    },
    {
      "label": "02 / FRAME",
      "title": "先算两帧在 SPI 线上至少占多少时间",
      "paragraphs": [
        "示例保留全部四路，采用 24 位字，正常读数是一个响应字（NULL 命令链对应 STATUS）、四个通道数据字和一个 CRC 字，共 144 位。两次完整读取共 288 个 SCLK；保持手册规定的帧、片选和建立保持时序，不把两次读随意合并成一个长帧。",
        "用 8.192 MHz SCLK 算：单帧 17.578 µs，两帧 35.156 µs。32 kSPS 时一个输出周期为 31.250 µs：单帧比一个周期少 13.672 µs，两帧却多 3.906 µs。8 kSPS 时单周期 125 µs，同样两帧在零额外延时模型里剩 89.844 µs。32 kSPS 与 8 kSPS 分别对应表 8-2 所列高分辨率配置的 OSR 128 和 512（fCLKIN=8.192 MHz）。"
      ],
      "sourceIds": [
        "rate",
        "frame",
        "setup"
      ],
      "formula": "单帧位数 = (1 + 4 + 1) × 24 = 144\n两帧纯传输时间 = 288 / fSCLK"
    },
    {
      "label": "03 / PHASE",
      "title": "SPI 时钟够快，还要看来得及从哪一刻起读",
      "paragraphs": [
        "教学约定：从独立确认的转换完成边界算起，希望第二帧结束不晚于下一个边界。设 φ 为开始恢复前已经过去的时间，H 为两次读的片选开销、帧间等待等尚未计入 φ 的时间。这里不模拟 FIFO 覆盖顺序或中间发生新转换时驱动的实际行为；正余量也不自动通过电气或数据新鲜度验收。",
        "32 kSPS、10 MHz SCLK，两帧纯传输 28.800 µs。H=2.400 µs 时，φ=0 剩 0.050 µs；如果恢复晚 0.100 µs，余量就变成 −0.050 µs。别把 0.050 µs 当可靠裕量：板上还需要量实际开销、相位和抖动，并另设可接受余量。"
      ],
      "sourceIds": [
        "rate",
        "trace",
        "setup"
      ],
      "formula": "T余量 = 1 / fDATA − φ − 288 / fSCLK − H\n判断这条教学预算时，四项须用同一时间单位。"
    },
    {
      "label": "04 / BENCH",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。建议在非安全相关的低压台架，用同一时基记录读帧与应用重新发布的时间。恢复期间的帧先标“新鲜度待确认”，CRC 正确不等于知道该帧属于哪次转换。"
      ],
      "sourceIds": [
        "trace",
        "sync",
        "setup"
      ],
      "bullets": [
        "先捕获稳态 DRDY、CS、SCLK 和应用发布 GPIO，核字段、字宽、帧长与正常周期。",
        "人为暂停 SPI 读取，扫描多个恢复时刻。对照“等第二个边沿”与“首帧完成后按时序主动读第二帧”，观察是否出现漏读或读到下一转换边界。",
        "用已知模拟激励和独立参考关联应用恢复后的样本。在示波器同一时间轴上标出恢复开始、两次完整读取、重新对齐和首个确认可用结果。",
        "若预算不足，重新评估 fSCLK、输出数据率或按手册使用 SYNC；同步后另验滤波器建立与首个有效数据，不能把同步当作无条件立即可用。"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "算一组相位预算，再解释为什么要另验新鲜度",
      "paragraphs": [
        "把 SCLK 换成 10 MHz，32 kSPS 保持不变，令 H=0、φ=3 µs。求余量，并说明为什么即使一帧 CRC 正确也还需要查看时间线。答案：31.25 − 3 − 28.8 = −0.55 µs，未通过本题约定的期限；CRC 只验证帧内容的完整性，不能赋予采样时间。",
        "TI 手册版权归原权利人；本站只链接原文，不转载图或驱动。所有时间数字均为教学计算，不是硬件测量或特定板卡的推荐速率。"
      ],
      "sourceIds": []
    }
  ]
});
window.SensorCaseOverviews["ti-ads131m04-fifo-restart-budget"] = {
  "problem": "正常读一帧及时，停读后等待同样的中断却可能漏掉第二次读取。",
  "method": "查清 DRDY 模式、两次 SPI 读和恢复开始相位，再用同一时基确定何时恢复可用数据。",
  "boundary": "只验证合成预算；实际板卡时序与恢复帧的采样身份均未实测，不判断实际板卡表现。",
  "takeaway": "稳态看一帧；恢复看两帧、开始相位和首个已确认的新样本。"
};

// Append original EL5031-0011 integer timestamp analysis.
window.SensorCases.push({
  "id": "beckhoff-el5031-oversampling-next-latch",
  "maker": "Beckhoff",
  "title": "一包 20 个位置值，哪个才是采样时间？",
  "subtitle": "EL5031-0011 · EtherCAT 分布式时钟与 EnDat 过采样",
  "question": "报文里给了 20 个位置值和一个 64 位时间戳，能直接把它当第一点或最后一点的时间吗？",
  "summary": "先看时间戳指向哪个采样块，再给每个样本回填时间。这个方法还抓出了原厂手册算例里的 250 µs 算术差。",
  "published": "2025-07-01",
  "publicationLabel": "所读版本发布",
  "verified": "2026-12-08",
  "revision": "EL5031-0011 · 官方英文手册 v1.2.0（2025-07-01），§8.2、§8.3.2 与 §8.3.4",
  "evidence": "厂商过程数据定义 + 本站 64 位整数离线复算",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "适用范围限定为所读版本的 EL5031-0011，启用 StartTimeNextLatch（PDO 0x1A01），本算例为 DC Oversampling 20 Compact、1 ms SYNC0。解析前确认实际 PDO 映射、同步模式、块长度和 DC 时间域。不适用于别的型号、未启用 DC 的模式或没有同一语义的时间戳。",
  "sources": [
    {
      "id": "dc",
      "label": "Beckhoff v1.2.0 §8.2：过采样与过程数据时间戳",
      "url": "https://download.beckhoff.com/download/Document/io/ethercat-terminals/el5031-0011_en.pdf#page=127",
      "date": "2025-07-01（v1.2.0）"
    },
    {
      "id": "mapping",
      "label": "Beckhoff v1.2.0 §8.3.2：PDO 分配与 0x1A01",
      "url": "https://download.beckhoff.com/download/Document/io/ethercat-terminals/el5031-0011_en.pdf#page=129",
      "date": "2025-07-01（v1.2.0）"
    },
    {
      "id": "example",
      "label": "Beckhoff v1.2.0 §8.3.4：StartTimeNextLatch 与算例",
      "url": "https://download.beckhoff.com/download/Document/io/ethercat-terminals/el5031-0011_en.pdf#page=134",
      "date": "2025-07-01（v1.2.0）"
    },
    {
      "id": "online",
      "label": "Beckhoff InfoSys：相同定义与在线算例",
      "url": "https://infosys.beckhoff.com/content/1033/el5031-0011/16499593611.html",
      "date": "在线页未单列原始发布日期（核验 2026-12-08）"
    }
  ],
  "blocks": [
    {
      "label": "01 / REFERENCE",
      "title": "这个时间戳指向下一包，不指向收到报文的时刻",
      "paragraphs": [
        "官方定义把 StartTimeNextLatch 对应到下一次 SYNC0，也就是下一块样本的起点。当前收到的 position[0]…position[19] 是前一块。单个值的测量时间、报文被主站收到的时间、应用读出报文的时间，要在日志里分开。",
        "同类接口不要只凭字段名套公式：先看实际 PDO 配置是否带这 64 位字段，再从手册确认它是当前块锚点、下一块锚点，还是单独一条边沿的时间。"
      ],
      "sourceIds": [
        "dc",
        "mapping",
        "example"
      ]
    },
    {
      "label": "02 / REBUILD",
      "title": "从下一包的起点倒退一整个周期",
      "paragraphs": [
        "P 是 SYNC0 周期，N 是当前模式每块点数，i 是从零开始的样本下标。先减 P 得当前块起点，再按 i 个间隔往后数。本例 P=1,000,000 ns、N=20、每点相隔 50,000 ns。算法里的时间和时间差始终用纳秒。",
        "第 1 点、也就是下标 0，时间为 503330625066077000 ns；第 5 点、也就是下标 4，时间为 503330625066277000 ns；最后一点为 503330625067027000 ns。最后一点再加 50,000 ns 恰好接上下一块；若误把下一块锚点当当前块起点，20 个位置都会晚 1 ms。"
      ],
      "sourceIds": [
        "dc",
        "example"
      ],
      "formula": "T[i] = StartTimeNextLatch − P + i × (P / N)，0 ≤ i < N\n最后一点 + 单点间隔 = 下一块起点（本例周期可整除）"
    },
    {
      "label": "03 / SANITY CHECK",
      "title": "手册例题差 250 µs，先查时间有没有落进当前块",
      "paragraphs": [
        "官方 PDF 和所读在线算例的起点及间隔一致，但印出的第 5 点为 503330625066027000 ns，比复算值早 250,000 ns，甚至落在当前块起点之前 50,000 ns。这里指出的是印刷算例的算术不一致，不是实物或驱动故障，也不是对厂商出错原因的判断。",
        "完整 DC 时间已超出 JavaScript Number 的整数精确范围：本例第 5 点经 Number 再转回整数会少 8 ns，不能用它保存绝对时间戳。可用 BigInt、经确认的 uint64_t，或将原始绝对时间作为十进制字符串携带，到同一时间域再做整数差分。"
      ],
      "sourceIds": [
        "example",
        "online"
      ]
    },
    {
      "label": "04 / BENCH",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。台架目标是把过程数据里的位置和测量时间对齐。不要把报文到达间隔当成传感器采样间隔，也不要把每帧位置是否变化当成时间是否推进。"
      ],
      "sourceIds": [
        "dc",
        "mapping",
        "example"
      ],
      "bullets": [
        "保存连续实际 PDO 字节、采集时间与目标配置；从 ESI 或主站映射核对字段偏移、字节序、点数和 64 位解析，按配置另查状态。",
        "在同一稳定 DC 时间域检查每块前后边界；若相邻锚点差了多个周期，标出缺块或重启待查，不用旧位置填成新样本。",
        "对照独立时间参考或可同步的运动标记确认样本身份；把主站收包时间另列，不与 DC 时间直接相减，除非完成跨时钟对齐。",
        "换周期、采样因子或映射后重新核对设备规则。若 P 不能整除 N，不要把同一个截断间隔逐点累计，先核实设备的实际相位规则。"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "拿到一条可疑的时间，先检查它属于哪一包",
      "paragraphs": [
        "设一包有 4 点，周期 800 µs，下一块锚点在 12,000 µs。求当前块第 3 点。答：11,600 µs。若算出 12,400 µs，就把下一块的起点误当成当前起点，结果晚了整整 800 µs。",
        "本站仅复算公开原厂例题并运行独立整数模型，未读取实际 EtherCAT 流量、验证控制器行为或执行台架测试。厂商文档和图表版权归原权利人，本页只链接原文，不转载原图。"
      ],
      "sourceIds": []
    }
  ]
});
window.SensorCaseOverviews["beckhoff-el5031-oversampling-next-latch"] = {
  "problem": "一包带 20 个位置值，但唯一的 64 位时间戳写的是下一包的起点。把它当当前第一点，会让整包位置错配一个周期。",
  "method": "按 PDO 定义，从下一块起点减去完整周期，再按样本下标加回间隔。拿首末边界反查，并全程保留 64 位整数。",
  "boundary": "仅核对原厂文档和离线算例，未上板。文档算术出入不说明设备有故障，采样相位和实际报文仍需另测。",
  "takeaway": "先确认时间戳锚在哪一包，再给每点补时间；不要用收包时刻替代采样时刻。"
};
// Original AD4682/AD4683 rolling average transition case.
window.SensorCases.push({
  "id": "adi-ad4682-rolling-average-transition",
  "maker": "ADI",
  "title": "ADC 切到四点平均，哪一帧才没有旧样本？",
  "subtitle": "AD4682 / AD4683 · 滚动过采样与 SPI 读回",
  "question": "寄存器已经设成四点平均，下一帧也读到了。它里面是切换之后才采的四点吗？",
  "summary": "AD4682/AD4683 关闭过采样时仍更新 FIFO。切换后马上可以读结果，但其中可能仍混着切换之前的转换值。",
  "published": "2023-06",
  "publicationLabel": "所读版本发布",
  "verified": "2026-12-09",
  "revision": "AD4682 / AD4683 · 数据手册 Rev. A，pp. 18–21，图 36",
  "evidence": "厂商 SPI 读回与 FIFO 时序 + 本站原创离线阶跃模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug",
    "error"
  ],
  "conditions": "仅适用于所读版本 AD4682/AD4683 的滚动平均模式，且图 36 条件下的连续转换。示例切换到 OSR×4，不改参考电压、不复位、保持采样节拍，不开启分辨率增强。其它 ADC、正常过采样模式、复位或 REFSEL 切换，不能照搬此帧序。",
  "sources": [
    {
      "id": "fifo",
      "label": "ADI Rev. A p.18：滚动平均与 FIFO",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/ad4682-ad4683.pdf#page=18",
      "date": "2023-06（Rev. A 修订）"
    },
    {
      "id": "trace",
      "label": "ADI Rev. A p.19：图 36 切换时序",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/ad4682-ad4683.pdf#page=19",
      "date": "2023-06（Rev. A 修订）"
    },
    {
      "id": "reset",
      "label": "ADI Rev. A p.20：软件复位与 FIFO",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/ad4682-ad4683.pdf#page=20",
      "date": "2023-06（Rev. A 修订）"
    },
    {
      "id": "read",
      "label": "ADI Rev. A p.21：SPI 读回滞后一拍",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/ad4682-ad4683.pdf#page=21",
      "date": "2023-06（Rev. A 修订）"
    }
  ],
  "blocks": [
    {
      "label": "01 / FIFO",
      "title": "不开过采样，并不等于没有历史样本",
      "paragraphs": [
        "AD4682/AD4683 每次转换完成都向深度为 8 的 FIFO 推入一个样本，过采样开关不影响这个动作。改成 ×4 后，芯片使用最近四个转换结果，不需要重新等 FIFO 填满。",
        "这与凑齐四个新样本才输出一帧的分块平均不同：这里每个转换周期仍能读一个结果，相邻的四点窗口通常共享三个样本。两通道各自判断样本来源，不要把 SDO 线数当成平均点数。"
      ],
      "sourceIds": [
        "fifo",
        "read"
      ]
    },
    {
      "label": "02 / TIMING",
      "title": "把片选触发和读回结果分开标注",
      "paragraphs": [
        "设 S1、S2……是每次 CS 下降沿启动的转换，R6 是启动 S6 的同一次 SPI 事务读出的结果。图 36 中，S5 周期内写入滚动平均 ×4，R6 使用 S2、S3、S4、S5，不包括正在转换的 S6。",
        "如果采样严格等间隔，R6 这四点的算术时间中心是 S3 与 S4 的中点，比 S6 的 CS 下降沿早 2.5 个采样周期。这个中心不是沿线读完的时间，也不是对任意瞬态宣称固定的响应时刻。"
      ],
      "sourceIds": [
        "trace",
        "read"
      ],
      "formula": "R[k] 对应 S[k−4]…S[k−1]（图 36 所示 ×4 读回顺序）"
    },
    {
      "label": "03 / STEP",
      "title": "第一帧用了新规则，第五帧才全是新数据",
      "paragraphs": [
        "合成例子：S5 及之前输入为 0，S6 起一直为 4（演示单位，不是电压或板上码值）。R6 到 R10 的结果依次是 0、1、2、3、4。R9 还含 S5，R10 的窗口 S6…S9 才全部来自阶跃后。",
        "若业务要求切换后读数完全基于新输入，用首个可信转换序号 s 来判断：本例 R[k] 的窗口左端 k−4 必须不早于 s。别只按寄存器写成功设 valid；如果模拟前端还在建立，首个可信转换会更晚。"
      ],
      "sourceIds": [
        "fifo",
        "trace"
      ],
      "formula": "例：s = 6 → k − 4 ≥ 6 → R10 才满足条件"
    },
    {
      "label": "04 / BENCH",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。建议用同一时基捕获模拟阶跃标记、CS、SDI、SDO；让阶跃在目标 CS 之前稳定，并用无过采样基线确认第一个新样本。"
      ],
      "sourceIds": [
        "fifo",
        "trace",
        "read"
      ],
      "bullets": [
        "保存写配置的事务序号；用独立的采样序号记录每帧窗口的首末点，避免把 DMA 完成时间写成采样时间。",
        "先核对首帧是否符合图 36，再核对第一个纯新窗口；使用受控台架，不把教学数据当目标板验收阈值。",
        "复位、切换 REFSEL 或中断采样后，单独核对手册的 FIFO 重填和时序规则，不沿用连续转换的丢弃数量。",
        "保留原始帧与独立输入标记；如果帧丢失，不按接收计数继续判定新鲜度。"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "配置不变，模拟输入到 S8 才真正稳定怎么办？",
      "paragraphs": [
        "沿用 ×4 配置，若将 S8 视为第一个可信转换，首个纯净窗口出现在 R12（S8…S11）。R8 不能用来证明输入已稳定，因为它还没读到 S8。",
        "本站仅链接原厂文档，不转载原图或驱动；结果来自原始资料与合成模型验证，未测真实板卡、模拟建立时间、噪声或 SPI 服务裕量。"
      ],
      "sourceIds": [
        "fifo",
        "reset",
        "read"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-ad4682-rolling-average-transition"] = {
  "problem": "切成 ×4 后立即有结果，但第一帧的窗口不包含刚触发的转换，也可能仍是全部旧数据。",
  "method": "用图 36 为每帧标窗口首末点，独立确认首个可信转换序号，再用阶跃测试核对第一个纯新窗口。",
  "boundary": "仅核对原厂手册和离线模型，未上板；复位、参考切换和模拟建立须另验。",
  "takeaway": "第一帧按新设置计算，不等于第一帧全用新样本。"
};

// Original EL5131 counter preset and PDO mapping exercise.
window.SensorCases.push({
  "id": "beckhoff-el5131-pdo-counter-preset",
  "maker": "Beckhoff",
  "title": "EtherCAT 计数预置：完成位对了，为什么仍读错计数？",
  "subtitle": "EL5131 · RxPDO / TxPDO 字节布局与第二次预置确认",
  "question": "主站设完编码器计数，再改预置值。为什么 Done 还是 1，却不能说明第二笔成功？",
  "summary": "沿 EL5131 对象表拆出命令和回读的不同偏移，再用完整的置位、确认、清零序列区分两次预置。",
  "published": "2025-07-31",
  "publicationLabel": "所读版本发布",
  "verified": "2026-12-10",
  "revision": "Beckhoff EL5131 英文手册 1.4.0，p.155 与线上标准对象表",
  "evidence": "厂商对象映射与预置规则 + 本站原创离线字节和握手模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "driver",
    "debug",
    "calibration"
  ],
  "conditions": "限定 EL5131 通道 1 的 32 位 0x1600 RxPDO、0x1A00 TxPDO 所读映射版本，走 PLC 变量直接预置。例子给各映射段内偏移，不覆盖紧凑映射、其它端子、真实 EtherCAT 交换周期与控制器配置。",
  "sources": [
    {
      "id": "manual",
      "label": "Beckhoff EL5131 v1.4.0 p.155：预置与重置确认",
      "url": "https://download.beckhoff.com/download/Document/io/ethercat-terminals/EL5131_en.pdf#page=155",
      "date": "PDF 封面日期 2025-07-31（1.4.0）"
    },
    {
      "id": "map",
      "label": "Beckhoff 对象字典：0x1600、0x1A00、0x1C12、0x1C13",
      "url": "https://infosys.beckhoff.com/content/1033/el5131/9694134155.html",
      "date": "在线对象表未标原始发布日期；2026-12-10 核对"
    },
    {
      "id": "inputs",
      "label": "Beckhoff 输入：0x6000:03 与计数值",
      "url": "https://infosys.beckhoff.com/content/1033/el5131/9694070539.html",
      "date": "在线对象表未标原始发布日期；2026-12-10 核对"
    },
    {
      "id": "outputs",
      "label": "Beckhoff 输出：0x7000:03 与预置值",
      "url": "https://infosys.beckhoff.com/content/1033/el5131/9694085003.html",
      "date": "在线对象表未标原始发布日期；2026-12-10 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / DIRECTION",
      "title": "主站的输出，是端子接收的 RxPDO",
      "paragraphs": [
        "从端子视角命名：主站写给 EL5131 的计数预置命令与预置值由 0x1600 RxPDO 承载，是主站的过程输出；EL5131 回给主站的完成位与当前计数由 0x1A00 TxPDO 承载，是主站的过程输入。0x1C12 与 0x1C13 分别列出输出和输入的映射分配。",
        "调试时先写数据方向，再核对映射索引与应用字段：0x7000:03、0x7000:11 是命令与预置值，0x6000:03、0x6000:11 是完成位与当前计数。后者是活计数，并非原样回显的预置字段。"
      ],
      "sourceIds": [
        "map",
        "inputs",
        "outputs"
      ]
    },
    {
      "label": "02 / BYTE MAP",
      "title": "两边都是 bit 2，32 位值却不在同一个位置",
      "paragraphs": [
        "按对象表的位宽与补齐项相加，限定 0x1600 自身起始位置：预置位在第 0 字节 bit 2，32 位值从第 2 字节开始，共 6 字节。0x1A00 则是第 0 字节 bit 2 表示完成，当前计数从第 4 字节开始，共 16 字节；后面还有两个锁存值。",
        "下列是两条独立的合成 PDO 片段，不是完整帧，也不是要求发送的字节。假设没有新增脉冲，两边都能解析到 0x12345678；若把输入也从第 2 字节读四个小端字节，会得到 0x56780000。完成位仍然读得像是对的。"
      ],
      "formula": "0x1600 · 主站 → 端子：04 00 78 56 34 12\n0x1A00 · 端子 → 主站：04 00 00 00 78 56 34 12 00 00 00 00 00 00 00 00\n偏移从各 PDO 片段首字节起算，不是整个过程映像的偏移。",
      "sourceIds": [
        "map"
      ]
    },
    {
      "label": "03 / REARM",
      "title": "第二次预置，不能沿用第一次的完成位",
      "paragraphs": [
        "限定 PLC 变量直接预置，不混用零位脉冲或外部锁存。把值与命令配对发出，等到有效的新过程输入报告 done=1，再把命令置零，等有效输入确认 done=0，才进入下一次预置。文档说明，如同时激活多个预置来源，须撤销所有已激活命令后才可重新预置。",
        "合成例：置高完成 A 后一直不清，主站改值为 B 时仍读到 done=1，就会把 A 的回执误认成 B。逻辑应区分等待完成与等待清零两种超时；掉线、重启或输入无效时不把旧缓存的 done 当新回执。示例不承诺延迟几个总线周期，也不假定端子冻结了计数。"
      ],
      "formula": "空闲（已见 done=0） → 写值并置命令=1 → 等新 done=1 → 命令=0 → 等新 done=0",
      "sourceIds": [
        "manual",
        "inputs",
        "outputs"
      ]
    },
    {
      "label": "04 / BENCH",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。只考虑隔离、停止运动的增量编码器台架，不在运行中的控制系统试写计数。台架开始前确认允许的预置范围、方向、单位与计数模式。"
      ],
      "sourceIds": [
        "manual",
        "map"
      ],
      "bullets": [
        "从当前 ESI（设备描述）和主站实际映射抄出输入、输出偏移与宽度，保留完整配置。若用了紧凑映射件或位置不同，不直接复制例子。",
        "保存原始输入输出过程数据及周期号。核对每笔的发送值、命令 0→1、完成 0→1、撤销与完成 1→0；无效输入和判断超时另记。",
        "用两个不同预置值先在静止台架验证完整往返，再受控加入已知脉冲。把当前计数的变化和完成确认分开判定。",
        "离线回放漏掉清零、旧 done 缓存、错误数据偏移与过程输入无效四个反例。真实设备若未确认，保留状态为不确定，不以重试次数代替回执。"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "命令成功后，下一帧计数不等于预置值就一定失败吗？",
      "paragraphs": [
        "不一定。假设经过确认的预置值是 1000，完成后、该读数锁存前恰好新增 3 个正向计数，当前计数可以是 1003。要验证预置动作，回到命令与完成位的时序；要验证计数，则需要独立的脉冲与计数方向依据。",
        "本站只复算公开对象表并验证独立离线模型，未连接 EL5131、运行 TwinCAT 或捕获现场帧。本文使用的手册和对象表版权归原厂，只链接原文，不转载原图。"
      ],
      "sourceIds": [
        "manual",
        "inputs"
      ]
    }
  ]
});
window.SensorCaseOverviews["beckhoff-el5131-pdo-counter-preset"] = {
  "problem": "主站输出与端子接收是同一方向，但输入回读的计数不在同一字节偏移；未清除的完成位也不能确认第二次命令。",
  "method": "按 0x1600 / 0x1A00 分别查对象表，从活动映射算偏移；用命令与完成位的置位、清零顺序区分请求。",
  "boundary": "原厂资料与离线算例，未上板。仅限所读 EL5131 映射段，不代表实际过程映像、总线延迟或运行中的验收。",
  "takeaway": "输入输出分开解码，先看完前一笔清零回执再发第二笔。"
};

// Original STM32F103 quadrature digital-filter sampling example.
window.SensorCases.push({
  "id": "stm32f103-quadrature-filter-order",
  "maker": "ST",
  "title": "A、B 都没丢脉冲，为什么编码器一加速就反向计数？",
  "subtitle": "STM32F103RB TIM1 · 输入数字滤波与正交边沿次序",
  "question": "引脚 A/B 的脉冲数不变，单片机里的计数方向还能反过来吗？",
  "summary": "把输入滤波当成两条有延迟的路径，分别核对脉冲通过和相序保留。",
  "published": "2021-02-23",
  "publicationLabel": "所读版本发布",
  "verified": "2026-12-11",
  "revision": "ST RM0008 Rev 21，§14.3.16 / §14.4.1 / §14.4.7",
  "evidence": "厂商参考手册 + 本站独立的离线采样与状态模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "driver",
    "debug"
  ],
  "conditions": "按 RM0008 Rev 21 版本的 STM32F103RB TIM1 模式 3，CK_INT 假设 72 MHz、CKD=00。输入为原创理想方波，两路同极性且不同时翻转；未建模同步器、模拟传输、抖动、供电或目标板配置。",
  "sources": [
    {
      "id": "encoder",
      "label": "ST RM0008 Rev 21 §14.3.16、表 81：计数方向与滤波后边沿",
      "url": "https://www.st.com/resource/en/reference_manual/rm0008-stm32f103xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf#page=330",
      "date": "原厂目录 Rev 21：2021-02-23；2026-12-11 核对"
    },
    {
      "id": "filter",
      "label": "ST RM0008 Rev 21 §14.4.7：IC1F / IC2F 采样表",
      "url": "https://www.st.com/resource/en/reference_manual/rm0008-stm32f103xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf#page=351",
      "date": "原厂目录 Rev 21：2021-02-23；2026-12-11 核对"
    },
    {
      "id": "clock",
      "label": "ST RM0008 Rev 21 §14.4.1：CKD 与数字滤波采样时钟",
      "url": "https://www.st.com/resource/en/reference_manual/rm0008-stm32f103xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf#page=338",
      "date": "原厂目录 Rev 21：2021-02-23；2026-12-11 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / EDGE ORDER",
      "title": "外面 A 先跳，定时器里面不一定也是 A 先跳",
      "paragraphs": [
        "例子选 STM32F103RB 的 TIM1。A 接 TI1、B 接 TI2，两路都不反相；编码器模式 3（SMS=011）在两路有效边沿都计数。定时器用滤波后的 TI1FP1、TI2FP2 判方向：一次边沿的加减还取决于另一路当时的电平。",
        "按原厂表 81，在上述接法下，从 00 开始先 A 上升，得到 00→10→11→01→00，每步加一；若两路先后翻转，则是 00→01→11→10→00，每步减一。示波器只在输入端确认两路脉冲都没少，并不能确认滤波后的次序。"
      ],
      "sourceIds": [
        "encoder"
      ]
    },
    {
      "label": "02 / FILTER TIMING",
      "title": "先算两路延迟差，再算最短高低电平是否还过得去",
      "paragraphs": [
        "假定 TIM1 的 CK_INT 为 72 MHz，CKD=00，fDTS 就等于 72 MHz。给 A 的 IC1F 取 1100（二进制），每 16 个时钟采一次、连收 8 次；给 B 的 IC2F 取 0001，每个时钟采一次、连收 2 次。这是为了展示反例，不是推荐寄存器配置。",
        "离线模型把首个新电平采样的等待看作 0 至一个采样间隔，之后再等 N−1 个采样间隔，忽略未建模同步器及模拟链路。于是 A 相较 B 约多出 1.528–1.764 µs。这里算的是保守范围，不把手册滤波档位当实测延迟。"
      ],
      "formula": "A：Ts=16/72 µs，N=8；B：Ts=1/72 µs，N=2\nA−B 延迟差 ≈ [ (7×16−2)/72, (8×16−1)/72 ] µs\n下限 1.528 µs，上限 1.764 µs",
      "sourceIds": [
        "filter",
        "clock"
      ]
    },
    {
      "label": "03 / SYNTHETIC REPLAY",
      "title": "同样 32 个边沿，净计数从 +32 变成 −32",
      "paragraphs": [
        "假想每转 2048 个 A 电周期，理想方波占空比 50%，B 滞后四分之一电周期。3000 rpm 时相邻 A/B 原始边沿相差 2.441 µs，大于延迟差；6000 rpm 时只差 1.221 µs，已经小于延迟差，且 1.764 µs 还没跨过另一侧的 3T/4≈3.662 µs，所以先后正好倒过来。",
        "6000 rpm 时每路的高、低电平都各有 2.441 µs，仍长于两路各自所需采样时间。离线重复扫过 1024 个起始相位，每个取 8 个稳态电周期：不同滤波时，3000 rpm 为 16+16 个边沿、+32；6000 rpm 同样 16+16 个边沿、−32。两路同为 1100 时，6000 rpm 的模型恢复 +32；若同为更重的 1111，则该模型中两路持续不翻转。"
      ],
      "formula": "6000 rpm → 204.8 kHz（A 电周期频率） → T≈4.883 µs\nT/4≈1.221 µs < A−B 延迟差 < 3T/4≈3.662 µs\n各路每段高/低电平≈2.441 µs；最慢采样确认上界≈1.778 µs",
      "sourceIds": [
        "encoder",
        "filter"
      ]
    },
    {
      "label": "04 / BENCH",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。不连驱动电机或运动机构，用已知相序的低压两路方波发生器接隔离调试台架，先验证低速，再扫目标最高频率。模型不代表一台编码器、外围比较器或板子的实测结果。"
      ],
      "sourceIds": [
        "encoder",
        "filter",
        "clock"
      ],
      "bullets": [
        "记录实际 CK_INT、CKD、IC1F、IC2F、通道极性和输入映射；TIM1 时钟从实际时钟树核对，不拿 CPU 主频或 CNT 的预分频直接代替。",
        "同一时基记录引脚 A/B 的实际相邻边沿最小间隔，以及每路最短高、低电平；用发生器的相序作为方向基准。",
        "在每段稳定频率记录 CNT 的有符号变化和 DIR。先用已知相序建立加减基准；避免计数回卷歧义。不把引脚探头看到的边沿写成内部滤波后的波形。",
        "比较原配置与相同且较轻的滤波。把方向翻转、漏边沿与极性接反区分开，并补正反方向、占空偏差、噪声与最高频率；只保留满足两个时序裕量的设置。"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "两路都设一样，可以放心用最重的滤波吗？",
      "paragraphs": [
        "不行。相同设置能减少两路相对延迟，仍须检查是否每个高、低电平都留了足够采样时间。1111 需要 8 次、间隔约 0.444 µs，即使恰好在边沿采到第一次，理想确认也约需 3.111 µs；而此处高、低电平仅约 2.441 µs，连续样本凑不齐。",
        "把验收拆成两条：各路最短高低电平要覆盖该路确认时间加裕量；两路间最小边沿间隔要覆盖最坏延迟差加裕量。真实占空和相位不理想时，不要拿理想 T/4 直接当裕量。本文为原创合成回放，手册只链接原文，不复用原厂插图或固件。"
      ],
      "sourceIds": [
        "encoder",
        "filter"
      ]
    }
  ]
});
window.SensorCaseOverviews["stm32f103-quadrature-filter-order"] = {
  "problem": "两路脉冲都完整通过数字滤波，仍可能因延迟差让 A、B 的有效边沿对调。",
  "method": "从 CKD 与 ICxF 算各路确认时间，再同时比最短电平宽度与最小相邻边沿间隔。",
  "boundary": "原厂资料与离线回放，未上板。例子使用理想正交方波，不是芯片的实测延迟或转速上限。",
  "takeaway": "查正交计数不能只数脉冲；漏不漏和先后对不对，要分别验收。"
};

// Original count-continuity lesson; no device measurements.
window.SensorCases.push({
  "id": "baumer-eb260f-iolink-count-continuity",
  "maker": "Baumer",
  "title": "A/B 没有跳变：轴真的停了，还是编码器不再输出？",
  "subtitle": "Baumer EB260F · IO-Link 诊断模式与位置连续性",
  "question": "诊断读通、A/B 随后恢复，主站能确认中间没有漏数吗？",
  "summary": "区分驱动高阻、主动停止增量与正常静止。即使边沿恢复，也要独立确认累计位置是否有效。",
  "published": "2025-03-28",
  "publicationLabel": "所读版本发布",
  "verified": "2026-12-12",
  "revision": "Baumer 11731080 数据表 2025-03-28，第 2 页；系列功能说明 V1.1 §6.1",
  "evidence": "厂商数据表及功能手册 + 本站独立合成正交状态回放",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "driver",
    "debug"
  ],
  "conditions": "仅讨论指定货号、上述手册版本和 TTL/RS422 参数化条件。回放假定理想四相序列、接收端完全不接受区间内边沿，忽略毛刺和电气过渡；不假设设备恢复行为。",
  "sources": [
    {
      "id": "pins",
      "label": "Baumer 11731080 数据表第 2 页：R+/R− 与 TTL/RS422 输出",
      "url": "https://media.baumer.com/Baumer_EB260F.IR-2R092.VU6C1.01024L_EN_20250328_DS.pdf#page=2",
      "date": "2025-03-28 数据表；2026-12-12 核对"
    },
    {
      "id": "status",
      "label": "Baumer EB260 系列 V1.1 §6.1：质量告警、停止检测与驱动状态",
      "url": "https://media.baumer.com/Baumer_EB260x_EN_V1.1_SWH.pdf#page=29",
      "date": "2025-07-29 V1.1；2026-12-12 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / INTERFACE",
      "title": "IO-Link 读得到诊断，A/B 可能已经不再驱动",
      "paragraphs": [
        "先把型号限定在 Baumer EB260F.IR-2R092.VU6C1.01024L（货号 11731080）。数据表第 2 页写明：R+ 用于 IO-Link；SDCI 通信激活时，R− 进入高阻。若输出已参数化为 TTL/RS422 电平，A+、A−、B+、B− 也会进入高阻。",
        "触发条件是通信实际激活，不是只打开调试软件。不要把此条推广到其他接线版本或输出模式。接收器的偏置或失效保护可能在高阻时仍给 MCU 一个稳定逻辑值：读到 00 或 11，不表示编码器正在驱动，也不表示轴静止。"
      ],
      "sourceIds": [
        "pins"
      ]
    },
    {
      "label": "02 / DIAGNOSIS",
      "title": "同样不再跳变，先区分静止、停止检测、高阻",
      "paragraphs": [
        "轴真静止、检测正常：驱动仍在工作，计数不变并不异常。另两种情况不能仅靠 A/B 的逻辑值区分。系列手册 §6.1 把可配置的信号质量警告与低于 10% 的情况分开：低于 10% 时位置检测和增量输出停止，但驱动器仍处于活动状态。",
        "高阻是另一类状态。除了上述明确的通信模式切换，系列手册还列出驱动器热过载和非易失存储错误可能使方波输出进入三态。不能用一个“有告警”位推断输出电气状态，也不能用没有跳变反推具体故障。"
      ],
      "sourceIds": [
        "pins",
        "status"
      ]
    },
    {
      "label": "03 / REPLAY",
      "title": "A/B 恢复跳变，之前漏掉的 256 计数不会自动补回来",
      "paragraphs": [
        "做一个与通信协议无关的离线反例：1,024 个 A 周期/转，匀速 600 rpm，虚构接收端有 6.25 ms 没接受任何边沿。差分接收和重新启用时的毛刺都不建模。整段恰好走过 64 个完整正交周期，四种起始 A/B 状态都回到原值。",
        "同样的端点也可以来自全程静止。恢复后两种情况都可继续产生合法跳变，但历史计数差 256。这个数字是合成反例，不是该产品的停更时间、丢数、恢复流程或设备实测指标。"
      ],
      "formula": "600 ÷ 60 × 1,024 × 0.00625 = 64 个 A 周期\n×4 计数：64 × 4 = 256；256 mod 4 = 0，A/B 端点相同",
      "sourceIds": [
        "pins"
      ]
    },
    {
      "label": "04 / BENCH",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。只在隔离的低压验证台进行，不在运行机器上切换诊断或制造故障；先用可控输入和合成状态测试软件。以下为待执行方案，不是现场结论。"
      ],
      "bullets": [
        "记录完整型号、实际输出电平配置、SDCI 开启与退出时刻；同时保存独立位置参考和差分 A/B。先确认本机 I/O 与探头允许的电平和负载。",
        "保持同一时基，记录编码器诊断、差分接收器逻辑输出及计数器。把驱动状态与接收器输出分开记录；不能从 MCU 静态逻辑电平判断高阻。",
        "先做健康静止基线，再在可控条件下比较独立参考确认仍在运动的情况。验证诊断来得晚时，固件能标记可能漏数的区间，而不是把零增量当零速度。",
        "重新有边沿后分别验收“能接收新增量”和“累计位置已恢复有效”。若不能证明这一段无漏计，使用独立绝对参考或按应用要求回零后再恢复位置有效。"
      ],
      "sourceIds": [
        "pins",
        "status"
      ]
    },
    {
      "label": "05 / EXERCISE",
      "title": "通信退出后第一笔 +1 合法，为什么还不能给出可信位置？",
      "paragraphs": [
        "+1 只证明恢复后一个相邻状态可解码，不能证明失效区间没有跨过整周期。接收代码可以分别维护“输入可用”和“累计位置有效”，不要在第一笔新边沿到来时同时恢复两者。",
        "如果应用需要多圈位置，一次单圈参考边沿通常也不足以补齐圈数。先定义恢复所需的独立证据，再决定是否能继续输出累计位置。本文计算和练习为原创，原厂手册仅链接，不转载图表或软件。"
      ],
      "sourceIds": [
        "status"
      ]
    }
  ]
});
window.SensorCaseOverviews["baumer-eb260f-iolink-count-continuity"] = {
  "problem": "接收端看见 A/B 不变，既可能是正常静止，也可能是停止检测或驱动进入高阻。",
  "method": "先对齐诊断状态、差分输出和独立位置，再分别核验新边沿与累计计数。",
  "boundary": "依据指定型号的数据表与系列手册；256 计数是合成反例，未做实物验证。",
  "takeaway": "恢复跳变可以恢复增量接收，不能凭空补回漏掉的历史计数。"
};

// Original bidirectional sample-skew teaching model; no device measurements or copied figures.
window.SensorCases.push({
  "id": "ti-sincos-sample-skew-bidirectional",
  "maker": "TI",
  "title": "正转标定把椭圆校圆了，为什么反转误差反而更大？",
  "subtitle": "Sin/Cos · 双向速度扫查，分离静态相差与采样时差",
  "question": "只用一个方向的相图，能分清静态相差和两路采样时差吗？",
  "summary": "比较正反转的相差，用截距识别静态量、用斜率估计等效时间差；对留出方向单独验收。",
  "published": "2015-06",
  "publicationLabel": "TI 指南首版",
  "verified": "2026-12-13",
  "revision": "TI TIDUA05B（2025-03 修订）§4；ADS8354 SBAS556B（2014-08 修订）§7.8",
  "evidence": "厂商参考设计和数据手册；本站原创工况、全周期离线模型与正反向留出测试",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "calibration",
    "debug"
  ],
  "conditions": "参考设计与芯片资料限所列版本。离线模型使用恒定有符号电频率、理想归一化两路、固定静态相差与孔径时间差、全周期采样及理想参考，不含噪声、滤波、变速或粗计数。",
  "sources": [
    {
      "id": "guide",
      "label": "TI TIDA-00176 / TIDUA05B §4 · 双通道同时采样参考设计",
      "url": "https://www.ti.com/lit/ug/tidua05b/tidua05b.pdf#page=16",
      "date": "2015-06 首版；2025-03 修订；2026-12-13 核对"
    },
    {
      "id": "adc",
      "label": "TI ADS8354 规格书 §7.8 · 采样时序参数",
      "url": "https://www.ti.com/lit/ds/symlink/ads8354.pdf#page=9",
      "date": "2013-10 首版；2014-08 修订；2026-12-13 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / PROBLEM",
      "title": "同是椭圆，原因未必是传感器不正交",
      "paragraphs": [
        "如果 COS 先采、SIN 后采，编码器在两次采样之间已经转过一点。匀速时，那一点看起来就像固定的正交误差。只看一个方向、一档转速的椭圆，辨不出相差来自传感器本身，还是来自两次采样的时差。"
      ]
    },
    {
      "label": "02 / MODEL",
      "title": "固定相差不随转向改变，固定时间差对应的角度会变号",
      "paragraphs": [
        "以 COS 采样时刻的独立电角度 θ 为参考，令 fₑ 是带符号的电频率（Hz），Δt 是 SIN 相对 COS 晚采的时间，φ₀ 是静态相差。只考虑恒速、已归一化且无噪声的两路信号。不同速度下仍需按同一角度参考对齐，不能用 DMA 回调时刻或数组下标当参考。"
      ],
      "formula": "x = cos θ；y = sin(θ + ψ)\nψ = φ₀ + 2π fₑ Δt\ny = cos ψ · sin θ + sin ψ · cos θ"
    },
    {
      "label": "03 / REPLAY",
      "title": "正转补得越准，反转可能错得越多",
      "paragraphs": [
        "原创离线模型取 φ₀ = 0.7°、Δt = 8 µs。把 +800 Hz 拟合出的 3.004° 固化为静态校正量，正转恢复到浮点舍入误差，−800 Hz 却从未补偿的约 1.604° 恶化到约 4.608° 峰值电角误差。后者是全周期逐点计算结果，不是机械角误差或设备指标。",
        "让相差对有符号电频率拟合一条直线：−800、−400、0、+400、+800 Hz 得到 −1.604°、−0.452°、0.700°、1.852°、3.004°，截距是静态相差，斜率换算回 8 µs。模型的 0 Hz 是分多个角度停稳采集，不是固定一个角度采集。"
      ],
      "formula": "v = [y − x·sin(ψ̂)] / cos(ψ̂)\n角度误差 = wrap(atan2(v,x) − θ)\nΔt = (ψ₊ − ψ₋) / (4π f)，其中 ψ 用弧度，f > 0"
    },
    {
      "label": "04 / DESIGN",
      "title": "先定位哪一段在延迟，再决定怎么改",
      "paragraphs": [
        "TI TIDA-00176 参考设计使用 ADS8354 同时采样 SIN/COS，是替代顺序采样的一种架构；这不表示所有板上的通道时间都一致，也不能把芯片的典型孔径延迟当作通道间时差。模拟滤波、同步参考和通道顺序都可能形成等效时差。速度斜率只能先给出线索，不能单凭它判定 ADC 延迟。",
        "若需要达到规定的动态误差，优先对齐两路采集时刻。只能顺序采样时，可在证明确有稳定固定时差后，研究按时间戳插值或基于速度的相位校正；加减速、过零反转、数据缺帧和非线性相位响应必须另验。本文不提供特定 MCU 的触发、DMA 或寄存器配置。"
      ],
      "sourceIds": [
        "guide",
        "adc"
      ]
    },
    {
      "label": "05 / BENCH",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。以下用同轴独立参考或可控同源模拟激励做对照，分别记录采集端、参考端和软件交付时刻。"
      ],
      "bullets": [
        "先覆盖多个静态电角度，确定零位、偏置和增益，不用一小段椭圆弧拟合完整相图。",
        "用同一参考分别采正反转和两档以上速度，角度覆盖与采样序号一致。用未参与拟合的速度和方向分别验收绝对误差。",
        "仅在隔离台架上交换采样顺序或换为同时采样。若斜率随顺序反转，再用已知模拟激励确认采样链；不要把 DMA 到达标记当作采样孔径。",
        "分别报参考误差、定时不确定度和动态峰值。若相差不再随速度近似线性或接近模型病态区，不要继续套一个固定延迟。"
      ],
      "sourceIds": [
        "guide",
        "adc"
      ]
    }
  ]
});
window.SensorCaseOverviews["ti-sincos-sample-skew-bidirectional"] = {
  "problem": "单向单速标定能把时差混入静态正交校正，反转后误差可加重。",
  "method": "按独立电角度对齐，扫双向电频率，分离相差截距与斜率，并做留出验收。",
  "boundary": "TI 设计用于对照采样架构；数值是理想合成模型，未做实物验证。",
  "takeaway": "校圆只说明当前工况拟合得好；反向、变速和参考对齐另验。"
};

// Original STM32F103 circular-DMA state example; not a board measurement.
window.SensorCases.push({
  "id": "stm32f103-dma-wrap-history",
  "maker": "ST",
  "title": "HT 和 TC 都置位了，为什么还数不清 DMA 写过几圈？",
  "subtitle": "STM32F103 · 三路 ADC 扫描、循环缓冲覆盖与丢帧判定",
  "question": "两次快照的 CNDTR、HTIF 和 TCIF 相同，期间写过的数据就一样多吗？",
  "summary": "用 12 个半字记录三路 ADC，比较 5 帧和 9 帧后的 DMA 快照。三项寄存器状态完全一样，缓冲却已经换了一圈。",
  "published": "2021-02",
  "publicationLabel": "所读手册修订",
  "verified": "2026-12-14",
  "revision": "STM32F103RB ADC1 / DMA1 CH1；ST RM0008 Rev 21 §13.3.3–13.4.4",
  "evidence": "厂商参考手册及本站原创离线状态模型；没有板级时延或吞吐实测",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug"
  ],
  "conditions": "仅讨论 STM32F103RB、手册所列版本和已建立的 ADC1 一次三通道顺序扫描。算例假设每次触发都完成扫描、每个转换都搬运成功、DMA 从已知起点开始、期间不清标志；未提供定时器配置。",
  "sources": [
    {
      "id": "circle",
      "label": "ST RM0008 Rev 21 · 循环模式与半传输/完成事件",
      "url": "https://www.st.com/resource/en/reference_manual/rm0008-stm32f103xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf#page=278",
      "date": "2021-02 手册修订；2026-12-14 核对"
    },
    {
      "id": "map",
      "label": "ST RM0008 Rev 21 · 表 78：DMA1 请求映射（ADC1 → 通道 1）",
      "url": "https://www.st.com/resource/en/reference_manual/rm0008-stm32f103xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf#page=282",
      "date": "2021-02 手册修订；2026-12-14 核对"
    },
    {
      "id": "flags",
      "label": "ST RM0008 Rev 21 · DMA_ISR：HTIF、TCIF 和 TEIF 为独立状态位",
      "url": "https://www.st.com/resource/en/reference_manual/rm0008-stm32f103xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf#page=284",
      "date": "2021-02 手册修订；2026-12-14 核对"
    },
    {
      "id": "remaining",
      "label": "ST RM0008 Rev 21 · DMA_CNDTRx 剩余传输项",
      "url": "https://www.st.com/resource/en/reference_manual/rm0008-stm32f103xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf#page=287",
      "date": "2021-02 手册修订；2026-12-14 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / QUESTION",
      "title": "只有两盏状态灯，不是两只计数器",
      "paragraphs": [
        "RM0008 将 HTIF、TCIF 定义为半传输和传输完成的标志位。循环模式会自动重装剩余项数，读出的 CNDTR 反映当前环内位置，不记录经过了几次重装。中断和回调负责通知；如果处理长期推迟，重复完成不能靠两个已置位的状态位逐次追回。"
      ],
      "sourceIds": [
        "circle",
        "flags",
        "remaining"
      ]
    },
    {
      "label": "02 / REPLAY",
      "title": "5 帧和 9 帧，两份快照都只看到「剩 9」",
      "paragraphs": [
        "假设每帧是同一触发后的三路顺序转换，A/B/C 各占一个 16 位槽。环共 12 项，每半区是两帧。从干净状态开始，不清标志且全部传输完成。写入第 5 帧后，第一半区是 [5,2]，第二半区是 [3,4]；写入第 9 帧后，第一半区是 [9,6]，第二半区是 [7,8]。两份都是 CNDTR=9、HTIF=1、TCIF=1，第一半区还分别混着两轮数据。方括号内是合成帧号，不是 ADC 替你存的元数据。"
      ],
      "formula": "5 × 3 = 15 项；9 × 3 = 27 项\n15 mod 12 = 27 mod 12 = 3；CNDTR = 12 − 3 = 9",
      "sourceIds": [
        "circle",
        "map",
        "remaining"
      ]
    },
    {
      "label": "03 / DEADLINE",
      "title": "从 DMA 交出半区到下一次写回该半区",
      "paragraphs": [
        "用真实首个覆盖点定上限。合成例：触发间隔 100 µs，三笔 DMA 写入相对触发为 +5/+10/+15 µs。第二帧最后一笔在 115 µs 完成，第五帧第一笔在 405 µs 覆盖前半区，窗口为 290 µs。若回调到 390 µs 才到，剩下不到 15 µs，而不是从回调起再给 290 µs。必须在 405 µs 之前完成拷贝或使用；示例数值不是定时预算保证。"
      ],
      "formula": "前半区首个覆盖窗口 = 405 − 115 = 290 µs\n预算含中断延迟 + 任务等待 + 读取/拷贝 + 余量",
      "sourceIds": [
        "circle"
      ]
    },
    {
      "label": "04 / OWNERSHIP",
      "title": "没法证明连续，就先停止交付那段数据",
      "paragraphs": [
        "如果只要最新数据，可以丢弃无法确认的一段并显式标记断流，再从已确认的边界获取新块；如果一帧也不能漏，就要证明最坏消费时延小于覆盖窗口，或改为更大的明确交接缓冲和可验的独立计数。不要用同一条可能合并的 IRQ 软件计数反过来证明没合并。独立触发计数本身也只证明发出过触发，不证明 ADC 接受、完成并搬走每一帧。",
        "证据分三列：触发数、完整扫描或可识别帧数、消费端确认的块数。若窗口已失或边界不明，重建帧对应关系前不拼接 A/B/C，不因没有 TEIF 就补出一个确定的丢帧数量。"
      ]
    },
    {
      "label": "05 / BENCH",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。优先用隔离低压台架和可区分每帧的外部标记，手册只链接，不转载图表或代码。"
      ],
      "bullets": [
        "先确认 ADC1 三通道顺序、DMA1 通道 1 请求源唯一、两侧 16 位和起始 12 项；用已知输入区分三个 rank。",
        "同时记录独立触发参考、可识别数据、半区移交与消费者完成时刻；验证已知最慢一次也在首个覆盖前结束。",
        "故意延迟消费者，再单独延迟中断处理。比较无损、块被覆盖和只留下重复标志的三种轨迹；都不要从回调次数反推样本数。",
        "验收一次长暂停：系统不交付混合半区，连续性显式失效，并在确认的块边界重新开始；记录恢复条件和不可知区间。"
      ],
      "sourceIds": [
        "map",
        "flags"
      ]
    }
  ]
});
window.SensorCaseOverviews["stm32f103-dma-wrap-history"] = {
  "problem": "HT 和 TC 都置位，环内写指针也相同，中间仍可能多写一整圈。",
  "method": "分别确认实际写入、首个覆盖时刻与块移交，不能只拼快照。",
  "boundary": "ST 手册说明寄存器语义；离线反例未测实际 DMA 性能。",
  "takeaway": "回调晚到不会延长缓冲区的安全读取窗口；先用最坏时序核验交接。"
};

// Original timing illustration from public ST documentation; not board data.
window.SensorCases.push({
  "id": "stm32g431-adc-keep-first-or-second",
  "maker": "ST",
  "title": "STM32G431 双采：该留第一笔，还是第二笔？",
  "subtitle": "三路顺序扫描 · 两条 ADC 勘误的条件和时间账",
  "question": "同一个输入连续转两次时，为什么手册有两种相反的保留规则？",
  "summary": "先查芯片版本，再分清是切换输入干扰当前转换，还是 ADC 长时间空闲后的首笔异常。最后把多出的转换计入扫描预算。",
  "published": "2026-11",
  "publicationLabel": "所读勘误修订",
  "verified": "2026-12-20",
  "revision": "STM32G431xx / G441xx；ES0431 Rev 10 表 2/3、§2.5.8–2.5.9；AN5346 §3",
  "evidence": "厂商勘误和应用笔记；本站原创离线时序模型，非板级采样",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug"
  ],
  "conditions": "先通过 DBGMCU_IDCODE.REV_ID 和表 2 核对硅片版本。只分析单个 ADC 的三通道顺序扫描；无实物、无可直接套用的配置。",
  "sources": [
    {
      "id": "scope",
      "label": "ES0431 Rev 10 · 表 2/3：芯片修订和影响范围",
      "url": "https://www.st.com/resource/en/errata_sheet/es0431-stm32g431xx441xx-device-errata-stmicroelectronics.pdf#page=3",
      "date": "2026-11；2026-12-20 核对"
    },
    {
      "id": "rules",
      "label": "ES0431 Rev 10 · §2.5.8 和 §2.5.9",
      "url": "https://www.st.com/resource/en/errata_sheet/es0431-stm32g431xx441xx-device-errata-stmicroelectronics.pdf",
      "date": "2026-11；2026-12-20 核对"
    },
    {
      "id": "scan",
      "label": "AN5346 · §3 双采的时序和通道切换",
      "url": "https://www.st.com/content/st_com/en/technical-documents/an5346-stm32g4-adc-use-tips-and-recommendations-stmicroelectronics_asset/chunk-002-topic-an5346-adc-errata-limitation.html",
      "date": "2019-10；2026-12-20 核对"
    },
    {
      "id": "timing",
      "label": "DS12589 Rev 6 · ADC 总转换时间口径",
      "url": "https://www.st.com/resource/en/datasheet/stm32g431cb.pdf#page=119",
      "date": "Rev 6；2026-12-20 核对"
    },
    {
      "id": "rain",
      "label": "DS12589 Rev 6 · 表 61 采样档位与输入阻抗条件",
      "url": "https://www.st.com/resource/en/datasheet/stm32g431cb.pdf#page=121",
      "date": "Rev 6；2026-12-22 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / SCOPE",
      "title": "两条规则处理的不是同一件事",
      "paragraphs": [
        "表 3 中，§2.5.8 的通道切换干扰仅对应 Z 版本（REV_ID 0x2001），且标为部分规避。§2.5.9 的长空闲问题对应 Z、Y 和 X。两条都适用时，不要任选其一当通用规则。"
      ],
      "sourceIds": [
        "scope",
        "rules"
      ]
    },
    {
      "label": "02 / SWITCH",
      "title": "切换输入会影响当前正在转换的那笔",
      "paragraphs": [
        "在这条勘误的扫描规避方案中，把同一输入排成连续两笔，例如 A、A、B、B、C、C。第一笔后仍留在 A；第二笔逐次逼近过程中切向 B，因此按 §2.5.8 对每对留前舍后。不是 B 到来的第一笔天然坏。",
        "AN5346 的时序解释支持这一判断；多 ADC 重叠是另一个检查项，不能拿这个排序当作并发正确性证明。"
      ],
      "sourceIds": [
        "rules",
        "scan"
      ]
    },
    {
      "label": "03 / IDLE",
      "title": "长时间没转，受影响的是回来后的第一笔",
      "paragraphs": [
        "§2.5.9 的起算点是上一次转换或 ADC 校准。间隔超过 1 ms 后第一笔可能错误；该条建议连续转换两次、留后舍前。没有超过门槛不表示其他误差不存在。",
        "若 Z 版本长空闲后立即扫描，A 对的第一笔可能受空闲影响，第二笔又可能受切换影响。不要用单条规避规则推断哪笔一定可靠；这份勘误没给出两条叠加的保证。"
      ],
      "sourceIds": [
        "scope",
        "rules"
      ]
    },
    {
      "label": "04 / BUDGET",
      "title": "三路改成每路两笔，5 µs 帧先算不过",
      "paragraphs": [
        "合成条件：20 MHz ADC 时钟、12 位、每笔采样 6.5 周期、逐次逼近 12.5 周期。普通三笔需要 2.85 µs；排成六笔需要 5.70 µs。5.00 µs 的帧在这个模型里已经差 0.70 µs。",
        "这只是转换时间下限，不含外部触发进入延迟、数据搬运和输入建立余量。没有假设丢掉的结果会省去转换时间，也没有给出可直接替换的时钟选项。"
      ],
      "sourceIds": [
        "timing"
      ],
      "formula": "Tslot=(6.5+12.5)/20 MHz=0.95 µs；T3=2.85 µs；T6=5.70 µs > 5.00 µs"
    },
    {
      "label": "05 / BENCH",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。用可辨认的低压输入和独立触发标记分开核对两条勘误。"
      ],
      "sourceIds": [
        "scope",
        "rules",
        "scan",
        "timing"
      ],
      "bullets": [
        "记下实际芯片版本、ADC 时钟、采样档位及真实 rank 顺序，确定两条勘误各自是否适用。",
        "连续扫描时捕获每个 rank 的原始值和时刻，分别观察留前和留后，不先在软件里滤掉失败样本。",
        "隔离长空闲再启动，同一输入连取两笔；把两条条件同时出现的组另列，不从单条对照外推。",
        "量实际帧间隔和首末转换时刻；只有能证明余量与每笔身份时，才把有效样本交给上层。"
      ]
    },
    {
      "label": "06 / CLOCK WINDOW",
      "title": "把 ADC 加快，也可能让每笔采样时间不够",
      "paragraphs": [
        "在上面的 5.00 µs 预算外，再增加一个独立的合成条件：根据假想前端的建立要求，ADC 的采样开关每笔至少闭合 300 ns。这个数是教学假设，不是 STM32G431 的通用下限，也不等于外部模拟开关的等待时间。",
        "设采样档位为 S 周期、ADC 时钟为 f（MHz）。六笔转换要求 6(S+12.5)/f ≤ 5.00 µs；采样时间要求 S/f ≥ 0.300 µs。前一个约束给时钟下限，后一个约束给上限。要同时满足，两个区间必须有交集。",
        "6.5 周期要求至少 22.8 MHz 才装得下六笔，同时至多约 21.667 MHz 才能采够 300 ns，无解。例如 24 MHz 时六笔用 4.750 µs，但采样只有 270.833 ns。",
        "12.5 周期的纸面范围是 30 至约 41.667 MHz。例如 32 MHz 时采样为 390.625 ns，六笔为 4.6875 µs，帧只剩 0.3125 µs。这个余量尚未扣掉触发、切换或其他必要开销；32 MHz 只是数学候选，未经器件配置或实物验证。",
        "迁移时先从前端源阻抗、通道切换后的电压阶跃和目标精度确定所需采样时间。手册表 61 的阻抗值来自特定条件，不能直接替代前端验收。再核对可用时钟、触发延迟、ADC 位宽、DMA 和勘误；如果固定档位的上下限不相交，先改档位、前端或帧预算，而不是只调高时钟。"
      ],
      "sourceIds": [
        "timing",
        "rain"
      ],
      "formula": "6(S+12.5)/5.00 ≤ f ≤ S/0.300，f 的单位为 MHz。",
      "bullets": [
        "纸面练习：若 300 ns 的触发等开销必须放在 5 µs 帧内，32 MHz 候选只剩 12.5 ns 计算余量，仍不能据此承诺实板裕量。"
      ]
    }
  ]
});
window.SensorCaseOverviews["stm32g431-adc-keep-first-or-second"] = {
  "problem": "两条勘误的触发条件不同，双采却要求相反的保留位。",
  "method": "先核版本，再分开试切通道与长空闲，最后核算六笔扫描窗口。",
  "boundary": "厂商文档加离线计算，没有实物结果或组合规避保证。",
  "takeaway": "丢弃一笔不会省掉那笔的转换时间；排进扫描序列的每一笔都要计入帧预算。"
};

// Original ADC interval calculation; no hardware measurements.
window.SensorCases.push({
  "id": "stm32g431-dual-adc-overlap",
  "maker": "ST",
  "title": "STM32G431 双 ADC 错开触发，为什么转换仍会重叠？",
  "subtitle": "ADC1 / ADC2 · 看完整转换窗口，再核触发时钟",
  "question": "两路触发相差 100 ns，能否依此判定没有并发转换？",
  "summary": "触发错开不等于转换互斥。先把采样和逐次逼近都画进窗口，再按器件勘误检查允许并发的模式与分频。",
  "published": "2026-11-02",
  "publicationLabel": "所读勘误修订",
  "verified": "2026-12-21",
  "revision": "STM32G431xx / STM32G441xx；ES0431 Rev 10 表 2/3、§2.5.11",
  "evidence": "厂商勘误与原创离线算例；没有板上波形",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug"
  ],
  "conditions": "先验证硅片版本。理想教学模型，时间以转换开始为准，假设触发到开始的延迟相等且不抖动；不提供寄存器初始化或完整板级结论。",
  "sources": [
    {
      "id": "scope",
      "label": "ES0431 Rev 10 · 表 2/3：硅片版本和适用范围",
      "url": "https://www.st.com/resource/en/errata_sheet/es0431-stm32g431xx441xx-device-errata-stmicroelectronics.pdf#page=3",
      "date": "2026-11-02；2026-12-21 核对"
    },
    {
      "id": "rule",
      "label": "ES0431 Rev 10 · §2.5.11：并发转换限制",
      "url": "https://www.st.com/resource/en/errata_sheet/es0431-stm32g431xx441xx-device-errata-stmicroelectronics.pdf#page=15",
      "date": "2026-11-02；2026-12-21 核对"
    },
    {
      "id": "timing",
      "label": "DS12589 Rev 6 · ADC 转换时间定义",
      "url": "https://www.st.com/resource/en/datasheet/stm32g431cb.pdf#page=119",
      "date": "Rev 6；2026-12-21 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / SCOPE",
      "title": "两条触发线不等于两个独立的转换窗口",
      "paragraphs": [
        "ES0431 Rev 10 表 3 把 §2.5.11 列为 Z、Y、X 均适用。此处的转换包含采样和逐次逼近（SAR）；任一部分与另一个 ADC 的转换部分相撞，都算时间重叠。该条不保证每次重叠都会出现错误。"
      ],
      "sourceIds": [
        "scope",
        "rule"
      ]
    },
    {
      "label": "02 / WINDOW",
      "title": "先画两个完整窗口",
      "paragraphs": [
        "假设同步 ADC 时钟为 80 MHz ÷ 4 = 20 MHz。12 位时，用 6.5 个 ADC 周期采样、12.5 个周期逐次逼近，单笔共 19 周期，即 950 ns。A 在 0 ns 开始，B 在 100 ns 开始，窗口分别为 [0, 950) 和 [100, 1 050) ns。",
        "实物要另外算触发同步延迟及抖动；这两个开始时刻不是从 CCR 配置直接推出来的。"
      ],
      "sourceIds": [
        "rule",
        "timing"
      ],
      "formula": "Tconv = (6.5 + 12.5) × 50 ns = 950 ns；重叠 = 950 − 100 = 850 ns"
    },
    {
      "label": "03 / OPTIONS",
      "title": "把“错开”与“允许重叠”分开检查",
      "paragraphs": [
        "方案一：用硬件或软件顺序调度保证转换不重叠。在本模型把 B 移到 1 000 ns，只有 50 ns 间隔，实物需按转换时间上界、触发延迟差和抖动留余量；下一轮也要查跨周期重叠。",
        "方案二：ADC1 与 ADC2 采用普通模式，或非交替触发的双 ADC 模式。按该条，异步 ADC 时钟要求不分频；同步 ADC 分频为 2 或 4 时，硬件触发源时钟预分频分别要是 2 或 4 的整数倍。查的是分频，不是触发间隔或 ARR。"
      ],
      "sourceIds": [
        "rule"
      ]
    },
    {
      "label": "04 / COUNTEREXAMPLE",
      "title": "触发源 ÷4 只解决这里的一项条件",
      "paragraphs": [
        "例中同步 ADC ÷4：若硬件触发源时钟预分频 ÷2，则未满足 §2.5.11 针对该条件的并发规避；改为 ÷4 只说明满足此处的分频关系，不证明触发路径、启动顺序、采样建立时间或其他勘误都正确。",
        "同时记录 ADC 实际时钟、触发源时钟和各自分频，不能用总线频率或两路不同的触发时刻代替这些证据。"
      ],
      "sourceIds": [
        "rule"
      ]
    },
    {
      "label": "05 / VERIFY",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。记录硅片版本和工作模式，先用稳定输入做不重叠基线，再按已核实的合法并发模式对照。用实际触发与独立时序证据核对整个链路：转换完成标记用于核实对应关系，ISR / DMA 回调本身不等于模拟采样结束。固定输入、采样率与采样档位，比较分组偏差和离散度。",
        "练习：如果下一轮 A 在 1 200 ns 开始，而 B 在 1 000 ns 开始，这一轮 A 与 B 不撞，下轮 A 会撞吗？会，B 到 1 950 ns 才结束，重叠 750 ns。"
      ],
      "sourceIds": ["rule"],
      "bullets": ["抄下芯片修订、采样档位和触发/ADC 分频。", "确认哪个边沿是开始请求，哪个标记反映转换完成。", "用同一稳定输入比较不重叠基线与允许并发的方案。", "记录最短间隔与跨周期情形；没有独立时间证据就不判定无重叠。"]
    }
  ]
});
window.SensorCaseOverviews["stm32g431-dual-adc-overlap"] = {
  "problem": "触发前后分离，却有 850 ns 的转换重叠。",
  "method": "画完整转换窗，再选择真正不重叠或核准并发模式与分频。",
  "boundary": "厂商勘误加理想时间模型，没有板测，不是可直接套用配置。",
  "takeaway": "分开触发、无转换重叠、合规并发，是三个不同判断。"
};

window.SensorCases.push({
  "id": "stm32f103-regular-trigger-mux-phase",
  "maker": "ST",
  "title": "STM32F103 三相位采样：为什么三个定时器不能直接触发同一个规则组？",
  "subtitle": "单 ADC · TIM2 帧同步 / TIM3 比较脉冲 / 间断扫描",
  "question": "把三个不同定时器的事件配置好了，ADC1 能靠一个 EXTSEL 同时收到它们吗？",
  "summary": "规则组只能单选触发源；等间距三路可推演一个比较脉冲序列和间断 rank，丢一次请求仍需重建帧身份。",
  "published": "2021-02",
  "publicationLabel": "所读手册修订",
  "verified": "2026-12-23",
  "revision": "STM32F103C8 · RM0008 Rev 21 §11、15；DS5319 Rev 20；ES096 Rev 15",
  "evidence": "厂商手册及文档勘误 + 原创离线事件模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "debug"
  ],
  "conditions": "版本限定 STM32F103C8；ADC1 单独规则组、上计数、等间隔；假定稳态已同步和空闲，忽略同步延迟，不提供可直接烧写的初始化代码。",
  "sources": [
    {
      "id": "part",
      "label": "DS5319 Rev 20 · 表 2：中密度器件资源",
      "url": "https://www.st.com/resource/en/datasheet/stm32f103cb.pdf#page=10",
      "date": "2025-07；2026-12-23 核对"
    },
    {
      "id": "clk",
      "label": "RM0008 Rev 21 · §7.2 时钟树及倍频（93–94 页）",
      "url": "https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=93",
      "date": "2021-02；2026-12-23 核对"
    },
    {
      "id": "adc",
      "label": "RM0008 Rev 21 · 表 67：规则组触发选择、转换时间",
      "url": "https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=225",
      "date": "2021-02；2026-12-23 核对"
    },
    {
      "id": "disc",
      "label": "RM0008 Rev 21 · §11.3.10：间断模式",
      "url": "https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=222",
      "date": "2021-02；2026-12-23 核对"
    },
    {
      "id": "bits",
      "label": "RM0008 Rev 21 · ADC_CR1 DISCEN / DISCNUM",
      "url": "https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=238",
      "date": "2021-02；2026-12-23 核对"
    },
    {
      "id": "reset",
      "label": "RM0008 Rev 21 · §15.3.14：从定时器复位",
      "url": "https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=395",
      "date": "2021-02；2026-12-23 核对"
    },
    {
      "id": "tim",
      "label": "RM0008 Rev 21 · TIMx_CR2 MMS 与 TIMx_SMCR（406–408 页）",
      "url": "https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=406",
      "date": "2021-02；2026-12-23 核对"
    },
    {
      "id": "itr",
      "label": "RM0008 Rev 21 · 表 86：TIM3 的 ITR1 选择 TIM2",
      "url": "https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=409",
      "date": "2021-02；2026-12-23 核对"
    },
    {
      "id": "dma",
      "label": "RM0008 Rev 21 · 表 78：DMA1 请求映射",
      "url": "https://www.st.com/resource/en/reference_manual/cd00171190.pdf#page=282",
      "date": "2021-02；2026-12-23 核对"
    },
    {
      "id": "err",
      "label": "ES096 Rev 15 · §2.6.2 TRGO 文档勘误",
      "url": "https://www.st.com/resource/en/errata_sheet/CD00190234-.pdf#page=14",
      "date": "2022-03；2026-12-23 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / ROUTE",
      "title": "三路定时事件不是三个 ADC1 规则组入口",
      "paragraphs": [
        "设想每 60 µs 一帧，期望 A、B、C 在 10、30、50 µs 请求采样。在 STM32F103C8（中密度，两颗 ADC）上，RM0008 表 67 的 ADC1 规则组选项中，TIM2_CC2 是 011，TIM3_TRGO 是 100，TIM4_CC4 是 101。EXTSEL[2:0] 是单选码，不是事件掩码；配置 011 只选择前者，不能同时接收三者。",
        "ADC1 与 ADC2 的独立规则组或注入组是另一种安排；两颗 ADC 不等于三路同时采样；注入组的触发、优先关系与结果寄存器也不同。本例只用 ADC1 规则组，禁用连续转换和注入组。"
      ],
      "sourceIds": [
        "part",
        "adc"
      ]
    },
    {
      "label": "02 / COUNTER",
      "title": "用一个 20 µs 事件序列承接三次等间距请求",
      "paragraphs": [
        "候选映射（纸面核对，未上板）：假定 HCLK=72 MHz，APB1=36 MHz（÷2），TIM2/TIM3 输入时钟因定时器倍频为 72 MHz，各 PSC=71 得 1 MHz 计数时钟。TIM2 向上计数 ARR=59，MMS=010 用 Update 产生每 60 µs 的帧基准；TIM3 选择 ITR1（TS=001）接 TIM2，SMS=100 复位计数。",
        "TIM3 向上计数 ARR=19，CCR1=10，MMS=011 采用 CC1 比较脉冲而不是 Update TRGO。以一次已确认的同步复位为 t=0，理想模型在 10、30、50 µs 比较，下一帧是 70、90、110 µs。TIM3 的 CNT 初值不会被周期性复位保留；相位由 CCR1 和计数网格决定。不把软件置位 UG 或自然回绕直接看成额外采样。"
      ],
      "sourceIds": [
        "clk",
        "reset",
        "tim",
        "itr",
        "err"
      ],
      "formula": "计数步长 = (71+1)/72 MHz = 1 µs；T帧=(59+1)×1=60 µs；T子=(19+1)×1=20 µs"
    },
    {
      "label": "03 / RANK",
      "title": "规则组间断模式：一笔触发推进一个 rank",
      "paragraphs": [
        "ADC1_CR2.EXTSEL=100、EXTTRIG=1 选 TIM3_TRGO，CONT=0；SCAN=1，DISCEN=1，DISCNUM=000 表示每次请求只推进 1 笔，SQR1.L=2 表示总共 3 个规则组 rank，SQRx 依次配置 A、B、C 对应的合法模拟通道。三个事件全部到达且转换完成后，下一个事件才重新从 A 开始。若不用间断模式，一次触发会把三个 rank 连续转换，不能按三个时间点独立采。",
        "假设 PCLK2=72 MHz、ADC 预分频 ÷6 得 12 MHz，选 13.5 周期采样，12 位转换另需 12.5 周期。模型忽略触发和跨时钟同步延迟，单笔转换 2.167 µs；20 µs 间隔剩约 17.833 µs（不是实测余量）。真正的采样建立、触发延迟偏差、DMA 访问上界都要单独核对。"
      ],
      "sourceIds": [
        "clk",
        "adc",
        "disc",
        "bits"
      ],
      "formula": "Tconv=(13.5+12.5)/12 MHz=2.1667 µs；同一通道的更新间隔为 3×20=60 µs。"
    },
    {
      "label": "04 / COUNTEREXAMPLE",
      "title": "如果 30 µs 的请求没有送到 ADC，第三个值会是谁？",
      "paragraphs": [
        "理想正常序列：10→A，30→B，50→C，70→A。假设 30 µs 的脉冲在到达 ADC 之前被丢弃（不是忙时触发行为假设），则 10→A，50→B，70→C，90→A。只按 DMA 数组位置仍能得到三笔，但它们已跨过帧边界；TIM3 计数器下次复位本身不等于 ADC rank 指针复位。",
        "ADC1 DMA 请求映射 DMA1 Channel 1，以正常单 ADC 模式读取 ADC_DR，内存递增存放结果；DMA 读取成功不携带定时器相位或 rank 标签。不能在另一个共享同一 DMA 通道的外设同时产生请求。丢触发后须停止发布不完整帧，按已核实初始化/恢复契约重新对齐，不能只把 DMA 下标清零。"
      ],
      "sourceIds": [
        "disc",
        "dma",
        "reset"
      ]
    },
    {
      "label": "05 / VERIFY",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。先确认确切器件/硅片版本与时钟树，参照 ES096 §2.6.2 文档勘误，先开目的外设时钟再允许主定时器发脉冲，不在接收触发时切换目的时钟。先在触发屏蔽时加载预装载值和清理状态，建立明确的首帧相位及首 rank，再放行。",
        "在获准、安全低压台架上用独立时标核对帧基准、三次请求与转换结果对应，固定不同稳定通道电压以识别 A/B/C；捕获转换完成或 DMA 标记只能验证数据对应而不是模拟采样时刻。分别核对启动、稳态和重启，确认没有额外 Update 触发；若无法证明三路身份则判为未验证。非等间隔请求不一定适合本方案，须另查触发合成或其他 MCU 的路由能力。"
      ],
      "sourceIds": [
        "part",
        "err",
        "reset",
        "adc",
        "dma"
      ],
      "bullets": [
        "检查器件版本、TIM2/TIM3 实际输入时钟、ADC 分频及预装载。",
        "对照 10/30/50 µs 的理想请求，测量真实相位与转换延迟。",
        "固定 A/B/C 不同输入并对照 DMA 次序，验证每帧三个实际触发。",
        "检查启动、重启、缺失触发后的帧身份；无证据不发布有效帧。"
      ]
    }
  ]
});
window.SensorCaseOverviews["stm32f103-regular-trigger-mux-phase"] = {
  "problem": "三个定时器有三种触发事件，但 ADC1 规则组只有一个选择码。",
  "method": "用一个等间隔 CC1 脉冲流令 ADC1 间断扫描逐个推进 rank，再核对首帧及缺失请求。",
  "boundary": "原厂映射与离线事件模型，未上板；不证明时序精度、模拟建立或恢复行为。",
  "takeaway": "定时器事件数、被选中的请求数和 ADC 数据的帧身份是三个层次。"
};

window.SensorCases.push({
  "id": "ti-f280039c-uneven-soc-sync",
  "maker": "TI",
  "title": "三颗 ADC 同时触发，为什么下一帧可能不同步？",
  "subtitle": "TMS320F280039C · ePWM3 SOCB / 不等数量 SOC / 转换排队 / 数据就绪",
  "question": "采 A、B、C 的同时，只在 ADCA 增加一笔辅助采样，能不能保证下个周期仍然同拍？",
  "summary": "把公共触发、每颗 ADC 的转换占用和结果寄存器锁存三个时间点分开；辅助采样可能挤掉下一帧的同步预算。",
  "published": "2024-03",
  "publicationLabel": "所读手册修订",
  "revision": "SPRUIW9C（2024-03）；SPRSP61C（2023-12）；SPRZ496E（2026-08，Silicon Rev 0）",
  "verified": "2026-12-26",
  "evidence": "厂商手册（同步操作与时序）+ 原创离线整数事件模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "driver",
    "debug"
  ],
  "conditions": "版本固定：TMS320F280039C，12 位 ADC，按 SPRUIW9C §16.13.1.1–3 的同步操作前提；例子由 ADCA/ADCC 推广到 ADCA/B/C。假设 PERx.SYSCLK 与 SYSCLK 同为 120 MHz，ADCCTL2.PRESCALE=4（÷3，40 MHz），每一对对应 SOC 的触发选择、采样窗和轮询优先关系相同，无其他请求或软件触发，首轮 ADC 全部空闲、轮询指针已对齐。输入通道依具体封装选择合法引脚；不接设备、不提供上板即用初始化。",
  "sources": [
    {
      "id": "sync",
      "label": "TI SPRUIW9C §16.13.1.1 · Basic Synchronous Operation",
      "url": "https://www.ti.com/document-viewer/lit/html/SPRUIW9C/GUID-EFF2D162-4A36-4A87-9C71-72196EBC540B",
      "date": "2024-03 修订；2026-12-26 核对"
    },
    {
      "id": "uneven",
      "label": "TI SPRUIW9C §16.13.1.3 / 图 16-16、16-17 · SOC 数量不等",
      "url": "https://www.ti.com/document-viewer/lit/html/SPRUIW9C/GUID-E1A79572-3B00-4DD2-931D-FC0EF797A332",
      "date": "2024-03 修订；2026-12-26 核对"
    },
    {
      "id": "priority",
      "label": "TI SPRUIW9C §16.5 · 转换优先级与 RRPOINTER",
      "url": "https://www.ti.com/document-viewer/lit/html/SPRUIW9C/GUID-F57142A6-B680-46A0-87EE-AADC9FEB2CEC",
      "date": "2024-03 修订；2026-12-26 核对"
    },
    {
      "id": "timing",
      "label": "TI SPRSP61C §6.13.3.2.4 / 表 6-18、6-19 · ADC 时序",
      "url": "https://www.ti.com/document-viewer/TMS320F280039C/datasheet/GUID-1E9969CC-50A1-4C44-834C-12666B5B443C",
      "date": "2023-12 修订；2026-12-26 核对"
    },
    {
      "id": "limits",
      "label": "TI SPRSP61C §6.13.3.2.1 · ADC 时钟与采样窗条件",
      "url": "https://www.ti.com/document-viewer/TMS320F280039C/datasheet/GUID-XXXXXXXX-SF0T-XXXX-XXXX-000000183204",
      "date": "2023-12 修订；2026-12-26 核对"
    },
    {
      "id": "err",
      "label": "TI SPRZ496E p.12 · ADC 分频及 DMA 读取旧数据勘误",
      "url": "https://www.ti.com/lit/pdf/SPRZ496#page=12",
      "date": "2026-08 修订；适用 Silicon Rev 0"
    }
  ],
  "blocks": [
    {
      "label": "01 / TRIGGER AND SOC",
      "title": "一条触发线背后有三套独立转换队列",
      "paragraphs": [
        "TI 手册 §16.13.1.1 的两 ADC 示例说明：相同编号的 SOC（一次转换任务）若触发选择、采样周期和优先级安排一致，可同步工作。F280039C 具有 ADCA、ADCB、ADCC；此规则可扩展到三颗 ADC。同一编号 SOC 不限定物理通道编号，采样窗也不必全局相同，只需相互同步的任务匹配。",
        "纸面映射：三颗 ADC 的 SOC0（A0/B0/C0）和 SOC1 均设 ADCSOCxCTL.TRIGSEL=10（ePWM3 SOCB），ACQPS 分别为 19 和 30。ADCA 另开 SOC2，TRIGSEL=10、ACQPS=30。保持同样的轮询模式（SOCPRIORITY=0），首次触发前确认轮询状态从 SOC0 开始、没有未完成任务；其余 SOC 禁止产生请求。本例只比较抽象的两次共同触发间隔，不给出未经板测的 PWM 初始化代码。"
      ],
      "sourceIds": [
        "sync",
        "uneven",
        "priority"
      ]
    },
    {
      "label": "02 / TIME BUDGET",
      "title": "20 和 31 周期采样窗，加上多少转换占用？",
      "paragraphs": [
        "手册表 6-18/19：采样保持窗口 tSH=(ACQPS+1)×SYSCLK 周期；在整数 3 分频、PRESCALE=4 下，窗口结束后，下一笔可开始需 tEOC=31 周期，而 ADCRESULTx 锁存需 tLAT=34 周期。两者相差 3 周期，下一笔允许开始不等于上一笔已经可读。这里用手册时序的理想连排，无额外仲裁与跨时钟延迟。",
        "取共同首个采样窗开始为第 0 周期（不是 ePWM 边沿）。SOC0 窗口 [0,20]，SOC1 窗口 [51,82]；ADCA 还会在 [113,144] 采 SOC2。ADCB/C 的最后结果在 116 周期锁存，ADCA 在 178 锁存；下一次可调度点分别为 113、175。每周期 8.333 ns，20/31 周期窗约 166.7/258.3 ns；满足表列低源阻抗最小窗与 ≥1 ADCCLK 周期，但实际信号源建立与温漂仍须另证。"
      ],
      "formula": "SOC0: S/H 0–20，下一笔 51，锁存 54；SOC1: S/H 51–82，下一笔 113，锁存 116；SOC2: S/H 113–144，下一笔 175，锁存 178（SYSCLK 周期）。",
      "sourceIds": [
        "timing",
        "limits"
      ]
    },
    {
      "label": "03 / COUNTEREXAMPLE",
      "title": "第一次同拍，第二次却晚了 25 个时钟",
      "paragraphs": [
        "厂商 §16.13.1.3 的结论：只用一个触发源时，可以安排某 ADC 多做几个 SOC；若新的请求早于全部转换结束，短序列 ADC 已空闲并开始 SOC0，长序列 ADC 仍要等待，导致不同步。这正是图 16-17 的反例。",
        "本站合成两脉冲测试：第二个已到达模块的请求在第 150 周期（1.25 µs），B/C 已经空闲，A 的旧 SOC2 还占用到第 175 周期。因此第二帧 SOC0 的理想窗口起点 B/C=150，A=175，相同窗口长度下采样时刻相差 25 周期，约 208.3 ns。此例只推演两次触发；继续每 150 周期发请求可能积压甚至丢请求，不能用这个公式假定无限稳定。",
        "改为第 240 周期（2 µs）的第二次请求，三路首个采样窗理想模型重新都从 240 开始；A 最迟锁存 178，留下 62 周期约 0.517 µs 供读取、同步延迟和裕量。240 仅为纸面候选，不承诺真实高速工作。"
      ],
      "formula": "Δt = (175 − 150) / 120 MHz = 208.3 ns；T = 240 / 120 MHz = 2 µs；剩余锁存余量 = (240−178)/120 MHz ≈ 0.517 µs。",
      "sourceIds": [
        "uneven",
        "timing"
      ]
    },
    {
      "label": "04 / READ FRESH DATA",
      "title": "再看 DMA：同拍采到了，不等于搬来的是新值",
      "paragraphs": [
        "独立风险：Rev E 勘误 p.12 说明 Rev 0 的 late ADCINT 触发空闲 DMA 时，若 tINT(LATE) 至 tLAT 相差至少 3 周期（PRESCALE>2），DMA 直接先读对应 ADCRESULT 且未先读取其他值，可能取到旧结果。上述 ÷3 配置正好落在这个风险条件；即使请求周期足够长，同步采样也不能自动消除该风险。",
        "勘误给出的规避思路是两个 DMA 通道由同一 ADCINT 触发，前一通道作为占位传输，第二通道才读新结果；需要按手册设置并验证通道仲裁和实际读取时序，不是在业务数据里丢掉第一帧。该勘误也指出 CPU ISR、CPU 轮询或 CLA 触发读取不属于这个特定 DMA 风险，但仍要单独验收所有 ADC 的结果身份、先后与等待。本文不声称实现了 DMA 规避或实测。"
      ],
      "sourceIds": [
        "timing",
        "err"
      ]
    },
    {
      "label": "05 / VERIFY",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。先确认具体器件、硅版本、实际 SYSCLK 与 ADC 分频、模拟输入额定范围与源阻抗；勘误要求使用整数分频以避免分数分频性能下降。共同触发输出、ADC 采样时刻、结果锁存及 DMA 读出必须分别看。所有原厂资料仅作带出处的技术解读，不转载原图或原代码。"
      ],
      "bullets": [
        "冻结三个模块 SOC/CHSEL/TRIGSEL/ACQPS/优先级与 RRPOINTER 初始条件；先屏蔽触发、完成初始化与时钟稳定，再对齐并放行。",
        "在获准低压台架中，用两次独立触发间隔扫过长队列结束边界，先复核三路采样的相对时间，再查看是否有未处理请求。GPIO 或 ISR 标记不等于模拟采样保持瞬间。",
        "以三路可区分的安全低压测试信号和已知变化核对各 ADCRESULT0/1 及 ADCARESULT2 的帧身份；使用时戳或厂家允许的 PPB 延迟证据。单个 EOC 不证明三颗 ADC 均已完成。",
        "分别比较 CPU 读取与按勘误规避的 DMA 读取，确认新值、丢样、过载和恢复；在实际任务/总线最坏负载留足周期余量后再发布同步帧。若新触发落入旧占用，标记未经验证或不完整，不凭数组长度放行。"
      ],
      "sourceIds": [
        "sync",
        "uneven",
        "timing",
        "err"
      ]
    }
  ]
});
window.SensorCaseOverviews["ti-f280039c-uneven-soc-sync"] = {
  "problem": "增加一次辅助 ADC 转换后，共同触发仍在同一时刻发出，却可能在下一帧造成实际采样错开。",
  "method": "按每颗 ADC 的 SOC 队列分别算采样窗、下一笔可开始点及结果锁存点，再把最长队列和 DMA 新鲜度分开验收。",
  "boundary": "F280039C 厂商手册、勘误及原创两脉冲时序模型；未进行板级实测或 DMA 配置验证。",
  "takeaway": "同一个 ePWM 事件不等于各 ADC 同一瞬间采样；下一帧必须等待最长队列的约束。"
};

window.SensorCases.push({
  "id": "adi-ltc2500-32-read-defined-average",
  "maker": "ADI",
  "title": "ADC 读取晚一拍，为什么恒定输入也会少 37.5%？",
  "subtitle": "LTC2500-32 · Averaging/SINC1 模式 / SCKA 读出边界 / 14 位样本计数",
  "question": "采样时钟完全稳定，MCU 偶尔晚一个周期才读结果，芯片内部的平均窗口和数值会不会变？",
  "summary": "在这个 ADC 的特殊平均模式中，读取动作决定平均窗口；非 2 的整数次幂样本数又改变实际除数。区分采样、读出、计数与标定。",
  "published": "2018-01",
  "publicationLabel": "所读手册修订",
  "revision": "LTC2500-32 250032fb Rev B（2018-01，p.53 修订记录）",
  "verified": "2026-12-28",
  "evidence": "厂商数据手册（平均模式与分段读出）+ 原创离线数值、状态模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "calibration",
    "debug"
  ],
  "conditions": "版本固定：仅讨论 LTC2500-32 的 Averaging Filter (SINC1) 模式；Rev B p.36 表 4：PRE=1、SDI=1 可固定进入该模式，DGC/DGE 关闭。不是普通固定 DF 模式，也不是 SDOB 的 24 位无周期延迟差分结果。假设合法模拟输入、稳定参考、已稳定进入平均模式，MCLK 100 kHz（相隔 10 μs）、独立 SCKA 5 MHz，SDOA 单设备读出，示例 R_i 是原创的理想 32 位有符号码而非电压或台架实测数据。分段读出按 p.42–43 图45，不给未经验证的 MCU 外设配置。",
  "sources": [
    {
      "id": "product",
      "label": "ADI LTC2500-32 产品概述 · 两类输出",
      "url": "https://www.analog.com/en/products/ltc2500-32.html",
      "date": "原厂页面；2026-12-28 核对"
    },
    {
      "id": "preset",
      "label": "250032fb Rev B p.36 表4 / p.39 图41 · 平均模式",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/250032fb.pdf#page=36",
      "date": "2018-01 修订；2026-12-28 核对"
    },
    {
      "id": "avg",
      "label": "250032fb Rev B pp.39–41 图42–44 · 读出与平均",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/250032fb.pdf#page=40",
      "date": "2018-01 修订；2026-12-28 核对"
    },
    {
      "id": "dist",
      "label": "250032fb Rev B pp.42–43 图45–46 · 分段读取",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/250032fb.pdf#page=42",
      "date": "2018-01 修订；2026-12-28 核对"
    },
    {
      "id": "count",
      "label": "250032fb Rev B pp.44–45 表5、图47 · 权重与样本数",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/250032fb.pdf#page=44",
      "date": "2018-01 修订；2026-12-28 核对"
    },
    {
      "id": "timing",
      "label": "250032fb Rev B pp.6–7、46 · ADC 与串行时序",
      "url": "https://www.analog.com/media/en/technical-documentation/data-sheets/250032fb.pdf#page=6",
      "date": "2018-01 修订；2026-12-28 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / WINDOW CONTRACT",
      "title": "为什么读 SPI 也会改变滤波器状态？",
      "paragraphs": [
        "这个芯片有两套输出：SDOA 是数字滤波的 32 位结果；SDOB 每次转换产生一个由 1 位越量程、24 位差分码、7 位共模码组成的字。只看两个通道都输出 32 位，会误把不同含义的数据当成同一个读数。",
        "普通固定抽取系数 DF 的滤波器按 MCLK 和 DF 定期更新结果；本案例的 SINC1 平均模式不同。原厂图42–44 的读操作启动时，平均累加器开启下一组计算；下一次读操作启动前完成的转换构成新的一组。于是采样定时器稳定，不代表平均样本数 N 固定。图43 以每 4 次转换读出一次为例。"
      ],
      "sourceIds": [
        "product",
        "preset",
        "avg"
      ]
    },
    {
      "label": "02 / DISTRIBUTED READ",
      "title": "把 32 位拆成 12、12、8，为什么还要留一拍空闲？",
      "paragraphs": [
        "在这个特殊模式，按相邻 DRL 下降沿分隔转换周期。一次分段读出开始后，每周期有 1–19 个 SCKA 上升沿，可使旧滤波输出寄存器继续保持；0 个或至少 20 个上升沿则使读操作终止，允许以后更新输出。读出开始和结束不是一个动作；不要把中途漏掉整个时钟片段当成透明暂停。",
        "按原厂图45：在 R1 完成后开始第一读，接下来的三个窗口送 12、12、8 个脉冲，完整取出 32 位旧结果；R4 与 R5 的 DRL 下降沿之间安排 0 个脉冲，下一次在 R5 完成后开始。第二笔读出的数值来自 R2、R3、R4、R5 四次转换。若再空等一个转换直到 R6 才开始，新的平均组就包括 R6，成为五次（假设没有插入其他 SCKA 读操作）。"
      ],
      "formula": "R1 后发起读 → 12 / 12 / 8 / 0 → R5 后下一读，N=4；额外空等一拍 → R6 后下一读，N=5。",
      "sourceIds": [
        "dist",
        "avg"
      ]
    },
    {
      "label": "03 / NUMERIC COUNTEREXAMPLE",
      "title": "多采一次本应更稳定，却导致码值下降",
      "paragraphs": [
        "芯片计算结果不是对任意 N 都直接除以 N。Rev B 表5：N 在 1–16384 内时，除数 M 取不小于 N 的最小 2 的整数次幂。对于四个样本，M=4；五个样本，M=8。设每次转换都是理想恒定码 8000，忽略量化舍入：四次结果 32000/4=8000；五次结果 40000/8=5000。不是传感器突然改变，也不是滤波器在过渡，而是读节奏改变后除数和样本数不一致。",
        "理想情况下，主机按同一笔数据的实际 N 乘 M/N，可以恢复普通算术平均；五次示例 5000×8/5=8000。但实际已经在 ADC 输出时发生缩放、量化或饱和，不能恢复失去的精度，也不能补回较旧的观测时间。超过 16384 后计数饱和、除数封顶，不能用这一公式盲目补偿。"
      ],
      "formula": "D = (ΣR_i)/M；N=4 → D=8000，N=5 → D=5000，差 -37.5%；真实平均 ≈ D·M/N（有范围及量化前提）。",
      "sourceIds": [
        "avg",
        "count"
      ]
    },
    {
      "label": "04 / READ COUNT",
      "title": "读取样本计数，才有证据判断这一组实际算了几次",
      "paragraphs": [
        "Rev B 图47 在 32 位数据之后输出 8 位配置字 WA 与 14 位 CO；合计 54 位。CO 是样本数减一：N=4 对应 CO=3，N=5 对应 CO=4；超过 16384 时 CO 停在 16383，无法从该值区分 16384 与更多次转换。原图45 的 12/12/8 仅读取数据本身，没有读到 CO。不能按主机希望的四次硬填 N，也不能从数值 5000 倒推出唯一异常。",
        "可选择完整读回数据、WA、CO 的验证方案；先看总线预算。本例周期 10 μs，按 p.6 最大 MCLK 至 BUSY 上升 13 ns、转换 660 ns，预留下一次 MCLK 前 10 ns 安静区，理想可用 9.317 μs，尚未扣实际主机启动与数据建立等额外开销。5 MHz 下 32 个完整时钟周期占 6.4 μs，而 54 个占 10.8 μs，不能在同一窗口全部读完；12 位一段要 2.4 μs。改周期到 20 μs 只是一种纸面候选：19.317 μs 的上界可容纳 10.8 μs，仍须检查所有时序及采样响应。若要分段读取包含 CO 的 54 位，需另外核验芯片在 32 位之后的移位行为、片段长度和真正的读起止，不直接把图45 按字节扩展。"
      ],
      "formula": "余量上界 = T − 0.013 − 0.660 − 0.010 (μs)。T=10 μs 时 9.317 μs；54/5 MHz=10.8 μs。",
      "sourceIds": [
        "count",
        "timing",
        "dist"
      ]
    },
    {
      "label": "05 / VERIFY",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。原厂资料仅用于原创解释，不转载原图、例程；独立模型只检查规定的转换序号、平均算术、串行预算和计数协议。它不是 LTC2500-32 硅级仿真或驱动实现。"
      ],
      "bullets": [
        "先确认具体芯片与模式 PRE/SDI、读出引脚、合法电源/参考与输入范围、MCLK 时钟及 MCU 可实现的非字节宽度 SCKA；勿把本模式的规则推广到固定 DF 的滤波器。",
        "以稳定低压输入独立核对 MCLK、DRL、SCKA/SDOA 时序，并记录每组从哪次转换开始、到哪次结束；用转换序号与 CO 对照。若 54 位读回未验证或帧不完整，不能据软件期望计数应用补偿。",
        "换成可预测的低频阶跃再比较固定四次和迟一拍的输出：记录未补偿与按有效 CO 补偿的数值、窗口起止时间、总线错误与恢复；超限 CO 或异常片段应使当前结果不可交付。",
        "最后验收采样建立、符号扩展、饱和、舍入、数据身份、噪声和测量时延；固定窗口、可变 N 补偿或外部原始数据另算平均，按应用带宽与确定性要求选取。"
      ],
      "sourceIds": [
        "avg",
        "dist",
        "count",
        "timing"
      ]
    }
  ]
});
window.SensorCaseOverviews["adi-ltc2500-32-read-defined-average"] = {
  "problem": "ADC 仍按固定时钟采样，但在主机定义平均组的模式下，晚读一拍可能导致恒定输入输出码突变。",
  "method": "依据读启动与终止事件计算实际 N，分开样本计数、2 的整数次幂权重 M、完整串行帧与采样预算。",
  "boundary": "LTC2500-32 Rev B Averaging 模式与原创整数模型；未上板、未验证分段 54 位扩展。",
  "takeaway": "当 N=4 变成 N=5，M 从 4 变 8；恒定 8000 码可变为 5000，应先检查采样计数而非重新标定。"
};

window.SensorCases.push({
  "id": "ti-mspm0-rare-code-jump-budget",
  "maker": "TI",
  "title": "ADC 偶发跳变 64 格，过采样多少次才压得住？",
  "subtitle": "MSPM0G3507 · ADC_ERR_06 / 平均残差 / 原始转换计数 / 三通道实时预算",
  "question": "输入电压完全不变，ADC 偶尔跳出一个离群值。硬件平均能把错误消掉吗？为什么平均倍率越大反而可能遇到更多异常？",
  "summary": "用 TI 的真实 ADC 勘误建立单次异常预算，区分典型 ENOB、最坏残差、发生频度与数据截止时间；比较硬件平均和保留原始样本的方案。",
  "published": "2026-08",
  "publicationLabel": "所读勘误修订",
  "revision": "MSPM0G3507 Rev B/C/D · SLAZ742H（2026-08）；SLASEX6C（2025-10）；SLAU846 初版（2023-06）；SLAAEO8A（2025-11）",
  "verified": "2026-12-30",
  "evidence": "厂商勘误、数据手册及应用笔记 + 原创离线故障注入与预算模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "adc",
    "error",
    "debug"
  ],
  "conditions": "版本限定 MSPM0G3507、12 位无符号 ADC、Rev B/C/D。计算仅用远离饱和的合成 2000 码、每笔正常偏差绝对值≤2 LSB、每组至多一个 ±64 LSB 加性错误（多错另给反例）。三路外部模拟输入采用单 ADC 顺序扫描的纸面预算，不是现成配置、板级测量或故障率承诺。参考手册可完整定位的正文为 2023 年初版；较新 Rev G 仅定位了 ADC 章节目录，未核验其全部字段。",
  "sources": [
    {
      "id": "applicability",
      "label": "TI SLAZ742H 表 1-1 / p.1 · 硅版本适用表",
      "url": "https://www.ti.com/lit/er/slaz742h/slaz742h.pdf#page=1",
      "date": "2026-08 修订；2026-12-30 核对"
    },
    {
      "id": "err",
      "label": "TI SLAZ742H p.7 · ADC_ERR_06",
      "url": "https://www.ti.com/lit/er/slaz742h/slaz742h.pdf#page=7",
      "date": "2026-08 修订；2026-12-30 核对"
    },
    {
      "id": "ds",
      "label": "TI SLASEX6C p.39 · ADC 电气参数与 ENOB",
      "url": "https://www.ti.com/lit/ds/symlink/mspm0g3507.pdf#page=39",
      "date": "2025-10 修订；2026-12-30 核对"
    },
    {
      "id": "avg",
      "label": "TI SLAU846 初版 p.577 §10.2.3–5 · 平均与转换时钟（TI 托管历史 PDF）",
      "url": "https://e2e.ti.com/cfs-file/__key/communityserver-discussions-components-files/908/MSPM0-G_2D00_Series-TRM.pdf#page=577",
      "date": "2023-06 首版；2026-12-30 核对"
    },
    {
      "id": "seq",
      "label": "TI SLAU846 初版 pp.580–583 · 采样、规则序列及触发",
      "url": "https://e2e.ti.com/cfs-file/__key/communityserver-discussions-components-files/908/MSPM0-G_2D00_Series-TRM.pdf#page=582",
      "date": "2023-06 首版；2026-12-30 核对"
    },
    {
      "id": "an",
      "label": "TI SLAAEO8A pp.10–12 · 过采样配置、结果比例与就绪",
      "url": "https://www.ti.com/lit/an/slaaeo8a/slaaeo8a.pdf#page=10",
      "date": "2025-11 修订；2026-12-30 核对"
    }
  ],
  "blocks": [
    {
      "label": "01 / FAULT",
      "title": "先区分普通抖动与芯片偶发的固定码跳变",
      "paragraphs": [
        "SLAZ742H 的 ADC_ERR_06 在表 1-1 标出 B、C、D 三个硅版本均受影响。它描述一次转换偶尔偏离正确码 ±64 LSB，模拟输入却没有相应变化。12 位模式下，原厂给出的转换错误频度为 −40°C 每约 1200 万笔一次、0°C 每约 2400 万笔一次、55°C 每约 6000 万笔一次。这里是厂家文档的频度数字，不等于本站实测、随机分布或保证的最长故障间隔。",
        "若参考跨度假设为 3.3 V，每格约 0.806 mV，64 格约 51.56 mV。真实电压跳了 51.56 mV 与 ADC 自身跳码可能产生相同数字，单独读一笔无法区分。数据手册在指定 10 kHz、外部参考等条件下给出 16 次采样右移 2 位的 12.5 bit 典型 ENOB，但这个频域性能指标不是对孤立异常的限幅保证。"
      ],
      "formula": "1 LSB = 3.3 V / 4096 ≈ 0.806 mV；64 LSB ≈ 51.56 mV。",
      "sourceIds": [
        "applicability",
        "err",
        "ds"
      ]
    },
    {
      "label": "02 / SCALE",
      "title": "16 点平均不是 16 次之后错误归零",
      "paragraphs": [
        "假设真实码恒为 2000。N=4 时若其中一个码变成 2064，输出 (2000×3+2064)/4=2016；N=8 时为 2008；N=16 时为 2004。负向异常同理。一个 ±64 LSB 错误的残余是 ±64/N LSB。",
        "MSPM0 的 CTL1.AVGN 选累加笔数，AVGD 选右移位数，MEMCTLx.AVGEN 逐任务开启；对同一 ADC 而言累加配置全局共享。手册表 10-1 中 AVGN=4 是 16 笔，AVGD=2 表示除以 4 而非 16：正常 MEMRES=8000，单笔 +64 后是 8016；除以 4 还原原 12 位码量纲后是 2004。若 AVGD=4 则直接得到 2004。结果最大 16 位，应按最大累加值检查位宽，不能将溢出或截断当成去噪。"
      ],
      "formula": "理想均值偏差 = Σeᵢ/N；如果保留扩展精度，原码量纲 = MEMRES×2^AVGD/N。",
      "sourceIds": [
        "err",
        "avg",
        "an"
      ]
    },
    {
      "label": "03 / BUDGET",
      "title": "为什么 8 次还不够，而 16 次又赶不上？",
      "paragraphs": [
        "设计练习：三路外部信号每 50 µs 发布一帧，正常误差假定≤2 LSB，单次故障后仍要求误差绝对值≤8 LSB。若 N=8，最坏同向为 64/8+2=10，失败；N=16 为 64/16+2=6，可满足这个有限故障模型。两个同向故障落在 16 笔内则 128/16+2=10，不能证明达标。正常误差可能同向，不用白噪声的 1/√N 取代这条界。",
        "纸面时序：ADC 假设取稳定 SYSOSC 32 MHz 为 ADCCLK（FRANGE=5，12 位转换窗 6 个 ADCCLK 周期）；假设采样窗为 26 个周期、ADC 已上电稳定。单转换占用下限 1 µs；26/32 MHz=0.8125 µs 为采样窗，并不等于转换总耗时。选择一颗 ADC 的序列模式，MEMCTL0–2 指向三个有效外部通道、AUTO 采样、TRIG=0 自动推进、每通道 AVGEN=1 时在该任务内连采 N 笔后才输出一个结果。这里不假设实际引脚、电阻或可直接使用的定时器路由。",
        "另预留 6 µs 供启动（含图10-2的同步延迟）、读出、计算等全部额外开销（假定而非上界证明）。N=8 需要 3×8+6=30 µs，余 20 µs；N=16 需要 54 µs，超过 50 µs。这个理想预算已经排除 16 次方案；8 次虽然时间够，却未过异常预算。实际结果寄存器装载另有延迟，启动、建立时间、DMA/ISR 最坏执行时间应重新验收。"
      ],
      "formula": "T估算 = 3N×(26+6)/32 MHz + 6 µs；E单错≤64/N+2 LSB。",
      "sourceIds": [
        "avg",
        "seq",
        "ds"
      ]
    },
    {
      "label": "04 / EXPOSURE",
      "title": "每秒的异常机会为何仍可能增加？",
      "paragraphs": [
        "把平均对幅度的抑制和异常机会数分开。假设 20,000 帧/s，每帧三路、N 个原始转换，则 N=1 是 60,000 笔/s，N=8 是 480,000 笔/s。若仅为算例把 −40°C 文档频度视为恒定的每原始转换边际概率 p=1/12,000,000，则一分钟期望错误笔数分别为 0.3、2.4。期望可由每笔概率求和，不要求独立；具体哪一帧中出现、是否集中或相关，原厂数字并未给出。",
        "即使输出帧的数量不变，每秒做的原始转换次数增多也改变了暴露量。另一方面每个单错残差变小。不能把每 1200 万笔解释成每 1200 万个平均结果，不能把期望次数解释成一次必然发生。若每秒原始转换总数固定，增加 N 只降低输出速率，不自动增加每秒原始故障机会。"
      ],
      "formula": "E[错误笔数] = 3×20,000×N×60×p；N=1→0.3，N=8→2.4（假定模型，不是硬件实测）。",
      "sourceIds": [
        "err"
      ]
    },
    {
      "label": "05 / ALTERNATIVE",
      "title": "保留三笔原始样本再做中值，什么时候更合适？",
      "paragraphs": [
        "原厂还给出复测及按正常数据分布拒绝异常的思路。对本例的静态信号，可关掉 AVGEN，用 MEMCTL0–8 的单次序列保存 A A A B B B C C C 九笔原始结果，最后按通道做三点中值。例如 [1998,2064,2002] 的均值约 2021.33，中值 2002。只要三笔中有至少两笔真实码附近的正常值，中值必定在两笔正常值之间；无需判断哪一笔坏。假设额外耗时仍为 6 µs，预算约 15 µs。实际需要单独测量处理开销与完整序列的就绪。",
        "这不是万能滤波。真实信号在窗口中从 2000 跳至 2064 且样本为 [2000,2000,2064] 时，中值是 2000，最新真实位置却是 2064；两个同向错误也能主导中值。若应用不能丢掉真实快速变化，应按动态斜率、独立参考与新测量的时间戳设计复测/标记策略，允许返回无效而不是凭中值硬判正常。软件还要保留原始错误计数与有效标志，硬件平均后的单值不足以还原哪个样本离群。"
      ],
      "formula": "三点中值（至少两笔正常且真值不变）误差≤2 LSB；三路 9 次转换×1 µs+6 µs=15 µs。",
      "sourceIds": [
        "err",
        "seq",
        "an"
      ]
    },
    {
      "label": "06 / VERIFY",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。原厂资料只作带出处的技术解释，未复制原图、源码，未运行任何候选固件或实物。先在安全低压台架确认确切芯片批次、参考与实际时钟，核对最新手册和适用勘误；校验平均倍率和单位一致。下面是验证方案，不是性能证明。"
      ],
      "bullets": [
        "先保存原始 ADC 码及转换时间戳，用稳定独立电压输入核对是否是真实输入跳变；同时记录温度、通道、原始笔数与故障符号，不仅统计平均输出。",
        "注入正负 64 LSB、单错/双错，以及正常偏差同向极值；逐项记录限幅、误拒绝、漏检和延时，验证边界而非仅看 RMS。",
        "输入合法的缓变、真实阶跃及短脉冲，对比原始、中值、平均与复测输出；区分被压掉的故障和真正需要保留的信号。",
        "冻结 50 µs 帧预算；核对每通道采样窗、采样次序、MEMRES 装载/DMA 读取、处理完成和首帧，异常或超期标记无效。复测不能无限等待。"
      ],
      "sourceIds": [
        "applicability",
        "err",
        "avg",
        "seq",
        "an"
      ]
    }
  ]
});
window.SensorCaseOverviews["ti-mspm0-rare-code-jump-budget"] = {
  "problem": "ADC 单次跳码是偶发硬件错误；平均减小其幅度，但不能保证没有故障或不超时。",
  "method": "把误差上界、原始转换数、结果单位和帧截止时间一起算，然后比较保留原始三笔的稳健策略。",
  "boundary": "MSPM0G3507 Rev B/C/D 厂商勘误和历史手册，算例是理想故障注入，未进行板级故障概率或性能实测。",
  "takeaway": "选过采样倍率不能只看 ENOB；同时检查一次异常的残差、多错边界、转换吞吐和故障证据。"
};

window.SensorCases.push({
  "id": "microchip-dspic33ep-qei-coherent-read",
  "maker": "Microchip",
  "title": "编码器只走了一格，为什么软件的位置突然跳了 65536 格？",
  "subtitle": "dsPIC33EP256MC506 · 32 位 QEI / 16 位寄存器 / 快照与并发",
  "question": "A/B 脉冲没有丢，计数器仍在正常变化。为何读取两个 16 位寄存器之后的位置会严重错误？",
  "summary": "从进位、借位与中断抢占三个时序复现撕裂读取，理解硬件保持寄存器和软件快照所有权。",
  "published": "2018-02",
  "publicationLabel": "所读参考手册修订",
  "revision": "DS70000601C（2018-02）；dsPIC33EP256MC506 DS70000657J（2020-06）；DS80000533T（2023）",
  "verified": "2027-01-01",
  "evidence": "厂商数据手册、参考手册和勘误 + 原创离散计数事件模型",
  "reproduction": "未本站实物复现",
  "status": "待学习",
  "lessons": [
    "driver",
    "error",
    "debug"
  ],
  "conditions": "版本限定 dsPIC33EP256MC506 的 QEI1，假设普通自由运行 32 位计数、不使用 Index/Home 重置、特殊模数或初始化写入，不假定实际时钟或引脚。采用离散顺序读事件，不模拟同一总线周期的硬件仲裁；数值为教学合成。",
  "sources": [
    {
      "id": "ds",
      "label": "Microchip DS70000657J · p.260 寄存器17-4~17-6",
      "url": "https://ww1.microchip.com/downloads/aemDocuments/documents/MCU16/ProductDocuments/DataSheets/dsPIC33EPXXXGP50X-dsPIC33EPXXXMC20X-50X-and-PIC24EPXXXGP-MC20X-Family-Data-Sheet-DS70000657J.pdf#page=260",
      "date": "2020-06 Rev J；核验 2027-01-01"
    },
    {
      "id": "hold",
      "label": "Microchip DS70000601C · §3.1 / p.20 位置计数读取与写入",
      "url": "https://ww1.microchip.com/downloads/en/DeviceDoc/70000601c.pdf#page=20",
      "date": "2009-06 首版；2018-02 Rev C；核验 2027-01-01"
    },
    {
      "id": "block",
      "label": "Microchip DS70000657J · Fig.17-1 / p.252 QEI 模块",
      "url": "https://ww1.microchip.com/downloads/aemDocuments/documents/MCU16/ProductDocuments/DataSheets/dsPIC33EPXXXGP50X-dsPIC33EPXXXMC20X-50X-and-PIC24EPXXXGP-MC20X-Family-Data-Sheet-DS70000657J.pdf#page=252",
      "date": "2020-06 Rev J；核验 2027-01-01"
    },
    {
      "id": "err",
      "label": "Microchip DS80000533T · 表2、事项13/14、32–34",
      "url": "https://ww1.microchip.com/downloads/aemDocuments/documents/MCU16/ProductDocuments/Errata/dsPIC33EPXXXGP50X-dsPIC33EPXXXMC20X-50X-and-PIC24EPXXXGP-MC20X-Family-Silicon-Errata-and-Data-Sheet-Clarification-DS80000533.pdf",
      "date": "2023 Rev T；核验 2027-01-01"
    }
  ],
  "blocks": [
    {
      "label": "01 / COUNTER",
      "title": "先认识硬件计数器与两个可独立读的字",
      "paragraphs": [
        "以 dsPIC33EP256MC506 为例，QEI 对 A/B 相位转换计数，内部位置宽度 32 位。CPU 通过 POS1CNTL（低16位）与 POS1CNTH（高16位）访问它。另有一个 POS1HLD（高字保持寄存器），初看像多余的第三份数据，实际承担读写一致性。这里不讨论引脚或滤波配置。",
        "十六进制每四位代表16 bit。0x0000FFFF=65535，下一格为0x00010000=65536；低字溢出归零，高字进位。两次 CPU 总线访问之间，外设不会因为软件正在读取就自动停止计数。"
      ],
      "formula": "P = H×65536 + L；H、L 都是 0…65535。",
      "sourceIds": [
        "ds",
        "block",
        "hold"
      ]
    },
    {
      "label": "02 / TORN READ",
      "title": "正向进位和反向借位分别走一遍",
      "paragraphs": [
        "错误做法：先读低字再直接读实时高字。t0 计数 0x0000FFFF，读低字 FFFF；t1 加一到 0x00010000；t2 读高字 0001。拼成 0x0001FFFF=131071。与 t0 相差65536，与 t2 相差65535；真实轴只移动一格。",
        "反向：t0 为0x00010000，先读低字0000；t1 减一成为0x0000FFFF；t2 实时高字0000。拼成0x00000000，与 t0 相差 −65536。在不跨低字边界时，这种程序可能运行很久都没暴露。先高后低只是换一种错配方向，不能保证正确。"
      ],
      "formula": "错误拼接：H(t2)×65536+L(t0) ≠ P(t0)。",
      "sourceIds": [
        "hold"
      ]
    },
    {
      "label": "03 / LATCH",
      "title": "正确读法：低字访问触发高字快照",
      "paragraphs": [
        "按 DS70000601C §3.1：读取 POS1CNTL 时硬件同时将 POS1CNTH 保存到 POS1HLD；第二次访问必须读 POS1HLD 而非实时 POS1CNTH。正向例中拿到 FFFF 和 0000，恢复 t0 的65535，即使计数已经到了65536。反向同理恢复65536。",
        "原创伪代码，用两个独立语句保留读取次序：uint16_t lo = POS1CNTL; uint16_t hi = POS1HLD; uint32_t p = ((uint32_t)hi << 16) | lo; 其中 SFR 必须具有 volatile 访问语义；先转无符号32位再左移，避免16位 CPU 上的整数提升问题。检查编译结果，不把合并表达式的求值顺序当成保证。手册的写操作也有次序：先写 POS1HLD，再写 POS1CNTL 触发高字提交；并发写入同样需要所有权。"
      ],
      "formula": "P_snapshot = ((uint32_t)H_hold << 16) | L_read。",
      "sourceIds": [
        "hold",
        "ds"
      ]
    },
    {
      "label": "04 / OWNERSHIP",
      "title": "硬件快照仍可能被中断里的第二个读者覆盖",
      "paragraphs": [
        "同一 QEI1 的普通任务先读低字 FFFF（t0=0x0001FFFF，HLD=0001）；在下一条读取前，外设进位成0x00020000，ISR 也读取 POS1CNTL，HLD 刷新为0002。普通任务恢复时拼出的0x0002FFFF再次错了一整高字。这个场景是按寄存器副作用建立的合成并发反例，并非厂商公布的硅缺陷。",
        "优先由一个上下文独占 QEI 读取，再向其余消费者发布带时间戳的数据。若确需多处访问，使用平台适当的短临界区保护两次 SFR 读取与任何相关写入，恢复原来的中断状态；它不停止硬件计数，也不能防住绕过临界区访问保持寄存器的 DMA/调试器。还需确保发布的32位值本身不会在16位 CPU 上撕裂。不能用普通 volatile 代替互斥。"
      ],
      "formula": "单一读取事务：读低字 → 读保持字 → 发布一致快照；其他访问不得在事务中改写保持字。",
      "sourceIds": [
        "hold",
        "ds"
      ]
    },
    {
      "label": "05 / AGE",
      "title": "一致性不等于最新值，仍要计算数据年龄",
      "paragraphs": [
        "假设输入合法计数边沿最大400,000格/s（最小相邻边沿间隔2.5 µs），低字快照到发布耗时5 µs。对理想等间隔边沿，发布时相对快照最多约2格变化；与65536格撕裂不同，这是正常的数据年龄。若严格计数上界包含两端点或边沿集中，应按实际边沿模型留余量。",
        "不要把读完成时间误当作采样时刻；记录第一次读取附近的时间及时间戳误差。临界区延迟要按最坏情况预算。需同步其他传感器时，另行核对具体芯片的硬件捕获、触发路径及勘误：DS80000533T 列出了 Index Counter、Modulo Mode、Velocity Counter 及 Position Capture 的独立问题（事项13/14/32–34，按硅版本表判断）。它们不同于本例的普通读快照机制，不能直接用本例证明捕获链和坐标正确。"
      ],
      "formula": "数据年龄误差预算 ≈ 最大计数率 × 快照到使用时间（须有边沿间隔上界模型）。",
      "sourceIds": [
        "err",
        "hold"
      ]
    },
    {
      "label": "06 / VERIFY",
      "title": "待执行的台架验收清单",
      "paragraphs": [
        "尚未执行。原厂文档只引用出处和原创解释，不复制原图源码。离散模型验证数据撕裂机制而不证明实物性能；上板前核对具体硅版本、引脚、电气条件、计数模式与勘误。"
      ],
      "bullets": [
        "在安全低压测试台使用已知 A/B 序列，让计数跨 0xFFFF 与 0x0000 边界，正反向逐格比较原始参考和读取值；另测全32位回卷。",
        "对比实时高低字拼接与保持字读取，重复跨低字边界的事件次序；记录低字、高字、读时刻，不只看最终位置。",
        "受控地在两次访问之间插入同一 QEI 读者，分别验收独占访问、快照发布与临界区；确认编译后的两条 SFR 访问顺序。",
        "测量低字访问至发布的最坏延迟与计数速率上限，记录过期、异常标志；硬件捕获或其他芯片移植必须另核对寄存器语义。"
      ],
      "sourceIds": [
        "ds",
        "hold",
        "err"
      ]
    }
  ]
});
window.SensorCaseOverviews["microchip-dspic33ep-qei-coherent-read"] = {
  "problem": "运行时两次读取并不属于同一时刻，16位字边界可产生65536格的撕裂误差。",
  "method": "按手册先读低字再读保持寄存器，隔离其他读者，并标识快照时刻。",
  "boundary": "dsPIC33EP256MC506 的特定寄存器语义；离线离散事件验证，未进行板级测试。",
  "takeaway": "外设快照、并发所有权和数据年龄是三项独立验收条件。"
};
