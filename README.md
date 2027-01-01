# 传感器工程实验室

首页从编码器进入，采集板移到「原理实验」，工程案例可按故障和厂商台架结果筛选。资料页按厂商折叠，输入型号可直接查找。

## 编码器专题

从 [光学读头](encoder/#optical)、[磁学读头](encoder/#magnetic) 或 [电感读头](encoder/#inductive) 开始，再看 [正余弦相位](encoder/#phase)、[游标](encoder/#vernier)、[M/N/S 解算](encoder/#mns)、[工程验证](encoder/#validation) 与 [故障案例](encoder/#faults)。实验采用教学合成数据。码道周期取自 iC-MNF Rev C2 表 104 的一种配置，公式为教学推导，未复现芯片内部实现。

运行 `node encoder.test.cjs` 可检查整圈、跨零、误差注入与增益校正。最近阅读位置仅写入本机 `river.sensor.reading.v1`，不会上传或改变原课程的完成记录。

A mobile-friendly, browser-only learning workbench for sensor measurement engineering. The six interactive lessons use generic ideal models and synthetic data. A separate engineering-case collection summarizes source-checked vendor bench reports and a manual/driver-based failure-recovery design, without claiming an in-house hardware reproduction.

## Lessons

1. Source impedance, resistive loading, op-amp bandwidth and output swing
2. ADC acquisition and sample-capacitor settling
3. Reference-voltage error and ideal ratiometric measurement
4. Bias, noise and repeatability
5. Two-point calibration with held-out validation
6. Safe low-voltage measurement and structured diagnosis

The site includes adjustable parameters, documented model boundaries, CSV export for synthetic measurements, keyboard-accessible controls, reduced-motion support, and explicitly user-controlled local learning progress. There is no backend, login, analytics or data upload. The current site uses device fonts.

## 按问题选择学习入口

- 首页「先看一例」直达 `#case/adi-mux-order-memory`，从换通道后出现的读数偏差了解厂商如何做对照，再到简化模型观察等待时间的影响。默认展示另外三篇带厂商台架记录的案例。常见现象标签可直接筛选，或输入型号与症状。「查看结果」带着当前筛选条件进入完整目录。
- 每篇案例的「同类对照」按主要现象列出可比案例。切换对照对象可逐项比较现象、资料依据、排查思路和适用边界。来源分类沿用原文，同一现象可能对应不同原因。当前对照对象随页面会话保留。
- `#path` 的「原理实验」按输入与采样、误差与标定、排查与验证归纳六节课。运放驱动下可以打开 `#scope/driver`，采样与建立下可以打开 `#scope/adc` 或 `#timing`。时序也能从相应的工程案例进入，旧文章和课程地址保留。
- `case-fieldguide.js` 以原案例 ID 维护场景、现象标签、检索别名、资料性质和厂商依据。文中“厂商台架”仅指报告列有相应条件下的测试，手册推演、迁移建议和待办验收均不代表本站实物复现。
- 首页题图 `sampling-plate.svg` 是原创测量链示意图。可从图下方的编号直接进入测量探头、运放驱动和模数转换三个相关实验，也可放大查看图示。图中的走线不代表实际硬件接线。
- 波形演示可切换运放驱动和采样保持。拖动滑杆或使用方向键调整频率、采样时间。两条通道分别调用 `models.js` 的 `driver` 和 `adc` 模型，读数是教学模拟。试调不改写课程参数。运放显示三个信号周期，保持图横轴单位为微秒。
- 轻点或横拖波形可对照同一位置的模拟值与理想值。波形获得焦点后，方向键每次移动 0.01，按住 Shift 每次移动 0.1，Home 和 End 定位到两端。选点后再调参数，光标固定在同一位置。按 Esc 或点「退出读数」结束对照。纵向滑动仍可翻页。
- 从案例、实验返回时恢复搜索词、列表位置与示波器的试调状态。这些信息只保存在当前页面内存里，刷新后重置，课程进度另行保存在浏览器中。
- `#cases` 可按八类现象、厂商、相关实验和关键词筛选，可叠加“只看厂商台架”。`#sources` 可按厂商和关键词查找原始资料。多词之间用空格分隔。返回列表会恢复筛选，刷新页面后清空。
- 内容页的目录可以跳转到实验、说明及来源。顶部细线表示页面滚动位置，学习进度仍由读者手动标记。窄屏竖向空间充足时，调参过程中曲线会停在目录下方。
- 页面布局与阅读配色由 `bench-journal.css` 管理。`app.js` 继续处理原路由和实验模型。`bench-scope.js` 将主程序中的示波器单独挂到两条波形路由，同时在首页提供工程插图。`bench-reading.js` 管理检索、案例导读、原理目录和跨页返回。站标链接使用同一域名下的 `../signal-learning-lab/start/` 路径。
- 基础样式 `style.css` 去掉了阻塞首屏的外部字体导入，历史案例测试中相应的样式文件摘要已同步更新。

## Run

Serve this directory with any static HTTP server, for example:

    python3 -m http.server 8000

Open the server URL. Deploy the root directory as a static site. Routes use URL fragments so GitHub Pages needs no rewrite configuration.

## Test

    node models.test.cjs
    node render.test.cjs
    node engineering-cases.test.cjs

The numerical tests cover ADC settling and repeated-acquisition assumptions, sample statistics, deterministic noise, calibration/validation separation, loading, gain-bandwidth response, ideal ratio cancellation and parameter limits.

## Limits and safety

These are teaching models, not component specifications, hardware simulation tools, production calibration software, or safety certifications. ADC sample-capacitor initial conditions vary by architecture. Op-amp hard clipping is illustrative, not a physical saturation model. Ratiometric cancellation assumes perfect common proportional variation. Real references and calibration sources have uncertainty.

The measurement guidance is limited to verified safely isolated low-voltage DC systems. Never remove protective earth or connect an ordinary oscilloscope ground lead to mains, an unknown high-side node or a switching node. Use appropriately rated differential or isolated equipment when required.

## Sources

Official references and their verification dates are listed in the site’s reference view, including ST AN2834 Rev 10, TI SPRACT6A, TI SBOA356, ADI AN-1464, ADI AN-1142, and Tektronix probe guidance. Equations and numerical examples are independently derived from the stated ideal models.

## Engineering cases (original three verified 2026-10-17; fourth verified 2026-10-18)

- `#cases`: evidence-aware case index
- `#case/ti-tipd120`: TI three-wire RTD reference design, excitation mismatch, calibration and precision-resistor tests
- `#case/adi-cn0359`: ADI conductivity front end, AC excitation, autoranging and temperature compensation
- `#case/st-an4073`: ST STM32F407 laboratory comparison of ART settings, code dispersion and averaging cost
- `#case/st-adc-overrun`: STM32F407 ADC scan overrun, per-result DMA deadlines, conservative recovery generations, partial-frame rejection and completed-buffer ownership; a reasoned design from RM0090 Rev 22, AN4031 Rev 3 and pinned HAL source, not a bench report

Each case carries original/revision dates, official source links, hardware/software conditions, evidence type, explicit non-reproduction status, separately labeled calculations and a proposed bench acceptance checklist. New cases remain pending reading and do not migrate or mark the six original lesson states. The first three are vendor laboratory/reference-design cases; the fourth is a document-based fault-recovery design with no measured performance claim. None is a verified production deployment or a ranking of manufacturers. Vendor software and hardware procedures were not executed.

## Advanced MCU acquisition timing (verified 2026-10-17)

`#timing` adds an advanced, source-checked editorial lesson and interactive timing budget:
- STM32F407 TIM1 → TIM2/3/4 reset synchronization, supported CC2/TRGO/CC4 → ADC1/2/3 routes and nonconflicting DMA streams
- Explicit differences between scan, independent ADCs, simultaneous mode and interleaving
- PWM quiet-window triggering on F28003x, DMA double-buffer ownership and MUX/SAR acquisition settling
- Synthetic timing windows, frame deadline and per-ADC throughput budgets; no hardware simulation or board-test claim
- Current RM0090 Rev22, DS8626 Rev12 and ES0182 Rev19 references, plus official vendor applications and source examples

No vendor firmware was executed, no hardware was connected, and no learning state was changed automatically. The new page uses no persistent storage. Run `node mcu-timing.test.cjs` in addition to the existing tests.

The fourth case distinguishes ADC OVR, DMA TE/DME/FE and application-level buffer overwrite. It includes exact route/clock assumptions, scan/half-buffer arithmetic, a bounded recovery plan, a paper exercise and license limits. Source content is authored directly in `engineering-cases.js`; this repository has no build generator. No MCU or vendor firmware is executed by the site or its tests.

## Delta-sigma multiplexed acquisition case (verified 2026-10-19)

- `#case/ti-ads1256-mux`: ADS1256 digital-filter restart and settled channel-cycling throughput, distinct from the existing SAR acquisition and timer material.
- Sources: TI SBAS288K electrical body (September 2013; the November 2025 packaging addendum is separate) and SBAA535A (March 2024).
- The independent example separates 30 kSPS steady output, 4,374 total settled channel results/s under the specified vendor timing, analog guard, previous-channel result identity, and a four-channel frame deadline.
- A hypothetical RC/source-step budget raises the four-channel frame period from approximately 914.495 μs to 1045.019 μs before final processing, so the stated 1 ms target is not met. This is arithmetic from stated assumptions, not an ADS1256 circuit simulation or measured board result.
- Startup, missed-service invalidation, unperformed bench acceptance, two migration exercises and copyright/license boundaries are included. No MCU timer, DMA route, firmware executable or hardware action is introduced.

Run the focused original synthetic calculation/content regressions as well as all existing suites:

    node ads1256-scan.test.cjs

The focused suite freezes the previous four case objects and checks new timing, channel identity, error-budget and migration examples. Existing six lessons, timing module, styles and manual progress behavior are preserved. The new case remains pending reading; no completion state is inferred.

## ADC and GPIO concurrency case (verified 2026-10-20)

- `#case/st-dma2-gpio-contention`: a complementary STM32F407 design-review case about DMA2 AHB/APB2 concurrency when adding timer-paced GPIO excitation to three independent phase-staggered ADCs.
- Sources: ES0182 Rev 19 §2.2.19 and AN4031 Rev 3 §4.9; route and register checks use the retained complete RM0090 Rev 22 PDF. The official RM0090 remote PDF could not be read on this check; that limitation is disclosed in the case.
- Distinguishes request/stream selection, DMA port direction, direct-mode DMEIF, GPIO edge timing, analog settling and frame identity. Includes an explicitly unverified port-inversion candidate, not production firmware or a reproduced workaround.
- Original exercises independently check conditional timing margins, logical payload accounting, source/destination increments and rejected frame identities. No vendor code, firmware, board procedure or untrusted candidate executable was run.
- All previous five case objects, six lessons, numerical models, timing module, styles and manual progress behavior are preserved. No automatic completion state is added.

Run all prior suites and:

    node dma2-gpio.test.cjs

## Plain-language case introductions (2026-10-20)

All six case cards begin with the problem and the rough method. Detail pages additionally state the evidence boundary and a single takeaway before hardware conditions and register-level discussion. `SensorCaseOverviews` in `engineering-cases.js` is a separate presentation layer: original case evidence, dates, sources, formulas and learning status are retained unchanged. When adding a case, provide all four overview fields and keep untested proposals distinct from measured solutions.

Run `node case-overviews.test.cjs` alongside all existing suites. No build generator or learning-state migration is introduced.

## Cortex-M7 ADC DMA cache case (verified 2026-10-21)

- `#case/st-m7-adc-cache`: STM32H743 memory reachability, cache visibility and whole-cache-line buffer ownership are separate contracts.
- Sources: AN4839 Rev 2, RM0433 Rev 9 (2026-10-02), ST employee guidance, Arm employee explanation and CMSIS API documentation. No vendor code or board procedure was executed.
- Original address and timing exercises cover 32-byte lines, shared half-buffer boundaries and a 2 ms reuse window. They are arithmetic/protocol teaching checks, not hardware simulation or a production driver.
- The first six case objects, their plain-language overviews, lessons, timing workbench, designs and user-controlled local state remain unchanged.
- Run `node adc-cache.test.cjs` with all existing suites.

## Center-aligned trigger case (verified 2026-10-22)

- `#case/st-center-aligned-trigger`: STM32F407 TIM2 Compare Pulse versus OC2REF, ADC edge selection, paired preload commits and first-frame boundaries. RM0090 Rev 22, DS8626 Rev 12 and ES0182 Rev 19 are checked; this is documentation analysis plus an original model, not board reproduction or deployable firmware.
- `node center-aligned.test.cjs` checks CMS-specific compare events, steady-state OCREF transitions, split preload generations and the explicitly hypothetical ADC timing budget. All seven prior cases and manual learning state are preserved.


## Multiplexer order-dependent error case (verified 2026-10-23)

- `#case/adi-mux-order-memory`: compare fixed-channel and alternating-channel histograms, separating mean shift from code dispersion.
- Sources: ADI AN-2573 Rev. A (April 2024; original CN-0292 November 2014), Analog Dialogue 52-04 (April 2018), and AN-1024 Rev. 0 (July 2009).
- The AD7176-2 reference circuit uses a sigma-delta ADC; the independent single-pole recurrence is not its internal model or a firmware configuration. Synthetic order, settling and three-channel scheduling checks are not board reproduction.
- All eight prior cases, their overviews, six original lessons, styles, timing workbench and manual state remain unchanged.
- Run `node mux-memory.test.cjs` together with all existing test suites. No generator is used for this data file.


## Triple ADC frame identity (verified 2026-10-25)

- `#case/stm32f407-triple-simultaneous-identity`: RM0090 Rev 22 and ES0182 Rev 19; distinguish simultaneous conversion from the sequential mode 1 DMA stream, incomplete frames and half-buffer boundaries.
- The documented halfword/32-bit wording discrepancy remains explicit and requires bench verification. No pin mapping, deployable firmware or board reproduction is claimed.
- Run `node triple-adc.test.cjs` with all existing suites. Eleven pending cases preserve prior content and manual learning state.

## SAR reference burst-load case (verified 2026-10-26)

- `#case/adi-sar-reference-burst`: reference charge replenishment during conversion, distinct from input MUX settling and the existing timer-routing lessons.
- Primary evidence: ADI AN-931 Rev. 0 (June 2008), AD7686 at 500 kSPS, 22 µF reference capacitance, 8192-sample bursts; Analog Dialogue 47-06 (June 2013); AD7980 Rev. G (January 2021), Tables 2/3 and pp.18/25.
- Separates the article's approximately 2.5 mA observed peaks (500 Ω measurement setup, not a recommended series resistor) from the AD7980's 330 µA typical average load at 1 MSPS and 5 V.
- Independent hypothetical charge model: q=330 pC, T=1 µs, R=1 Ω, C=10 µF. First-pulse droop is 33 µV but the sixteenth reaches 276.762 µV and the asymptotic peak 346.775 µV. Raising C to 22 µF reduces the single jump but leaves the 330 µV period-average drop unchanged. This is not a chip, buffer-loop or board simulation.
- No vendor code or hardware was run; no reference schematic or firmware is asserted production-ready. The previous eleven cases and overviews are retained byte-for-byte, along with unchanged app, models, timing lesson, styles and manually controlled learning state.
- Run `node reference-burst.test.cjs` and all prior suites. The case-rendering regression includes saved lesson parameters, completed/pending states and motion preference; reading the new route does not complete lessons or migrate storage.

## Mixed-rate ADC burst case (verified 2026-10-27)

- `#case/ti-f280015x-burst-sample-age`: F2800157 / C2000Ware 26.02.00.00.LTS, commit 699b8c6aa190cf7430a36bdcf7f5b1ea2e928063. One ADCA burst contains three sequential slots; A0/A1 repeat and A2/A3/A4 rotate.
- Cross-checks the SysConfig raw field → generated API count → hardware field contract, RR pointer and overflow limits, actual clocks versus comments, acquisition/EOC/result-latch separation, and per-channel sample age.
- SPRUIY4B (May 2024) and SPRSP68D (November 2025) support timing boundaries. No vendor code, hardware, or build toolchain was executed. Numerical examples are original conditional calculations, not latency measurements.
- Twelve previous case objects and all lesson/local-state behavior preserved. Only a pinned official TI repository prefix is added to the source regression allowlist; no broad source relaxation.
- Run `node adc-burst-age.test.cjs` and every existing suite.

## nRF52840 SAADC buffer deadline case

Adds a source-checked TIMER/PPI/SAADC/EasyDMA case and original three-channel frame/buffer budget. Official tutorial is single-channel; the three-channel schedule is explicitly a teaching model, not a hardware reproduction. Existing 13 cases and local progress are unchanged. Run `node saadc-buffer.test.cjs` plus all existing `*.test.cjs`.

## Multi-ADC reconfiguration and synchronization case (verified 2026-10-29)

- `#case/adi-ade-reconfiguration-sync`: ADI AN-2625 with ADEMA124/127 Rev. A and ADE91xx Rev. A. Configuration can pause conversion despite a shared clock; post-configuration alignment, snapshot verification, filter settling and application epoch identity are separate acceptance gates.
- Original conditional SPI arithmetic and failure-path tests are not a hardware reproduction, complete driver, or mains measurement procedure. No candidate software was executed.
- All fourteen existing case objects and overviews, six lessons, styles, timing workbench and manually controlled local progress are retained. No generator is used.
- Run `node ade-sync.test.cjs` and every existing `*.test.cjs`.

## BMI270 FIFO transaction-boundary case (verified 2026-10-30)

- `#case/bosch-bmi270-fifo-transaction`: complete-frame dequeue, partial-frame replay across bus transactions, and readout-time versus sampling-time evidence.
- Uses Bosch BMI270 Rev. 1.6 (March 2026) and the official product page. Standard 2048-byte FIFO only; no MaxFIFO configuration. The wearable-oriented part is not presented as industrial-qualified.
- Original A/B/C examples distinguish a 20-byte transaction followed by a 26-byte transaction from DMA chunks within one continuous burst. Capacity and clock-wrap arithmetic are conditional teaching calculations, not measured throughput or a timestamp implementation.
- No candidate firmware, vendor driver or hardware was executed. All fifteen prior case objects and overviews, six lessons, styling, timing workbench and manual local progress remain unchanged. No generator is used.
- Run `node bmi270-fifo.test.cjs` and every existing `*.test.cjs`.

## ADS1262 chop-overlap case (verified 2026-10-31)

- `#case/ti-ads1262-chop-overlap`: global input chop reuses one internal conversion between adjacent outputs. This differs from the earlier RTD IDAC exchange and ADS1256 channel-scan examples.
- Source: TI SBAS661C (May 2021), pp.62–64, 73, 84, 91. ADC1 continuous chop-only, no IDAC rotation; the 400 SPS / sinc3 example separates 15.848 ms first latency from roughly 126.199 SPS subsequent updates.
- Original restricted algebra derives a two-contributor dynamic response and adjacent covariance under independent equal-variance internal noise. Four overlapping outputs have mean variance 7/32 of internal variance, not the independent-output estimate 1/8. These are not measured ADS1262 noise statistics or a filter/timestamp implementation.
- All sixteen prior case objects and overviews, lessons, design and manually controlled local progress remain unchanged. No candidate firmware or hardware was run.
- Run `node ads1262-chop.test.cjs` and all existing `*.test.cjs`.

## STM32L476 oversampling interruption case (verified 2026-11-01)

- `#case/st-l476-oversampling-interrupt`: single-ADC regular hardware oversampling, JOVSE=0 and TROVS=0; continued preserves valid contributions across injection, resumed clears and can starve.
- Primary sources: RM0351 Rev. 11 (April 2026), AN4629 Rev. 1 (June 2015), ES0250 Rev. 13 (May 2025). The mode table restriction overrides an overbroad reading of Figure 114's TROVS=X label. The idle-after-1-ms erratum is not claimed fixed by averaging.
- Original completed-event model separates accumulation, synthetic age and liveness. Its slot ordering is explicitly not a silicon arbitration or sampling-aperture simulation. No deployable mapping, hardware measurement or candidate-code execution.
- All seventeen prior case objects and overviews, lessons, styles, timing workbench and manually controlled learning state remain unchanged. No generator is used.
- Run `node l476-oversampling.test.cjs` and every existing `*.test.cjs`.

## S32K144 PDB/ADC COCO handshake case (verified 2026-11-02)

- `#case/nxp-s32k144-coco-handshake`: conversion completion, COCO rising-edge acknowledgement, result consumption and PDB lock are separate events.
- Fixed public sources: AN12217 Rev. 2.0 (September 2024), S32K1XXRM Rev. 13 (April 2020), and a March 2020 NXP technical reply on S32K146 as supplementary family evidence. Current account-required revisions were not accessed; this is not a current-mask configuration or errata certification.
- Original single-slot event model contrasts timely reads, a retained-high COCO, late reads and separate error/lock state. A conservative read-before-next-request budget is explicitly not the hardware's unique deadline. No peripheral timing simulation, DMA mapping, recovery recipe, candidate-code execution or hardware reproduction.
- All eighteen prior cases and overviews remain byte-for-byte intact. Only the manufacturer enumeration changes in the renderer; lessons, numerical models, designs and manually controlled progress are preserved. No case generator is used.
- Run `node s32k-coco.test.cjs` and every existing `*.test.cjs`.


## ADXL355 shared-SDA response case (verified 2026-11-03)

- `#case/adi-adxl355-shared-sda-ack`: different target addresses do not prove shared-bus compatibility. ADXL355 Rev. D (June 2025), p.29, documents responses to matching bytes even when not addressed; UM10204 Rev. 7.0 supplies the ACK and wired-AND background.
- Original byte/ACK logic tests distinguish target intent from observed line state. They do not simulate the sensor state machine, analog bus, MCU flags, error rate or recovery timing. Changing address moves the risk-byte set rather than eliminating it.
- The independent-SDA direction requires circuit review. No disputed multiplexed-pin workaround, deployable driver, firmware execution or hardware reproduction is supplied. All nineteen previous case objects and overviews, six lessons, runtime, style and manual learning state are preserved.
- Run `node adxl355-shared-sda.test.cjs` and every existing `*.test.cjs`.


## ADS1115 configuration-generation case (verified 2026-11-04)

- `#case/ti-ads1115-config-generation`: configuration writes, in-flight old conversions, and repeated result reads have different identities. Ordinary ADS1115 only, not ADS1115L or ADS1115-Q1.
- TI SBAS444E electrical body (December 2024), §7.4.2 and §5.5. Original nominal event arithmetic and application acceptance checks are not a driver, delay guarantee, silicon model or hardware reproduction.
- All twenty previous case objects and overviews remain byte-identical. Lessons, renderer, styles and manually controlled progress are unchanged. No generator or candidate code is run.
- Run `node ads1115-config.test.cjs` and every existing `*.test.cjs`.

## RP2040 fractional-pacing case (verified 2026-11-05)

- `#case/rpi-rp2040-fractional-pacing`: distinguish average sample-rate error, deterministic interval variation and DMA transport timing. RP2040 only, not RP2350.
- Sources: RP2040 Datasheet build 3184e62-clean (2025-02-20), Pico SDK 2.3.1 at `079c6f39023649b154152db30f1d781e884879bc`, and official pico-examples at `0d62f75bafc2c8120d3276c3343d1a9195e909e9`. The two repositories were independently read, not built together or executed.
- Original ideal-clock example: 48 MHz, INT=1087, FRAC=111 gives approximately 44100.072136 SPS, with 1088/1089-cycle intervals. A synthetic first-order accumulator produces 145 short and 111 long intervals per 256-interval block. Initial phase is a teaching assumption, not a silicon reset prediction; 256 intervals connect 257 start points.
- Official mapping is ADC FIFO → DREQ_ADC=36 → a dynamically assigned DMA channel. It is a transport request, not an ADC trigger. The published 8-bit, 1000-sample full-speed demo is not a no-loss, 12-bit-quality or timestamp guarantee.
- All twenty-one previous cases and overviews are retained byte-for-byte. Renderer changes only add Raspberry Pi to the manufacturer list. Lessons, styles, models, timing workbench and manually controlled progress stay unchanged; new material remains pending learning. No generator, firmware, toolchain or hardware is executed.
- Run `node rp2040-pacing.test.cjs` and every existing `*.test.cjs`. Tests are original bounded integer arithmetic, closed-form comparison and content/preservation checks, not a timing, analog, DMA or silicon simulation.


## F28004x PPB delay-evidence case (verified 2026-11-07)

- `#case/ti-f28004x-ppb-delay`: trigger-to-acquisition-start capture, not aperture, EOC or DMA completion. Primary source: TI SPRUI33H (June 2024), §13.8.4 p.1554 and Table 13-76 p.1683.
- Original modular counter and quiet-window model separates ordinary zero crossing from whole-wrap ambiguity; a separate proven bound strictly below 4096 cycles is required. Associated software-triggered SOC is unsupported; software competition from a different SOC does not invalidate the hardware-triggered capture.
- Synthetic ownership and integrity gates are application assumptions, not hardware metadata. No silicon arbitration, atomic-read driver, errata certification, firmware execution or hardware reproduction is claimed.
- All 22 previous cases/overviews and runtime, lessons, styling, timing workbench and manual learning state remain unchanged. No generator is used.
- Run `node ppb-delay.test.cjs` and every existing `*.test.cjs`.

## ADS131M04 response-type case (verified 2026-11-08)

- `#case/ti-ads131m04-response-identity`: four-register RREG responses and ordinary four-channel frames both occupy six 24-bit words, yet only the latter contains ADC data. The previous command determines the response; a single-register RREG is a distinct case.
- Official evidence: SBAS890D (May 2021), pp.28, 36–42, 45 and 50; SBAA106A (August 2021), §3. A known 09h–0Ch read avoids reserved addresses. Original equal-length/valid-CRC counterexamples are not captured device traffic.
- The restricted model requires an independently established previous command and complete transaction. It excludes input-CRC failures, writes, resets, timeout recovery, word-length changes, filter settling and sample-time reconstruction. No communication recipe or hardware reproduction is claimed.
- All 23 previous cases and overviews remain byte-for-byte in the source prefix. Runtime, styles, lessons, timing workbench and manually controlled progress are unchanged. No generator is used.
- Run `node ads131-response.test.cjs` and every existing `*.test.cjs`. Tests perform only reviewed website/content checks and original offline models, never vendor code or hardware actions.


## ADCC event-admission case (verified 2026-11-09)

- `#case/adi-adcc-event-collision`: ADSP-CM408F same-timer, same-interface, equal-TIME events lose lower-priority entries despite free FIFO capacity; different-timer winners are forwarded in TMR0/TMR1 order. ADSP-CM40x HRM Rev. 0.3 (November 2015) defines timer units, arbitration and pairing; AN-1267 Rev. A (September 2014) supplies timing context.
- Source discrepancies remain explicit: the application note describes event time in ACLK units while the later HRM says SYSCLK; its 450 ns table entry is separated from the 1350 ns conversion and 1600 ns availability figure. No vendor erratum resolution or board verification is claimed.
- Original restricted admission and clock-arithmetic tests are not a pipeline, ADC, DMA, TRU, analog or silicon simulator. No candidate code or hardware is run. All prior 24 cases/overviews, runtime, styling and manual state are preserved.
- Run `node adcc-event.test.cjs` and every existing `*.test.cjs`. No generator is used.

## Internal PFM write deadline case (verified 2026-11-10)

- `#case/microchip-q43-flash-sampling-budget`: PIC18F57Q43 AN3548 Rev. B, with DS80000870K Table 2-1. Separates 50 µs typical word write from 75 µs maximum, 10 ms maximum page write and 11 ms maximum erase.
- Original deadline/packing checks: 256 one-byte samples are 128 16-bit words; 128 reserved 100 µs slots are 12.8 ms versus a 25.6 ms block interval. This throughput calculation does not prove each write slot safe. A 12 + 8 + 75 + 5 µs hypothetical path leaves zero margin and fails the strict positive-margin rule.
- No ADC/DMA stall behavior is inferred from CPU stalling. Sample packing order is an original convention, not verified vendor code. Pre-erasure, finite endurance, partial blocks and separate persistence proof are explicit.
- Full app-note PDF reading hit size limits; official online sections and the errata PDF were read. The public repository README/project-directory model mismatch and unverified code license remain disclosed. No vendor code was downloaded or executed; no hardware reproduction or production configuration.
- All 25 earlier case objects/overviews remain byte-for-byte in the source prefix. Only manufacturer coverage text changes in the renderer; lessons, styles, timing workbench and manual local state remain unchanged. No DESIGN file or generator exists in this repository tree.
- Run `node flash-sampling.test.cjs` and every existing `*.test.cjs`.

## H503 injected-stop identity case (verified 2026-11-11)

- `#case/st-h503-injected-stop-identity`: ES0561 Rev.6 (2026-04-03), §2.3.4; STM32H503CB/EB/KB/RB revisions A/Z/Y. Distinguishes whole injected sequence completion from individual results and checks channel identity at the stop boundary.
- Original synthetic event/identity acceptance tests only; no silicon race simulation, vendor code execution or hardware reproduction. All 26 prior cases and designs remain unchanged.
- Run `node h503-stop.test.cjs` and every existing `*.test.cjs`.

## AD7606C-18 结果读取期限

新增 `#case/adi-ad7606c-readout-deadline`：区分同时采样与串行搬运，核对前一轮结果、BUSY更新和25 ns保护间隔。无过采样、无附加位完整帧预算为原创教学模型，未本站实物复现。沿用深链、导航、手动进度与减少动态设置。

## AD7960 MUX quiet-window case (verified 2026-11-15)

- `#case/adi-ad7960-mux-quiet-window`: distinguish a current-conversion forbidden switching interval from next-sample settling.
- Sources: AD7960 Rev. C (March 2014) and Analog Dialogue 48-07 (July 2014), not a new product release.
- Original interval exercises use explicit hypothetical jitter and settling budgets, not a device emulator or measured board result. The vendor's every-sixteen-conversions test is not presented as a three-channel-per-cycle demonstration.
- All previous 28 cases and overviews, runtime, styles, learning state and prior numerical assertions are retained. No build generator exists; data are authored directly in engineering-cases.js.
- Run all prior suites and `node ad7960-quiet.test.cjs`.

## AD4696 mixed OSR sequence budget (verified 2026-11-16)

- `#case/adi-ad4696-osr-sequence-budget`: distinguish CNV opportunities, per-channel output rate, averaging-time identity and worst update gap.
- AD4695/AD4696 Rev. B (April 2023) is a mature manual source, not a new product announcement. Original 2 μs / 1-4-16 examples are schedule arithmetic, not hardware simulation or board measurements.
- All 29 prior cases and overviews retained byte-for-byte; renderer, styling, lessons and manual state unchanged. No generator exists.
- Run every `*.test.cjs`, including `ad4696-sequence.test.cjs`.

## ADXL355 FIFO observation case (verified 2026-11-17)
- Route: `#case/adi-adxl355-fifo-read-clear-evidence`. Rev. D (2025-06), pp.29,31–32,37.
- Distinguishes axis entries, XYZ groups, read-to-clear evidence, and mixed-generation direct reads. The 32 ms arithmetic is data capacity, never a guaranteed service deadline.
- Run `node adxl355-fifo-evidence.test.cjs` and every existing `*.test.cjs`. Only original synthetic event models and site checks; no candidate code or hardware execution.

## RT1062 ADC_ETC mixed-aperture budget (verified 2026-11-20)

- `#case/nxp-rt1062-adc-etc-aperture-budget`: shared PWM trigger, sequential slots inside each ADC chain, separate quiet-window and frame-delivery margins.
- Sources: January 2024 NXP PMSMRT1060B Rev. 0 (two slots per ADC, completion interrupt); July 2022 PMSMRT1060 Rev. 0 (older documented RT1060 PWM-to-XBARA1 signal route, EVKB listed as a supported board); separately versioned MCUXpresso SDK single-input PIT/eDMA example. The 2+1 schedule is synthetic, not the vendor setup.
- Current RM text was not accessed; no exact current initialization, register map, dual-chain DMA transfer, firmware or board reproduction is claimed.
- Run `node rt1062-aperture.test.cjs` alongside the existing `*.test.cjs` suites. Prior cases, overviews, styling, navigation and hand-controlled learning status are preserved.

## RP2040-E11 code-density diagnostics (verified 2026-11-21)

- Route: `#case/rpi-rp2040-e11-code-density`. Vendor-authored RP2040 build 3184e62-clean (2025-02-20), E11, and ADI AN-835 ramp histogram method.
- Original four-code fixtures distinguish coherent sampling skips from effectively zero code width; two endpoint calibrations do not prove internal linearity.
- Run `node rp2040-e11-code-density.test.cjs` and the existing test suite. No hardware, vendor code execution, or new register mapping.

## ADI CN-0608 bridge reference plane (verified 2026-11-22)

- Route: `#case/adi-cn0608-bridge-reference-plane`. ADI CN-0608 Rev. 0 (PDF September 2026, landing page September 14) and AD4170-4 Rev. A; separates source-end vs bridge-end ratio and first valid samples after excitation resumes.
- The DC divider and unequal first-order settling examples are original synthetic calculations, not a silicon response model or bench result.
- Run `node cn0608-bridge-ratio.test.cjs` and all preexisting suites. All earlier cases and overviews, lessons and UI runtime remain unchanged.

### STM32G474RE HRTIM postscaler restart phase

- Route: `#case/st-g474-hrtim-postscaler-restart`. RM0440 Rev 9 confirms an illustrative Timer A period → HRTIM trigger 1 → ADC1 regular route and the difference from the injected selector. The 2023 STM32G474RE community observation and ST employee answer describe residual postscaler phase after stop/start; GPIO markers are not aperture measurements. ES0430 Rev 10 distinguishes separate HRTIM update and burst-mode caveats.
- Original event model sweeps all 12 residual phases; identical steady interval does not constrain the first eligible event after restart. No device, vendor code, or circuitry was run. Existing navigation, styles, lesson behavior and case order are unchanged.
- Run `node --test` to verify case routes, data, render harness and the independent event-count example.

### 补充测量案例

- [RLS MS10：热固定点、重归零与比例误差](#case/rls-ms10-thermal-datum)
- [Renishaw RLE：有符号的测量线与阿贝误差](#case/renishaw-rle-abbe-reference-lines)

两篇均为待学习；合成模型通过不代表现场安装已验证。

### RP2040 round-robin FIFO overflow (verified 2026-11-28)

- Route: `#case/rpi-rp2040-round-robin-overflow`. Release 13 datasheet and pinned SDK, with the old SDK documentation error traced to the maintainer correction.
- Original 4- and 8-entry models check DMA index rotation, sticky evidence, whole-frame loss and explicit restart. Run `node --test`; no hardware or vendor code was executed.

### STM32G474 injected context queue (verified 2026-11-29)

- Route: `#case/st-g474-injected-context-queue`. RM0440 2-slot configuration queue, ignored writes, and the two empty/retention policies.
- Original three-window event test only; no embedded code, vendor code or hardware was run.

### STM32G474 pseudo-differential input (verified 2026-11-30)

- Route: `#case/st-g474-pseudodiff-common-mode`. Check per-pin bounds, common-mode and the 12-bit midpoint separately. Synthetic cases only.
- Corrected the injected context queue source to ES0430 Rev 10 and distinguished the two errata from the single-entry, fixed-trigger model.

### dsPIC33AK PTG cross-cycle sampling (verified 2026-12-01)

- Route: `#case/dspic33ak-ptg-phase-burst`. DS70005539 Rev C §§26.1 and 26.5.2–26.5.2.1. Nominal integer phase grids only; two phases on different PWM cycles do not increase single-cycle sampling bandwidth.
- Run `node --test dspic-ptg-phase-burst.test.cjs` and all existing tests. No vendor code execution or hardware test.

### S32K344 BCTU FIFO result provenance (verified 2026-12-02)

- Route: `#case/nxp-s32k344-bctu-fifo-identity`. NXP RTD 3.0.0 board demo, ADC0 P0 → P1 → FIFO1, plus manufacturer training. The deletion/count model is synthetic, not a test of the board, DMA or silicon.
- Run `node --test s32k344-bctu-fifo.test.cjs` and existing tests.

### ADS131M04 FIFO restart budget (verified 2026-12-07)

- Route: `#case/ti-ads131m04-fifo-restart-budget`. TI SBAS890D, §8.5.1.9.1. Distinguishes complete frame timing, recovery phase and verified freshness.
- `node --test ads131-fifo-restart.test.cjs` checks an original timing model, not the device.

### EL5031-0011 oversampling sample times (verified 2026-12-08)

- Route: `#case/beckhoff-el5031-oversampling-next-latch`. Beckhoff v1.2.0 §8.2 and §8.3.4. Distinguishes next latch, measurement and delivery, and checks a printed arithmetic mismatch.
- `node --test el5031-next-latch.test.cjs` runs original integer fixtures, not the device.

### AD4682 / AD4683 rolling average transition (verified 2026-12-09)

- Route: `#case/adi-ad4682-rolling-average-transition`. ADI Rev. A pp. 18–21, Fig. 36. Separates first read with the new averaging mode from the first wholly post-transition sample window.
- `node --test ad4682-rolling.test.cjs` checks original FIFO and timestamp fixtures, not hardware.

### EL5131 counter preset and PDO mapping (verified 2026-12-10)

- Route: `#case/beckhoff-el5131-pdo-counter-preset`. Beckhoff EL5131 v1.4.0 p.155 and the standard CoE object map. Distinguishes per-PDO byte offsets from the complete process image and a fresh preset confirmation from a previous uncleared done bit.
- Independent offline byte and handshake fixtures only; no device, network, vendor code, or commissioning test.

### STM32F103 TIM1 quadrature filter order (verified 2026-12-11)

- Route: `#case/stm32f103-quadrature-filter-order`. Read RM0008 Rev 21 and test the pulse-width and inter-channel phase margins separately.
- `node --test f103-quadrature-filter.test.cjs` runs an independent ideal sampling model. No board test.

### Baumer EB260F diagnostic count continuity (verified 2026-12-12)

- Route: `#case/baumer-eb260f-iolink-count-continuity`. Distinguishes a stopped shaft, a driven output that halted increments, and high impedance in the specified diagnostic mode.
- `node --test baumer-eb260f-continuity.test.cjs` runs the original count-gap model. No device test.

### Sin/Cos bidirectional sample-skew diagnosis (verified 2026-12-13)

- Route: `#case/ti-sincos-sample-skew-bidirectional`. Tested in an ideal host model only; TI documentation describes the reference design, not these example values.
- Run `node --test sincos-sample-skew.test.cjs` to reproduce the signed-frequency fit and held-out reversal.

### STM32F103 circular DMA history (verified 2026-12-14)

- Route: `#case/stm32f103-dma-wrap-history`. RM0008 Rev 21 plus a synthetic block-ownership model; no hardware reproduction.
- Run `node f103-dma-wrap.test.cjs` for the state and overwrite-window counterexamples.

- [STM32G431 双采：保留前笔还是后笔？](#case/stm32g431-adc-keep-first-or-second)：分别核对两条勘误与三路扫描的转换预算；无板级实测。

- [STM32G431 双 ADC 触发与转换重叠](#case/stm32g431-dual-adc-overlap)：核对完整时间窗、模式和分频，含跨周期反例，无板级实测。

- [STM32F103 规则组触发选择与等间距采样](#case/stm32f103-regular-trigger-mux-phase)：一个触发源、间断 rank、启动和丢触发反例，原厂映射与合成模型，未上板。

- [F280039C 三 ADC 同步与 SOC 数量不等](#case/ti-f280039c-uneven-soc-sync)：SPRUIW9C §16.13.1.1–3，SPRSP61C 表 6-18/19 与 SPRZ496E p.12；同触发下一帧仍可能因辅助 SOC 排队而错相。独立整数事件模型与 DMA 新鲜度边界，未上板。运行 `node --test f280039c-uneven-soc.test.cjs`。

- [LTC2500-32 读操作定义平均窗口](#case/adi-ltc2500-32-read-defined-average)：Rev B pp.39–45 图42–47/表5、串行时序；读出晚一拍使 N=4→5、M=4→8，恒定码 8000→5000。原创整数模型，未上板。运行 `node --test ltc2500-read-average.test.cjs`。

- [MSPM0G3507 ADC 偶发 ±64 LSB 跳码与平均预算](#case/ti-mspm0-rare-code-jump-budget)：SLAZ742H 表1-1/p.7、SLAU846 初版与 SLAAEO8A。单错、正常偏差、原始转换数与 50 µs 三路截止期独立核算。仅原创合成故障模型；未上板。运行 `node --test mspm0-rare-code-jump.test.cjs`。

- [dsPIC33EP QEI 跨字读取与快照所有权](#case/microchip-dspic33ep-qei-coherent-read)：DS70000601C §3.1、DS70000657J p.260、DS80000533T。原创离散事件模型，未上板。运行 `node --test dspic-qei-snapshot.test.cjs`。
