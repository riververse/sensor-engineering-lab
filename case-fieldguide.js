/* 工程速查索引用原案例 ID 关联正文。场景和厂商依据摘自各篇所列资料，
   参考做法、难点、结论与边界仍复用 SensorCaseOverviews，避免几份文案各自演变。
   “厂商台架”仅标示文内有厂商测量记录，绝不推断本站或整机完成验收。 */
(() => {
  'use strict';
  const topics = {
    drift:'读数漂移', jitter:'波动噪声', mixed:'串道旧值', lost:'丢样停流',
    slow:'刷新太慢', sync:'时序错位', protocol:'通信异常', position:'位置计数'
  };
  // 检索词、原问题所在工况、资料能支持的事实。小标题保留器件型号，便于跨厂商比较。
  const entries = {
    'microchip-dspic33ep-qei-coherent-read': ['position mixed sync','dsPIC33EP256MC506 QEI POS1HLD POS1CNTL 撕裂读取 进位 借位 快照 ISR','dsPIC33EP · 编码器位置跨字读取','Microchip 手册明确低字读取锁存高字，本站离线模拟正常进借位与并发覆盖。'],
    'ti-mspm0-rare-code-jump-budget': ['jitter slow','MSPM0G3507 ADC_ERR_06 脉冲噪声 跳码 64 LSB 异常 过采样 中值 误差预算 转换率 时间','MSPM0G3507 · 输入不变但 ADC 偶发跳码','TI 勘误记录固定幅度的码跳变，本站用离线故障注入比较平均残差和截止期。'],
    'ti-tipd120': [
      'drift','测温不准 温度漂移 三线制 引线补偿 热电阻 Pt100 温漂',
      '三线测温 · 引线和激励电流让温度读数偏了',
      'TI 交换两路激励电流，成对取平均以减轻失配。台架用精密电阻代替温度探头，单独验证采集电路。','厂商台架'
    ],
    'adi-cn0359': [
      'drift','测液体 探头漂移 电极 极化 电导池',
      '电导率 · 电阻测得准，换成液体读数就漂',
      'ADI 用交流激励减轻电极极化，自动调整增益。报告中的精度曲线来自精密电阻替代测试。','厂商台架'
    ],
    'st-an4073': [
      'jitter','抖动 不稳定 固定输入 跳动 波动 干扰',
      'STM32F407 · 输入电压不变，ADC 读数仍在抖',
      'ST 在 1.65 V 输入下做四点平均。对比全开配置，保留缓存、关闭预取后，码分散从 13 LSB 降到 8 LSB。','厂商台架'
    ],
    'st-adc-overrun': [
      'lost mixed','断流 采样停止 卡住 溢出 丢帧 恢复重启',
      'STM32F407 · 三路扫描中断，重启后数据错位',
      'ST 手册说明，发生 ADC 溢出后，数据搬运请求会被阻断，已经写入内存的部分可能只是一组残样。'
    ],
    'ti-ads1256-mux': [
      'slow mixed','速度不够 慢 切通道 降速 首点 残留 采样率',
      'ADS1256 · 四路传感器要在 1 ms 内轮询一遍',
      'TI 的时序图 19 把切换通道与读取结果错开。选择下一路并重新同步后，读出的仍是上一路的结果。'
    ],
    'st-dma2-gpio-contention': [
      'sync lost','冲突 争用 并发 激励引脚 联动 重复访问',
      'STM32F407 · 定时改变引脚，再用三路 ADC 观察响应',
      'ST 勘误 ES0182 记录了特定并发访问下的重复访问风险，其中包括通过默认外设端口写 GPIO 的情形。'
    ],
    'st-m7-adc-cache': [
      'mixed lost','读到旧值 DCache 不更新 搬运失败 缓存一致性 内存',
      'STM32H743 · DMA 已完成，处理器却还在看上一批',
      'ST 的缓存示例解释了处理器为何仍能读到旧副本。器件手册还列出 DMA1/2 无法访问的内存区域。','官方示例'
    ],
    'st-center-aligned-trigger': [
      'sync','重复触发 多采 一周期两次 双边沿 采错相位',
      'STM32F407 · 中心对齐 PWM 每轮只想采一次',
      '按 ST 手册，特定比较模式在向上和向下计数时都能发出脉冲。选用 PWM 内部波形时，一升一降又是另一种节拍。'
    ],
    'adi-mux-order-memory': [
      'mixed drift','串扰 切换通道 跳变 首点偏差 前一通道残留 采样不准',
      '多路采集 · 单路稳定，轮流采样却出现偏差',
      'ADI 对比固定通道和四路交替扫描，各取 1,000 点。两组读数都很集中，均值却相差约 300 μV。','厂商台架'
    ],
    'ti-ads131m04-time-identity': [
      'sync drift','电压电流 同步偏差 相位补偿 时间戳 延迟',
      'ADS131M04 · 电压与电流同时采集，相乘后仍有偏差',
      'TI 参考设计把相位补偿分成整样本延迟和软件插值两步，并给出了经校准的台架结果。','厂商台架'
    ],
    'stm32f407-triple-simultaneous-identity': [
      'mixed sync','三路同时 错序 错帧 数据错乱 通道顺序',
      'STM32F407 · 三个 ADC 同步采样后共用一块内存',
      'ST 手册规定由 ADC1 把同步触发送到另外两路。共同触发后，内存中的结果仍要按所选搬运模式逐项辨认。'
    ],
    'adi-sar-reference-burst': [
      'drift jitter','基准下陷 参考源 偏移 斜坡 瞬态',
      'AD7686 · 闲置一段时间，再采一串数据就偏移',
      'ADI 对比两种参考源在连续 8,192 点突发采样中的表现。给 ADR365 增加缓冲后，台架曲线显示了改善。','厂商台架'
    ],
    'ti-f280015x-burst-sample-age': [
      'mixed sync slow','五路 快慢通道 新鲜度 滞后 轮询',
      'F2800157 · 两路每次更新，另外三路轮流更新',
      'TI 的例程每次顺序转换三次。前两个位置固定给两路快信号，最后一个位置轮流留给三路慢信号。','官方示例'
    ],
    'nordic-saadc-buffer-deadline': [
      'lost slow','缓冲区覆盖 双缓冲 乒乓 丢数据 丢块',
      'nRF52840 · 连续扫描三路，后台分块处理',
      'Nordic 教程用定时事件触发采样，另用缓冲结束事件启动下一块。软件处理上一块的时间仍然有限。','官方示例'
    ],
    'adi-ade-reconfiguration-sync': [
      'sync mixed','失步 多芯片 不同步 重新配置 菊链',
      'ADEMA12x · 多颗 ADC 共用时钟，更改配置后失步',
      'ADI 说明切换配置锁会使转换停止再重启，建议改完配置重新同步。针对同型号链路的替代方法有额外限制。'
    ],
    'bosch-bmi270-fifo-transaction': [
      'protocol mixed lost','加速度 读半帧 重复数据 重复帧 丢帧 错帧',
      'BMI270 · 按固定字节数分批读取传感器数据',
      'Bosch 规定完整读完一帧才从队列删除。如果一次总线访问停在半帧，新一次访问会从这帧开头重发。'
    ],
    'ti-ads1262-chop-overlap': [
      'jitter mixed','降噪效果 偏置漂移 斩波 相关 重复样本',
      'ADS1262 · 开启偏置抵消后，对连续读数做平均',
      'TI 的全局斩波会反转输入极性，再组合两次转换降低偏置。相邻结果可能共用一次转换，连续输出仍有相关性。'
    ],
    'st-l476-oversampling-interrupt': [
      'slow mixed','抢占 中断 过采样 平均变慢 饥饿',
      'STM32L476 · 硬件平均期间插入高优先级采样',
      'ST 手册区分两种处理方式。一种接着累加先前的有效结果，另一种放弃原有累积、重新开始。'
    ],
    'nxp-s32k144-coco-handshake': [
      'lost sync','无触发 停止 卡住 死锁 完成位',
      'S32K144 · 转换已结束，下一轮硬件触发停住',
      'NXP 历史手册说明，解锁需要看到完成标志的新上升沿。上一次的高电平一直保持，就可能等不到这个边沿。'
    ],
    'adi-adxl355-shared-sda-ack': [
      'protocol','I2C I²C 通信失败 地址冲突 总线异常',
      'ADXL355 · 两个不同地址的传感器共用数据线',
      'ADI 手册注明，即使未被寻址，ADXL355 也可能对特定数据字节应答，使目标器件的应答难以辨认。'
    ],
    'ti-ads1115-config-generation': [
      'mixed slow','换通道 不更新 读到旧值 首点 旧配置 读数重复',
      'ADS1115 · 连续采集中切换通道或量程',
      'TI 规定在途转换仍按旧设置完成，之后才按新设置启动转换。因此配置写入与新结果就绪之间还隔着一段时间。'
    ],
    'rpi-rp2040-fractional-pacing': [
      'sync jitter','采样抖动 不均匀 不等间隔 分数分频 时间偏差',
      'RP2040 · 平均速率符合要求，单次间隔却忽长忽短',
      '树莓派的器件手册说明，带小数的分频设置会让相邻间隔在两种整数时钟长度间切换，从而凑出所需的平均周期。'
    ],
    'ti-f28004x-ppb-delay': [
      'sync slow','延迟 排队 晚采 采样偏移 静区',
      'F28004x · 几个控制任务共用一个 ADC',
      'TI 提供从发出请求到采样窗口真正开始的延迟记录。计数器只有 12 位，等待过久后小读数也可能来自回绕。'
    ],
    'ti-ads131m04-response-identity': [
      'protocol mixed','CRC 校验通过 数据异常 错帧 寄存器 SPI 错位',
      'ADS131M04 · 读配置后接着取样，校验通过却读错内容',
      'TI 定义响应对应前一帧命令。一次读取多个寄存器后，下一帧送回来的是确认字和寄存器内容，不含采样数据。'
    ],
    'adi-adcc-event-collision': [
      'lost sync','漏采 少两次 冲突 仲裁 多路事件',
      'ADSP-CM408F · 三个事件同时请求同一 ADC',
      'ADI 手册规定，同一定时器同一时刻请求同一接口的多个普通事件发生冲突时，只转发最高优先级的一项。'
    ],
    'microchip-q43-flash-sampling-budget': [
      'slow lost','保存太慢 存储阻塞 采样中断 写入时间',
      'PIC18F57Q43 · 一边连续采样，一边保存到片内闪存',
      'Microchip 先用双缓冲暂存结果，再把逐字写入安排在采样和保存之后。核算时间余量还要看勘误中的最大值。','官方示例'
    ],
    'st-h503-injected-stop-identity': [
      'mixed lost','停止后 串道 错位 数据位置异常',
      'STM32H503 · 三路注入转换在数据就绪附近停止',
      'ST 勘误指出，特定时钟比和停止时机会改变结果写入位置。厂商给出的措施是在发出停止命令前检查整组结束标志。'
    ],
    'adi-ad7606c-readout-deadline': [
      'slow mixed protocol','八通道 读不完 传输速度 读旧数据 覆盖',
      'AD7606C-18 · 八路同时采集，再按顺序串行读回',
      'ADI 说明转换进行时可读到上一轮完成的结果。读取可以跨进下一次转换，但需在下一次 BUSY 下降更新前结束。'
    ],
    'adi-ad7960-mux-quiet-window': [
      'mixed sync drift','切换干扰 串扰 首点偏差 切通道 建立不足',
      'AD7960 · 当前转换还在进行，下一通道已准备切入',
      'ADI 的台架每 16 次转换切换一次输入，切换点约在 CNV 上升沿后 10 ns。这个时刻只对应报告中的电路条件。','厂商台架'
    ],
    'adi-ad4696-osr-sequence-budget': [
      'slow sync','多通道 轮询速度 刷新率 等待 平均',
      'AD4696 · 三路轮询，每路采用不同的平均次数',
      'ADI 的高级序列器要完成当前通道规定的全部转换才切换。序列表里占一格的通道，实际可能占用很多次转换时间。'
    ],
    'adi-adxl355-fifo-read-clear-evidence': [
      'lost protocol','丢帧 漏采 溢出标志清零 加速度 三轴',
      'ADXL355 · 两处代码先后查询同一个溢出标志',
      'ADI 手册说明读取状态会清除溢出标志。队列里一个位置只保存一轴数据，完整的三轴样本需要三个位置。'
    ],
    'nxp-rt1062-adc-etc-aperture-budget': [
      'sync slow','三路同时 晚采 安静窗 同步延迟',
      'i.MX RT1062 · 一个 PWM 事件调度三路采样',
      'NXP 演示用同一个事件启动两个 ADC，每个 ADC 内部仍按顺序转换。文章据此推算三路任务的采样时差。','官方示例'
    ],
    'rpi-rp2040-e11-code-density': [
      'drift lost','直方图 缺码 跳码 空桶 非线性 DNL',
      'RP2040 · 输入斜坡缓慢变化，部分数字码却从未出现',
      '厂商勘误 E11 指出四处码宽误差峰。仅凭这些位置还不能确认缺码，也要考虑斜坡和采样相位有没有覆盖那些码。'
    ],
    'adi-cn0608-bridge-reference-plane': [
      'drift','称重不准 桥式传感器 线长 换线 压降 电子秤',
      'CN-0608 · 载荷没变，称重桥换线后出现偏差',
      'ADI 给出四线与六线接法。六线方案额外感测桥端实际激励作为参考，让激励线上损失的电压也反映在分母里。','参考设计'
    ],
    'st-g474-hrtim-postscaler-restart': [
      'sync','重启 第一笔 提前 触发偏移 不同步',
      'STM32G474RE · 定时器重启，首笔采样相位变化',
      'ST 社区记录显示，平均每 12 个周期一次的节拍没有变，重启后完成标记的位置却变了。后分频计数的影响由本站另作推演。','社区记录'
    ],
    'rls-ms10-thermal-datum': [
      'position drift','温漂 热胀冷缩 磁栅尺 归零不准 零点偏差',
      'MS10 磁尺 · 热态重新归零，离零点越远误差越大',
      'RLS 的安装资料区分可供尺带伸缩的导轨和决定热固定点的夹块。固定点可设在端点或中央，会改变尺带从哪里开始伸长。'
    ],
    'renishaw-rle-abbe-reference-lines': [
      'position drift','激光干涉仪 阿贝误差 对不准 偏摆 俯仰',
      'RLE 位移测量 · 两条反馈线分布在工作线两侧',
      'Renishaw 的安装指南把几何误差写成测量线偏距与偏角正弦的乘积。两侧距离不同，误差大小也会不同。'
    ],
    'rpi-rp2040-round-robin-overflow': [
      'mixed lost','串扰 漏采 丢一笔 通道错位 漏数据',
      'RP2040 · 三路循环采集，丢一笔后连续串道',
      '树莓派的手册按转换完成次数定义轮询顺序，DMA 却只能记录实际收到的结果。两边一旦少对上一笔，数组下标就可能失去原来的含义。'
    ],
    'st-g474-injected-context-queue': [
      'lost mixed','第三路丢失 丢通道 少采 漏触发 队列满',
      'STM32G474RE · 三次定时触发，第三路读数缺失',
      'ST 定义的注入配置队列最多容纳两项。当前两项还没腾出位置时，第三次写入可能被忽略并触发溢出标志。'
    ],
    'st-g474-pseudodiff-common-mode': [
      'drift','差分超量程 偏差 不准 负数 共模电压',
      'STM32G474RE · 两组输入差值相同，整体电压不同',
      'ST 给出了单端电压和共模电压两种限制。即使两根输入线都在允许范围内，它们的平均电压也可能超出共模窗口。'
    ],
    'dspic33ak-ptg-phase-burst': [
      'sync','相位重合 错相 采样频率 重复采样',
      'dsPIC33AK · 多个 PWM 周期的采样点叠在一起看',
      'Microchip 示例每轮都以 PWM 事件为起点，分别设置首延时与后续间隔。只改变首延时，两轮的很多采样位置仍可能重合。','官方示例'
    ],
    'nxp-s32k344-bctu-fifo-identity': [
      'lost mixed','漏采 漏组 丢帧 队列 水位',
      'S32K344 · 一次触发采两路，顺序正常却缺了一整组',
      'NXP 示例把两路结果依次写入队列，达到指定数量才通知软件。通知说明队列里积了多少项，无法单独证明每个触发都被接收。','官方示例'
    ],
    'ti-ads131m04-fifo-restart-budget': [
      'lost slow protocol','停读重启 来不及 漏读 丢数据 恢复 SPI',
      'ADS131M04 · 停读后恢复，短时间内要读完两帧',
      'TI 说明每个通道最多保留两个样本。漏读后两份数据都可能在等读取，仅看数据就绪标志读不出积压数量。'
    ],
    'beckhoff-el5031-oversampling-next-latch': [
      'position sync protocol','位置滞后 时间戳 超采样 错一拍 对不齐',
      'EL5031-0011 · 一包位置数据只有一个时间戳',
      'Beckhoff 把这个时间戳定义为下一块的起点。直接拿它给当前第一点标时，会让整包位置数据错开一个周期。'
    ],
    'adi-ad4682-rolling-average-transition': [
      'mixed slow','平均滞后 首帧 残留数据 不更新 滤波',
      'AD4682 · 采集中途改为四点滚动平均',
      'ADI 手册说明，即使没有开启过采样，器件也在保留最近的转换。切到四点平均后，第一帧就可能用上先前的四个结果。'
    ],
    'beckhoff-el5131-pdo-counter-preset': [
      'position protocol mixed','编码器 计数错误 设置失败 回读 错位',
      'EL5131 · 连续两次预置计数，第二次读回值不符',
      'Beckhoff 的对象表分别定义命令和回读布局。两边标志位位置相同，预置值与实际计数的起始字节却不同。'
    ],
    'stm32f103-quadrature-filter-order': [
      'position sync lost','反转 反向 方向错误 计数不准 编码器丢脉冲 漏计',
      'STM32F103RB · 正交编码器高速反向计数',
      'ST 的计数方向表依据滤波后的边沿和另一路的电平判断方向。两路滤波的确认时间不同，先后关系就可能改变。'
    ],
    'adi-ltc2500-32-read-defined-average': ['drift slow protocol','LTC2500-32 SINC1 ADC 平均 过采样 读取延迟 SCKA DRL 54 位 CO 计数 权重 变增益','LTC2500-32 · 输入未变，读出晚一拍后码值缩小','ADI 原厂平均模式与序列计数，原创离线模型未上板。'],
    'ti-f280039c-uneven-soc-sync': ['sync mixed lost','C2000 F280039C ADCA ADCB ADCC SOC 不等 队列 共同触发 ePWM3 SOCB RRPOINTER ADCINT DMA 旧数据','F280039C · 一颗 ADC 多做一笔，下一轮失去同步','TI 原厂同步规则和转换时序，合成模型未上板。'],
    'stm32f103-regular-trigger-mux-phase': ['sync mixed lost','STM32F103 ADC 三定时器 三路采样 三相位 EXTSEL ITR1 TRGO CC1 间断扫描 DISCEN','STM32F103 · 三个相位只有一个触发选择','原厂寄存器映射及教学时序，未在任何实物验证。'],
    'stm32g431-dual-adc-overlap': ['sync mixed drift','STM32G431 G441 双 ADC 并发 转换重叠 同步异步 分频 触发','STM32G431 · 双 ADC 错开触发','原厂勘误与纸面时间窗，不是板级波形。'],
    'stm32g431-adc-keep-first-or-second': [
  "sync mixed drift",
  "STM32G431 G441 ADC ES0431 双采 保留第一笔 保留第二笔 1 ms rank",
  "STM32G431 · 通道切换和长空闲的两种首笔判断",
  "原厂勘误给出独立规避条件，本站算例仅核对转换时间。"
],
    'stm32f103-dma-wrap-history': [
      'lost mixed sync','STM32F103 ADC DMA 循环缓冲 覆盖 半区 CNDTR HTIF TCIF 丢帧',
      'STM32F103 · 回调到了，半区却已经被 DMA 写过一圈',
      'ST 手册说明循环重装与半满/全满标志；本站用合成序列对比相同快照下的不同写入历史。'
    ],
    'ti-sincos-sample-skew-bidirectional': [
      'sync position drift','编码器 正余弦 正弦 余弦 椭圆 正反向 校准 静态相差 采样时差',
      'Sin/Cos · 正转校圆后，反转角度误差更大',
      'TI 参考设计使用双通道同时采样；站内用理想离线信号拆分两路采样的等效时差与静态相差。'
    ],
    'baumer-eb260f-iolink-count-continuity': [
      'position lost protocol','编码器 停转 静止 诊断 漏计 丢脉冲 高阻 位置失效 断流 IO-Link IOLink',
      'EB260F · A/B 恢复跳变，累计位置还可信吗？',
      'Baumer 手册区分诊断期间的输出状态。本站用合成序列说明，即使恢复后每个跳变都合法，也可能漏掉完整周期。'
    ]
  };
  const cards = new Map();
  for(const item of window.SensorCases) {
    const [groups,terms,scene,source,kind='手册推演'] = entries[item.id]||['','',item.title,item.evidence,'资料核对'];
    const tags=groups.split(' ').filter(Boolean);
    const overview=window.SensorCaseOverviews[item.id];
    const keywords=[item.id,item.maker,item.title,item.subtitle,item.question,item.summary,item.conditions,
      kind,terms,scene,source,...tags.map(tag=>topics[tag]),...Object.values(overview||{}),...item.blocks.map(b=>b.title)];
    cards.set(item.id,{item,tags,scene,source,kind,overview,keywords:keywords.join(' ')});
  }
  window.SensorGuide={cards,topics};
})();
